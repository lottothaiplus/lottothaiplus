const { z } = require('zod');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getAction, parseJsonBody } = require('../_lib/http');
const { requireAuth, requireMaster } = require('../_lib/auth');

const slipItemSchema = z.object({
  number: z.string().trim().min(1).max(16),
  type: z.string().trim().min(1).max(32),
  typeLabel: z.string().trim().max(64).optional(),
  amount: z.coerce.number().positive(),
  rate: z.coerce.number().min(0).optional(),
  potentialPayout: z.coerce.number().min(0).optional(),
  isWin: z.boolean().optional(),
  winAmount: z.coerce.number().min(0).optional()
});

const slipSubmitSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  lotteryId: z.string().trim().min(1).max(64).default('thai'),
  agentId: z.string().trim().max(64).optional(),
  customerName: z.string().trim().min(1).max(120),
  totalAmount: z.coerce.number().positive(),
  winAmount: z.coerce.number().min(0).optional(),
  status: z.string().trim().max(32).optional(),
  paymentMethod: z.string().trim().max(32).optional(),
  paymentStatus: z.string().trim().max(32).optional(),
  paidAmount: z.coerce.number().min(0).optional(),
  payoutStatus: z.string().trim().max(32).nullable().optional(),
  payoutMethod: z.string().trim().max(32).nullable().optional(),
  payoutTimestamp: z.string().nullable().optional(),
  timestamp: z.string().optional(),
  items: z.array(slipItemSchema).min(1)
}).passthrough();

function mapSlipRowToClient(row) {
  const meta = row.slip_meta && typeof row.slip_meta === 'object' ? row.slip_meta : {};
  return {
    ...meta,
    id: row.id,
    lotteryId: row.lottery_id,
    agentId: row.agent_id,
    submittedBy: row.submitted_by,
    customerName: row.customer_name,
    totalAmount: Number(row.total_amount),
    winAmount: Number(row.win_amount || 0),
    status: row.status || 'PENDING',
    paymentMethod: row.payment_method || 'cash',
    paymentStatus: row.payment_status || 'PAID',
    paidAmount: Number(row.paid_amount || 0),
    payoutStatus: row.payout_status || undefined,
    payoutMethod: row.payout_method || undefined,
    payoutTimestamp: row.payout_timestamp || undefined,
    timestamp: meta.timestamp || row.created_at,
    createdAt: row.created_at,
    items: (row.slip_items || []).map(it => ({
      number: it.number,
      type: it.bet_type,
      typeLabel: it.type_label || it.bet_type,
      amount: Number(it.amount),
      rate: Number(it.rate || 0),
      potentialPayout: Number(it.potential_payout || 0),
      isWin: Boolean(it.is_win),
      winAmount: Number(it.win_amount || 0)
    }))
  };
}

function buildSlipMeta(d) {
  const reserved = new Set([
    'id', 'lotteryId', 'agentId', 'submittedBy', 'customerName', 'totalAmount',
    'winAmount', 'status', 'paymentMethod', 'paymentStatus', 'paidAmount',
    'payoutStatus', 'payoutMethod', 'payoutTimestamp', 'items', 'createdAt'
  ]);
  const meta = {};
  for (const [k, v] of Object.entries(d)) {
    if (!reserved.has(k) && v !== undefined) {
      meta[k] = v;
    }
  }
  return meta;
}

async function upsertSlipWithItems(supabase, slipData, user) {
  const slipId = slipData.id || `slip_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const ownerAgentId = user.role === 'master' && slipData.agentId ? slipData.agentId : user.agentId;

  const slipRow = {
    id: slipId,
    lottery_id: slipData.lotteryId || 'thai',
    agent_id: ownerAgentId,
    submitted_by: user.agentId,
    customer_name: slipData.customerName,
    total_amount: slipData.totalAmount,
    win_amount: slipData.winAmount || 0,
    status: slipData.status || 'PENDING',
    payment_method: slipData.paymentMethod || 'cash',
    payment_status: slipData.paymentStatus || (slipData.paymentMethod === 'credit' ? 'UNPAID' : 'PAID'),
    paid_amount: slipData.paidAmount || 0,
    payout_status: slipData.payoutStatus || null,
    payout_method: slipData.payoutMethod || null,
    payout_timestamp: slipData.payoutTimestamp || null,
    slip_meta: buildSlipMeta(slipData)
  };

  const { error: slipErr } = await supabase.from('slips').upsert(slipRow);
  if (slipErr) throw new Error(slipErr.message);

  await supabase.from('slip_items').delete().eq('slip_id', slipId);

  const itemRows = slipData.items.map(it => ({
    slip_id: slipId,
    number: it.number,
    bet_type: it.type,
    type_label: it.typeLabel || it.type,
    amount: it.amount,
    rate: it.rate || 0,
    potential_payout: it.potentialPayout || 0,
    is_win: Boolean(it.isWin),
    win_amount: it.winAmount || 0
  }));

  const { error: itemsErr } = await supabase.from('slip_items').insert(itemRows);
  if (itemsErr) throw new Error(itemsErr.message);

  const { data: saved } = await supabase
    .from('slips')
    .select('*, slip_items(*)')
    .eq('id', slipId)
    .single();

  return mapSlipRowToClient(saved);
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const action = getAction(req);
  const supabase = getSupabase();

  try {
    if (action === 'submit' && req.method === 'POST') {
      const user = await requireAuth(req, res);
      if (!user) return;

      const body = await parseJsonBody(req);
      const parsed = slipSubmitSchema.safeParse(body);
      if (!parsed.success) {
        return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลโพยไม่ถูกต้อง' });
      }

      const saved = await upsertSlipWithItems(supabase, parsed.data, user);
      return sendJson(res, 200, { success: true, slip: saved });
    }

    if (action === 'sync' && req.method === 'GET') {
      const user = await requireAuth(req, res);
      if (!user) return;

      const urlObj = new URL(req.url, 'http://localhost');
      const lotteryId = urlObj.searchParams.get('lotteryId');

      let query = supabase
        .from('slips')
        .select('*, slip_items(*)')
        .order('created_at', { ascending: false });

      if (lotteryId) query = query.eq('lottery_id', lotteryId);
      if (user.role !== 'master') {
        query = query.or(`agent_id.eq.${user.agentId},submitted_by.eq.${user.agentId}`);
      }

      const { data, error } = await query;
      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถโหลดข้อมูลโพยได้' });

      return sendJson(res, 200, {
        success: true,
        slips: (data || []).map(mapSlipRowToClient)
      });
    }

    if (action === 'bulk-upsert' && req.method === 'POST') {
      const user = await requireMaster(req, res);
      if (!user) return;

      const body = await parseJsonBody(req);
      const slips = Array.isArray(body?.slips) ? body.slips : [];
      const saved = [];

      for (const rawSlip of slips) {
        const parsed = slipSubmitSchema.safeParse(rawSlip);
        if (parsed.success) {
          saved.push(await upsertSlipWithItems(supabase, parsed.data, user));
        }
      }

      return sendJson(res, 200, { success: true, count: saved.length, slips: saved });
    }

    if (action === 'delete' && req.method === 'POST') {
      const user = await requireMaster(req, res);
      if (!user) return;

      const body = await parseJsonBody(req);
      if (body?.id) {
        await supabase.from('slips').delete().eq('id', String(body.id));
        return sendJson(res, 200, { success: true });
      }
      if (body?.lotteryId) {
        await supabase.from('slips').delete().eq('lottery_id', String(body.lotteryId));
        return sendJson(res, 200, { success: true });
      }
      return sendJson(res, 400, { success: false, message: 'กรุณาระบุ id หรือ lotteryId' });
    }

    return sendJson(res, 404, { success: false, message: 'Slips endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};

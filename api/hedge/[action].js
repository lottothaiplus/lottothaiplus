const { z } = require('zod');
const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getAction, parseJsonBody } = require('../_lib/http');
const { requireMaster } = require('../_lib/auth');

const hedgeSaveSchema = z.object({
  id: z.string().trim().max(80).optional(),
  lotteryId: z.string().trim().max(64).default('thai'),
  number: z.string().trim().min(1).max(16),
  typeLabel: z.string().trim().min(1).max(64),
  betType: z.string().trim().max(32).optional(),
  amount: z.coerce.number().positive(),
  payoutRate: z.coerce.number().min(0).default(1),
  targetDealer: z.string().trim().max(120).optional()
});

function mapHedgeRow(row) {
  return {
    id: row.id,
    lotteryId: row.lottery_id,
    number: row.number,
    typeLabel: row.type_label,
    betType: row.bet_type || undefined,
    amount: Number(row.amount),
    payoutRate: Number(row.payout_rate || 1),
    targetDealer: row.target_dealer || '',
    isSettled: Boolean(row.is_settled),
    status: row.status || 'PENDING',
    winAmount: Number(row.win_amount || 0),
    timestamp: row.created_at
  };
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const user = await requireMaster(req, res);
  if (!user) return;

  const action = getAction(req);
  const supabase = getSupabase();

  try {
    if (action === 'list' && req.method === 'GET') {
      const urlObj = new URL(req.url, 'http://localhost');
      const lotteryId = urlObj.searchParams.get('lotteryId');

      let query = supabase.from('hedges').select('*').order('created_at', { ascending: false });
      if (lotteryId) query = query.eq('lottery_id', lotteryId);

      const { data, error } = await query;
      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถโหลดข้อมูลการออกตัวได้' });
      return sendJson(res, 200, { success: true, hedges: (data || []).map(mapHedgeRow) });
    }

    if (action === 'save' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const parsed = hedgeSaveSchema.safeParse(body);
      if (!parsed.success) {
        return sendJson(res, 400, { success: false, message: parsed.error.issues[0]?.message || 'ข้อมูลการออกตัวไม่ถูกต้อง' });
      }

      const d = parsed.data;
      const id = d.id || `HDG_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const { data, error } = await supabase
        .from('hedges')
        .upsert({
          id,
          lottery_id: d.lotteryId,
          number: d.number,
          type_label: d.typeLabel,
          bet_type: d.betType || null,
          amount: d.amount,
          payout_rate: d.payoutRate,
          target_dealer: d.targetDealer || null,
          status: 'PENDING',
          is_settled: false,
          win_amount: 0,
          created_by: user.agentId
        })
        .select('*')
        .single();

      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถบันทึกข้อมูลการออกตัวได้' });
      return sendJson(res, 200, { success: true, hedge: mapHedgeRow(data) });
    }

    if (action === 'delete' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body?.id) return sendJson(res, 400, { success: false, message: 'กรุณาระบุ id' });

      await supabase.from('hedges').delete().eq('id', String(body.id));
      return sendJson(res, 200, { success: true });
    }

    if (action === 'settle' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const lotteryId = body?.lotteryId ? String(body.lotteryId) : null;
      const winningNumbers = body?.winningNumbers && typeof body.winningNumbers === 'object' ? body.winningNumbers : {};

      let query = supabase.from('hedges').select('*');
      if (lotteryId) query = query.eq('lottery_id', lotteryId);
      const { data: hedges, error } = await query;
      if (error) return sendJson(res, 500, { success: false, message: 'ไม่สามารถประมวลผลการออกตัวได้' });

      const updated = [];
      for (const h of hedges || []) {
        const wns = Array.isArray(winningNumbers[h.type_label]) ? winningNumbers[h.type_label] : [];
        const isWin = wns.includes(h.number);
        const status = isWin ? 'WIN' : 'LOSE';
        const winAmount = isWin ? Number(h.amount) * Number(h.payout_rate || 1) : 0;

        const { data: row } = await supabase
          .from('hedges')
          .update({ is_settled: true, status, win_amount: winAmount })
          .eq('id', h.id)
          .select('*')
          .single();

        if (row) updated.push(mapHedgeRow(row));
      }

      return sendJson(res, 200, { success: true, hedges: updated });
    }

    return sendJson(res, 404, { success: false, message: 'Hedge endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};

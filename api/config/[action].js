const { getSupabase } = require('../_lib/supabase');
const { applyCorsAndHeaders, sendJson, getAction, parseJsonBody } = require('../_lib/http');
const { getSessionUser, requireMaster, toSafeAgent } = require('../_lib/auth');

const ALLOWED_SETTING_KEYS = new Set([
  'holding_limit',
  'lotto_status',
  'payouts',
  'quotas',
  'cutoff_config',
  'auto_limit_config',
  'quick_notes',
  'current_lottery_id'
]);

function mapLotteryRow(row) {
  const extra = row.extra_config && typeof row.extra_config === 'object' ? row.extra_config : {};
  return {
    ...extra,
    id: row.id,
    category: row.category,
    name: row.name,
    icon: row.icon || '',
    color: row.color || undefined,
    cutoffTime: row.cutoff_time,
    cutoffDate: row.cutoff_date || '',
    resultDate: row.result_date || row.cutoff_date || '',
    isOpen: row.is_open !== false,
    active: row.active !== false,
    payouts: row.payouts || {}
  };
}

function mapRestrictionsRows(rows) {
  const out = {};
  for (const r of rows || []) {
    out[r.number] = {
      blocked: Boolean(r.blocked),
      blockedTypes: Array.isArray(r.blocked_types) ? r.blocked_types : [],
      reducedPayout: r.reduced_payout || { enabled: false, rates: {} },
      maxAmount: r.max_amount || { enabled: false, limit: 0 },
      reason: r.reason || ''
    };
  }
  return out;
}

function mapArchiveRow(row) {
  return {
    id: row.id,
    lotteryId: row.lottery_id,
    lotteryName: row.lottery_name || '',
    drawDate: row.draw_date || '',
    archivedAt: row.archived_at,
    totalSlips: Number(row.total_slips || 0),
    totalSales: Number(row.total_sales || 0),
    totalPayout: Number(row.total_payout || 0),
    netProfitLoss: Number(row.net_profit_loss || 0),
    notes: row.notes || '',
    slips: Array.isArray(row.snapshot) ? row.snapshot : []
  };
}

async function handleBootstrap(req, res) {
  const supabase = getSupabase();
  const user = await getSessionUser(req);

  const [lotteriesRes, restrictionsRes, drawResultsRes, settingsRes] = await Promise.all([
    supabase.from('lotteries').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    supabase.from('number_restrictions').select('*'),
    supabase.from('draw_results').select('*'),
    supabase.from('app_settings').select('key, value')
  ]);

  const settings = {};
  for (const row of settingsRes.data || []) {
    if (ALLOWED_SETTING_KEYS.has(row.key)) {
      settings[row.key] = row.value;
    }
  }

  const drawResults = {};
  for (const row of drawResultsRes.data || []) {
    drawResults[row.lottery_id] = { ...(row.results || {}), updatedAt: row.updated_at };
  }

  const payload = {
    success: true,
    user: user || null,
    lotteries: (lotteriesRes.data || []).map(mapLotteryRow),
    numberRestrictions: mapRestrictionsRows(restrictionsRes.data),
    drawResults,
    settings
  };

  if (user) {
    let slipQuery = supabase.from('slips').select('*, slip_items(*)').order('created_at', { ascending: false });
    if (user.role !== 'master') {
      slipQuery = slipQuery.or(`agent_id.eq.${user.agentId},submitted_by.eq.${user.agentId}`);
    }
    const slipsRes = await slipQuery;
    payload.slips = (slipsRes.data || []).map(row => ({
      ...(row.slip_meta && typeof row.slip_meta === 'object' ? row.slip_meta : {}),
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
      timestamp: (row.slip_meta && row.slip_meta.timestamp) || row.created_at,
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
    }));

    if (user.role === 'master') {
      const [agentsRes, hedgesRes, archivesRes] = await Promise.all([
        supabase
          .from('agents')
          .select('id, username, role, name, commission_percent, parent_id, level, telegram_chat_id, is_active')
          .eq('is_active', true)
          .order('level', { ascending: true }),
        supabase.from('hedges').select('*').order('created_at', { ascending: false }),
        supabase.from('archived_draws').select('*').order('archived_at', { ascending: false })
      ]);

      payload.agents = (agentsRes.data || []).map(toSafeAgent);
      payload.hedges = (hedgesRes.data || []).map(r => ({
        id: r.id,
        lotteryId: r.lottery_id,
        number: r.number,
        typeLabel: r.type_label,
        betType: r.bet_type || undefined,
        amount: Number(r.amount),
        payoutRate: Number(r.payout_rate || 1),
        targetDealer: r.target_dealer || '',
        isSettled: Boolean(r.is_settled),
        status: r.status || 'PENDING',
        winAmount: Number(r.win_amount || 0),
        timestamp: r.created_at
      }));
      payload.archivedDraws = (archivesRes.data || []).map(mapArchiveRow);
    }
  }

  return sendJson(res, 200, payload);
}

module.exports = async function handler(req, res) {
  if (applyCorsAndHeaders(req, res)) return;

  const action = getAction(req);
  const supabase = getSupabase();

  try {
    if (action === 'bootstrap' && req.method === 'GET') {
      return await handleBootstrap(req, res);
    }

    const user = await requireMaster(req, res);
    if (!user) return;

    const body = await parseJsonBody(req);

    if (action === 'lotteries' && req.method === 'POST') {
      if (body?.deleteId) {
        await supabase.from('lotteries').delete().eq('id', String(body.deleteId));
        return sendJson(res, 200, { success: true });
      }
      const list = Array.isArray(body?.lotteries) ? body.lotteries : body?.lottery ? [body.lottery] : [];
      if (list.length === 0) return sendJson(res, 400, { success: false, message: 'No lotteries provided' });

      const rows = list.map((l, idx) => ({
        id: String(l.id),
        category: String(l.category || 'thai'),
        name: String(l.name || l.id),
        icon: l.icon ? String(l.icon) : null,
        color: l.color ? String(l.color) : null,
        cutoff_time: String(l.cutoffTime || '23:59'),
        cutoff_date: l.cutoffDate ? String(l.cutoffDate) : null,
        result_date: l.resultDate ? String(l.resultDate) : null,
        is_open: l.isOpen !== false,
        active: l.active !== false,
        payouts: l.payouts || {},
        sort_order: idx + 1
      }));

      const { error } = await supabase.from('lotteries').upsert(rows);
      if (error) return sendJson(res, 500, { success: false, message: error.message });
      return sendJson(res, 200, { success: true });
    }

    if (action === 'restrictions' && req.method === 'POST') {
      const lotteryId = String(body?.lotteryId || 'global');
      if (body?.deleteNumber) {
        await supabase
          .from('number_restrictions')
          .delete()
          .eq('lottery_id', lotteryId)
          .eq('number', String(body.deleteNumber));
        return sendJson(res, 200, { success: true });
      }

      const restrictions = body?.restrictions && typeof body.restrictions === 'object' ? body.restrictions : null;
      if (!restrictions) return sendJson(res, 400, { success: false, message: 'Invalid restrictions payload' });

      await supabase.from('number_restrictions').delete().eq('lottery_id', lotteryId);
      const rows = Object.entries(restrictions).map(([num, cfg]) => ({
        lottery_id: lotteryId,
        number: String(num).trim(),
        blocked: Boolean(cfg?.blocked),
        blocked_types: Array.isArray(cfg?.blockedTypes) ? cfg.blockedTypes : [],
        reduced_payout: cfg?.reducedPayout || { enabled: false, rates: {} },
        max_amount: cfg?.maxAmount || { enabled: false, limit: 0 },
        reason: String(cfg?.reason || '')
      }));

      if (rows.length > 0) {
        const { error } = await supabase.from('number_restrictions').insert(rows);
        if (error) return sendJson(res, 500, { success: false, message: error.message });
      }
      return sendJson(res, 200, { success: true });
    }

    if (action === 'draw-results' && req.method === 'POST') {
      const lotteryId = String(body?.lotteryId || '');
      if (!lotteryId || !body?.results) {
        return sendJson(res, 400, { success: false, message: 'Invalid draw results payload' });
      }
      const { error } = await supabase.from('draw_results').upsert({
        lottery_id: lotteryId,
        results: body.results,
        settled_by: user.username
      });
      if (error) return sendJson(res, 500, { success: false, message: error.message });
      return sendJson(res, 200, { success: true });
    }

    if (action === 'archives' && req.method === 'POST') {
      if (body?.deleteId) {
        await supabase.from('archived_draws').delete().eq('id', String(body.deleteId));
        return sendJson(res, 200, { success: true });
      }
      const rec = body?.archiveRecord;
      if (!rec || !rec.id) return sendJson(res, 400, { success: false, message: 'Invalid archive record' });

      const { error } = await supabase.from('archived_draws').upsert({
        id: String(rec.id),
        lottery_id: String(rec.lotteryId || 'thai'),
        lottery_name: String(rec.lotteryName || ''),
        draw_date: String(rec.drawDate || ''),
        notes: String(rec.notes || ''),
        total_slips: Number(rec.totalSlips || 0),
        total_sales: Number(rec.totalSales || 0),
        total_payout: Number(rec.totalPayout || 0),
        net_profit_loss: Number(rec.netProfitLoss || 0),
        snapshot: Array.isArray(rec.slips) ? rec.slips : []
      });
      if (error) return sendJson(res, 500, { success: false, message: error.message });
      return sendJson(res, 200, { success: true });
    }

    if (action === 'settings' && req.method === 'POST') {
      const entries = body?.settings && typeof body.settings === 'object'
        ? Object.entries(body.settings)
        : body?.key
          ? [[body.key, body.value]]
          : [];

      const rows = entries
        .filter(([k]) => ALLOWED_SETTING_KEYS.has(k))
        .map(([key, value]) => ({ key, value }));

      if (rows.length === 0) {
        return sendJson(res, 400, { success: false, message: 'No allowed settings keys provided' });
      }

      const { error } = await supabase.from('app_settings').upsert(rows);
      if (error) return sendJson(res, 500, { success: false, message: error.message });
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 404, { success: false, message: 'Config endpoint not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: status < 500 ? err.message : 'Internal server error' });
  }
};

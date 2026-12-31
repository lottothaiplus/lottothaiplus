/**
 * db.js - ระบบจัดเก็บฐานข้อมูลในเครื่อง (Local Storage & IndexedDB) สำหรับโปรแกรม "ไทยพลัส"
 * รองรับการทำงาน Offline 100% และระบบ Emergency Data Purge (ลบข้อมูลเกลี้ยง)
 */

const DB_KEY_SLIPS = 'thaiplus_slips_v1';
const DB_KEY_QUOTAS = 'thaiplus_quotas_v1';
const DB_KEY_PAYOUTS = 'thaiplus_payouts_v1';
const DB_KEY_BALANCE = 'thaiplus_balance_v1';
const DB_KEY_ROLE = 'thaiplus_role_v1';
const DB_KEY_HOLDING_LIMIT = 'thaiplus_holding_limit_v1';
const DB_KEY_THEME = 'thaiplus_theme_v1';
const DB_KEY_LOTTO_STATUS = 'thaiplus_lotto_status_v1';
const DB_KEY_CUTOFF_CONFIG = 'thaiplus_cutoff_config_v1';
const DB_KEY_NUMBER_RESTRICTIONS = 'thaiplus_number_restrictions_v1';
const DB_KEY_AUTO_LIMIT_CONFIG = 'thaiplus_auto_limit_config_v1';
const DB_KEY_LOTTERIES = 'thaiplus_lotteries_v1';
const DB_KEY_CURRENT_LOTTERY_ID = 'thaiplus_current_lottery_id_v1';
const DB_KEY_ARCHIVED_DRAWS = 'thaiplus_archived_draws_v1';
const DB_KEY_DRAW_RESULTS = 'thaiplus_draw_results_v1';
const DB_KEY_AGENTS = 'thaiplus_agents_v1';
const DB_KEY_ADMIN_PIN = 'thaiplus_admin_pin_v1';
const DB_KEY_AUTH_USER = 'thaiplus_auth_user_v1';
const DB_KEY_QUICK_NOTES = 'thaiplus_quick_notes_v1';
const DB_KEY_TERMINOLOGY_MODE = 'thaiplus_terminology_mode_v1';

// TODO: Set to false after configuring Supabase environment variables in Vercel
const TEMP_DEMO_BYPASS_LOGIN = true;
const DEMO_PREVIEW_USER = {
  username: 'master',
  role: 'master',
  name: 'ผู้ดูแลระบบ (Demo Preview)',
  agentId: 'master',
  id: 'master'
};

class ThaiPlusDB {
  constructor() {
    this.initDefaultData();
  }

  initDefaultData() {
    if (localStorage.getItem(DB_KEY_TERMINOLOGY_MODE) === null) {
      localStorage.setItem(DB_KEY_TERMINOLOGY_MODE, 'compliance'); // Default Option A: Compliance Mode
    }

    if (localStorage.getItem(DB_KEY_AUTH_USER) === null) {
      localStorage.setItem(
        DB_KEY_AUTH_USER,
        JSON.stringify(TEMP_DEMO_BYPASS_LOGIN ? DEMO_PREVIEW_USER : { role: 'guest', id: null, name: '' })
      );
    }

    if (localStorage.getItem(DB_KEY_ROLE) === null) {
      localStorage.setItem(DB_KEY_ROLE, 'user'); // เริ่มต้นเป็นโหมดผู้ใช้ทั่วไป (user)
    }

    if (localStorage.getItem(DB_KEY_THEME) === null) {
      localStorage.setItem(DB_KEY_THEME, 'dark'); // เริ่มต้นเป็นธีมมืด (dark)
    }

    if (localStorage.getItem(DB_KEY_HOLDING_LIMIT) === null) {
      localStorage.setItem(DB_KEY_HOLDING_LIMIT, '5000.00'); // เพดานถือไว้เองเริ่มต้น 5,000 บาท/เลข
    }

    if (localStorage.getItem(DB_KEY_BALANCE) === null) {
      localStorage.setItem(DB_KEY_BALANCE, '10000.00'); // เครดิตเริ่มต้นจำลอง 10,000 บาท
    }

    if (localStorage.getItem(DB_KEY_LOTTO_STATUS) === null) {
      const defaultStatus = {
        '2_digits_top': true,
        '2_digits_bottom': true,
        '3_digits_top': true,
        '3_digits_tod': true,
        'running': true,
        '4_digits': true
      };
      localStorage.setItem(DB_KEY_LOTTO_STATUS, JSON.stringify(defaultStatus));
    }

    if (localStorage.getItem(DB_KEY_CUTOFF_CONFIG) === null) {
      const defaultCutoff = {
        drawTitle: '🇹🇭 หวยรัฐบาลไทย',
        drawDate: '1 สิงหาคม 2569',
        cutoffTime: '2026-08-01T15:30',
        isOpen: true
      };
      localStorage.setItem(DB_KEY_CUTOFF_CONFIG, JSON.stringify(defaultCutoff));
    }

    if (localStorage.getItem(DB_KEY_PAYOUTS) === null) {
      const defaultPayouts = {
        '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
        '3_digits_top': { label: '3 ตัวบน', rate: 900 },
        '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
        'running': { label: 'เลขวิ่ง', rate: 4 },
        '4_digits': { label: '4 ตัว', rate: 4500 }
      };
      localStorage.setItem(DB_KEY_PAYOUTS, JSON.stringify(defaultPayouts));
    }

    if (localStorage.getItem(DB_KEY_QUOTAS) === null) {
      // โควต้าเลขอั้นเริ่มต้น ตัวอย่าง
      const defaultQuotas = {
        '96': { maxAmount: 2000, currentAmount: 0 },
        '147': { maxAmount: 1000, currentAmount: 0 }
      };
      localStorage.setItem(DB_KEY_QUOTAS, JSON.stringify(defaultQuotas));
    }

    if (localStorage.getItem(DB_KEY_NUMBER_RESTRICTIONS) === null) {
      const defaultRestrictions = {
        '96': {
          blocked: false,
          blockedTypes: [],
          reducedPayout: {
            enabled: true,
            rates: { '3_digits_top': 500, '3_digits_tod': 100, '2_digits_top': 70, '2_digits_bottom': 70 }
          },
          maxAmount: { enabled: true, limit: 2000 },
          reason: 'เลขดังประจำงวด'
        },
        '147': {
          blocked: true,
          blockedTypes: ['3_digits_top', '3_digits_tod'],
          reducedPayout: { enabled: false, rates: {} },
          maxAmount: { enabled: false, limit: 0 },
          reason: 'เลขเต็ม อั้นไม่รับแทง'
        }
      };
      localStorage.setItem(DB_KEY_NUMBER_RESTRICTIONS, JSON.stringify(defaultRestrictions));
    }

    if (localStorage.getItem(DB_KEY_AUTO_LIMIT_CONFIG) === null) {
      const defaultAutoLimit = {
        enabled: true,
        warningThresholdPercent: 70,
        blockThresholdPercent: 100,
        defaultLimitPerNumber: 5000,
        typeLimits: {
          '3_digits_top': 3000,
          '3_digits_tod': 5000,
          '2_digits_top': 5000,
          '2_digits_bottom': 5000,
          'running': 10000,
          '4_digits': 2000
        }
      };
      localStorage.setItem(DB_KEY_AUTO_LIMIT_CONFIG, JSON.stringify(defaultAutoLimit));
    }

    if (localStorage.getItem(DB_KEY_SLIPS) === null) {
      localStorage.setItem(DB_KEY_SLIPS, JSON.stringify([]));
    }

    if (localStorage.getItem(DB_KEY_LOTTERIES) === null) {
      const defaultPayouts = {
        '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
        '3_digits_top': { label: '3 ตัวบน', rate: 900 },
        '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
        'running': { label: 'เลขวิ่ง', rate: 4 },
        '4_digits': { label: '4 ตัว', rate: 4500 }
      };

      const defaultLotteries = [
        { id: 'thai', category: 'thai', name: '🇹🇭 สถิติตัวเลขไทย (Group TH)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇹🇭', payouts: { ...defaultPayouts } },
        { id: 'hanoi', category: 'international', name: '🇻🇳 สถิติตัวเลขฮานอย (Group HN)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇻🇳', payouts: { ...defaultPayouts } },
        { id: 'laos', category: 'international', name: '🇱🇦 สถิติตัวเลขลาวพัฒนา (Group LA)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇱🇦', payouts: { ...defaultPayouts } },
        { id: 'yeekee', category: 'yeekee', name: '🎲 สถิติตัวเลขยี่กี (Group YK)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🎲', payouts: { ...defaultPayouts } }
      ];
      localStorage.setItem(DB_KEY_LOTTERIES, JSON.stringify(defaultLotteries));
    }

    if (localStorage.getItem(DB_KEY_CURRENT_LOTTERY_ID) === null) {
      localStorage.setItem(DB_KEY_CURRENT_LOTTERY_ID, 'thai');
    }

    if (localStorage.getItem(DB_KEY_ARCHIVED_DRAWS) === null) {
      localStorage.setItem(DB_KEY_ARCHIVED_DRAWS, JSON.stringify([]));
    }

    // Ensure all lotteries have valid payouts & isOpen state
    try {
      const lotteries = this.getLotteries();
      const defaultPayouts = {
        '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
        '3_digits_top': { label: '3 ตัวบน', rate: 900 },
        '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
        'running': { label: 'เลขวิ่ง', rate: 4 },
        '4_digits': { label: '4 ตัว', rate: 4500 }
      };
      let dirty = false;
      lotteries.forEach(l => {
        if (!l.payouts || Object.keys(l.payouts).length === 0) { l.payouts = { ...defaultPayouts }; dirty = true; }
        if (l.isOpen === undefined) { l.isOpen = true; dirty = true; }
        if (!l.category) {
          if (l.id.includes('thai')) l.category = 'thai';
          else if (l.id.includes('yeekee')) l.category = 'yeekee';
          else l.category = 'international';
          dirty = true;
        }
        if (!l.resultDate) {
          l.resultDate = l.cutoffDate || '2026-08-01';
          dirty = true;
        }
      });
      if (dirty) this.saveLotteries(lotteries);
    } catch (e) {}
  }

  // --- Role (สิทธิ์การใช้งาน) ---
  getRole() {
    return localStorage.getItem(DB_KEY_ROLE) || 'user';
  }

  setRole(role) {
    localStorage.setItem(DB_KEY_ROLE, role);
    return role;
  }

  // --- Theme (ธีม มืด/สว่าง) ---
  getTheme() {
    return localStorage.getItem(DB_KEY_THEME) || 'dark';
  }

  setTheme(theme) {
    localStorage.setItem(DB_KEY_THEME, theme);
    return theme;
  }

  // --- Terminology Mode (Option A Compliance vs Classic) ---
  getTerminologyMode() {
    return localStorage.getItem(DB_KEY_TERMINOLOGY_MODE) || 'compliance';
  }

  setTerminologyMode(mode) {
    localStorage.setItem(DB_KEY_TERMINOLOGY_MODE, mode);
    return mode;
  }

  _cloudPost(url, payload) {
    if (this._isHydrating) return;
    fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => console.warn(`[CloudSync] POST ${url} skipped:`, err.message));
  }

  async bootstrapCloudData() {
    try {
      const res = await fetch('/api/config/bootstrap', { credentials: 'include' });
      if (!res.ok) return { success: false };
      const data = await res.json();
      if (!data.success) return { success: false };

      this._isHydrating = true;
      try {
        if (data.user) {
          this.setAuthUser(data.user);
        } else if (TEMP_DEMO_BYPASS_LOGIN) {
          this.setAuthUser(DEMO_PREVIEW_USER);
        } else {
          this.setAuthUser({ role: 'guest', id: null, name: '' });
        }

        if (Array.isArray(data.lotteries) && data.lotteries.length > 0) {
          localStorage.setItem(DB_KEY_LOTTERIES, JSON.stringify(data.lotteries));
        }
        if (data.numberRestrictions && typeof data.numberRestrictions === 'object') {
          localStorage.setItem(DB_KEY_NUMBER_RESTRICTIONS, JSON.stringify(data.numberRestrictions));
        }
        if (data.drawResults && typeof data.drawResults === 'object') {
          localStorage.setItem(DB_KEY_DRAW_RESULTS, JSON.stringify(data.drawResults));
        }
        if (data.settings && typeof data.settings === 'object') {
          const s = data.settings;
          if (s.holding_limit !== undefined) localStorage.setItem(DB_KEY_HOLDING_LIMIT, String(s.holding_limit));
          if (s.lotto_status) localStorage.setItem(DB_KEY_LOTTO_STATUS, JSON.stringify(s.lotto_status));
          if (s.payouts) localStorage.setItem(DB_KEY_PAYOUTS, JSON.stringify(s.payouts));
          if (s.quotas) localStorage.setItem(DB_KEY_QUOTAS, JSON.stringify(s.quotas));
          if (s.cutoff_config) localStorage.setItem(DB_KEY_CUTOFF_CONFIG, JSON.stringify(s.cutoff_config));
          if (s.auto_limit_config) localStorage.setItem(DB_KEY_AUTO_LIMIT_CONFIG, JSON.stringify(s.auto_limit_config));
          if (Array.isArray(s.quick_notes)) localStorage.setItem('thaiplus_quick_notes', JSON.stringify(s.quick_notes));
        }
        if (Array.isArray(data.slips)) {
          localStorage.setItem(DB_KEY_SLIPS, JSON.stringify(data.slips));
        }
        if (Array.isArray(data.agents)) {
          localStorage.setItem(DB_KEY_AGENTS, JSON.stringify(data.agents));
        }
        if (Array.isArray(data.archivedDraws)) {
          localStorage.setItem(DB_KEY_ARCHIVED_DRAWS, JSON.stringify(data.archivedDraws));
        }
        if (Array.isArray(data.hedges)) {
          const grouped = {};
          data.hedges.forEach(h => {
            const lid = h.lotteryId || 'thai';
            if (!grouped[lid]) grouped[lid] = [];
            grouped[lid].push(h);
          });
          Object.entries(grouped).forEach(([lid, list]) => {
            localStorage.setItem('thaiplus_hedges_' + lid, JSON.stringify(list));
          });
        }
      } finally {
        this._isHydrating = false;
      }

      return { success: true, user: data.user || null };
    } catch (e) {
      console.warn('[CloudSync] Bootstrap unavailable:', e.message);
      return { success: false };
    }
  }

  verifyAdminPasscode() {
    // Server-side authentication required; client-side passcode verification is disabled
    return false;
  }

  async verifyAdminPinOnline(pin) {
    try {
      const res = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: String(pin || '').trim() })
      });
      const data = await res.json();
      return Boolean(res.ok && data.success);
    } catch {
      return false;
    }
  }

  // --- สถานะเปิด/ปิดรับแทงแต่ละประเภทหวย ---
  getLottoStatus() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_LOTTO_STATUS)) || {};
    } catch (e) {
      return {};
    }
  }

  saveLottoStatus(status) {
    localStorage.setItem(DB_KEY_LOTTO_STATUS, JSON.stringify(status));
    this._cloudPost('/api/config/settings', { key: 'lotto_status', value: status });
    return status;
  }

  // --- ตั้งค่าวันเวลาปิดรับแทง & งวดสลาก (รองรับรายหวย) ---
  getCutoffConfig(lotteryId) {
    try {
      const targetId = lotteryId || this.getCurrentLotteryId();
      const list = this.getLotteries();
      const lottery = list.find(l => l.id === targetId);
      if (lottery) {
        return {
          drawTitle: lottery.name || '🇹🇭 สถิติตัวเลขไทย (Group TH)',
          drawDate: lottery.cutoffDate || '2026-08-01',
          cutoffTime: lottery.cutoffTime ? `${lottery.cutoffDate || '2026-08-01'}T${lottery.cutoffTime}` : '2026-08-01T15:30',
          isOpen: lottery.isOpen !== undefined ? lottery.isOpen : true
        };
      }
      return JSON.parse(localStorage.getItem(DB_KEY_CUTOFF_CONFIG)) || {
        drawTitle: '🇹🇭 สถิติตัวเลขไทย (Group TH)',
        drawDate: '2026-08-01',
        cutoffTime: '2026-08-01T15:30',
        isOpen: true
      };
    } catch (e) {
      return {
        drawTitle: '🇹🇭 สถิติตัวเลขไทย (Group TH)',
        drawDate: '2026-08-01',
        cutoffTime: '2026-08-01T15:30',
        isOpen: true
      };
    }
  }

  saveCutoffConfig(config, lotteryId) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const list = this.getLotteries();
    const idx = list.findIndex(l => l.id === targetId);
    if (idx !== -1) {
      let timeOnly = config.cutoffTime || '15:30';
      if (timeOnly.includes('T')) {
        timeOnly = timeOnly.split('T')[1].slice(0, 5);
      }
      let dateOnly = config.drawDate || new Date().toISOString().split('T')[0];

      list[idx] = {
        ...list[idx],
        name: config.drawTitle || list[idx].name,
        cutoffTime: timeOnly,
        cutoffDate: dateOnly,
        isOpen: config.isOpen !== undefined ? config.isOpen : true
      };
      this.saveLotteries(list);
    }
    if (targetId === this.getCurrentLotteryId()) {
      localStorage.setItem(DB_KEY_CUTOFF_CONFIG, JSON.stringify(config));
    }
    return config;
  }

  // --- ยอดเงินคงเหลือ ---
  getBalance() {
    return parseFloat(localStorage.getItem(DB_KEY_BALANCE) || '0');
  }

  setBalance(newBalance) {
    localStorage.setItem(DB_KEY_BALANCE, newBalance.toFixed(2));
    return newBalance;
  }

  addBalance(amount) {
    const current = this.getBalance();
    const updated = current + amount;
    this.setBalance(updated);
    return updated;
  }

  deductBalance(amount) {
    const current = this.getBalance();
    if (current < amount) return false;
    const updated = current - amount;
    this.setBalance(updated);
    return updated;
  }

  // --- อัตราจ่ายรางวัล (รองรับรายหวย) ---
  getPayoutRates(lotteryId) {
    try {
      const targetId = lotteryId || this.getCurrentLotteryId();
      const list = this.getLotteries();
      const lottery = list.find(l => l.id === targetId);
      if (lottery && lottery.payouts && Object.keys(lottery.payouts).length > 0) {
        return lottery.payouts;
      }
      return JSON.parse(localStorage.getItem(DB_KEY_PAYOUTS)) || {};
    } catch (e) {
      return {};
    }
  }

  savePayoutRates(rates, lotteryId) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const list = this.getLotteries();
    const idx = list.findIndex(l => l.id === targetId);
    if (idx !== -1) {
      list[idx].payouts = rates;
      this.saveLotteries(list);
    }
    if (targetId === this.getCurrentLotteryId()) {
      localStorage.setItem(DB_KEY_PAYOUTS, JSON.stringify(rates));
    }
    return rates;
  }

  // --- โควต้าเลขอั้น / เลขเต็ม ---
  getQuotas() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_QUOTAS)) || {};
    } catch (e) {
      return {};
    }
  }

  saveQuotas(quotas) {
    localStorage.setItem(DB_KEY_QUOTAS, JSON.stringify(quotas));
    this._cloudPost('/api/config/settings', { key: 'quotas', value: quotas });
  }

  setNumberQuota(number, maxAmount) {
    const quotas = this.getQuotas();
    if (!quotas[number]) {
      quotas[number] = { maxAmount: parseFloat(maxAmount), currentAmount: 0 };
    } else {
      quotas[number].maxAmount = parseFloat(maxAmount);
    }
    this.saveQuotas(quotas);
  }

  removeQuota(number) {
    const quotas = this.getQuotas();
    delete quotas[number];
    this.saveQuotas(quotas);
  }

  // ตรวจสอบว่าแทงเลขนี้เพิ่มได้อีกกี่บาท
  checkQuotaAvailable(number, amount) {
    const quotas = this.getQuotas();
    if (!quotas[number] || quotas[number].maxAmount <= 0) {
      return { allowed: true, remaining: Infinity };
    }
    const quota = quotas[number];
    const remaining = quota.maxAmount - quota.currentAmount;
    if (amount > remaining) {
      return { allowed: false, remaining: Math.max(0, remaining), maxAmount: quota.maxAmount };
    }
    return { allowed: true, remaining: remaining };
  }

  // --- บันทึกโพย & รายการแทง ---
  getSlips() {
    try {
      const slips = JSON.parse(localStorage.getItem(DB_KEY_SLIPS)) || [];
      return slips.map(slip => {
        if (!slip.paymentStatus) {
          slip.paymentStatus = 'paid';
        }
        return slip;
      });
    } catch (e) {
      return [];
    }
  }

  saveSlip(slipData) {
    const slips = this.getSlips();
    slips.unshift(slipData); // เอาอันล่าสุดขึ้นก่อน
    localStorage.setItem(DB_KEY_SLIPS, JSON.stringify(slips));

    // อัปเดตยอดโควต้าสะสม
    const quotas = this.getQuotas();
    slipData.items.forEach(item => {
      if (quotas[item.number]) {
        quotas[item.number].currentAmount += item.amount;
      }
    });
    this.saveQuotas(quotas);

    return slips;
  }

  saveSlips(slips) {
    localStorage.setItem(DB_KEY_SLIPS, JSON.stringify(slips));
    this._cloudPost('/api/slips/bulk-upsert', { slips });
    return slips;
  }

  // --- สรุปสถิติต่างๆ (ยอดซื้อ, ยอดจ่าย, กำไร/ขาดทุน, เลขขายดี) ---
  getFinancialStats() {
    const slips = this.getSlips();
    let totalSales = 0;
    let totalPotentialPayout = 0;
    let numberVolumes = {};

    slips.forEach(slip => {
      totalSales += slip.totalAmount || 0;
      totalPotentialPayout += slip.totalPayout || 0;

      if (slip.items && Array.isArray(slip.items)) {
        slip.items.forEach(item => {
          const numKey = `${item.number} (${item.typeLabel || item.type})`;
          if (!numberVolumes[numKey]) {
            numberVolumes[numKey] = { number: item.number, type: item.typeLabel || item.type, amount: 0, count: 0 };
          }
          numberVolumes[numKey].amount += item.amount;
          numberVolumes[numKey].count += 1;
        });
      }
    });

    // เรียงอันดับเลขขายดีตามยอดเงินแทง
    const hotNumbers = Object.values(numberVolumes).sort((a, b) => b.amount - a.amount);

    return {
      totalSales,
      totalPotentialPayout,
      netProfitLoss: totalSales - totalPotentialPayout,
      totalSlips: slips.length,
      hotNumbers
    };
  }

  // --- เพดานรับไว้เอง & ยอดตัดส่งออก (Cut-Off Export) ---
  getHoldingLimit() {
    return parseFloat(localStorage.getItem(DB_KEY_HOLDING_LIMIT) || '5000');
  }

  setHoldingLimit(limit) {
    const val = parseFloat(limit);
    localStorage.setItem(DB_KEY_HOLDING_LIMIT, val.toFixed(2));
    this._cloudPost('/api/config/settings', { key: 'holding_limit', value: val });
    return limit;
  }

  calculateRiskExposure(lotteryId, customLimit) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const limit = customLimit !== undefined ? parseFloat(customLimit) : this.getHoldingLimit();
    const slips = this.getSlips().filter(s => !s.lotteryId || s.lotteryId === targetId);
    const rates = this.getPayoutRates(targetId);

    const numberVolumes = {};

    slips.forEach(slip => {
      if (slip.items && Array.isArray(slip.items)) {
        slip.items.forEach(item => {
          const numKey = `${item.number}_${item.type}`;
          const rate = item.payoutRate || (rates[item.payoutKey] ? rates[item.payoutKey].rate : (rates[item.type] ? rates[item.type].rate : 90));
          
          if (!numberVolumes[numKey]) {
            numberVolumes[numKey] = {
              number: item.number,
              type: item.type,
              typeLabel: item.typeLabel || item.type,
              rate: rate,
              totalAmount: 0,
              maxPayout: 0
            };
          }
          numberVolumes[numKey].totalAmount += item.amount;
          numberVolumes[numKey].maxPayout = numberVolumes[numKey].totalAmount * rate;
        });
      }
    });

    const numbersRiskList = [];
    const cutoffExportList = [];
    let highRiskCount = 0;
    let totalRiskLiability = 0;

    Object.values(numberVolumes).forEach(item => {
      totalRiskLiability += item.maxPayout;
      let riskLevel = 'LOW';
      let exportBetAmount = 0;

      if (item.maxPayout > limit) {
        riskLevel = 'HIGH';
        highRiskCount++;
        const excessPayout = item.maxPayout - limit;
        exportBetAmount = Math.ceil(excessPayout / item.rate);
      } else if (item.maxPayout >= limit * 0.5) {
        riskLevel = 'MEDIUM';
      }

      const record = {
        ...item,
        riskLevel,
        holdingLimit: limit,
        exportBetAmount,
        keptBetAmount: item.totalAmount - exportBetAmount
      };

      numbersRiskList.push(record);
      if (exportBetAmount > 0) {
        cutoffExportList.push(record);
      }
    });

    numbersRiskList.sort((a, b) => b.maxPayout - a.maxPayout);
    cutoffExportList.sort((a, b) => b.exportBetAmount - a.exportBetAmount);

    const curLottery = this.getLotteries().find(l => l.id === targetId);
    const lottoName = curLottery ? curLottery.name : 'หมวดสถิติ';
    let lineFormattedText = `📋 ใบสรุปรายการตัดส่งออก - ${lottoName}\n`;
    lineFormattedText += `📅 วันที่: ${new Date().toLocaleDateString('th-TH')} | เพดานรับ: ${limit.toLocaleString()}฿\n`;
    lineFormattedText += `-----------------------------------\n`;
    if (cutoffExportList.length === 0) {
      lineFormattedText += `✅ ยอดอยู่ในเกณฑ์ความเสี่ยงปลอดภัย ไม่ต้องตัดส่งออก`;
    } else {
      cutoffExportList.forEach((it, idx) => {
        lineFormattedText += `${idx + 1}. [${it.typeLabel}] เลข ${it.number} -> ตัดส่ง ${it.exportBetAmount.toLocaleString()} ฿ (เก็บไว้ ${it.keptBetAmount.toLocaleString()} ฿)\n`;
      });
      const totalExportAmt = cutoffExportList.reduce((sum, i) => sum + i.exportBetAmount, 0);
      lineFormattedText += `-----------------------------------\n`;
      lineFormattedText += `💰 รวมยอดตัดส่งออกทั้งหมด: ${totalExportAmt.toLocaleString()} บาท`;
    }

    return {
      lotteryId: targetId,
      holdingLimit: limit,
      totalRiskLiability,
      highRiskCount,
      numbersRiskList,
      cutoffExportList,
      lineFormattedText
    };
  }

  // --- เครื่องยนต์ออกรางวัล & ตรวจโพยอัตโนมัติ (Feature 5) ---
  processDrawResults(sixDigitStr, twoDigitStr) {
    const slips = this.getSlips();
    const top3 = sixDigitStr.slice(-3);
    const top2 = sixDigitStr.slice(-2);
    const bottom2 = twoDigitStr.trim();

    if (!slips || slips.length === 0) {
      return { totalWinnersCount: 0, totalPayoutAmount: 0, slipsProcessed: 0, top3, top2, bottom2 };
    }

    const topRunners = Array.from(new Set(top3.split('')));
    const bottomRunners = Array.from(new Set(bottom2.split('')));

    // Helper for tod 3 permutations
    function getTod3Set(numStr) {
      const arr = numStr.split('');
      const set = new Set();
      set.add(arr[0] + arr[1] + arr[2]);
      set.add(arr[0] + arr[2] + arr[1]);
      set.add(arr[1] + arr[0] + arr[2]);
      set.add(arr[1] + arr[2] + arr[0]);
      set.add(arr[2] + arr[0] + arr[1]);
      set.add(arr[2] + arr[1] + arr[0]);
      return set;
    }
    const tod3Set = getTod3Set(top3);

    let totalWinnersCount = 0;
    let totalPayoutAmount = 0;

    slips.forEach(slip => {
      let slipWinAmount = 0;
      let winningItemCount = 0;

      if (slip.items && Array.isArray(slip.items)) {
        slip.items.forEach(item => {
          let isWon = false;

          if (item.type === '3_digits_top') {
            if (item.number === top3) isWon = true;
          } else if (item.type === '3_digits_tod') {
            if (tod3Set.has(item.number)) isWon = true;
          } else if (item.type === '2_digits_top') {
            if (item.number === top2) isWon = true;
          } else if (item.type === '2_digits_bottom') {
            if (item.number === bottom2) isWon = true;
          } else if (item.type === 'running') {
            if (topRunners.includes(item.number) || bottomRunners.includes(item.number)) isWon = true;
          } else if (item.type === '4_digits') {
            if (sixDigitStr.endsWith(item.number)) isWon = true;
          }

          if (isWon) {
            item.isWon = true;
            slipWinAmount += item.potentialPayout;
            winningItemCount++;
          } else {
            item.isWon = false;
          }
        });
      }

      slip.winAmount = slipWinAmount;
      slip.winningPayout = slipWinAmount;
      if (!slip.payoutStatus) {
        slip.payoutStatus = 'unpaid';
      }
      if (slipWinAmount > 0) {
        slip.status = `🏆 ถูกรางวัล ${slipWinAmount.toLocaleString()} ฿`;
        totalWinnersCount++;
        totalPayoutAmount += slipWinAmount;
        // โอนเงินรางวัลเข้าเครดิตผู้ใช้อัตโนมัติ
        this.addBalance(slipWinAmount);
      } else {
        slip.status = '❌ ไม่ถูกรางวัล';
      }
    });

    this.saveSlips(slips);

    return {
      slipsProcessed: slips.length,
      totalWinnersCount,
      totalPayoutAmount,
      top3,
      top2,
      bottom2
    };
  }

  // --- Number Restrictions (เลขอั้น & เลขไม่รับ) ---
  getNumberRestrictions() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_NUMBER_RESTRICTIONS)) || {};
    } catch (e) {
      return {};
    }
  }

  saveNumberRestrictions(restrictions) {
    localStorage.setItem(DB_KEY_NUMBER_RESTRICTIONS, JSON.stringify(restrictions));
    this._cloudPost('/api/config/restrictions', { lotteryId: 'global', restrictions });
    return restrictions;
  }

  setNumberRestriction(number, config) {
    const restrictions = this.getNumberRestrictions();
    restrictions[number] = {
      blocked: !!config.blocked,
      blockedTypes: Array.isArray(config.blockedTypes) ? config.blockedTypes : [],
      reducedPayout: {
        enabled: !!(config.reducedPayout && config.reducedPayout.enabled),
        rates: (config.reducedPayout && config.reducedPayout.rates) ? config.reducedPayout.rates : {}
      },
      maxAmount: {
        enabled: !!(config.maxAmount && config.maxAmount.enabled),
        limit: (config.maxAmount && config.maxAmount.limit) ? Number(config.maxAmount.limit) : 0
      },
      reason: config.reason || '',
      updatedAt: new Date().toLocaleString('th-TH')
    };
    this.saveNumberRestrictions(restrictions);
    return restrictions[number];
  }

  deleteNumberRestriction(number) {
    const restrictions = this.getNumberRestrictions();
    delete restrictions[number];
    this.saveNumberRestrictions(restrictions);
    return true;
  }

  checkBetAllowed(number, betType, betAmount) {
    const restrictions = this.getNumberRestrictions();
    const itemConfig = restrictions[number];

    if (!itemConfig) {
      return { allowed: true, reason: null, reducedRate: null, remainingLimit: null };
    }

    // 1. Check Full Block
    if (itemConfig.blocked) {
      if (!itemConfig.blockedTypes || itemConfig.blockedTypes.length === 0 || itemConfig.blockedTypes.includes(betType)) {
        return {
          allowed: false,
          reason: `🔴 เลข ${number} เป็นเลขปิดรับแทง${itemConfig.reason ? ' (' + itemConfig.reason + ')' : ''}`,
          reducedRate: null,
          remainingLimit: 0
        };
      }
    }

    // 2. Check Max Amount Limit
    let currentTotalForNumber = 0;
    const slips = this.getSlips();
    slips.forEach(s => {
      if (s.items && Array.isArray(s.items)) {
        s.items.forEach(it => {
          if (it.number === number && (it.type === betType || !betType)) {
            currentTotalForNumber += Number(it.amount || 0);
          }
        });
      }
    });

    if (itemConfig.maxAmount && itemConfig.maxAmount.enabled) {
      const limit = Number(itemConfig.maxAmount.limit || 0);
      const remaining = Math.max(0, limit - currentTotalForNumber);

      if (currentTotalForNumber + Number(betAmount || 0) > limit) {
        return {
          allowed: false,
          reason: `🔵 เลข ${number} เกินโควต้ารับแทง (คงเหลือรับได้อีก ${remaining.toLocaleString()} ฿ จากลิมิต ${limit.toLocaleString()} ฿)`,
          reducedRate: null,
          remainingLimit: remaining
        };
      }
    }

    // 3. Check Reduced Payout Rate
    let reducedRate = null;
    if (itemConfig.reducedPayout && itemConfig.reducedPayout.enabled && itemConfig.reducedPayout.rates) {
      if (itemConfig.reducedPayout.rates[betType]) {
        reducedRate = Number(itemConfig.reducedPayout.rates[betType]);
      }
    }

    return {
      allowed: true,
      reason: reducedRate ? `⚠️ เลขอั้น จ่ายอัตราพิเศษ ${reducedRate} เท่า` : null,
      reducedRate: reducedRate,
      remainingLimit: itemConfig.maxAmount && itemConfig.maxAmount.enabled ? Math.max(0, itemConfig.maxAmount.limit - currentTotalForNumber - Number(betAmount || 0)) : null
    };
  }

  // --- Auto Limit Config ---
  getAutoLimitConfig() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_AUTO_LIMIT_CONFIG)) || {
        enabled: true,
        warningThresholdPercent: 70,
        blockThresholdPercent: 100,
        defaultLimitPerNumber: 5000,
        typeLimits: {}
      };
    } catch (e) {
      return { enabled: false, warningThresholdPercent: 70, blockThresholdPercent: 100, defaultLimitPerNumber: 5000, typeLimits: {} };
    }
  }

  saveAutoLimitConfig(config) {
    localStorage.setItem(DB_KEY_AUTO_LIMIT_CONFIG, JSON.stringify(config));
    this._cloudPost('/api/config/settings', { key: 'auto_limit_config', value: config });
    return config;
  }

  // --- Exposure Analysis & Hot Numbers ---
  getExposureAnalysis() {
    const slips = this.getSlips();
    const restrictions = this.getNumberRestrictions();
    const autoConfig = this.getAutoLimitConfig();

    const exposureMap = {};

    slips.forEach(slip => {
      if (slip.items && Array.isArray(slip.items)) {
        slip.items.forEach(item => {
          const key = `${item.number}_${item.type}`;
          if (!exposureMap[key]) {
            exposureMap[key] = {
              number: item.number,
              type: item.type,
              typeLabel: item.typeLabel,
              totalAmount: 0,
              totalPotentialPayout: 0,
              buyerCount: new Set(),
              slipCount: 0,
              rate: item.rate
            };
          }
          exposureMap[key].totalAmount += Number(item.amount || 0);
          exposureMap[key].totalPotentialPayout += Number(item.potentialPayout || (item.amount * item.rate));
          exposureMap[key].buyerCount.add(slip.customerName || 'ทั่วไป');
          exposureMap[key].slipCount += 1;
        });
      }
    });

    const resultList = Object.values(exposureMap).map(item => {
      const typeLimit = (autoConfig.typeLimits && autoConfig.typeLimits[item.type]) || autoConfig.defaultLimitPerNumber || 5000;
      const percentUsed = Math.min(100, Math.round((item.totalAmount / typeLimit) * 100));
      const res = restrictions[item.number];

      return {
        ...item,
        buyerCount: item.buyerCount.size,
        limit: typeLimit,
        percentUsed: percentUsed,
        isBlocked: !!(res && res.blocked && (!res.blockedTypes.length || res.blockedTypes.includes(item.type))),
        isReduced: !!(res && res.reducedPayout && res.reducedPayout.enabled && res.reducedPayout.rates && res.reducedPayout.rates[item.type])
      };
    });

    resultList.sort((a, b) => b.totalAmount - a.totalAmount);
    return resultList;
  }

  // --- Multi-Lottery Engine ---
  getLotteries() {
    try {
      const list = JSON.parse(localStorage.getItem(DB_KEY_LOTTERIES));
      if (Array.isArray(list) && list.length > 0) {
        const validList = list.filter(item => item && typeof item === 'object' && item.id && item.name);
        if (validList.length > 0) {
          return validList;
        }
      }
    } catch (e) {}

    const defaultPayouts = {
      '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
      '3_digits_top': { label: '3 ตัวบน', rate: 900 },
      '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
      'running': { label: 'เลขวิ่ง', rate: 4 },
      '4_digits': { label: '4 ตัว', rate: 4500 }
    };

    const defaultLotteries = [
      { id: 'thai', category: 'thai', name: '🇹🇭 สถิติตัวเลขไทย (Group TH)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇹🇭', payouts: { ...defaultPayouts } },
      { id: 'hanoi', category: 'international', name: '🇻🇳 สถิติตัวเลขฮานอย (Group HN)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇻🇳', payouts: { ...defaultPayouts } },
      { id: 'laos', category: 'international', name: '🇱🇦 สถิติตัวเลขลาวพัฒนา (Group LA)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🇱🇦', payouts: { ...defaultPayouts } },
      { id: 'yeekee', category: 'yeekee', name: '🎲 สถิติตัวเลขยี่กี (Group YK)', cutoffTime: '23:59', cutoffDate: '2026-08-01', resultDate: '2026-08-01', active: true, isOpen: true, icon: '🎲', payouts: { ...defaultPayouts } }
    ];

    localStorage.setItem(DB_KEY_LOTTERIES, JSON.stringify(defaultLotteries));
    return defaultLotteries;
  }

  saveLotteries(lotteries) {
    localStorage.setItem(DB_KEY_LOTTERIES, JSON.stringify(lotteries));
    this._cloudPost('/api/config/lotteries', { lotteries });
    return lotteries;
  }

  getCurrentLotteryId() {
    return localStorage.getItem(DB_KEY_CURRENT_LOTTERY_ID) || 'thai';
  }

  setCurrentLotteryId(id) {
    localStorage.setItem(DB_KEY_CURRENT_LOTTERY_ID, id);
    return id;
  }

  getCurrentLottery() {
    const list = this.getLotteries();
    const id = this.getCurrentLotteryId();
    return list.find(l => l.id === id) || list[0] || { id: 'thai', name: '🇹🇭 หวยรัฐบาลไทย', cutoffTime: '15:30', cutoffDate: '2026-08-01' };
  }

  updateLotteryConfig(id, config) {
    const list = this.getLotteries();
    const idx = list.findIndex(l => l.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...config };
      this.saveLotteries(list);
      return list[idx];
    }
    return null;
  }

  addLottery(lottery) {
    const list = this.getLotteries();
    if (list.some(l => l.id === lottery.id)) {
      return false; // Duplicate ID
    }
    list.push(lottery);
    this.saveLotteries(list);
    return true;
  }

  deleteLottery(id) {
    let list = this.getLotteries();
    list = list.filter(l => l.id !== id);
    this.saveLotteries(list);
    return true;
  }

  getLotteryCountdownStatus(lotteryId) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const list = this.getLotteries();
    const lottery = list.find(l => l.id === targetId);

    if (!lottery) {
      return { isLocked: false, remainingMs: 0, hours: 0, minutes: 0, seconds: 0, formatted: '00:00:00', lotteryName: '' };
    }

    if (lottery.isOpen === false || lottery.active === false) {
      return {
        isLocked: true,
        remainingMs: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        formatted: '00:00:00 (ปิดรับแทง)',
        lotteryName: lottery.name
      };
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const targetDateStr = lottery.cutoffDate || todayStr;
    const targetTimeStr = lottery.cutoffTime || '23:59';
    const timeFormatted = targetTimeStr.length === 5 ? targetTimeStr + ':00' : targetTimeStr;

    let targetDateTime = new Date(`${targetDateStr}T${timeFormatted}`);
    const now = new Date();

    if (isNaN(targetDateTime.getTime())) {
      return {
        isLocked: false,
        remainingMs: 3600000,
        hours: 1,
        minutes: 0,
        seconds: 0,
        formatted: 'เปิดรับแทง',
        lotteryName: lottery.name
      };
    }

    const diffMs = targetDateTime.getTime() - now.getTime();

    // If target date is strictly in the past (e.g. default old mock dates) but lottery is open
    if (diffMs <= 0 && targetDateStr < todayStr) {
      return {
        isLocked: false,
        remainingMs: 3600000,
        hours: 1,
        minutes: 0,
        seconds: 0,
        formatted: 'เปิดรับแทง',
        lotteryName: lottery.name
      };
    }

    if (diffMs <= 0) {
      return {
        isLocked: true,
        remainingMs: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        formatted: '00:00:00 (ปิดรับแทงแล้ว)',
        lotteryName: lottery.name
      };
    }

    const totalSecs = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;

    const pad = n => String(n).padStart(2, '0');
    const formatted = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

    return {
      isLocked: false,
      remainingMs: diffMs,
      hours,
      minutes,
      seconds,
      formatted,
      lotteryName: lottery.name
    };
  }

  // --- Archive System (จัดเก็บแฟ้มประวัติงวดเก่า) ---
  getArchivedDraws() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_ARCHIVED_DRAWS)) || [];
    } catch (e) {
      return [];
    }
  }

  archiveCurrentDraw(notes = '') {
    const currentLottery = this.getCurrentLottery();
    const slips = this.getSlips();
    const stats = this.getFinancialStats();

    if (slips.length === 0) {
      return { success: false, reason: 'ไม่มีโพยในงวดปัจจุบัน' };
    }

    const archiveRecord = {
      id: 'ARC_' + Date.now(),
      lotteryId: currentLottery.id,
      lotteryName: currentLottery.name,
      drawDate: currentLottery.cutoffDate || new Date().toISOString().split('T')[0],
      archivedAt: new Date().toLocaleString('th-TH'),
      totalSlips: slips.length,
      totalSales: stats.totalSales,
      totalPayout: stats.totalPotentialPayout,
      netProfitLoss: stats.netProfitLoss,
      notes: notes,
      slips: slips
    };

    const archives = this.getArchivedDraws();
    archives.unshift(archiveRecord);
    localStorage.setItem(DB_KEY_ARCHIVED_DRAWS, JSON.stringify(archives));

    // Clear current slips and reset quotas
    localStorage.setItem(DB_KEY_SLIPS, JSON.stringify([]));
    localStorage.setItem(DB_KEY_QUOTAS, JSON.stringify({}));
    this._cloudPost('/api/config/archives', { archiveRecord });
    this._cloudPost('/api/slips/delete', { lotteryId: currentLottery.id });
    this._cloudPost('/api/config/settings', { key: 'quotas', value: {} });

    return { success: true, archiveRecord };
  }

  deleteArchivedDraw(archiveId) {
    let archives = this.getArchivedDraws();
    archives = archives.filter(a => a.id !== archiveId);
    localStorage.setItem(DB_KEY_ARCHIVED_DRAWS, JSON.stringify(archives));
    this._cloudPost('/api/config/archives', { deleteId: archiveId });
    return true;
  }

  // --- JSON Backup & Restore System ---
  exportBackupData() {
    const data = {
      app: 'ThaiPlus',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      lotteries: this.getLotteries(),
      currentLotteryId: this.getCurrentLotteryId(),
      archivedDraws: this.getArchivedDraws(),
      slips: this.getSlips(),
      quotas: this.getQuotas(),
      payouts: this.getPayoutRates(),
      balance: this.getBalance(),
      holdingLimit: this.getHoldingLimit(),
      lottoStatus: this.getLottoStatus(),
      cutoffConfig: this.getCutoffConfig(),
      numberRestrictions: this.getNumberRestrictions(),
      autoLimitConfig: this.getAutoLimitConfig()
    };
    return JSON.stringify(data, null, 2);
  }

  importBackupData(jsonData) {
    try {
      const parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;

      if (!parsed || parsed.app !== 'ThaiPlus') {
        return { success: false, reason: 'รูปแบบไฟล์ Backup ไม่ถูกต้อง (ต้องเป็นไฟล์ที่ส่งออกจากระบบ ไทยพลัส)' };
      }

      if (parsed.lotteries) localStorage.setItem(DB_KEY_LOTTERIES, JSON.stringify(parsed.lotteries));
      if (parsed.currentLotteryId) localStorage.setItem(DB_KEY_CURRENT_LOTTERY_ID, parsed.currentLotteryId);
      if (parsed.archivedDraws) localStorage.setItem(DB_KEY_ARCHIVED_DRAWS, JSON.stringify(parsed.archivedDraws));
      if (parsed.slips) localStorage.setItem(DB_KEY_SLIPS, JSON.stringify(parsed.slips));
      if (parsed.quotas) localStorage.setItem(DB_KEY_QUOTAS, JSON.stringify(parsed.quotas));
      if (parsed.payouts) localStorage.setItem(DB_KEY_PAYOUTS, JSON.stringify(parsed.payouts));
      if (parsed.balance !== undefined) localStorage.setItem(DB_KEY_BALANCE, String(parsed.balance));
      if (parsed.holdingLimit !== undefined) localStorage.setItem(DB_KEY_HOLDING_LIMIT, String(parsed.holdingLimit));
      if (parsed.lottoStatus) localStorage.setItem(DB_KEY_LOTTO_STATUS, JSON.stringify(parsed.lottoStatus));
      if (parsed.cutoffConfig) localStorage.setItem(DB_KEY_CUTOFF_CONFIG, JSON.stringify(parsed.cutoffConfig));
      if (parsed.numberRestrictions) localStorage.setItem(DB_KEY_NUMBER_RESTRICTIONS, JSON.stringify(parsed.numberRestrictions));
      if (parsed.autoLimitConfig) localStorage.setItem(DB_KEY_AUTO_LIMIT_CONFIG, JSON.stringify(parsed.autoLimitConfig));

      this.initDefaultData();
      return { success: true };
    } catch (err) {
      return { success: false, reason: 'เกิดข้อผิดพลาดในการอ่านไฟล์ JSON: ' + err.message };
    }
  }

  // --- Draw Settlement Engine (ระบบตรวจรางวัลอัตโนมัติ) ---
  getDrawResults() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY_DRAW_RESULTS)) || {};
    } catch (e) {
      return {};
    }
  }

  saveDrawResult(lotteryId, results) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const all = this.getDrawResults();
    all[targetId] = {
      ...results,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(DB_KEY_DRAW_RESULTS, JSON.stringify(all));
    this._cloudPost('/api/config/draw-results', { lotteryId: targetId, results: all[targetId] });
    return all[targetId];
  }

  getDrawResult(lotteryId) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const all = this.getDrawResults();
    return all[targetId] || null;
  }

  settleDraw(lotteryId, resultsInput) {
    const targetId = lotteryId || this.getCurrentLotteryId();
    const results = resultsInput || this.getDrawResult(targetId);
    if (!results) return null;

    const prize1st = (results.prize1st || results.top3 || '').trim();
    const bottom2 = (results.bottom2 || '').trim();
    
    // Automatically extract all parts from 6-digit 1st prize
    const top6 = prize1st;
    const top3 = top6.length >= 3 ? top6.slice(-3) : top6;
    const top2 = top3.length >= 2 ? top3.slice(-2) : top3;
    const top4 = (results.top4 || '').trim() || (top6.length >= 4 ? top6.slice(-4) : '');

    const slips = this.getSlips();
    const rates = this.getPayoutRates(targetId);

    let totalSales = 0;
    let totalPayout = 0;
    let wonSlipsCount = 0;
    let totalSlipsCount = 0;
    const winnersList = [];

    const updatedSlips = slips.map(slip => {
      totalSlipsCount++;
      let slipWinAmount = 0;
      const updatedItems = (slip.items || []).map(item => {
        let isWin = false;
        let itemRate = item.rate || item.payoutRate || 0;
        
        // If still 0, try to lookup from current rates as fallback
        if (!itemRate) {
           const typeMap = {
             '2_digits_top': '2_digits', '2 ตัวบน': '2_digits',
             '2_digits_bottom': '2_digits', '2 ตัวล่าง': '2_digits',
             '3_digits_top': '3_digits_top', '3 ตัวบน': '3_digits_top',
             '3_digits_tod': '3_digits_tod', '3 ตัวโต๊ด': '3_digits_tod',
             'running': 'running', 'เลขวิ่ง': 'running',
             '4_digits': '4_digits', '4 ตัว': '4_digits'
           };
           const key = typeMap[item.type] || typeMap[item.typeLabel];
           itemRate = (key && rates[key]) ? rates[key].rate : 90;
        }

        if ((item.type === '2_digits_top' || item.typeLabel === '2 ตัวบน') && top2 && item.number === top2) {
          isWin = true;
        } else if ((item.type === '2_digits_bottom' || item.typeLabel === '2 ตัวล่าง') && bottom2 && item.number === bottom2) {
          isWin = true;
        } else if ((item.type === '3_digits_top' || item.typeLabel === '3 ตัวบน') && top3 && item.number === top3) {
          isWin = true;
        } else if ((item.type === '3_digits_tod' || item.typeLabel === '3 ตัวโต๊ด') && top3 && top3.length === 3 && item.number.length === 3) {
          const itemSorted = item.number.split('').sort().join('');
          const topSorted = top3.split('').sort().join('');
          if (itemSorted === topSorted) isWin = true;
        } else if ((item.type === 'running' || item.typeLabel === 'เลขวิ่ง') && item.number) {
          if (top3.includes(item.number) || bottom2.includes(item.number)) {
            isWin = true;
          }
        } else if ((item.type === '4_digits' || item.typeLabel === '4 ตัว') && top4 && item.number === top4) {
          isWin = true;
        }

        const winAmount = isWin ? (item.amount * itemRate) : 0;
        if (isWin) slipWinAmount += winAmount;

        return {
          ...item,
          isWin,
          winAmount
        };
      });

      totalSales += slip.totalAmount || 0;
      totalPayout += slipWinAmount;

      const isWin = slipWinAmount > 0;
      if (isWin) {
        wonSlipsCount++;
        winnersList.push({
          customerName: slip.customerName || 'ลูกค้าทั่วไป',
          slipId: slip.id,
          totalAmount: slip.totalAmount,
          winAmount: slipWinAmount,
          items: updatedItems.filter(i => i.isWin)
        });
      }

      return {
        ...slip,
        items: updatedItems,
        winningPayout: slipWinAmount,
        winAmount: slipWinAmount,
        isSettled: true,
        status: isWin ? 'WIN' : 'LOSE'
      };
    });

    this.saveSlips(updatedSlips);

    return {
      lotteryId: targetId,
      results,
      totalSales,
      totalPayout,
      netProfit: totalSales - totalPayout,
      totalSlipsCount,
      wonSlipsCount,
      winnersList
    };
  }

  // --- Agent & MLM Multi-Level Hierarchy System (Cloud-Synced, Zero Plaintext PINs) ---
  getAgents() {
    try {
      const stored = localStorage.getItem(DB_KEY_AGENTS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map(({ pin, pinHash, pin_hash, ...safe }) => ({
            ...safe,
            parentId: safe.parentId !== undefined ? safe.parentId : null,
            level: safe.level || 1,
            username: safe.username || safe.id
          }));
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  // --- Quick Notes Data Methods ---
  getQuickNotes() {
    try {
      const stored = localStorage.getItem('thaiplus_quick_notes');
      if (stored) return JSON.parse(stored);
      return ["อั้น", "เต็ม", "จ่ายครึ่ง", "เลขดัง"];
    } catch(e) {
      return ["อั้น", "เต็ม", "จ่ายครึ่ง", "เลขดัง"];
    }
  }

  saveQuickNotes(notes) {
    localStorage.setItem('thaiplus_quick_notes', JSON.stringify(notes));
    this._cloudPost('/api/config/settings', { key: 'quick_notes', value: notes });
  }

  addQuickNote(note) {
    const notes = this.getQuickNotes();
    if (!notes.includes(note)) {
      notes.push(note);
      this.saveQuickNotes(notes);
    }
  }

  deleteQuickNote(index) {
    const notes = this.getQuickNotes();
    if (index >= 0 && index < notes.length) {
      notes.splice(index, 1);
      this.saveQuickNotes(notes);
    }
  }

  saveAgent(agentData) {
    const agents = this.getAgents();
    const parentId = agentData.parentId || null;
    
    // Determine level based on parent
    let level = 1;
    if (parentId) {
      const parent = agents.find(a => a.id === parentId);
      if (parent) level = (parent.level || 1) + 1;
    }

    const { pin: _ignoredPin, ...safeAgentData } = agentData;
    const idx = agents.findIndex(a => a.id === safeAgentData.id);
    if (idx !== -1) {
      agents[idx] = {
        ...agents[idx],
        ...safeAgentData,
        parentId,
        level,
        commissionPercent: parseFloat(safeAgentData.commissionPercent || 0)
      };
    } else {
      agents.push({
        id: safeAgentData.id || `agent_${Date.now()}`,
        name: safeAgentData.name,
        username: safeAgentData.username || `user_${Date.now()}`,
        commissionPercent: parseFloat(safeAgentData.commissionPercent || 0),
        parentId,
        level
      });
    }
    localStorage.setItem(DB_KEY_AGENTS, JSON.stringify(agents));
    return agents;
  }

  deleteAgent(agentId) {
    let agents = this.getAgents();
    // Re-parent children to orphan (null) or grandparent if parent deleted
    const target = agents.find(a => a.id === agentId);
    const newParent = target ? target.parentId : null;

    agents = agents.map(a => {
      if (a.parentId === agentId) {
        return { ...a, parentId: newParent, level: Math.max(1, (a.level || 1) - 1) };
      }
      return a;
    }).filter(a => a.id !== agentId);

    localStorage.setItem(DB_KEY_AGENTS, JSON.stringify(agents));
    return agents;
  }

  // --- MLM Recursive Tree & Commission Calculation Engine ---
  getAgentLedger() {
    const agents = this.getAgents();
    const slips = this.getSlips();

    // Map slips to agent IDs
    const personalSalesMap = {};
    const slipsCountMap = {};
    const winPayoutMap = {};

    agents.forEach(a => {
      personalSalesMap[a.id] = 0;
      slipsCountMap[a.id] = 0;
      winPayoutMap[a.id] = 0;
    });

    slips.forEach(s => {
      const targetId = s.agentId || 'agent_default';
      const payout = s.winningPayout || s.winAmount || 0;
      if (personalSalesMap[targetId] !== undefined) {
        personalSalesMap[targetId] += (s.totalAmount || 0);
        slipsCountMap[targetId] += 1;
        winPayoutMap[targetId] += payout;
      } else {
        // Fallback match by name
        const found = agents.find(a => s.customerName && s.customerName.includes(a.name));
        if (found) {
          personalSalesMap[found.id] += (s.totalAmount || 0);
          slipsCountMap[found.id] += 1;
          winPayoutMap[found.id] += payout;
        } else {
          personalSalesMap['agent_default'] = (personalSalesMap['agent_default'] || 0) + (s.totalAmount || 0);
          slipsCountMap['agent_default'] = (slipsCountMap['agent_default'] || 0) + 1;
          winPayoutMap['agent_default'] = (winPayoutMap['agent_default'] || 0) + payout;
        }
      }
    });

    // Helper: calculate total sales of subtree (agent + all downlines)
    const getSubtreeSales = (agentId) => {
      let total = personalSalesMap[agentId] || 0;
      const children = agents.filter(a => a.parentId === agentId);
      children.forEach(child => {
        total += getSubtreeSales(child.id);
      });
      return total;
    };

    // Helper: count total downlines recursively
    const getDownlineCount = (agentId) => {
      const children = agents.filter(a => a.parentId === agentId);
      let count = children.length;
      children.forEach(child => {
        count += getDownlineCount(child.id);
      });
      return count;
    };

    // Helper: calculate override profit earned from downline branches
    const getOverrideProfit = (agentId, parentComm) => {
      const agent = agents.find(a => a.id === agentId);
      if (!agent) return 0;

      let overrideProfit = 0;
      const children = agents.filter(a => a.parentId === agentId);

      children.forEach(child => {
        const childSubtreeSales = getSubtreeSales(child.id);
        const marginPercent = Math.max(0, agent.commissionPercent - child.commissionPercent);
        const branchOverride = (childSubtreeSales * marginPercent) / 100;
        overrideProfit += branchOverride;
      });

      return overrideProfit;
    };

    return agents.map(agent => {
      const parentAgent = agents.find(a => a.id === agent.parentId);
      const personalSales = personalSalesMap[agent.id] || 0;
      const subtreeSales = getSubtreeSales(agent.id);
      const downlineCount = getDownlineCount(agent.id);
      const personalComm = (personalSales * agent.commissionPercent) / 100;
      const overrideProfit = getOverrideProfit(agent.id, agent.commissionPercent);
      const totalEarnedComm = personalComm + overrideProfit;
      const netDue = personalSales - personalComm;
      const totalWinPayout = winPayoutMap[agent.id] || 0;
      const netProfit = netDue - totalWinPayout;

      return {
        ...agent,
        parentName: parentAgent ? parentAgent.name : '👑 สายตรง (Root)',
        slipsCount: slipsCountMap[agent.id] || 0,
        grossSales: personalSales,
        subtreeSales,
        downlineCount,
        commissionDiscount: personalComm,
        overrideProfit,
        totalEarnedComm,
        netDue,
        totalWinPayout,
        netProfit
      };
    });
  }

  // Build recursive tree node object for visual tree rendering
  getAgentTreeNodes() {
    const ledger = this.getAgentLedger();
    const buildNode = (agent) => {
      const children = ledger.filter(a => a.parentId === agent.id);
      return {
        ...agent,
        children: children.map(c => buildNode(c))
      };
    };

    const rootAgents = ledger.filter(a => !a.parentId);
    return rootAgents.map(r => buildNode(r));
  }

  // --- Customer Credit Ledger & Debt Settlement ---
  getCustomerLedger() {
    const slips = this.getSlips();
    const customerMap = {};

    slips.forEach(slip => {
      const cName = (slip.customerName || 'ไม่ระบุชื่อ').trim();
      if (!customerMap[cName]) {
        customerMap[cName] = {
          customerName: cName,
          totalSlips: 0,
          unpaidSlipsCount: 0,
          grossBetAmount: 0,
          unpaidBetAmount: 0,
          wonPayoutAmount: 0,
          netOutstanding: 0
        };
      }

      customerMap[cName].totalSlips++;
      customerMap[cName].grossBetAmount += (slip.totalAmount || 0);

      const isUnpaid = slip.paymentStatus === 'unpaid' || slip.paymentMethod === 'credit';
      if (isUnpaid) {
        customerMap[cName].unpaidSlipsCount++;
        customerMap[cName].unpaidBetAmount += (slip.totalAmount || 0);
      }

      if (slip.status === 'WIN' && slip.winAmount) {
        customerMap[cName].wonPayoutAmount += slip.winAmount;
      }
    });

    const debtorList = [];
    Object.values(customerMap).forEach(c => {
      c.netOutstanding = Math.max(0, c.unpaidBetAmount - c.wonPayoutAmount);
      if (c.unpaidSlipsCount > 0 || c.netOutstanding > 0) {
        debtorList.push(c);
      }
    });

    debtorList.sort((a, b) => b.netOutstanding - a.netOutstanding);
    return debtorList;
  }

  recordCustomerPayment(customerName, amountPaid, paymentMethod = 'cash') {
    const slips = this.getSlips();
    let remainingPaid = parseFloat(amountPaid) || 0;
    const now = new Date().toLocaleString('th-TH');

    const updatedSlips = slips.map(slip => {
      if ((slip.customerName || '').trim() === customerName.trim() && (slip.paymentStatus === 'unpaid' || slip.paymentMethod === 'credit')) {
        if (remainingPaid >= slip.totalAmount) {
          remainingPaid -= slip.totalAmount;
          return {
            ...slip,
            paymentStatus: 'paid',
            settledTimestamp: now,
            settledPaymentMethod: paymentMethod
          };
        }
      }
      return slip;
    });

    this.saveSlips(updatedSlips);

    try {
      const paymentsKey = 'thaiplus_customer_payments_v1';
      const payments = JSON.parse(localStorage.getItem(paymentsKey) || '[]');
      payments.push({
        id: 'PAY' + Date.now(),
        customerName,
        amountPaid: parseFloat(amountPaid),
        paymentMethod,
        timestamp: now
      });
      localStorage.setItem(paymentsKey, JSON.stringify(payments));
    } catch (e) {}

    return true;
  }

  // --- Admin Security PIN (Server-Verified Only) ---
  getAdminPin() {
    return null;
  }

  setAdminPin() {
    return false;
  }

  verifyAdminPin() {
    return false;
  }

  checkDuplicateBets(customerName, newItems) {
    const slips = this.getSlips();
    const curLotteryId = this.getCurrentLotteryId();

    const duplicates = [];

    slips.forEach(slip => {
      if ((slip.lotteryId || 'thai') !== curLotteryId) return;
      if ((slip.customerName || '').trim().toLowerCase() !== (customerName || '').trim().toLowerCase()) return;

      if (slip.items && Array.isArray(slip.items)) {
        slip.items.forEach(existingItem => {
          newItems.forEach(newItem => {
            if (existingItem.number === newItem.number && existingItem.type === newItem.type && existingItem.amount === newItem.amount) {
              duplicates.push({
                number: newItem.number,
                typeLabel: newItem.typeLabel || newItem.type,
                amount: newItem.amount,
                slipId: slip.id,
                timestamp: slip.timestamp
              });
            }
          });
        });
      }
    });

    return duplicates;
  }

  // --- Encrypted Vault Export & Import (Option C: Stealth Panic Backup) ---
  
  // --- Encrypted Vault Export & Import (AES-GCM Web Crypto) ---
  async _deriveKey(passcode, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(passcode),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async exportEncryptedVault(passcode) {
    if (!passcode || String(passcode).trim().length < 4) {
      throw new Error('กรุณาระบุรหัสผ่านสำหรับเข้ารหัส Vault อย่างน้อย 4 หลัก');
    }
    try {
      const dump = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('thaiplus_')) {
          dump[k] = localStorage.getItem(k);
        }
      }
      const jsonStr = JSON.stringify({
        timestamp: new Date().toISOString(),
        version: '1.1',
        data: dump
      });

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await this._deriveKey(passcode, salt);
      
      const enc = new TextEncoder();
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        enc.encode(jsonStr)
      );

      const combined = new Uint8Array(salt.byteLength + iv.byteLength + encrypted.byteLength);
      combined.set(salt, 0);
      combined.set(iv, salt.byteLength);
      combined.set(new Uint8Array(encrypted), salt.byteLength + iv.byteLength);

      const b64 = btoa(String.fromCharCode.apply(null, combined));
      return 'THAIPLUS_VAULT_V2:' + b64;
    } catch (e) {
      console.error('Export vault error:', e);
      return null;
    }
  }

  async importEncryptedVault(payload, passcode) {
    if (!passcode || String(passcode).trim().length < 4) {
      return false;
    }
    try {
      if (!payload || !payload.startsWith('THAIPLUS_VAULT_V2:')) {
        throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
      }
      
      const b64 = payload.replace('THAIPLUS_VAULT_V2:', '').trim();
      const raw = atob(b64);
      const combined = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) combined[i] = raw.charCodeAt(i);

      const salt = combined.slice(0, 16);
      const iv = combined.slice(16, 28);
      const data = combined.slice(28);

      const key = await this._deriveKey(passcode, salt);
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        data
      );

      const dec = new TextDecoder();
      const jsonStr = dec.decode(decrypted);
      const parsed = JSON.parse(jsonStr);

      if (!parsed || !parsed.data) {
        throw new Error('ข้อมูลไม่ถูกต้อง');
      }

      this.purgeAllData(); // Will be scoped now

      Object.keys(parsed.data).forEach(k => {
        localStorage.setItem(k, parsed.data[k]);
      });
      this.initDefaultData();
      return true;
    } catch (e) {
      console.error('Import vault error:', e);
      return false;
    }
  }


  // --- Online Cloud Sync & Sub-Agent Auth Methods (Fail-Closed when bypass is off) ---
  getAuthUser() {
    try {
      const stored = localStorage.getItem(DB_KEY_AUTH_USER);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (TEMP_DEMO_BYPASS_LOGIN && (!parsed || parsed.role === 'guest')) {
          return DEMO_PREVIEW_USER;
        }
        return parsed;
      }
      return TEMP_DEMO_BYPASS_LOGIN ? DEMO_PREVIEW_USER : { role: 'guest', id: null, name: '' };
    } catch (e) {
      return TEMP_DEMO_BYPASS_LOGIN ? DEMO_PREVIEW_USER : { role: 'guest', id: null, name: '' };
    }
  }

  setAuthUser(userObj) {
    localStorage.setItem(DB_KEY_AUTH_USER, JSON.stringify(userObj));
    return userObj;
  }

  clearAuthUser() {
    localStorage.removeItem(DB_KEY_AUTH_USER);
  }

  async logoutUserOnline() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {
      console.warn('Logout request failed:', e.message);
    }
    this.setAuthUser({ role: 'guest', id: null, name: '' });
  }

  async loginUserOnline(username, pin, role) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, pin, role })
      });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        this.setAuthUser(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
    } catch (e) {
      console.error('Online login failed (fail-closed):', e);
      return { success: false, message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ยืนยันตัวตนได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่' };
    }
  }

  // --- Login Audit & Password Change ---
  recordLoginAttempt(username, role, success, ip = 'local') {
    const logs = JSON.parse(localStorage.getItem('thaiplus_login_audit') || '[]');
    logs.push({
      timestamp: new Date().toISOString(),
      username, role, success, ip,
      userAgent: navigator.userAgent
    });
    // เก็บแค่ 100 รายการล่าสุด
    if (logs.length > 100) logs.splice(0, logs.length - 100);
    localStorage.setItem('thaiplus_login_audit', JSON.stringify(logs));
  }

  /**
   * Request 6-digit OTP sent to Telegram for PIN Reset
   */
  async requestPinReset(username, role) {
    try {
      const res = await fetch('/api/auth/forgot-pin', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, role })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อขอ OTP ได้' };
    }
  }

  /**
   * Verify OTP and Set New PIN
   */
  async verifyOtpAndResetPin(requestId, otp, newPin) {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, otp, newPin })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์เพื่อยืนยัน OTP ได้' };
    }
  }

  /**
   * Change current logged-in user PIN
   */
  async changeUserPin(oldPin, newPin) {
    try {
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPin, newPin })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้' };
    }
  }

  async changeAgentPin(agentId, oldPin, newPin) {
    try {
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPin, newPin })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้' };
    }
  }

  async masterResetAgentPin(agentId, newPin) {
    try {
      const res = await fetch('/api/agents/reset-pin', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId, newPin })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้' };
    }
  }

  async getTelegramSettings() {
    try {
      const res = await fetch('/api/telegram/settings', { credentials: 'include' });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
    }
  }

  async saveTelegramSettings(telegramBotToken, masterTelegramChatId) {
    try {
      const res = await fetch('/api/telegram/settings', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramBotToken, masterTelegramChatId })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'ไม่สามารถบันทึกข้อมูลไปยังเซิร์ฟเวอร์ได้' };
    }
  }

  async createAgentOnline(agentData) {
    try {
      const res = await fetch('/api/agents/create', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData)
      });
      const data = await res.json();
      if (res.ok && data.success && data.agent) {
        this.saveAgent(data.agent);
        return data.agent;
      }
      throw new Error(data.message || 'Create agent failed');
    } catch (e) {
      console.warn('Create agent online failed:', e);
      return null;
    }
  }

  async updateAgentOnline(agentData) {
    try {
      const res = await fetch('/api/agents/update', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData)
      });
      const data = await res.json();
      if (res.ok && data.success && data.agent) {
        this.saveAgent(data.agent);
        return data.agent;
      }
    } catch (e) {
      console.warn('Update agent online failed:', e);
    }
    return agentData;
  }

  async deleteAgentOnline(id) {
    this.deleteAgent(id);
    try {
      await fetch('/api/agents/delete', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.warn('Delete agent online failed:', e);
    }
    return true;
  }

  async submitSlipOnline(slipData) {
    this.saveSlip(slipData);
    try {
      const res = await fetch('/api/slips/submit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slipData)
      });
      const data = await res.json();
      if (res.ok && data.success && data.slip) {
        return data.slip;
      }
    } catch (e) {
      console.warn('Online slip submit failed:', e);
    }
    return slipData;
  }

  async syncSlipsOnline() {
    try {
      const res = await fetch('/api/slips/sync', { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.slips)) {
        localStorage.setItem(DB_KEY_SLIPS, JSON.stringify(data.slips));
        return data.slips;
      }
    } catch (e) {
      console.warn('Sync slips online failed:', e);
    }
    return this.getSlips();
  }

  // --- Phase B: Hedging (ระบบออกตัว) ---
  getHedgeRecords() {
    const lotteryId = this.getCurrentLotteryId();
    const data = localStorage.getItem('thaiplus_hedges_' + lotteryId);
    return data ? JSON.parse(data) : [];
  }

  saveHedgeRecords(records) {
    const lotteryId = this.getCurrentLotteryId();
    localStorage.setItem('thaiplus_hedges_' + lotteryId, JSON.stringify(records));
  }

  saveHedgeRecord(hedgeData) {
    const lotteryId = this.getCurrentLotteryId();
    const records = this.getHedgeRecords();
    const newRecord = {
      id: 'HDG' + Date.now() + Math.floor(Math.random() * 1000),
      lotteryId,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ...hedgeData,
      status: 'PENDING',
      isSettled: false,
      winAmount: 0
    };
    records.push(newRecord);
    this.saveHedgeRecords(records);
    this._cloudPost('/api/hedge/save', newRecord);
    return { success: true, record: newRecord };
  }

  deleteHedgeRecord(id) {
    let records = this.getHedgeRecords();
    records = records.filter(r => r.id !== id);
    this.saveHedgeRecords(records);
    this._cloudPost('/api/hedge/delete', { id });
    return { success: true };
  }

  getHedgeSummary() {
    const records = this.getHedgeRecords();
    let totalHedgeAmount = 0;
    let totalHedgeWin = 0;
    records.forEach(r => {
      totalHedgeAmount += r.amount;
      if (r.isSettled && r.status === 'WIN') {
        totalHedgeWin += r.winAmount;
      }
    });
    return { totalHedgeAmount, totalHedgeWin };
  }

  // --- Emergency Panic Purge (ลบข้อมูลเกลี้ยง 100%) ---
  
  purgeAllData() {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('thaiplus_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith('thaiplus_')) {
        sessionStorage.removeItem(k);
      }
    }
    this.initDefaultData();
    return true;
  }

}

export default ThaiPlusDB;

// Auto-migrate and synchronize lotteries
(function() {
  const defaultPayouts = {
    '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
    '3_digits_top': { label: '3 ตัวบน', rate: 900 },
    '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
    'running': { label: 'เลขวิ่ง', rate: 4 },
    '4_digits': { label: '4 ตัว', rate: 4500 }
  };

  const defaultLotteries = [
    { id: 'thai', category: 'thai', name: '🇹🇭 หวยรัฐบาลไทย', cutoffTime: '15:30', cutoffDate: '2026-08-16', resultDate: '16 ส.ค. 69', active: true, isOpen: true, icon: '🇹🇭', payouts: { ...defaultPayouts } },
    { id: 'hanoi', category: 'international', name: '🇻🇳 หวยฮานอย', cutoffTime: '18:00', cutoffDate: '2026-08-16', resultDate: '16 ส.ค. 69', active: true, isOpen: true, icon: '🇻🇳', payouts: { ...defaultPayouts } },
    { id: 'laos', category: 'international', name: '🇱🇦 หวยลาวพัฒนา', cutoffTime: '20:00', cutoffDate: '2026-08-16', resultDate: '16 ส.ค. 69', active: true, isOpen: true, icon: '🇱🇦', payouts: { ...defaultPayouts } },
    { id: 'yeekee', category: 'yeekee', name: '🎲 หวยยี่กี', cutoffTime: '23:59', cutoffDate: '2026-08-16', resultDate: '16 ส.ค. 69', active: true, isOpen: true, icon: '🎲', payouts: { ...defaultPayouts } }
  ];

  try {
    let stored = localStorage.getItem('thaiplus_lotteries_v1');
    if (!stored) {
      stored = localStorage.getItem('tp_lotteries');
    }
    
    let list = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(list) || list.length === 0) {
      localStorage.setItem('thaiplus_lotteries_v1', JSON.stringify(defaultLotteries));
      return;
    }

    // Update missing fields
    list.forEach(lt => {
      if (!lt.category) {
        if (lt.id === 'thai') lt.category = 'thai';
        else if (lt.id === 'yeekee') lt.category = 'yeekee';
        else lt.category = 'international';
      }
      if (!lt.icon || lt.icon.includes('?') || lt.icon.includes('<small>')) {
        if (lt.id === 'thai') lt.icon = '🇹🇭';
        else if (lt.id === 'hanoi' || lt.id.startsWith('hanoi')) lt.icon = '🇻🇳';
        else if (lt.id === 'laos') lt.icon = '🇱🇦';
        else if (lt.id === 'yeekee') lt.icon = '🎲';
        else lt.icon = '🎟️';
      }
      if (!lt.resultDate) lt.resultDate = lt.cutoffDate || '2026-08-16';
    });

    localStorage.setItem('thaiplus_lotteries_v1', JSON.stringify(list));
  } catch (e) {
    localStorage.setItem('thaiplus_lotteries_v1', JSON.stringify(defaultLotteries));
  }
})();


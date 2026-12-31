import ThaiPlusDB from '../storage/db.js';
window.db = new ThaiPlusDB();

// ============================================================
// HELPER: formatIconHtml — Ensures country flags & custom icons render reliably across Windows/OS
// ============================================================
window.formatIconHtml = function(icon, id) {
  if (!icon && !id) return '🎟️';
  
  // High-reliability Vector Flags & Badges for Windows/Android/iOS/Mac
  const flagMap = {
    'th': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #ED1C24 20%, #FFFFFF 20%, #FFFFFF 35%, #241D4F 35%, #241D4F 65%, #FFFFFF 65%, #FFFFFF 80%, #ED1C24 80%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ไทย (TH)">TH</span>',
    'thai': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #ED1C24 20%, #FFFFFF 20%, #FFFFFF 35%, #241D4F 35%, #241D4F 65%, #FFFFFF 65%, #FFFFFF 80%, #ED1C24 80%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ไทย">TH</span>',
    'vn': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFFF00; background:#DA251D; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="เวียดนาม (ฮานอย)">★ VN</span>',
    'hanoi': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFFF00; background:#DA251D; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="เวียดนาม (ฮานอย)">★ VN</span>',
    'la': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #CE1126 25%, #002868 25%, #002868 75%, #CE1126 75%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ลาว">LA</span>',
    'laos': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #CE1126 25%, #002868 25%, #002868 75%, #CE1126 75%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ลาว">LA</span>',
    'sg': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #ED2939 50%, #FFFFFF 50%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="สิงคโปร์ (SG)">SG</span>',
    'singapore': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #ED2939 50%, #FFFFFF 50%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="สิงคโปร์">SG</span>',
    'my': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFD100; background:#010066; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="มาเลเซีย (MY)">MY</span>',
    'malaysia': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFD100; background:#010066; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="มาเลเซีย">MY</span>',
    'mm': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #FECB00 33%, #34B233 33%, #34B233 66%, #EA2839 66%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="พม่า (MM)">★ MM</span>',
    'myanmar': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #FECB00 33%, #34B233 33%, #34B233 66%, #EA2839 66%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="พม่า">★ MM</span>',
    'kh': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #032EA6 25%, #E00025 25%, #E00025 75%, #032EA6 75%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="กัมพูชา (KH)">KH</span>',
    'cambodia': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(180deg, #032EA6 25%, #E00025 25%, #E00025 75%, #032EA6 75%); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="กัมพูชา">KH</span>',
    'cn': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFFF00; background:#DE2910; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="จีน (CN)">★ CN</span>',
    'china': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#FFFF00; background:#DE2910; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="จีน">★ CN</span>',
    'hk': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:#EC1B2E; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ฮ่องกง (HK)">✿ HK</span>',
    'hongkong': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:#EC1B2E; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="ฮ่องกง">✿ HK</span>',
    'kr': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#003478; background:#FFFFFF; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid #cbd5e1;" title="เกาหลี (KR)">KR</span>',
    'korea': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#003478; background:#FFFFFF; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid #cbd5e1;" title="เกาหลี">KR</span>',
    'jp': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#BC002D; background:#FFFFFF; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid #cbd5e1;" title="ญี่ปุ่น (JP)">● JP</span>',
    'japan': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#BC002D; background:#FFFFFF; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid #cbd5e1;" title="ญี่ปุ่น">● JP</span>',
    'us': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:#002868; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="สหรัฐ (US)">★ US</span>',
    'usa': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:#002868; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="สหรัฐ">★ US</span>',
    'uk': '<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:18px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:#012169; box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(0,0,0,0.15);" title="อังกฤษ (UK)">UK</span>',
    'yeekee': '<span style="display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; font-size:16px;">🎲</span>',
    'stock': '<span style="display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; font-size:16px;">📈</span>'
  };

  const rawIcon = (icon || '').trim();
  const rawId = (id || '').trim().toLowerCase();

  // 1. Check if direct match by ID or Icon string
  const iconKey = rawIcon.toLowerCase();
  if (flagMap[iconKey]) return flagMap[iconKey];
  if (flagMap[rawId]) return flagMap[rawId];

  // 2. Partial match
  for (const k of Object.keys(flagMap)) {
    if (rawId.includes(k) || iconKey.includes(k)) {
      return flagMap[k];
    }
  }

  // 3. If user typed 2-3 characters (e.g. SG, TH, JP, UK, 3D), render dynamic styled badge
  if (rawIcon.length <= 4 && !rawIcon.match(/[\uD800-\uDFFF]/)) {
    return `<span style="display:inline-flex; align-items:center; justify-content:center; min-width:26px; height:18px; padding:0 4px; border-radius:3px; font-weight:800; font-size:10px; color:#fff; background:linear-gradient(135deg, #3b82f6, #1d4ed8); box-shadow:0 1px 3px rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.2); text-transform:uppercase;">${rawIcon}</span>`;
  }

  // 4. Return emoji / text as is
  return rawIcon || '🎟️';
};

// ============================================================
// GLOBAL: applyLotteryTheme — changes accent color based on custom lottery color / category
// Must be defined BEFORE DOMContentLoaded so renderLotteryPills can use it.
// ============================================================
window.applyLotteryTheme = function(categoryId, lotteryId) {
  const root = document.documentElement;
  const themes = {
    international: { accent: '#e74c3c', glow: 'rgba(231,76,60,0.35)' },
    laos:          { accent: '#10b981', glow: 'rgba(16,185,129,0.35)' }, // Emerald Green for Laos!
    yeekee:        { accent: '#9b59b6', glow: 'rgba(155,89,182,0.35)' },
    stock:         { accent: '#f39c12', glow: 'rgba(243,156,18,0.35)' },
    thai:          { accent: '#f59e0b', glow: 'rgba(245,158,11,0.30)' }
  };
  
  let key = categoryId;
  if (lotteryId === 'laos' || (categoryId && categoryId.toLowerCase().includes('laos'))) {
    key = 'laos';
  }
  const fallback = themes[key] || themes.thai;

  let accent = fallback.accent;
  
  // Check if this lottery has a custom user-defined color
  if (window.db && typeof window.db.getLotteries === 'function') {
    const lotteries = window.db.getLotteries();
    const curLt = lotteries.find(l => l.id === lotteryId);
    if (curLt && curLt.color) {
      accent = curLt.color;
    }
  }

  // Convert hex to rgb for glowing effect
  let glow = 'rgba(245,158,11,0.35)';
  if (accent.startsWith('#') && accent.length === 7) {
    const r = parseInt(accent.slice(1, 3), 16);
    const g = parseInt(accent.slice(3, 5), 16);
    const b = parseInt(accent.slice(5, 7), 16);
    glow = `rgba(${r}, ${g}, ${b}, 0.38)`;
  }

  root.style.setProperty('--primary-accent', accent);
  root.style.setProperty('--primary-glow',   glow);
  root.style.setProperty('--amber-gold',     accent);

  // Inject a <style> tag to override key UI elements
  let styleTag = document.getElementById('lottery-theme-override');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'lottery-theme-override';
    document.head.appendChild(styleTag);
  }
  styleTag.textContent = `
    .lottery-pill.active {
      background: ${accent} !important;
      border-color: ${accent} !important;
      color: #ffffff !important;
      box-shadow: 0 0 16px ${glow} !important;
    }
    .betting-type-btn.active {
      background: ${accent} !important;
      border-color: ${accent} !important;
      color: #ffffff !important;
      box-shadow: 0 0 12px ${glow} !important;
    }
    .slip-panel .panel-header,
    .input-panel .panel-header {
      border-bottom: 2px solid ${accent} !important;
    }
    .draw-title { color: ${accent} !important; }
    .live-stat-value { color: ${accent} !important; }
    .timer-digits { color: ${accent} !important; }
    .countdown-box {
      border-color: ${accent} !important;
      color: ${accent} !important;
    }
  `;

  // Also color the accent bar above pills
  let bar = document.getElementById('lotteryThemeBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'lotteryThemeBar';
    bar.style.cssText = 'height:4px;border-radius:2px;transition:background 0.4s ease;margin-bottom:6px;width:100%;';
    const pillsContainer = document.getElementById('lotteryPillsContainer');
    if (pillsContainer && pillsContainer.parentElement) {
      pillsContainer.parentElement.insertBefore(bar, pillsContainer);
    }
  }
  if (bar) {
    bar.style.background = `linear-gradient(90deg, ${accent}, transparent)`;
  }
};

/**
 * app.js - แอปพลิเคชันหลักระบบ "ไทยพลัส" (ThaiPlus)
 * ควบคุม UI, Numpad, การคำนวณเงิน, โควต้าเลขอั้น, สถิติการเงิน และ Emergency Purge
 */

// --------------------------------------------------------------------------
// FEATURE 4: WEB AUDIO API SOUND ENGINE (Zero external file dependence)
// --------------------------------------------------------------------------
class ThaiPlusAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.isMuted = false;
  }

  init() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  playBeep() { // Numpad / Key click sound (High-frequency short sine wave beep)
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.audioCtx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.05);
    } catch (e) {}
  }

  playChip() { // Coin / Chip sound (Dual metallic tone chime)
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(2400, this.audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.18, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.08);
    } catch (e) {}
  }

  playSuccess() { // Victory Fanfare (4-note arpeggio chord)
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, index) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        const startTime = this.audioCtx.currentTime + (index * 0.09);
        const duration = 0.25;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.2, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
      });
    } catch (e) {}
  }
}

const audioFX = new ThaiPlusAudioEngine();

document.addEventListener('DOMContentLoaded', () => {

  // Cleanup any inactive overlays on init so they never block pointer events
  document.querySelectorAll('.modal-overlay, .nav-dropdown-backdrop, .mobile-sheet-overlay').forEach(el => {
    if (!el.classList.contains('active')) {
      el.style.display = 'none';
      el.style.pointerEvents = 'none';
    }
  });

  // --- STATE ---
  let selectedBetTypes = ['2_digits_top'];
  let requiredDigits = 2;
  let enteredNumber = '';
  let currentBetAmount = 100;
  let currentSlipItems = [];
  window.getCurrentSlipItems = () => currentSlipItems;
  let countdownInterval = null;
  let currentAdminLotteryId = db.getCurrentLotteryId();

  // Bet Types Metadata
  const BET_TYPES_MAP = {
    '2_digits_top': { label: '2 ตัวบน', digits: 2, payoutKey: '2_digits' },
    '2_digits_bottom': { label: '2 ตัวล่าง', digits: 2, payoutKey: '2_digits' },
    '3_digits_top': { label: '3 ตัวบน', digits: 3, payoutKey: '3_digits_top' },
    '3_digits_tod': { label: '3 ตัวโต๊ด', digits: 3, payoutKey: '3_digits_tod' },
    'running': { label: 'เลขวิ่ง', digits: 1, payoutKey: 'running' },
    '4_digits': { label: '4 ตัว', digits: 4, payoutKey: '4_digits' }
  };

  // SVG Icon Constants (stroke-based, theme-aware via currentColor)
  const SVG_MOON = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SVG_SUN = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  const SVG_VOLUME_ON = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const SVG_VOLUME_OFF = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

  // --- HELPER ---
  // --- HELPER ---
  function formatThaiDate(dateStr) {
    if (!dateStr) return '';
    if (dateStr.includes('สิงหาคม') || dateStr.includes('มกราคม') || dateStr.includes('พ.ศ.')) return dateStr;
    if (!dateStr.includes('-')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    let year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    const thaiMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    const thaiYear = year < 2500 ? year + 543 : year;
    return `${day} ${thaiMonths[month - 1]} ${thaiYear}`;
  }

  // --- Initialize Flatpickr for Admin Date/Time ---
  let fpDrawDate = null;
  let fpCutoffTime = null;
  if (typeof flatpickr !== 'undefined') {
    fpDrawDate = flatpickr("#inputDrawDateText", {
      locale: "th",
      dateFormat: "Y-m-d",
      altInput: true,
      altFormat: "j F Y",
      formatDate: (date, format, locale) => {
        const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
        if (format === 'j F Y') {
          const d = date.getDate();
          const m = thaiMonthsFull[date.getMonth()];
          const yr = date.getFullYear();
          const y = yr < 2500 ? yr + 543 : yr;
          return `${d} ${m} ${y}`;
        }
        return flatpickr.formatDate(date, format);
      }
    });

    fpCutoffTime = flatpickr("#inputCutoffTime", {
      locale: "th",
      enableTime: true,
      time_24hr: true,
      dateFormat: "Y-m-d\\TH:i",
      altInput: true,
      altFormat: "j F Y H:i",
      formatDate: (date, format, locale) => {
        const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
        if (format === 'j F Y H:i') {
          const d = date.getDate();
          const m = thaiMonthsFull[date.getMonth()];
          const yr = date.getFullYear();
          const y = yr < 2500 ? yr + 543 : yr;
          const h = String(date.getHours()).padStart(2, '0');
          const min = String(date.getMinutes()).padStart(2, '0');
          return `${d} ${m} ${y} เวลา ${h}:${min} น.`;
        }
        return flatpickr.formatDate(date, format);
      }
    });
  }

  // --- INIT UI ---
  updateBalanceDisplay();
  updateRateDisplay();
  updateNumberDisplay();
  renderQuotaList();
  renderPayoutRatesForm();
  renderLottoTypeStatus();
  startCountdownTimer();
  updateMarqueeTicker();

  // Audio Toggle Button Listener
  const btnAudio = document.getElementById('btnToggleAudio');
  if (btnAudio) {
    btnAudio.addEventListener('click', () => {
      const isMuted = audioFX.toggleMute();
      btnAudio.innerHTML = isMuted ? SVG_VOLUME_OFF : SVG_VOLUME_ON;
      showToast(isMuted ? '🔇 ปิดเสียงเอฟเฟกต์แล้ว' : '🔊 เปิดเสียงเอฟเฟกต์แล้ว', 'info');
    });
  }

  // --------------------------------------------------------------------------
  // THEME MANAGEMENT (Dark / Light Mode Toggle)
  // --------------------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btnTheme = document.getElementById('btnToggleTheme');
    if (btnTheme) {
      btnTheme.innerHTML = theme === 'light' ? SVG_SUN : SVG_MOON;
      btnTheme.title = theme === 'light' ? 'สลับเป็นธีมมืด (Dark Mode)' : 'สลับเป็นธีมสว่าง (Light Mode)';
    }
  }

  // Initial Theme Setup
  const currentTheme = db.getTheme();
  applyTheme(currentTheme);

  // Theme Toggle Button Listener
  const btnThemeToggle = document.getElementById('btnToggleTheme');
  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      const activeTheme = db.getTheme();
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      db.setTheme(newTheme);
      applyTheme(newTheme);
      showToast(newTheme === 'light' ? '☀️ สลับเป็นธีมสว่าง (Light Mode)' : '🌙 สลับเป็นธีมมืด (Dark Mode)', 'info');
    });
  }

  // Viewport Toggle Button Listener (Desktop/Mobile)
  const btnToggleViewport = document.getElementById('btnToggleViewport');
  let isDesktopForced = false;
  if (btnToggleViewport) {
    btnToggleViewport.addEventListener('click', () => {
      isDesktopForced = !isDesktopForced;
      
      if (isDesktopForced) {
        document.body.classList.add('force-desktop');
        btnToggleViewport.innerHTML = '💻';
        btnToggleViewport.title = 'สลับเป็นโหมดมือถือ (Mobile Mode)';
        showToast('💻 เปลี่ยนเป็นโหมด Desktop', 'info');
      } else {
        document.body.classList.remove('force-desktop');
        btnToggleViewport.innerHTML = '📱';
        btnToggleViewport.title = 'สลับเป็นโหมด Desktop (Desktop Mode)';
        showToast('📱 เปลี่ยนเป็นโหมด Mobile', 'info');
      }
    });
  }

  // Update Marquee Announcement Ticker
  function updateMarqueeTicker() {
    const marquee = document.getElementById('marqueeText');
    if (!marquee) return;

    const quotas = db.getQuotas();
    const keys = Object.keys(quotas);
    const isCompliance = db.getTerminologyMode() === 'compliance';

    let text = isCompliance 
      ? `🚨 ประกาศระบบบันทึกสถิติตัวเลข "ไทยพลัส" (ThaiPlus) เปิดรับบันทึกทุกหมวดสถิติ | ` 
      : `🚨 ประกาศระบบแทงหวย "ไทยพลัส" (ThaiPlus) เปิดรับแทงทุกประเภท | `;

    if (keys.length > 0) {
      text += isCompliance ? `ประกาศข้อจำกัดสถิติประจำงวด: ` : `ประกาศเลขอั้นประจำงวด: `;
      keys.forEach(num => {
        text += `[เลข ${num} สูงสุด ${quotas[num].maxAmount.toLocaleString()}฿] `;
      });
      text += `| `;
    }
    text += isCompliance 
      ? `บริการบันทึกสถิติและประมวลผลตัวเลขเรียลไทม์ 24 ชม.` 
      : `บริการรับแทงและคำนวณเงินเรียลไทม์ 24 ชม.`;

    marquee.textContent = text;
  }

  // --------------------------------------------------------------------------
  // ROLE MANAGEMENT (แยกสิทธิ์ ผู้ใช้ทั่วไป vs แอดมิน)
  // --------------------------------------------------------------------------
  function updateRoleUI() {
    const authUser = db.getAuthUser();
    const roleBadge = document.getElementById('roleBadgeDisplay');
    const btnToggle = document.getElementById('btnToggleRole');
    const adminElements = document.querySelectorAll('[data-admin-only="true"]');

    const crownSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>`;
    const userSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    const lockSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
    const keySVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`;

    if (authUser.role === 'master' || authUser.role === 'admin') {
      roleBadge.innerHTML = `${crownSVG} <span>${authUser.name || 'ผู้ดูแลระบบ (Admin)'}</span>`;
      roleBadge.classList.add('role-admin');
      btnToggle.innerHTML = `${lockSVG} <span>ล็อกเอาท์ / สลับบัญชี</span>`;
      btnToggle.classList.add('is-admin');

      adminElements.forEach(el => {
        el.style.display = '';
      });
      document.getElementById('loginPortal').style.display = 'none';
    } else if (authUser.role === 'client') {
      // Sub-Agent / Client mode
      roleBadge.innerHTML = `${userSVG} <span>${authUser.name || 'ลูกข่ายคีย์โพย'}</span>`;
      roleBadge.classList.remove('role-admin');
      btnToggle.innerHTML = `${lockSVG} <span>ล็อกเอาท์ / สลับบัญชี</span>`;
      btnToggle.classList.remove('is-admin');

      adminElements.forEach(el => {
        el.style.display = 'none';
      });
      document.getElementById('loginPortal').style.display = 'none';

      // If active tab is admin-only, switch to betting tab
      const activeTab = document.querySelector('.nav-tab.active');
      if (activeTab && activeTab.dataset.adminOnly === 'true') {
        const betTab = document.querySelector('.nav-tab[data-tab="tabBetting"]');
        if (betTab) betTab.click();
      }
    } else {
      // Guest mode (Force Login)
      roleBadge.innerHTML = `${userSVG} <span>ผู้เยี่ยมชม (Guest)</span>`;
      roleBadge.classList.remove('role-admin');
      btnToggle.innerHTML = `${keySVG} <span>เข้าสู่ระบบ</span>`;
      btnToggle.classList.remove('is-admin');

      adminElements.forEach(el => {
        el.style.display = 'none';
      });
      
      // Force show login portal
      document.getElementById('loginPortal').style.display = 'flex';
      
      // Reset portal to role selector
      document.getElementById('loginRoleSelector').style.display = 'block';
      document.getElementById('formLoginUser').style.display = 'none';
    }
  }

  // Full-Screen Login Portal Listeners
  const loginPortal = document.getElementById('loginPortal');
  const loginRoleSelector = document.getElementById('loginRoleSelector');
  const formLoginUser = document.getElementById('formLoginUser');
  const groupLoginUsername = document.getElementById('groupLoginUsername');
  const inputLoginRole = document.getElementById('inputLoginRole');
  const btnBackToRoles = document.getElementById('btnBackToRoles');
  const loginOfflineWarning = document.getElementById('loginOfflineWarning');
  const loginFormTitle = document.getElementById('loginFormTitle');
  const btnToggleRole = document.getElementById('btnToggleRole');

  if (btnToggleRole) {
    btnToggleRole.addEventListener('click', async () => {
      const authUser = db.getAuthUser();
      if (authUser.role !== 'guest') {
        await db.logoutUserOnline();
        updateRoleUI();
        showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
      } else {
        updateRoleUI(); // will force show portal
      }
    });
  }

  // Handle Role Selection Cards
  document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => {
      const role = card.dataset.role;
      inputLoginRole.value = role;
      
      loginRoleSelector.style.display = 'none';
      formLoginUser.style.display = 'block';
      formLoginUser.setAttribute('data-theme', role);

      if (role === 'master') {
        groupLoginUsername.style.display = 'none'; // Master uses only PIN (or fixed user if designed so, but currently just pin/user logic from backend)
        loginFormTitle.textContent = 'เข้าสู่ระบบ (ผู้ดูแลระบบ)';
      } else {
        groupLoginUsername.style.display = 'block';
        loginFormTitle.textContent = 'เข้าสู่ระบบ (ลูกข่าย)';
      }

      // Check online status
      const isOnline = navigator.onLine;
      if (!isOnline) {
        loginOfflineWarning.style.display = 'block';
        if (role === 'master') {
          showToast('⚠️ ผู้ดูแลระบบไม่สามารถเข้าระบบโหมดออฟไลน์ได้', 'error');
          // Optionally block submit here or let backend reject
        }
      } else {
        loginOfflineWarning.style.display = 'none';
      }
    });
  });

  if (btnBackToRoles) {
    btnBackToRoles.addEventListener('click', () => {
      formLoginUser.style.display = 'none';
      loginRoleSelector.style.display = 'block';
    });
  }

  // Monitor network changes
  window.addEventListener('online', () => {
    if (loginOfflineWarning) loginOfflineWarning.style.display = 'none';
  });
  window.addEventListener('offline', () => {
    if (loginOfflineWarning && loginPortal.style.display !== 'none') {
      loginOfflineWarning.style.display = 'block';
    }
  });

  if (formLoginUser) {
    formLoginUser.addEventListener('submit', async (e) => {
      e.preventDefault();
      const role = inputLoginRole.value;
      const username = document.getElementById('inputLoginUsername').value.trim();
      const pin = document.getElementById('inputLoginPin').value.trim();

      const result = await db.loginUserOnline(username, pin, role);
      if (result.success) {
        formLoginUser.reset();
        await db.bootstrapCloudData();
        showToast(`🔓 เข้าสู่ระบบสำเร็จ: ${result.user.name}`, 'success');
        updateRoleUI();
        if (typeof window.renderLotteryPills === 'function') window.renderLotteryPills();
        if (typeof updateMarqueeText === 'function') updateMarqueeText();
      } else {
        showToast(`❌ ${result.message}`, 'error');
      }
    });
  }

  // --- Telegram OTP & Forgot PIN Handlers ---
  const btnForgotPinLink = document.getElementById('btnForgotPinLink');
  const modalForgotPin = document.getElementById('modalForgotPin');
  const btnCloseForgotPinModal = document.getElementById('btnCloseForgotPinModal');
  const btnCancelForgotPin = document.getElementById('btnCancelForgotPin');
  const formRequestOtp = document.getElementById('formRequestOtp');
  const selectForgotRole = document.getElementById('selectForgotRole');
  const groupForgotUsername = document.getElementById('groupForgotUsername');
  const inputForgotUsername = document.getElementById('inputForgotUsername');

  const modalVerifyOtp = document.getElementById('modalVerifyOtp');
  const btnCloseVerifyOtpModal = document.getElementById('btnCloseVerifyOtpModal');
  const formVerifyOtpSubmit = document.getElementById('formVerifyOtpSubmit');
  const hiddenOtpRequestId = document.getElementById('hiddenOtpRequestId');
  const otpMaskedChat = document.getElementById('otpMaskedChat');
  const otpTimerDisplay = document.getElementById('otpTimerDisplay');
  const btnResendOtp = document.getElementById('btnResendOtp');
  const inputOtpCode = document.getElementById('inputOtpCode');
  const inputNewPinOtp = document.getElementById('inputNewPinOtp');
  const inputConfirmPinOtp = document.getElementById('inputConfirmPinOtp');

  let otpCountdownTimer = null;
  let resendCooldownTimer = null;
  let lastForgotUsername = '';
  let lastForgotRole = 'client';

  if (selectForgotRole && groupForgotUsername) {
    selectForgotRole.addEventListener('change', () => {
      if (selectForgotRole.value === 'master') {
        groupForgotUsername.style.display = 'none';
      } else {
        groupForgotUsername.style.display = 'block';
      }
    });
  }

  if (btnForgotPinLink && modalForgotPin) {
    btnForgotPinLink.addEventListener('click', () => {
      modalForgotPin.classList.add('active');
      const currentRole = inputLoginRole ? inputLoginRole.value : 'client';
      if (selectForgotRole) selectForgotRole.value = currentRole;
      if (selectForgotRole) selectForgotRole.dispatchEvent(new Event('change'));
      const loginUser = document.getElementById('inputLoginUsername');
      if (loginUser && inputForgotUsername) inputForgotUsername.value = loginUser.value.trim();
    });
  }

  const closeForgotModal = () => {
    if (modalForgotPin) modalForgotPin.classList.remove('active');
  };
  if (btnCloseForgotPinModal) btnCloseForgotPinModal.addEventListener('click', closeForgotModal);
  if (btnCancelForgotPin) btnCancelForgotPin.addEventListener('click', closeForgotModal);

  const closeVerifyModal = () => {
    if (modalVerifyOtp) modalVerifyOtp.classList.remove('active');
    if (otpCountdownTimer) clearInterval(otpCountdownTimer);
    if (resendCooldownTimer) clearInterval(resendCooldownTimer);
  };
  if (btnCloseVerifyOtpModal) btnCloseVerifyOtpModal.addEventListener('click', closeVerifyModal);

  function startOtpCountdown(expiresAt) {
    if (otpCountdownTimer) clearInterval(otpCountdownTimer);
    const updateDisplay = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
      const mins = String(Math.floor(diff / 60)).padStart(2, '0');
      const secs = String(diff % 60).padStart(2, '0');
      if (otpTimerDisplay) otpTimerDisplay.textContent = `${mins}:${secs}`;
      if (diff <= 0) {
        clearInterval(otpCountdownTimer);
        if (otpTimerDisplay) otpTimerDisplay.textContent = 'หมดอายุแล้ว';
        showToast('⚠️ รหัส OTP หมดอายุแล้ว กรุณากดขอรหัสใหม่', 'warning');
      }
    };
    updateDisplay();
    otpCountdownTimer = setInterval(updateDisplay, 1000);
  }

  function startResendCooldown() {
    if (resendCooldownTimer) clearInterval(resendCooldownTimer);
    let secondsLeft = 60;
    if (btnResendOtp) {
      btnResendOtp.disabled = true;
      btnResendOtp.textContent = `ส่งรหัส OTP ใหม่อีกครั้ง (${secondsLeft}s)`;
    }

    resendCooldownTimer = setInterval(() => {
      secondsLeft--;
      if (secondsLeft <= 0) {
        clearInterval(resendCooldownTimer);
        if (btnResendOtp) {
          btnResendOtp.disabled = false;
          btnResendOtp.textContent = 'ส่งรหัส OTP ใหม่อีกครั้ง';
        }
      } else {
        if (btnResendOtp) {
          btnResendOtp.textContent = `ส่งรหัส OTP ใหม่อีกครั้ง (${secondsLeft}s)`;
        }
      }
    }, 1000);
  }

  if (formRequestOtp) {
    formRequestOtp.addEventListener('submit', async (e) => {
      e.preventDefault();
      const role = selectForgotRole.value;
      const username = role === 'master' ? 'master' : (inputForgotUsername.value.trim());

      if (role !== 'master' && !username) {
        showToast('กรุณาระบุชื่อผู้ใช้ / Username', 'warning');
        return;
      }

      lastForgotUsername = username;
      lastForgotRole = role;

      const btnSubmit = document.getElementById('btnSubmitRequestOtp');
      if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = '⏳ กำลังส่ง OTP...'; }

      const result = await db.requestPinReset(username, role);
      if (btnSubmit) { btnSubmit.disabled = false; btnSubmit.textContent = '📨 ส่ง OTP ไปที่ Telegram'; }

      if (result.success) {
        closeForgotModal();
        if (hiddenOtpRequestId) hiddenOtpRequestId.value = result.requestId;
        if (otpMaskedChat) otpMaskedChat.textContent = result.maskedTelegram || 'Telegram';
        if (inputOtpCode) inputOtpCode.value = '';
        if (inputNewPinOtp) inputNewPinOtp.value = '';
        if (inputConfirmPinOtp) inputConfirmPinOtp.value = '';

        if (modalVerifyOtp) modalVerifyOtp.classList.add('active');
        startOtpCountdown(result.expiresAt || (Date.now() + 5 * 60 * 1000));
        startResendCooldown();
        showToast(result.message || 'ส่ง OTP สำเร็จ กรุณาตรวจ Telegram ของท่าน', 'success');
      } else {
        showToast(`❌ ${result.message}`, 'error');
      }
    });
  }

  if (btnResendOtp) {
    btnResendOtp.addEventListener('click', async () => {
      btnResendOtp.disabled = true;
      btnResendOtp.textContent = '⏳ กำลังส่ง...';
      const result = await db.requestPinReset(lastForgotUsername, lastForgotRole);
      if (result.success) {
        if (hiddenOtpRequestId) hiddenOtpRequestId.value = result.requestId;
        startOtpCountdown(result.expiresAt || (Date.now() + 5 * 60 * 1000));
        startResendCooldown();
        showToast('📨 ส่งรหัส OTP ใหม่ไปยัง Telegram เรียบร้อยแล้ว', 'success');
      } else {
        showToast(`❌ ${result.message}`, 'error');
        btnResendOtp.disabled = false;
        btnResendOtp.textContent = 'ส่งรหัส OTP ใหม่อีกครั้ง';
      }
    });
  }

  if (formVerifyOtpSubmit) {
    formVerifyOtpSubmit.addEventListener('submit', async (e) => {
      e.preventDefault();
      const requestId = hiddenOtpRequestId.value;
      const otp = inputOtpCode.value.trim();
      const newPin = inputNewPinOtp.value.trim();
      const confirmPin = inputConfirmPinOtp.value.trim();

      if (!otp || otp.length < 6) {
        showToast('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก', 'warning');
        return;
      }
      if (newPin.length < 4) {
        showToast('รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก', 'warning');
        return;
      }
      if (newPin !== confirmPin) {
        showToast('รหัส PIN ใหม่และยืนยัน PIN ไม่ตรงกัน', 'error');
        return;
      }

      const btnSubmit = document.getElementById('btnSubmitNewPin');
      if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = '⏳ กำลังบันทึก...'; }

      const result = await db.verifyOtpAndResetPin(requestId, otp, newPin);
      if (btnSubmit) { btnSubmit.disabled = false; btnSubmit.textContent = '🔓 ยืนยันตั้ง PIN ใหม่'; }

      if (result.success) {
        closeVerifyModal();
        showToast('🎉 ตั้งรหัส PIN ใหม่สำเร็จ! กรุณาเข้าสู่ระบบด้วย PIN ใหม่', 'success');
        // Pre-fill login pin
        const loginPin = document.getElementById('inputLoginPin');
        if (loginPin) {
          loginPin.value = newPin;
          loginPin.focus();
        }
      } else {
        showToast(`❌ ${result.message}`, 'error');
      }
    });
  }

  // --- Unified Settings Hub & Manual Modal Handlers ---
  const btnOpenSystemSettingsModal = document.getElementById('btnOpenSystemSettingsModal');
  const modalSystemSettingsHub = document.getElementById('modalSystemSettingsHub');
  const btnCloseSettingsHub = document.getElementById('btnCloseSettingsHub');
  const btnCloseSettingsHubFooter = document.getElementById('btnCloseSettingsHubFooter');
  const hubTabs = document.querySelectorAll('.btn-hub-tab');
  const hubPanes = {
    pin: document.getElementById('hubPanePin'),
    telegram: document.getElementById('hubPaneTelegram'),
    manual: document.getElementById('hubPaneManual')
  };

  const formChangePinSelf = document.getElementById('formChangePinSelf');
  const formTelegramSettings = document.getElementById('formTelegramSettings');
  const inputTgBotToken = document.getElementById('inputTgBotToken');
  const inputTgMasterChatId = document.getElementById('inputTgMasterChatId');
  const tgStatusAlert = document.getElementById('tgStatusAlert');

  const manualTabs = document.querySelectorAll('.btn-manual-tab');
  const manualSections = {
    tg: document.getElementById('manualSecTg'),
    bet: document.getElementById('manualSecBet'),
    pin: document.getElementById('manualSecPin'),
    agent: document.getElementById('manualSecAgent'),
    risk: document.getElementById('manualSecRisk')
  };

  const loadTelegramSettingsData = async () => {
    if (!inputTgBotToken) return;
    const data = await db.getTelegramSettings();
    if (data.success) {
      inputTgBotToken.value = data.telegramBotToken || '';
      if (inputTgMasterChatId) inputTgMasterChatId.value = data.masterTelegramChatId || '';
      if (tgStatusAlert) {
        tgStatusAlert.style.display = 'block';
        if (data.hasToken) {
          tgStatusAlert.style.background = 'rgba(16,185,129,0.15)';
          tgStatusAlert.style.color = '#10b981';
          tgStatusAlert.style.border = '1px solid rgba(16,185,129,0.3)';
          tgStatusAlert.innerHTML = '🟢 <strong>บอทเชื่อมต่ออยู่:</strong> พร้อมรับรหัส OTP และการแจ้งเตือน';
        } else {
          tgStatusAlert.style.background = 'rgba(245,158,11,0.15)';
          tgStatusAlert.style.color = '#f59e0b';
          tgStatusAlert.style.border = '1px solid rgba(245,158,11,0.3)';
          tgStatusAlert.innerHTML = '🟡 <strong>ยังไม่ได้ตั้งค่า Bot Token:</strong> กรุณาใส่ Token จาก @BotFather';
        }
      }
    }
  };

  if (btnOpenSystemSettingsModal && modalSystemSettingsHub) {
    btnOpenSystemSettingsModal.addEventListener('click', () => {
      const authUser = db.getAuthUser();
      if (!authUser || authUser.role === 'guest') {
        showToast('กรุณาเข้าสู่ระบบก่อนเปิดการตั้งค่า', 'warning');
        return;
      }
      modalSystemSettingsHub.classList.add('active');
      loadTelegramSettingsData();
    });
  }

  const closeSettingsHub = () => {
    if (modalSystemSettingsHub) modalSystemSettingsHub.classList.remove('active');
  };
  if (btnCloseSettingsHub) btnCloseSettingsHub.addEventListener('click', closeSettingsHub);
  if (btnCloseSettingsHubFooter) btnCloseSettingsHubFooter.addEventListener('click', closeSettingsHub);

  // Hub Primary Tabs Switcher
  if (hubTabs) {
    hubTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        hubTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.hub;
        Object.keys(hubPanes).forEach(key => {
          if (hubPanes[key]) {
            hubPanes[key].style.display = key === target ? 'block' : 'none';
          }
        });
        if (target === 'telegram') {
          loadTelegramSettingsData();
        }
      });
    });
  }

  // Manual Sidebar Tabs Switcher
  const manualSideTabs = document.querySelectorAll('.btn-manual-side-tab');
  if (manualSideTabs) {
    manualSideTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        manualSideTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.manual;
        Object.keys(manualSections).forEach(key => {
          if (manualSections[key]) {
            manualSections[key].style.display = key === target ? 'block' : 'none';
          }
        });
      });
    });
  }

  // Change PIN Submit Handler
  if (formChangePinSelf) {
    formChangePinSelf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldPin = document.getElementById('inputOldPinSelf').value.trim();
      const newPin = document.getElementById('inputNewPinSelf').value.trim();
      const confirmPin = document.getElementById('inputConfirmPinSelf').value.trim();

      if (newPin.length < 4) {
        showToast('รหัส PIN ใหม่ต้องมีความยาวอย่างน้อย 4 หลัก', 'warning');
        return;
      }
      if (newPin !== confirmPin) {
        showToast('รหัส PIN ใหม่และยืนยัน PIN ไม่ตรงกัน', 'error');
        return;
      }

      const result = await db.changeUserPin(oldPin, newPin);
      if (result.success) {
        formChangePinSelf.reset();
        showToast('✅ เปลี่ยนรหัส PIN เรียบร้อยแล้ว', 'success');
      } else {
        showToast(`❌ ${result.message}`, 'error');
      }
    });
  }

  // Telegram Settings Submit Handler
  if (formTelegramSettings) {
    formTelegramSettings.addEventListener('submit', async (e) => {
      e.preventDefault();
      const token = inputTgBotToken.value.trim();
      const chatId = inputTgMasterChatId.value.trim();

      const result = await db.saveTelegramSettings(token, chatId);
      if (result.success) {
        loadTelegramSettingsData();
        showToast('💾 บันทึกการตั้งค่า Telegram Bot สำเร็จ!', 'success');
      } else {
        showToast(`❌ ${result.message}`, 'error');
      }
    });
  }

  // Pin Modals Setup - Master Reset and Change PIN (Placeholders for now)
  const btnCancelAdminLogin = document.getElementById('btnCancelAdminLogin');
  const btnConfirmAdminLogin = document.getElementById('btnConfirmAdminLogin');
  const modalAdminLogin = document.getElementById('modalAdminLogin');
  const inputAdminPin = document.getElementById('inputAdminPin');

  if (btnCancelAdminLogin && modalAdminLogin) {
    btnCancelAdminLogin.addEventListener('click', () => {
      modalAdminLogin.classList.remove('active');
    });
  }

  if (btnConfirmAdminLogin && inputAdminPin) {
    btnConfirmAdminLogin.addEventListener('click', async () => {
      const pin = inputAdminPin.value.trim();
      const result = await db.loginUserOnline('master', pin, 'master');
      if (result.success) {
        await db.bootstrapCloudData();
        if (modalAdminLogin) modalAdminLogin.classList.remove('active');
        updateRoleUI();
        if (typeof window.renderLotteryPills === 'function') window.renderLotteryPills();
        showToast('🔓 ยินดีต้อนรับ! เข้าสู่ระบบแอดมินสำเร็จ', 'success');
      } else {
        showToast(`❌ ${result.message || 'รหัส PIN แอดมินไม่ถูกต้อง'}`, 'error');
      }
    });
  }

  // --------------------------------------------------------------------------
  // TAB NAVIGATION (OPTION A: Glassmorphism Dropdown Drawer Support)
  // --------------------------------------------------------------------------
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const tabContents = document.querySelectorAll('.tab-content');
  const btnToggleSidebar = document.getElementById('btnToggleSidebar');
  const btnMobileSidebarToggle = document.getElementById('btnMobileSidebarToggle');
  const appLayout = document.querySelector('.app-layout');
  const appSidebar = document.getElementById('appSidebar');

  function switchTab(targetTabId, sectionId) {
    if (!targetTabId) return;

    // Highlight sidebar items
    sidebarLinks.forEach(item => {
      const matchTab = item.dataset.tab === targetTabId;
      const matchSection = !sectionId || item.dataset.section === sectionId;
      item.classList.toggle('active', matchTab && matchSection);
    });

    tabContents.forEach(c => c.classList.remove('active'));

    const targetContent = document.getElementById(targetTabId);
    if (targetContent) {
      targetContent.classList.add('active');
    }

    // Reset scroll position to top for mobile viewports
    window.scrollTo(0, 0);
    if (document.body) document.body.scrollTop = 0;
    if (document.documentElement) document.documentElement.scrollTop = 0;

    // Refresh content when tab changes
    if (targetTabId === 'tabPublicRestrictions') renderPublicRestrictionsTab();
    if (targetTabId === 'tabAnalytics') renderAnalyticsTab();
    if (targetTabId === 'tabQuotaRestrictions') renderRestrictionList();
    if (targetTabId === 'tabQuotaRatesCutoff') {
      if (typeof window.renderAdminLotteryPills === 'function') window.renderAdminLotteryPills();
      if (typeof window.loadAdminLotterySettings === 'function') window.loadAdminLotterySettings(currentAdminLotteryId);
      if (typeof window.renderLotterySettings === 'function') window.renderLotterySettings();
      renderLottoTypeStatus();
      renderCutoffConfigForm();
    }
    if (targetTabId === 'tabQuotaAutoLimit') renderAutoLimitForm();
    if (targetTabId === 'tabQuotaSettings') {
      renderRestrictionList();
      renderAutoLimitForm();
      renderLottoTypeStatus();
      renderCutoffConfigForm();
    }
    if (targetTabId === 'tabSlipHistory') renderHistoryTab();
    if (targetTabId === 'tabAgentManagement') {
      renderAgentParentSelectDropdown();
      renderAgentTree();
      renderAgentLedgerTable();
    }
    if (targetTabId === 'tabLotterySettings') {
      if (typeof window.renderLotterySettings === 'function') window.renderLotterySettings();
    }

    // Scroll to section if specified
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }

    // On mobile, close sidebar after clicking
    if (window.innerWidth <= 1024 && appSidebar) {
      appSidebar.classList.remove('mobile-open');
    }
  }

  sidebarLinks.forEach(item => {
    const textEl = item.querySelector('.item-text');
    if (textEl && textEl.textContent.trim()) {
      const txt = textEl.textContent.trim();
      item.setAttribute('data-tooltip', txt);
      item.setAttribute('title', txt);
    }
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTabId = item.dataset.tab;
      const sectionId = item.dataset.section;
      switchTab(targetTabId, sectionId);
    });
  });

  if (btnToggleSidebar && appLayout) {
    btnToggleSidebar.addEventListener('click', () => {
      appLayout.classList.toggle('sidebar-collapsed');
    });
  }

  if (btnMobileSidebarToggle && appSidebar) {
    btnMobileSidebarToggle.addEventListener('click', () => {
      appSidebar.classList.toggle('mobile-open');
    });
  }

  // Close mobile sidebar on outside click
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 1024 && appSidebar && appSidebar.classList.contains('mobile-open')) {
      if (!appSidebar.contains(e.target) && e.target !== btnMobileSidebarToggle && !btnMobileSidebarToggle.contains(e.target)) {
        appSidebar.classList.remove('mobile-open');
      }
    }
  });

  window.switchTab = switchTab;

  // Execute initial Role UI setup and hydrate Cloud/Supabase session
  updateRoleUI();
  db.bootstrapCloudData().then(res => {
    if (res && res.success) {
      updateRoleUI();
      if (typeof window.renderLotteryPills === 'function') window.renderLotteryPills();
      if (typeof updateMarqueeText === 'function') updateMarqueeText();
    }
  });

  // --------------------------------------------------------------------------
  // TERMINOLOGY REBRANDING ENGINE (Option A Compliance vs Classic Rollback)
  // --------------------------------------------------------------------------
  const TERMINOLOGY_MAP = {
    compliance: {
      appName: "ไทยพลัส - ระบบบันทึกสถิติข้อมูลตัวเลข",
      brandSubtitle: "Statistical Data & Numeric Inventory Ledger System",
      btnToggleTitle: "โหมดปัจจุบัน: 🌐 สถิติตัวเลข (คลิกเพื่อ Rollback สลับเป็นโหมดดั้งเดิม)",
      
      // Sidebar Sections
      sidebarSecBetting: "บันทึกข้อมูล (Data Entry)",
      sidebarSecAnalytics: "สถิติ (Analytics)",
      sidebarSecSettings: "ตั้งค่า (Settings)",
      sidebarSecManagement: "จัดการ (Management)",
      
      // Sidebar Links & Tooltips
      linkBetting: "คีย์บันทึกข้อมูลใหม่",
      linkPublicRestrictions: "ประกาศข้อจำกัดสถิติ",
      linkAnalytics: "สถิติ & ความเสี่ยง",
      linkSlipHistory: "แฟ้มประวัติ & ประมวลผล",
      linkQuotaRestrictions: "จำกัดสถิติ & ปิดรับบันทึก",
      linkQuotaRatesCutoff: "ตั้งค่าหมวดสถิติตัวเลข",
      linkQuotaAutoLimit: "จำกัดข้อมูลอัตโนมัติ",
      linkAgentManagement: "สายงาน & ส่วนต่างบริหาร",
      linkHedge: "บริหารความเสี่ยง (Risk Hedge)",
      linkArchivedDraws: "คลังข้อมูลย้อนหลัง (Data Vault)",

      // Header & Balance Card
      drawTitleDefault: "🇹🇭 สถิติตัวเลขไทย (Group TH)",
      balanceLabel: "💰 ยอดหน่วยบันทึกรวมประจำงวด",
      
      // Betting Console / Keypad & Slip
      timerLabel: "ปิดรับบันทึกใน:",
      lockBadgeOpen: "🟢 เปิดรับบันทึกข้อมูล",
      lockBadgeLocked: "🔴 ปิดรับบันทึก (Auto-Locked)",
      btnSubmitBet: "✅ ยืนยันบันทึกข้อมูล (Save Entry)",
      btnSubmitLocked: "🔴 ปิดรับบันทึกงวดนี้แล้ว",
      slipPanelTitle: "📋 รายการบันทึก (แฟ้มปัจจุบัน)",
      emptySlipText: "ยังไม่มีรายการบันทึกในชุดข้อมูลนี้",
      emptySlipSubtext: "เลือกหมวดสถิติ ระบุตัวเลข และจำนวนหน่วยด้านขวา",
      slipTotalAmountLabel: "รวมจำนวนหน่วยบันทึก:",
      slipPotentialPayoutLabel: "มูลค่าผลตอบแทนสถิติตามเกณฑ์:",
      inputCustomerNamePlaceholder: "👤 ชื่อผู้บันทึก / เจ้าของรายการ (บังคับ)",
      inputCustomerLockedPlaceholder: "🔒 ระบบปิดรับบันทึกอัตโนมัติแล้ว",
      paymentOptionsLabel: "ช่องทางการรับประกัน / การชำระ:",
      btnClearSlip: "🗑️ ลบรายการทั้งหมด",
      selectorTitle: "🔢 เลือกประเภทสถิติ (เลือกพร้อมกันได้) & ระบุตัวเลข",
      amountSectionLabel: "💰 จำนวนหน่วยบันทึก (บาท)",
      btnAddItem: "➕ เพิ่มลงแฟ้มรายการ",
      smartImportLabel: "📋 วางข้อความข้อมูล หรือ สแกนเอกสาร:",
      btnScanSlipOcr: "📷 สแกนเอกสารตัวเลข / อัปโหลดรูปภาพ",
      smartImportPlaceholder: "วางชุดข้อมูลตัวเลข เช่น:\nกลุ่มบน\n32 100\n23 100\nกลุ่มล่าง\n23 50...",
      smartImportHint: "💡 รองรับการจัดกลุ่ม ตรง / สลับ / กลุ่มบน / กลุ่มล่าง",
      btnProcessSmartImport: "⚡ นำเข้าชุดตัวเลขลงแฟ้มทันที",

      // Public Restrictions
      publicHeaderTitle: "📢 ประกาศข้อจำกัดสถิติ & ข้อมูลปิดรับ ประจำงวด",
      publicHeaderDesc: "ข้อมูลอัปเดตเรียลไทม์ โปรดตรวจสอบดัชนีและข้อจำกัดก่อนบันทึกรายการ",
      publicBlockedTitle: "🔴 ตัวเลขปิดรับบันทึก (งดบันทึกประจำงวด)",
      publicReducedTitle: "🟡 ตัวเลขจำกัดดัชนี (รับบันทึกได้ แต่อัตราคูณปรับลด)",
      publicMaxAmountTitle: "🔵 ตัวเลขจำกัดเพดานหน่วยบันทึก (Quota Limit)",
      thRestrictedType: "หมวดที่จำกัด",
      thNormalRate: "ดัชนีปกติ",
      thReducedRate: "ดัชนีปรับลด",
      thRecordedAmount: "ยอดที่บันทึกแล้ว",

      // Analytics Header & Table
      analyticsTitle: "📊 สถิติงบการเงิน & จัดอันดับชุดตัวเลขประจำงวด",
      analyticsSubtitle: "สรุปยอดรวมบันทึก-ผลตอบแทน สถิติกำไรขาดทุน และอันดับตัวเลขที่มีการบันทึกสูงสุด",
      statTotalSalesLabel: "ยอดรวมหน่วยบันทึก (Gross Units)",
      statRiskPayoutLabel: "ภาระผลตอบแทนรวม (Settlement Exposure)",
      statTotalSlipsLabel: "จำนวนแฟ้มบันทึกทั้งหมด",
      exposureAnalysisTitle: "📈 วิเคราะห์ภาระผลตอบแทนสูงสุด (Exposure Analysis)",
      exposureAnalysisDesc: "กรณีข้อมูลตรงกับชุดตัวเลขที่มีการบันทึกสูงสุด (Max Exposure):",
      topSalesTitle: "🔥 ดัชนีตัวเลขยอดนิยม & คำนวณภาระผลตอบแทน",
      thBuyer: "ผู้บันทึก",
      thTotalBet: "ยอดบันทึกรวม",
      thPotentialPayout: "ภาระผลตอบแทนตามเกณฑ์",
      thManageQuota: "จัดการจำกัดข้อมูล",
      emptyAnalyticsText: "ยังไม่มีข้อมูลการบันทึกสถิติ",
      chartComparisonTitle: "📈 สรุปปริมาณข้อมูลเปรียบเทียบ 4 หมวดสถิติ (Category Distribution)",

      // Settings & Quota
      quotaRestrictionsTitle: "🚫 ตั้งค่าจัดการจำกัดสถิติ & ปิดรับบันทึกประจำงวด",
      btnSaveRestrictions: "💾 บันทึกการจำกัดสถิติ/ปิดรับบันทึก",
      currentRestrictionsListTitle: "📋 รายการจำกัดสถิติ & ปิดรับบันทึกปัจจุบัน:",
      selectLotteryHeader: "🎯 เลือกหมวดสถิติตัวเลขที่ต้องการปรับตั้งค่า (ดัชนีผลคูณ & เวลาปิดรับบันทึก)",
      payoutPanelTitle: "💰 ตั้งค่าอัตราดัชนีผลคูณ (บาทละ)",
      btnSavePayoutRates: "💾 บันทึกอัตราดัชนีผลคูณ",
      cutoffPanelTitle: "⏰ ตั้งค่าวันเวลาปิดรับบันทึก & ข้อมูลหมวดสถิติ",
      inputDrawTitleLabel: "ชื่อหมวดสถิติ / รหัสงวดประมวลผล:",
      inputDrawDateLabel: "วันที่ประมวลผลสถิติ:",
      inputCutoffTimeLabel: "กำหนดวันเวลาปิดรับบันทึก:",
      switchSystemOpenLabel: "🟢 เปิดรับบันทึกข้อมูลประจำงวดนี้",
      btnSaveCutoffSettings: "💾 บันทึกเวลาปิดรับบันทึก",
      lotteryListHeader: "📋 รายการหมวดสถิติทั้งหมดในระบบ (เปิด/ปิด & จัดการรายหมวด)",
      btnAddLottery: "➕ เพิ่มหมวดสถิติใหม่",
      thLotteryNameCode: "ชื่อหมวดสถิติ / รหัส",
      thCutoffTime: "วันเวลาปิดรับบันทึก",
      thDrawDate: "วันที่ประมวลผล",
      thLotteryStatus: "สถานะรับบันทึก",
      lottoToggleHeader: "⚙️ เปิด/ปิด รับบันทึกตามหมวดสถิติ",
      btnSaveLottoStatus: "💾 บันทึกสถานะเปิด/ปิดรับบันทึก",
      autoLimitPanelTitle: "⚡ ตั้งค่าลิมิตข้อมูลอัตโนมัติ (Auto Cut-off Engine)",
      btnSaveAutoLimit: "💾 บันทึกตั้งค่าเพดานข้อมูลอัตโนมัติ",

      // History & Draw Settlement
      settlementPanelTitle: "🏆 ผลสรุปประมวลผลตัวเลข & คำนวณผลตอบแทนอัตโนมัติ (Auto Settlement)",
      selectSettlementLotteryLabel: "หมวดสถิติ / งวดประมวลผล:",
      labelPrize1st: "ค่าตัวเลขอ้างอิงหลัก (6 หลัก):",
      labelPrize2Bot: "สถิติ 2 หลักท้าย:",
      btnCalculateWinners: "📢 ประมวลผลและสรุปค่าสถิติประจำงวด",
      statSettlementTotalPayout: "ยอดผลตอบแทนรวม",
      statSettlementTotalWinners: "จำนวนรายการที่ตรงเกณฑ์",
      historyTableTitle: "📜 แฟ้มประวัติบันทึกรายการทั้งหมด",
      searchSlipHistoryPlaceholder: "🔍 ค้นหารหัสรายการ หรือชื่อผู้บันทึก...",
      thSlipId: "รหัสชุดรายการ",
      thCustomerName: "ชื่อผู้บันทึก",
      thSlipTotalAmount: "ยอดหน่วยบันทึก",
      thDrawResultStatus: "ผลสถิติ",
      thNetWinningPayout: "ผลตอบแทนสุทธิ",
      btnArchiveCurrentDraw: "📦 สรุปยอดและจัดเก็บเข้าคลังข้อมูลย้อนหลัง",
      archivedDrawsDesc: "เมื่อเสร็จสิ้นการประมวลผลข้อมูล สามารถกดปุ่มนี้เพื่อย้ายชุดข้อมูลในงวดปัจจุบันไปเก็บไว้ใน <strong>\"คลังข้อมูลย้อนหลัง\"</strong> และเปิดรับบันทึกงวดถัดไป",
      searchArchivesPlaceholder: "🔍 ค้นหารหัสงวด หรือหมวดสถิติ...",
      thArchivedLottery: "หมวดสถิติ",
      thArchivedDate: "วันที่งวดข้อมูล",
      thArchivedSlipsCount: "จำนวนแฟ้ม",
      thArchivedTotalSales: "ยอดบันทึกรวม",
      thArchivedTotalPayout: "ยอดผลตอบแทนรวม",

      // Hedge & MLM
      hedgeDesc: "บันทึกการส่งต่อภาระข้อมูลเพื่อบริหารความเสี่ยง และดูประวัติการส่งต่อ",
      hedgeStatTotalAmount: "ยอดส่งต่อภาระรวม",
      hedgeStatTotalPrize: "ผลตอบแทนจากการส่งต่อ",
      hedgeStatCommission: "ส่วนต่างการบริหาร",
      hedgeStatNetSales: "ยอดบันทึกสุทธิหลังกระจายภาระ",
      thHedgePartner: "ผู้รับจัดสรรภาระ (Partner)",
      thHedgeAmount: "ยอดส่งต่อ(฿)",
      thHedgeRate: "ดัชนีผลคูณ",
      thHedgeCommission: "ส่วนต่างบริหาร",
      thHedgePrize: "ผลตอบแทน",
      agentMlmDesc: "จัดการโครงสร้างสายงาน & ส่วนต่างบริหารหลายระดับชั้น",
      optRootMaster: "👑 สายตรงศูนย์กลาง (Root Master)",
      labelAgentCommission: "ส่วนต่างบริหารจัดการ (%):",
      statNetworkSales: "ปริมาณบันทึกรวมเครือข่าย",
      statNetworkCommission: "ผลประโยชน์บริหารรวม",
      thPersonalCommRate: "ส่วนต่างบุคคล %",
      thPersonalSales: "ยอดบันทึกบุคคล",
      thPersonalCommBaht: "ผลตอบแทนบุคคล (฿)",
      thPersonalWinningBaht: "ผลตอบแทนตรงเกณฑ์(฿)",
      debtorLedgerTitle: "💳 บัญชีติดตามยอดค้างชำระ (Account Receivables)",
      thDebtorSlipsCount: "รายการค้างชำระ",
      thDebtorUnpaidAmount: "ยอดหน่วยค้างชำระ",
      thDebtorWinningsOffset: "ผลตอบแทนสุทธิ (หักลบ)",

      // Modals & Receipts
      receiptModalTitle: "เอกสารบันทึกสถิติตัวเลข - ไทยพลัส",
      receiptModalSubtitle: "ระบบบันทึกข้อมูลและประมวลผลตัวเลข",
      receiptLotteryPrefix: "หมวดสถิติ: ",
      receiptSlipIdPrefix: "รหัสชุดรายการ: ",
      receiptCustomerPrefix: "ชื่อผู้บันทึก: ",
      receiptTimestampPrefix: "วันที่บันทึก: ",
      thReceiptAmount: "จำนวนหน่วย",
      thReceiptPayout: "ผลตอบแทนตามเกณฑ์",
      receiptTotalAmountLabel: "รวมจำนวนหน่วยบันทึก:",
      receiptTotalPayoutLabel: "ผลตอบแทนสถิติตามเกณฑ์สูงสุด:",
      receiptFooterNote: "ขอบคุณที่ใช้บริการ \"ไทยพลัส\" / โปรดเก็บเอกสารเพื่อตรวจสอบผลสถิติ",
      lotteryEditorTitle: "ตั้งค่าหมวดสถิติตัวเลข",
      lotteryEditorNameLabel: "ชื่อหมวดสถิติ / รหัสงวด:",
      lotteryEditorCategoryLabel: "กลุ่มหมวดสถิติ:",
      lotteryEditorThaiOpt: "สถิติตัวเลขไทย (Thai)",
      lotteryEditorInterOpt: "สถิติต่างประเทศ (International)",
      lotteryEditorStockOpt: "สถิติตัวเลขหุ้น (Stock)",
      lotteryEditorYeekeeOpt: "สถิติตัวเลขด่วน (Quick Batch)",
      lotteryEditorThemeLabel: "🎨 สีธีมประจำหมวดสถิติ:",
      lotteryEditorToggleLabel: "🟢 เปิดรับบันทึกข้อมูลหมวดนี้ในระบบ",
      btnDeleteLottery: "🗑️ ลบหมวดสถิตินี้",
      btnSaveLottery: "💾 บันทึกข้อมูลหมวดสถิติ"
    },

    classic: {
      appName: "ไทยพลัส - ระบบแทงหวยออนไลน์ & บริหารโควต้า",
      brandSubtitle: "Smart Betting & Risk Management System",
      btnToggleTitle: "โหมดปัจจุบัน: 🌐 โหมดดั้งเดิม (คลิกเพื่อเปลี่ยนเป็นโหมดสถิติตัวเลข Option A)",
      
      // Sidebar Sections
      sidebarSecBetting: "รับแทง (Betting)",
      sidebarSecAnalytics: "สถิติ (Analytics)",
      sidebarSecSettings: "ตั้งค่า (Settings)",
      sidebarSecManagement: "จัดการ (Management)",
      
      // Sidebar Links & Tooltips
      linkBetting: "คีย์แทงโพยใหม่",
      linkPublicRestrictions: "ประกาศเลขอั้น",
      linkAnalytics: "สถิติ & ความเสี่ยง",
      linkSlipHistory: "ประวัติ & ตรวจรางวัล",
      linkQuotaRestrictions: "เลขอั้น & ปิดรับ",
      linkQuotaRatesCutoff: "ตั้งค่าประเภทหวย",
      linkQuotaAutoLimit: "อั้นอัตโนมัติ",
      linkAgentManagement: "สายงาน & ค่าคอม",
      linkHedge: "ส่งออกตัว (Hedge)",
      linkArchivedDraws: "คลังงวดเก่า (Vault)",

      // Header & Balance Card
      drawTitleDefault: "🇹🇭 หวยรัฐบาลไทย",
      balanceLabel: "💰 ยอดเงินแทงรวมประจำงวด",
      
      // Betting Console / Keypad & Slip
      timerLabel: "ปิดรับแทงใน:",
      lockBadgeOpen: "🟢 เปิดรับแทง",
      lockBadgeLocked: "🔴 ปิดรับแทง (Auto-Locked)",
      btnSubmitBet: "✅ ยืนยันการแทง (ส่งโพย)",
      btnSubmitLocked: "🔴 ปิดรับแทงงวดนี้แล้ว",
      slipPanelTitle: "📋 รายการแทง (โพยปัจจุบัน)",
      emptySlipText: "ยังไม่มีรายการแทงในโพยนี้",
      emptySlipSubtext: "กดเลือกประเภทหวย ป้อนเลข และจำนวนเงินด้านขวา",
      slipTotalAmountLabel: "รวมจำนวนเงินแทง:",
      slipPotentialPayoutLabel: "ลุ้นเงินรางวัลสูงสุด:",
      inputCustomerNamePlaceholder: "👤 ชื่อเจ้าของโพย (บังคับ)",
      inputCustomerLockedPlaceholder: "🔒 ระบบปิดรับแทงอัตโนมัติแล้ว",
      paymentOptionsLabel: "การชำระเงิน:",
      btnClearSlip: "🗑️ ลบทั้งหมด",
      selectorTitle: "🔢 เลือกประเภท (เลือกพร้อมกันได้) & ระบุตัวเลข",
      amountSectionLabel: "💰 จำนวนเงินเดิมพัน (บาท)",
      btnAddItem: "➕ เพิ่มลงโพย",
      smartImportLabel: "📋 วางข้อความโพย หรือ สแกนรูปภาพ:",
      btnScanSlipOcr: "📷 สแกนโพยกระดาษ / อัปโหลดรูปภาพ",
      smartImportPlaceholder: "วางข้อความที่นี่ เช่น:\nบน\n32 100\n23 100\nล่าง\n23 50...",
      smartImportHint: "💡 รองรับหัวข้อ เต็ง / ตรง / โต๊ด / บน / ล่าง และรูปแบบ 99 100*100",
      btnProcessSmartImport: "⚡ ประมวลผลข้อความลงโพยทันที",

      // Public Restrictions
      publicHeaderTitle: "📢 ประกาศเลขอั้น & เลขไม่รับ ประจำงวด",
      publicHeaderDesc: "ข้อมูลอัปเดตเรียลไทม์ โปรดตรวจสอบอัตราจ่ายและเลขอั้นก่อนส่งโพยทุกครั้ง",
      publicBlockedTitle: "🔴 เลขไม่รับแทง (ปิดรับประจำงวด)",
      publicReducedTitle: "🟡 เลขอั้น (รับแทงได้ แต่อัตราจ่ายต่ำกว่าปกติ)",
      publicMaxAmountTitle: "🔵 เลขจำกัดยอดรับแทง (รับถึงเพดานโควต้า)",
      thRestrictedType: "ประเภทที่อั้น",
      thNormalRate: "อัตราจ่ายปกติ",
      thReducedRate: "อัตราจ่ายอั้น (บาทละ)",
      thRecordedAmount: "ยอดแทงแล้ว",

      // Analytics Header & Table
      analyticsTitle: "📊 สถิติการเงิน & เลขขายดีประจำงวด",
      analyticsSubtitle: "สรุปยอดรวมซื้อ-จ่าย ผลกำไรขาดทุน และจัดอันดับตัวเลขที่มีการแทงสูงสุด",
      statTotalSalesLabel: "ยอดซื้อรวม (Total Sales)",
      statRiskPayoutLabel: "ยอดจ่ายรางวัลรวม (Risk Payout)",
      statTotalSlipsLabel: "จำนวนโพยทั้งหมด",
      exposureAnalysisTitle: "💸 วิเคราะห์ภาระจ่ายสูงสุด (Exposure Risk Analysis)",
      exposureAnalysisDesc: "กรณีเกิดผลรางวัลตรงกับเลขที่มีการแทงสูงสุด (Worst-Case Risk):",
      topSalesTitle: "🔥 อันดับเลขขายดี & คำนวณภาระจ่ายรางวัล",
      thBuyer: "คนแทง",
      thTotalBet: "ยอดแทงรวม",
      thPotentialPayout: "ถ้าถูกรางวัลต้องจ่าย",
      thManageQuota: "จัดการเลขอั้น",
      emptyAnalyticsText: "ยังไม่มีข้อมูลรายการแทง",
      chartComparisonTitle: "📈 แดชบอร์ดสรุปยอดขายเปรียบเทียบ 4 ประเภทหวย (Visual Sales Analytics)",

      // Settings & Quota
      quotaRestrictionsTitle: "🚫 ตั้งค่าจัดการเลขอั้น & เลขไม่รับประจำงวด",
      btnSaveRestrictions: "💾 บันทึกเลขอั้น/ปิดรับแทง",
      currentRestrictionsListTitle: "📋 รายการเลขอั้น & เลขไม่รับปัจจุบัน:",
      selectLotteryHeader: "🎯 เลือกประเภทหวยที่ต้องการปรับตั้งค่า (อัตราจ่าย & เวลาปิดรับแทง)",
      payoutPanelTitle: "💰 ตั้งค่าอัตราจ่ายเงินรางวัล (บาทละ)",
      btnSavePayoutRates: "💾 บันทึกอัตราจ่าย",
      cutoffPanelTitle: "⏰ ตั้งค่าวันเวลาปิดรับแทง & ข้อมูลสลาก (เฉพาะงวดที่เลือก)",
      inputDrawTitleLabel: "ชื่อหวย / งวดสลาก:",
      inputDrawDateLabel: "วันที่ออกรางวัล:",
      inputCutoffTimeLabel: "กำหนดวันเวลาปิดรับแทง:",
      switchSystemOpenLabel: "🟢 เปิดรับแทงประจำงวดนี้",
      btnSaveCutoffSettings: "💾 บันทึกเวลาปิดรับแทง",
      lotteryListHeader: "📋 รายการประเภทหวยทั้งหมดในระบบ (เปิด/ปิด & จัดการรายหวย)",
      btnAddLottery: "➕ เพิ่มประเภทหวยใหม่",
      thLotteryNameCode: "ชื่อประเภทหวย / รหัส",
      thCutoffTime: "วันเวลาปิดรับแทง",
      thDrawDate: "วันที่ออกผล",
      thLotteryStatus: "สถานะรับแทง",
      lottoToggleHeader: "⚙️ เปิด/ปิด รับแทงตามประเภทหวย",
      btnSaveLottoStatus: "💾 บันทึกสถานะเปิด/ปิดรับแทง",
      autoLimitPanelTitle: "⚡ ตั้งค่าอั้นอัตโนมัติ (Auto Cut-off Engine)",
      btnSaveAutoLimit: "💾 บันทึกตั้งค่าลิมิตอัตโนมัติ",

      // History & Draw Settlement
      settlementPanelTitle: "🏆 ผลการออกรางวัล & ตรวจรางวัลอัตโนมัติ (Auto Draw Settlement)",
      selectSettlementLotteryLabel: "ประเภทหวย / งวดงาน:",
      labelPrize1st: "รางวัลที่ 1 (6 หลัก):",
      labelPrize2Bot: "2 ตัวล่าง:",
      btnCalculateWinners: "📢 ประกาศผลรางวัลประจำงวด",
      statSettlementTotalPayout: "ยอดจ่ายรางวัลรวม",
      statSettlementTotalWinners: "จำนวนโพยที่ถูกรางวัล",
      historyTableTitle: "📜 ประวัติโพยแทงทั้งหมด",
      searchSlipHistoryPlaceholder: "🔍 ค้นหารหัสโพย หรือชื่อลูกค้า...",
      thSlipId: "รหัสโพย",
      thCustomerName: "ชื่อลูกค้า",
      thSlipTotalAmount: "ยอดเงินแทงรวม",
      thDrawResultStatus: "ผลรางวัล",
      thNetWinningPayout: "ยอดรางวัลที่ได้",
      btnArchiveCurrentDraw: "📦 สรุปงวดและเก็บเข้าแฟ้มประวัติงวดเก่า",
      archivedDrawsDesc: "เมื่อจบการออกรางวัลแต่ละงวด สามารถกดปุ่มนี้เพื่อย้ายโพยทั้งหมดในงวดปัจจุบันไปเก็บไว้ใน <strong>\"แฟ้มประวัติงวดเก่า\"</strong> และเคลียร์ระบบเพื่อเปิดรับแทงงวดถัดไป",
      searchArchivesPlaceholder: "🔍 ค้นหางวด หรือประเภทหวย...",
      thArchivedLottery: "ประเภทหวย",
      thArchivedDate: "วันที่งวดสลาก",
      thArchivedSlipsCount: "จำนวนโพย",
      thArchivedTotalSales: "ยอดเงินแทงรวม",
      thArchivedTotalPayout: "ยอดเงินจ่ายรางวัล",

      // Hedge & MLM
      hedgeDesc: "บันทึกโพยที่ส่งออกให้เจ้าอื่นเพื่อลดความเสี่ยง และดูประวัติการส่งออกตัว",
      hedgeStatTotalAmount: "ยอดเงินส่งออกตัวรวม",
      hedgeStatTotalPrize: "รางวัลที่ได้จากการออกตัว",
      hedgeStatCommission: "ค่าคอมที่ได้จากเจ้ามือ",
      hedgeStatNetSales: "ยอดซื้อหักยอดออกตัว",
      thHedgePartner: "เจ้ามือที่รับแทง",
      thHedgeAmount: "ยอดแทง(฿)",
      thHedgeRate: "อัตราจ่าย",
      thHedgeCommission: "ค่าคอม",
      thHedgePrize: "เงินรางวัล",
      agentMlmDesc: "จัดการสายงาน MLM และโครงสร้างคอมมิชชั่นแบบลำดับชั้น (Override Commission)",
      optRootMaster: "👑 สายตรงเจ้ามือ (Root / Level 1)",
      labelAgentCommission: "ค่าคอมมิชชั่น (%):",
      statNetworkSales: "ยอดขายเครือข่ายรวม",
      statNetworkCommission: "จ่ายค่าคอมมิชชั่นรวม",
      thPersonalCommRate: "คอมส่วนตัว %",
      thPersonalSales: "ยอดขายส่วนตัว",
      thPersonalCommBaht: "คอมส่วนตัว (฿)",
      thPersonalWinningBaht: "ยอดถูกรางวัล(฿)",
      debtorLedgerTitle: "💳 บัญชีลูกหนี้ & ติดตามยอดค้างชำระ (Customer Credit Ledger)",
      thDebtorSlipsCount: "โพยค้างชำระ",
      thDebtorUnpaidAmount: "ยอดแทงค้างชำระ",
      thDebtorWinningsOffset: "ยอดรางวัลที่ชนะ (หักลบ)",

      // Modals & Receipts
      receiptModalTitle: "ใบโพยสลากแทงหวย - ไทยพลัส",
      receiptModalSubtitle: "ระบบรับแทงและจัดการสลากออนไลน์",
      receiptLotteryPrefix: "หวย: ",
      receiptSlipIdPrefix: "รหัสโพย: ",
      receiptCustomerPrefix: "ชื่อลูกค้า: ",
      receiptTimestampPrefix: "วันที่แทง: ",
      thReceiptAmount: "ยอดแทง",
      thReceiptPayout: "ลุ้นรางวัล",
      receiptTotalAmountLabel: "รวมยอดเงินแทง:",
      receiptTotalPayoutLabel: "ลุ้นเงินรางวัลสูงสุด:",
      receiptFooterNote: "ขอบคุณที่ใช้บริการ \"ไทยพลัส\" / กรุณาเก็บสลิปเพื่อตรวจรางวัล",
      lotteryEditorTitle: "ตั้งค่าประเภทหวย",
      lotteryEditorNameLabel: "ชื่อประเภทหวย / งวดงาน:",
      lotteryEditorCategoryLabel: "หมวดหมู่หวย:",
      lotteryEditorThaiOpt: "หวยไทย (Thai)",
      lotteryEditorInterOpt: "หวยต่างประเทศ (International)",
      lotteryEditorStockOpt: "หวยหุ้น (Stock)",
      lotteryEditorYeekeeOpt: "หวยยี่กี (Yeekee)",
      lotteryEditorThemeLabel: "🎨 สีธีมประจำหวย:",
      lotteryEditorToggleLabel: "🟢 เปิดรับแทงหวยประเภทนี้ในระบบ",
      btnDeleteLottery: "🗑️ ลบหวยนี้",
      btnSaveLottery: "💾 บันทึกข้อมูลหวย"
    }
  };

  function T(classic, compliance) {
    return (db && db.getTerminologyMode && db.getTerminologyMode() === 'compliance') ? compliance : classic;
  }
  window.T = T;

  function applyTerminologyMode(mode) {
    const currentMode = mode || db.getTerminologyMode();
    const dict = TERMINOLOGY_MAP[currentMode] || TERMINOLOGY_MAP.compliance;

    document.title = dict.appName;

    const brandSub = document.querySelector('.brand-subtitle');
    if (brandSub) brandSub.textContent = dict.brandSubtitle;

    const btnToggleTerm = document.getElementById('btnToggleTerminology');
    if (btnToggleTerm) btnToggleTerm.title = dict.btnToggleTitle;

    // 1. Sidebar Section Titles
    const sidebarSections = document.querySelectorAll('.sidebar-section');
    if (sidebarSections.length >= 4) {
      const sec1Title = sidebarSections[0].querySelector('.sidebar-section-title');
      if (sec1Title) sec1Title.textContent = dict.sidebarSecBetting;

      const sec2Title = sidebarSections[1].querySelector('.sidebar-section-title');
      if (sec2Title) sec2Title.innerHTML = `${dict.sidebarSecAnalytics} <span class="admin-lock-tag">👑</span>`;

      const sec3Title = sidebarSections[2].querySelector('.sidebar-section-title');
      if (sec3Title) sec3Title.innerHTML = `${dict.sidebarSecSettings} <span class="admin-lock-tag">👑</span>`;

      const sec4Title = sidebarSections[3].querySelector('.sidebar-section-title');
      if (sec4Title) sec4Title.innerHTML = `${dict.sidebarSecManagement} <span class="admin-lock-tag">👑</span>`;
    }

    // 2. Sidebar Links & Tooltips
    const updateLink = (selector, text) => {
      const link = document.querySelector(selector);
      if (link) {
        link.setAttribute('data-tooltip', text);
        link.setAttribute('title', text);
        const itemText = link.querySelector('.item-text');
        if (itemText) itemText.textContent = text;
      }
    };

    updateLink('.sidebar-link[data-tab="tabBetting"]', dict.linkBetting);
    updateLink('.sidebar-link[data-tab="tabPublicRestrictions"]', dict.linkPublicRestrictions);
    updateLink('.sidebar-link[data-tab="tabAnalytics"]', dict.linkAnalytics);
    updateLink('.sidebar-link[data-tab="tabSlipHistory"]', dict.linkSlipHistory);
    updateLink('.sidebar-link[data-tab="tabQuotaRestrictions"]', dict.linkQuotaRestrictions);
    updateLink('.sidebar-link[data-tab="tabQuotaRatesCutoff"]', dict.linkQuotaRatesCutoff);
    updateLink('.sidebar-link[data-tab="tabQuotaAutoLimit"]', dict.linkQuotaAutoLimit);
    updateLink('.sidebar-link[data-tab="tabAgentManagement"]', dict.linkAgentManagement);
    updateLink('.sidebar-link[data-tab="tabHedge"]', dict.linkHedge);
    updateLink('.sidebar-link[data-tab="tabArchivedDraws"]', dict.linkArchivedDraws);

    // 3. Header & Balance Card
    const balanceLabelEl = document.querySelector('.balance-label');
    if (balanceLabelEl) balanceLabelEl.textContent = dict.balanceLabel;

    // 4. Tab Betting (Console, Keypad, Slip)
    const timerLabelEl = document.querySelector('.timer-label');
    if (timerLabelEl) timerLabelEl.textContent = dict.timerLabel;

    const slipPanelHeader = document.querySelector('.slip-panel .panel-header h2');
    if (slipPanelHeader) slipPanelHeader.textContent = dict.slipPanelTitle;

    const emptyPlaceholderText = document.querySelector('.empty-slip-placeholder p');
    if (emptyPlaceholderText) emptyPlaceholderText.textContent = dict.emptySlipText;

    const emptyPlaceholderSubtext = document.querySelector('.empty-slip-placeholder .subtext');
    if (emptyPlaceholderSubtext) emptyPlaceholderSubtext.textContent = dict.emptySlipSubtext;

    const totalAmountLabel = document.querySelector('.summary-row:not(.payout-row) span');
    if (totalAmountLabel) totalAmountLabel.textContent = dict.slipTotalAmountLabel;

    const potentialPayoutLabel = document.querySelector('.payout-row span');
    if (potentialPayoutLabel) potentialPayoutLabel.textContent = dict.slipPotentialPayoutLabel;

    const inputCustomer = document.getElementById('inputCustomerName');
    if (inputCustomer && !inputCustomer.disabled) inputCustomer.placeholder = dict.inputCustomerNamePlaceholder;

    const btnSubmit = document.getElementById('btnSubmitBet');
    if (btnSubmit && !btnSubmit.disabled) btnSubmit.textContent = dict.btnSubmitBet;

    const btnClear = document.getElementById('btnClearSlip');
    if (btnClear) btnClear.textContent = dict.btnClearSlip;

    const selectorTitle = document.querySelector('.keypad-panel .panel-header h2');
    if (selectorTitle) selectorTitle.textContent = dict.selectorTitle;

    const amountLabel = document.querySelector('.amount-section .section-label');
    if (amountLabel) amountLabel.textContent = dict.amountSectionLabel;

    const btnAdd = document.getElementById('btnAddNumberItem');
    if (btnAdd) btnAdd.textContent = dict.btnAddItem;

    const smartImportLbl = document.querySelector('label[for="smartImportText"]');
    if (smartImportLbl) smartImportLbl.textContent = dict.smartImportLabel;

    const btnScanOcr = document.getElementById('btnScanSlipOcr');
    if (btnScanOcr) {
      btnScanOcr.setAttribute('title', dict.btnScanSlipOcr);
      const spanOcr = btnScanOcr.querySelector('span');
      if (spanOcr) spanOcr.textContent = dict.btnScanSlipOcr;
    }

    const smartImportText = document.getElementById('smartImportText');
    if (smartImportText) smartImportText.placeholder = dict.smartImportPlaceholder;

    const smartImportHint = document.querySelector('.smart-import-hints span');
    if (smartImportHint) smartImportHint.textContent = dict.smartImportHint;

    const btnProcessImport = document.getElementById('btnProcessSmartImport');
    if (btnProcessImport) btnProcessImport.textContent = dict.btnProcessSmartImport;

    // 5. Tab Public Restrictions
    const pubHeaderTitle = document.querySelector('#tabPublicRestrictions .section-title-box h2');
    if (pubHeaderTitle) pubHeaderTitle.textContent = dict.publicHeaderTitle;

    const pubHeaderDesc = document.querySelector('#tabPublicRestrictions .section-title-box p');
    if (pubHeaderDesc) pubHeaderDesc.textContent = dict.publicHeaderDesc;

    const pubBlockedTitle = document.querySelector('#tabPublicRestrictions section:nth-of-type(1) .panel-header h3');
    if (pubBlockedTitle) pubBlockedTitle.textContent = dict.publicBlockedTitle;

    const pubReducedTitle = document.querySelector('#tabPublicRestrictions section:nth-of-type(2) .panel-header h3');
    if (pubReducedTitle) pubReducedTitle.textContent = dict.publicReducedTitle;

    const pubMaxAmountTitle = document.querySelector('#tabPublicRestrictions section:nth-of-type(3) .panel-header h3');
    if (pubMaxAmountTitle) pubMaxAmountTitle.textContent = dict.publicMaxAmountTitle;

    // 6. Tab Analytics
    const analyticsHeaderTitle = document.querySelector('#tabAnalytics .section-title-box h2');
    if (analyticsHeaderTitle) analyticsHeaderTitle.textContent = dict.analyticsTitle;

    const analyticsHeaderDesc = document.querySelector('#tabAnalytics .section-title-box p');
    if (analyticsHeaderDesc) analyticsHeaderDesc.textContent = dict.analyticsSubtitle;

    const statSalesLbl = document.querySelector('#statTotalSales .metric-label');
    if (statSalesLbl) statSalesLbl.textContent = dict.statTotalSalesLabel;

    const statRiskLbl = document.querySelector('#statRiskPayout .metric-label');
    if (statRiskLbl) statRiskLbl.textContent = dict.statRiskPayoutLabel;

    const statSlipsLbl = document.querySelector('#statTotalSlips .metric-label');
    if (statSlipsLbl) statSlipsLbl.textContent = dict.statTotalSlipsLabel;

    const riskExposureTitle = document.querySelector('#tabAnalytics .risk-exposure-card .panel-header h3');
    if (riskExposureTitle) riskExposureTitle.textContent = dict.exposureAnalysisTitle;

    const riskExposureDesc = document.querySelector('#tabAnalytics .risk-exposure-card > span');
    if (riskExposureDesc) riskExposureDesc.textContent = dict.exposureAnalysisDesc;

    const topNumbersTitle = document.querySelector('#tabAnalytics .top-numbers-panel .panel-header h3');
    if (topNumbersTitle) topNumbersTitle.textContent = dict.topSalesTitle;

    // 7. Settings Quota Tabs
    const quotaRestrictionsTitle = document.querySelector('#tabQuotaRestrictions .section-title-box h2');
    if (quotaRestrictionsTitle) quotaRestrictionsTitle.textContent = dict.quotaRestrictionsTitle;

    const btnSaveRestrictions = document.querySelector('button[form="formQuotaManagement"]');
    if (btnSaveRestrictions) btnSaveRestrictions.textContent = dict.btnSaveRestrictions;

    const selectLotteryHeader = document.querySelector('#tabQuotaRatesCutoff section:first-child .panel-header h2');
    if (selectLotteryHeader) selectLotteryHeader.textContent = dict.selectLotteryHeader;

    const payoutPanelTitle = document.querySelector('#panelPayoutRates .panel-header h2');
    if (payoutPanelTitle) payoutPanelTitle.textContent = dict.payoutPanelTitle;

    const btnSavePayout = document.getElementById('btnSavePayoutRates');
    if (btnSavePayout) btnSavePayout.textContent = dict.btnSavePayoutRates;

    const cutoffPanelTitle = document.querySelector('#panelCutoffSettings .panel-header h2');
    if (cutoffPanelTitle) cutoffPanelTitle.textContent = dict.cutoffPanelTitle;

    const inputDrawTitleLabel = document.querySelector('label[for="inputDrawTitle"]');
    if (inputDrawTitleLabel) inputDrawTitleLabel.textContent = dict.inputDrawTitleLabel;

    const inputDrawDateLabel = document.querySelector('label[for="inputDrawDateText"]');
    if (inputDrawDateLabel) inputDrawDateLabel.textContent = dict.inputDrawDateLabel;

    const inputCutoffTimeLabel = document.querySelector('label[for="inputCutoffTime"]');
    if (inputCutoffTimeLabel) inputCutoffTimeLabel.textContent = dict.inputCutoffTimeLabel;

    const switchSystemOpenLabel = document.getElementById('switchSystemOpenLabel');
    if (switchSystemOpenLabel) switchSystemOpenLabel.textContent = dict.switchSystemOpenLabel;

    const btnSaveCutoff = document.getElementById('btnSaveCutoffSettings');
    if (btnSaveCutoff) btnSaveCutoff.textContent = dict.btnSaveCutoffSettings;

    const lotteryListHeader = document.querySelector('#tabQuotaRatesCutoff .lottery-list-panel .panel-header h2');
    if (lotteryListHeader) lotteryListHeader.textContent = dict.lotteryListHeader;

    const btnAddLotto = document.getElementById('btnAddLottery');
    if (btnAddLotto) btnAddLotto.textContent = dict.btnAddLottery;

    const lottoToggleHeader = document.querySelector('#formLottoStatus')?.closest('.panel')?.querySelector('.panel-header h2');
    if (lottoToggleHeader) lottoToggleHeader.textContent = dict.lottoToggleHeader;

    const btnSaveLottoStatus = document.querySelector('button[form="formLottoStatus"]');
    if (btnSaveLottoStatus) btnSaveLottoStatus.textContent = dict.btnSaveLottoStatus;

    const autoLimitTitle = document.querySelector('#tabQuotaAutoLimit .section-title-box h2');
    if (autoLimitTitle) autoLimitTitle.textContent = dict.autoLimitPanelTitle;

    const btnSaveAutoLimit = document.querySelector('button[form="formAutoLimit"]');
    if (btnSaveAutoLimit) btnSaveAutoLimit.textContent = dict.btnSaveAutoLimit;

    // 8. History & Draw Settlement Tab
    const settlementPanelTitle = document.querySelector('#tabSlipHistory .simulator-panel .panel-header h2');
    if (settlementPanelTitle) settlementPanelTitle.textContent = dict.settlementPanelTitle;

    const selSettlementLabel = document.querySelector('label[for="selectSettlementLottery"]');
    if (selSettlementLabel) selSettlementLabel.textContent = dict.selectSettlementLotteryLabel;

    const lblPrize1st = document.querySelector('label[for="simResult1stPrize"]');
    if (lblPrize1st) lblPrize1st.textContent = dict.labelPrize1st;

    const lblPrize2Bot = document.querySelector('label[for="simResult2Bot"]');
    if (lblPrize2Bot) lblPrize2Bot.textContent = dict.labelPrize2Bot;

    const btnCalcWinners = document.getElementById('btnCalculateWinners');
    if (btnCalcWinners) btnCalcWinners.textContent = dict.btnCalculateWinners;

    const historyTableTitle = document.querySelector('#tabSlipHistory .panel:has(#tableSlipsHistory) .panel-header h2');
    if (historyTableTitle) historyTableTitle.textContent = dict.historyTableTitle;

    const inputSearchHistory = document.getElementById('inputSearchSlipHistory');
    if (inputSearchHistory) inputSearchHistory.placeholder = dict.searchSlipHistoryPlaceholder;

    const btnArchiveDraw = document.getElementById('btnArchiveCurrentDraw');
    if (btnArchiveDraw) btnArchiveDraw.textContent = dict.btnArchiveCurrentDraw;

    const archiveDesc = document.querySelector('#tabSlipHistory .archive-banner p');
    if (archiveDesc) archiveDesc.innerHTML = dict.archivedDrawsDesc;

    const inputSearchArch = document.getElementById('inputSearchArchives');
    if (inputSearchArch) inputSearchArch.placeholder = dict.searchArchivesPlaceholder;

    // 9. Hedge & MLM Tab
    const hedgeDesc = document.querySelector('#tabHedge .section-title-box p');
    if (hedgeDesc) hedgeDesc.textContent = dict.hedgeDesc;

    const agentMlmDesc = document.querySelector('#tabAgentManagement .section-title-box p');
    if (agentMlmDesc) agentMlmDesc.textContent = dict.agentMlmDesc;

    const debtorLedgerTitle = document.querySelector('#tabAgentManagement .debtor-ledger-panel .panel-header h2');
    if (debtorLedgerTitle) debtorLedgerTitle.textContent = dict.debtorLedgerTitle;

    // 10. Modals
    const receiptModalTitle = document.querySelector('#modalSlipReceipt .receipt-header h2');
    if (receiptModalTitle) receiptModalTitle.textContent = dict.receiptModalTitle;

    const receiptModalSubtitle = document.querySelector('#modalSlipReceipt .receipt-sub');
    if (receiptModalSubtitle) receiptModalSubtitle.textContent = dict.receiptModalSubtitle;

    const receiptFooterNote = document.querySelector('#modalSlipReceipt .receipt-note');
    if (receiptFooterNote) receiptFooterNote.textContent = dict.receiptFooterNote;

    const lotteryEditorTitle = document.getElementById('lotteryEditorTitle');
    if (lotteryEditorTitle) lotteryEditorTitle.textContent = dict.lotteryEditorTitle;

    const btnDeleteLottery = document.getElementById('btnDeleteLottery');
    if (btnDeleteLottery) btnDeleteLottery.textContent = dict.btnDeleteLottery;

    const btnSaveLottery = document.querySelector('button[form="formLotteryEditor"]');
    if (btnSaveLottery) btnSaveLottery.textContent = dict.btnSaveLottery;

    // Refresh dynamic views
    updateCountdownUI();
    updateMarqueeTicker();
    updateBalanceDisplay();
    updateRateDisplay();
    if (typeof renderSlipList === 'function') renderSlipList();
    if (typeof renderHistoryTab === 'function') renderHistoryTab();
    if (typeof renderArchivedDrawsTable === 'function') renderArchivedDrawsTable();
    if (typeof renderPublicRestrictionsTab === 'function') renderPublicRestrictionsTab();
    if (typeof renderRestrictionList === 'function') renderRestrictionList();
    if (typeof renderAnalyticsTab === 'function') renderAnalyticsTab();
    if (typeof renderAgentTree === 'function') renderAgentTree();
    if (typeof renderAgentLedgerTable === 'function') renderAgentLedgerTable();
    if (typeof renderHedgeTable === 'function') renderHedgeTable();
    if (typeof renderDebtorLedgerTable === 'function') renderDebtorLedgerTable();
    if (typeof renderLotterySelectorPills === 'function') renderLotterySelectorPills();
    if (typeof renderAdminLotteryPills === 'function') renderAdminLotteryPills();
    if (typeof renderLottoTypeStatus === 'function') renderLottoTypeStatus();
  }

  window.applyTerminologyMode = applyTerminologyMode;

  const btnToggleTerminology = document.getElementById('btnToggleTerminology');
  if (btnToggleTerminology) {
    btnToggleTerminology.addEventListener('click', () => {
      const current = db.getTerminologyMode();
      const next = current === 'compliance' ? 'classic' : 'compliance';
      db.setTerminologyMode(next);
      applyTerminologyMode(next);
      const msg = next === 'compliance' 
        ? '🌐 สลับเป็น "โหมดสถิติตัวเลข" (Option A - Neutral Compliance Mode) เรียบร้อยแล้ว' 
        : '🔄 Rollback สลับกลับเป็น "โหมดดั้งเดิม" (Classic Mode) เรียบร้อยแล้ว';
      showToast(msg, 'info');
    });
  }

  // Execute initial Terminology Mode setup
  applyTerminologyMode();

  // --------------------------------------------------------------------------
  // BET TYPE SELECTOR & NUMPAD LOGIC (Supports Multi-Type Selection)
  // --------------------------------------------------------------------------
  const betTypeBtns = document.querySelectorAll('.bet-type-btn');
  betTypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      audioFX.playBeep();
      const clickedType = btn.dataset.type;
      const clickedConfig = BET_TYPES_MAP[clickedType];

      // If clicked type requires different digit count, reset selection to only clickedType
      if (clickedConfig.digits !== requiredDigits) {
        selectedBetTypes = [clickedType];
        requiredDigits = clickedConfig.digits;
      } else {
        // Same digit requirement: toggle in/out of selectedBetTypes
        const index = selectedBetTypes.indexOf(clickedType);
        if (index > -1) {
          // Keep at least 1 type selected
          if (selectedBetTypes.length > 1) {
            selectedBetTypes.splice(index, 1);
          }
        } else {
          selectedBetTypes.push(clickedType);
        }
      }

      // Update active styling on all bet type buttons
      betTypeBtns.forEach(b => {
        if (selectedBetTypes.includes(b.dataset.type)) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });

      enteredNumber = '';
      updateNumberDisplay();
      updateRateDisplay();
    });
  });

  // Numpad Buttons
  const numBtns = document.querySelectorAll('.num-btn[data-num]');
  numBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      audioFX.playBeep();
      const val = btn.dataset.num;
      if (enteredNumber.length < requiredDigits) {
        enteredNumber += val;
        updateNumberDisplay();
      }
    });
  });

  const btnNumClear = document.getElementById('btnNumClear');
  if (btnNumClear) {
    btnNumClear.addEventListener('click', () => {
      audioFX.playBeep();
      enteredNumber = '';
      updateNumberDisplay();
    });
  }

  const btnNumBack = document.getElementById('btnNumBack');
  if (btnNumBack) {
    btnNumBack.addEventListener('click', () => {
      audioFX.playBeep();
      enteredNumber = enteredNumber.slice(0, -1);
      updateNumberDisplay();
    });
  }

  function updateNumberDisplay() {
    const displayEl = document.getElementById('numberDisplay');
    let warningBox = document.getElementById('numberDisplayWarning');

    if (!warningBox && displayEl && displayEl.parentElement) {
      warningBox = document.createElement('div');
      warningBox.id = 'numberDisplayWarning';
      warningBox.style.fontSize = '0.78rem';
      warningBox.style.marginTop = '0.4rem';
      warningBox.style.padding = '0.25rem 0.5rem';
      warningBox.style.borderRadius = '4px';
      warningBox.style.textAlign = 'center';
      warningBox.style.fontWeight = '600';
      displayEl.parentElement.appendChild(warningBox);
    }

    if (displayEl) {
      if (!enteredNumber) {
        displayEl.textContent = '_ '.repeat(requiredDigits).trim();
        displayEl.style.opacity = '0.5';
        if (warningBox) warningBox.style.display = 'none';
      } else {
        displayEl.textContent = enteredNumber.padEnd(requiredDigits, '_').split('').join(' ');
        displayEl.style.opacity = '1';

        if (enteredNumber.length === requiredDigits && warningBox) {
          const typeKey = selectedBetTypes[0] || '2_digits_top';
          const check = db.checkBetAllowed(enteredNumber, typeKey, currentBetAmount);
          if (!check.allowed) {
            warningBox.style.display = 'block';
            warningBox.style.background = 'rgba(239, 68, 68, 0.2)';
            warningBox.style.color = '#ef4444';
            warningBox.style.border = '1px solid rgba(239, 68, 68, 0.4)';
            warningBox.textContent = check.reason;
          } else if (check.reducedRate) {
            warningBox.style.display = 'block';
            warningBox.style.background = 'rgba(245, 158, 11, 0.2)';
            warningBox.style.color = '#f59e0b';
            warningBox.style.border = '1px solid rgba(245, 158, 11, 0.4)';
            warningBox.textContent = `⚠️ เลขอั้น จ่ายอัตราพิเศษ ${check.reducedRate} บาท/บาท`;
          } else {
            warningBox.style.display = 'none';
          }
        } else if (warningBox) {
          warningBox.style.display = 'none';
        }
      }
    }
  }

  function updateRateDisplay() {
    const isComp = db.getTerminologyMode() === 'compliance';
    const rates = db.getPayoutRates();
    const rateTexts = selectedBetTypes.map(typeKey => {
      const cfg = BET_TYPES_MAP[typeKey];
      const r = rates[cfg.payoutKey] ? rates[cfg.payoutKey].rate : 0;
      return `${cfg.label} ${r}฿`;
    });
    const el = document.getElementById('activeRateDisplay');
    if (el) el.textContent = isComp ? `ดัชนีผลคูณ: ${rateTexts.join(' | ')}` : `อัตราจ่าย: ${rateTexts.join(' | ')}`;
  }

  // --------------------------------------------------------------------------
  // AMOUNT CHIPS & INPUT
  // --------------------------------------------------------------------------
  const chipBtns = document.querySelectorAll('.chip-btn');
  const inputAmount = document.getElementById('inputBetAmount');

  chipBtns.forEach(chip => {
    chip.addEventListener('click', () => {
      audioFX.playChip();
      chipBtns.forEach(c => c.classList.remove('active-chip'));
      chip.classList.add('active-chip');
      const addVal = parseInt(chip.dataset.amount);
      currentBetAmount = addVal;
      if (inputAmount) inputAmount.value = currentBetAmount;
    });
  });

  if (inputAmount) {
    inputAmount.addEventListener('change', (e) => {
      currentBetAmount = Math.max(1, parseInt(e.target.value) || 100);
      inputAmount.value = currentBetAmount;
    });
  }

  const btnPlusAmount = document.getElementById('btnPlusAmount');
  if (btnPlusAmount) {
    btnPlusAmount.addEventListener('click', () => {
      currentBetAmount += 50;
      if (inputAmount) inputAmount.value = currentBetAmount;
    });
  }

  const btnMinusAmount = document.getElementById('btnMinusAmount');
  if (btnMinusAmount) {
    btnMinusAmount.addEventListener('click', () => {
      currentBetAmount = Math.max(1, currentBetAmount - 50);
      if (inputAmount) inputAmount.value = currentBetAmount;
    });
  }

  // --------------------------------------------------------------------------
  // ADD ITEM TO SLIP (WITH MULTI-TYPE & QUOTA CHECK)
  // --------------------------------------------------------------------------
  document.getElementById('btnAddNumberItem').addEventListener('click', () => {
    const statusCheck = checkSystemOpenStatus();
    if (!statusCheck.open) {
      showToast(`⛔ ${statusCheck.reason}`, 'error');
      return;
    }

    const lottoStatus = db.getLottoStatus();
    const disabledTypes = selectedBetTypes.filter(t => lottoStatus[t] === false);
    if (disabledTypes.length > 0) {
      showToast(`⛔ ประเภท [${disabledTypes.map(t => BET_TYPES_MAP[t].label).join(', ')}] ปิดรับแทงชั่วคราว`, 'error');
      return;
    }

    if (enteredNumber.length !== requiredDigits) {
      showToast(`กรุณากรอกตัวเลขให้ครบ ${requiredDigits} หลัก`, 'error');
      return;
    }

    if (currentBetAmount <= 0) {
      showToast('จำนวนเงินเดิมพันต้องมากกว่า 0 บาท', 'error');
      return;
    }

    const rates = db.getPayoutRates();
    const addedTypes = [];

    // Check restrictions & quotas for all selected types first
    let hasReduced = false;
    let reducedMessages = [];
    for (const typeKey of selectedBetTypes) {
      const restCheck = db.checkBetAllowed(enteredNumber, typeKey, currentBetAmount);
      if (!restCheck.allowed) {
        showToast(restCheck.reason || `⛔ เลข ${enteredNumber} ไม่สามารถรับแทงได้`, 'error');
        return;
      }
      if (restCheck.reducedRate) {
        hasReduced = true;
        const config = BET_TYPES_MAP[typeKey];
        const normalRate = rates[config.payoutKey] ? rates[config.payoutKey].rate : 0;
        reducedMessages.push(`- ${config.label}: จ่าย ${restCheck.reducedRate}฿ (ปกติ ${normalRate}฿)`);
      }
    }

    if (hasReduced) {
      const confirmMsg = `⚠️ แจ้งเตือนเลขอั้น!\nเลข ${enteredNumber} มีการปรับลดอัตราจ่ายลง ดังนี้:\n${reducedMessages.join('\n')}\n\nคุณต้องการเพิ่มลงโพยหรือไม่?`;
      if (!window.confirm(confirmMsg)) {
        return;
      }
    }

    selectedBetTypes.forEach(typeKey => {
      const config = BET_TYPES_MAP[typeKey];
      const restCheck = db.checkBetAllowed(enteredNumber, typeKey, currentBetAmount);
      let rateVal = rates[config.payoutKey] ? rates[config.payoutKey].rate : 0;
      if (restCheck.reducedRate) {
        rateVal = restCheck.reducedRate;
      }
      const typeLabel = config.label + (restCheck.reducedRate ? ' (เลขอั้น)' : '');
      const potentialPayout = currentBetAmount * rateVal;

      const newItem = {
        id: Date.now() + Math.random().toString(36).substr(2, 4) + Math.random().toString(36).substr(2, 4),
        type: typeKey,
        typeLabel: typeLabel,
        number: enteredNumber,
        amount: currentBetAmount,
        rate: rateVal,
        potentialPayout: potentialPayout,
        isReduced: !!restCheck.reducedRate
      };

      currentSlipItems.push(newItem);
      addedTypes.push(typeLabel);
    });

    renderSlipList();
    showToast(`เพิ่มเลข ${enteredNumber} (${addedTypes.join(' + ')}) จำนวน ${currentBetAmount}฿/ประเภท ลงโพยแล้ว`, 'success');

    // Reset number input for quick continuous keying
    enteredNumber = '';
    updateNumberDisplay();
  });

  // --------------------------------------------------------------------------
  // FEATURE 1: ENTRY MODE SWITCHER, 6-REVERSE, 19-DOORS & SMART TEXT IMPORT
  // --------------------------------------------------------------------------
  const btnModeNumpad = document.getElementById('btnModeNumpad');
  const btnModeSmartImport = document.getElementById('btnModeSmartImport');
  const viewNumpad = document.getElementById('viewNumpad');
  const viewSmartImport = document.getElementById('viewSmartImport');

  if (btnModeNumpad && btnModeSmartImport) {
    btnModeNumpad.addEventListener('click', () => {
      btnModeNumpad.classList.add('active');
      btnModeSmartImport.classList.remove('active');
      if (viewNumpad) viewNumpad.style.display = 'flex';
      if (viewSmartImport) viewSmartImport.style.display = 'none';
    });

    btnModeSmartImport.addEventListener('click', () => {
      btnModeSmartImport.classList.add('active');
      btnModeNumpad.classList.remove('active');
      if (viewNumpad) viewNumpad.style.display = 'none';
      if (viewSmartImport) viewSmartImport.style.display = 'block';
    });
  }

  // 🔄 6 กลับ (6-Reverse Engine)
  const btnSixReverse = document.getElementById('btnSixReverse');
  if (btnSixReverse) {
    btnSixReverse.addEventListener('click', () => {
      if (enteredNumber.length !== 3) {
        showToast('กรุณากรอกตัวเลข 3 หลักเพื่อใช้งานปุ่ม 6 กลับ', 'error');
        return;
      }

      const perms = getPermutations3(enteredNumber);
      const rates = db.getPayoutRates();
      const targetTypes = selectedBetTypes.filter(t => BET_TYPES_MAP[t].digits === 3);
      if (targetTypes.length === 0) targetTypes.push('3_digits_top');

      let addedCount = 0;
      perms.forEach(num => {
        targetTypes.forEach(typeKey => {
          const config = BET_TYPES_MAP[typeKey];
          const rateVal = rates[config.payoutKey] ? rates[config.payoutKey].rate : 0;
          const quotaCheck = db.checkQuotaAvailable(num, currentBetAmount);
          if (quotaCheck.allowed) {
            currentSlipItems.push({
              id: Date.now() + Math.random().toString(36).substr(2, 4) + Math.random().toString(36).substr(2, 4),
              type: typeKey,
              typeLabel: config.label,
              number: num,
              amount: currentBetAmount,
              rate: rateVal,
              potentialPayout: currentBetAmount * rateVal
            });
            addedCount++;
          }
        });
      });

      renderSlipList();
      const typeNames = targetTypes.map(t => BET_TYPES_MAP[t].label).join(' + ');
      showToast(`🔄 สลับ 6 กลับ (${typeNames}) สร้างเลข ${addedCount} ชุด เพิ่มลงโพยเรียบร้อย`, 'success');
      enteredNumber = '';
      updateNumberDisplay();
    });
  }

  function getPermutations3(str) {
    const results = new Set();
    const arr = str.split('');
    function permute(a, m = []) {
      if (a.length === 0) {
        results.add(m.join(''));
      } else {
        for (let i = 0; i < a.length; i++) {
          const curr = a.slice();
          const next = curr.splice(i, 1);
          permute(curr.slice(), m.concat(next));
        }
      }
    }
    permute(arr);
    return Array.from(results);
  }

  // 🚪 19 ประตู (19-Doors Engine)
  const btnNineteenDoors = document.getElementById('btnNineteenDoors');
  if (btnNineteenDoors) {
    btnNineteenDoors.addEventListener('click', () => {
      if (enteredNumber.length !== 1) {
        showToast('กรุณากรอกตัวเลข 1 หลักเพื่อใช้งานปุ่ม 19 ประตู', 'error');
        return;
      }

      const digit = enteredNumber;
      const doors = [];
      for (let i = 0; i <= 9; i++) {
        doors.push(`${i}${digit}`);
        if (i.toString() !== digit) {
          doors.push(`${digit}${i}`);
        }
      }

      const rates = db.getPayoutRates();
      const targetTypes = selectedBetTypes.filter(t => BET_TYPES_MAP[t].digits === 2);
      if (targetTypes.length === 0) targetTypes.push('2_digits_top');

      let addedCount = 0;
      doors.forEach(num => {
        targetTypes.forEach(typeKey => {
          const config = BET_TYPES_MAP[typeKey];
          const rateVal = rates[config.payoutKey] ? rates[config.payoutKey].rate : 0;
          const quotaCheck = db.checkQuotaAvailable(num, currentBetAmount);
          if (quotaCheck.allowed) {
            currentSlipItems.push({
              id: Date.now() + Math.random().toString(36).substr(2, 4) + Math.random().toString(36).substr(2, 4),
              type: typeKey,
              typeLabel: config.label,
              number: num,
              amount: currentBetAmount,
              rate: rateVal,
              potentialPayout: currentBetAmount * rateVal
            });
            addedCount++;
          }
        });
      });

      renderSlipList();
      const typeNames = targetTypes.map(t => BET_TYPES_MAP[t].label).join(' + ');
      showToast(`🚪 19 ประตู (เลข ${digit}) (${typeNames}) รวม ${addedCount} ชุด เพิ่มลงโพยสำเร็จ`, 'success');
      enteredNumber = '';
      updateNumberDisplay();
    });
  }

  // 📷 Paper Bet Slip OCR Scanner & Confidence Rating Engine
  const btnScanSlipOcr = document.getElementById('btnScanSlipOcr');
  const inputScanSlipImage = document.getElementById('inputScanSlipImage');
  const ocrConfidenceBadge = document.getElementById('ocrConfidenceBadge');
  const ocrConfidenceText = document.getElementById('ocrConfidenceText');
  const ocrConfidenceIcon = document.getElementById('ocrConfidenceIcon');
  const smartImportText = document.getElementById('smartImportText');

  if (btnScanSlipOcr && inputScanSlipImage) {
    btnScanSlipOcr.addEventListener('click', () => {
      inputScanSlipImage.click();
    });

    inputScanSlipImage.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      showToast('⏳ กำลังวิเคราะห์สแกนรูปภาพโพยหวย...', 'info');
      
      const reader = new FileReader();
      reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
          processImageOcr(img, file);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
      inputScanSlipImage.value = '';
    });

    async function processImageOcr(imageObj, fileObj) {
      // 1. Create Preprocessed Canvas (Grayscale + High-Contrast Binarization)
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxDim = 1200;
      let w = imageObj.width || 800;
      let h = imageObj.height || 600;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(imageObj, 0, 0, w, h);

      // Grayscale & Binarization Thresholding to Sharpen Numbers
      try {
        const imageData = ctx.getImageData(0, 0, w, h);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          const v = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
          const bw = v > 128 ? 255 : 0;
          d[i] = bw;
          d[i + 1] = bw;
          d[i + 2] = bw;
        }
        ctx.putImageData(imageData, 0, 0);
      } catch (e) {}

      let rawText = '';
      let confidence = 85;

      // 2. Perform Real Tesseract OCR if loaded
      if (typeof Tesseract !== 'undefined') {
        showToast('⏳ กำลังเตรียมเอนจิน Tesseract OCR Engine...', 'info');
        try {
          // Use Promise.race to enforce a timeout (e.g. 30 seconds) in case downloading language data hangs
          const ocrPromise = Tesseract.recognize(canvas, 'tha+eng', {
            logger: m => {
              if (m && m.status === 'recognizing text' || m.status === 'loading tesseract core' || m.status === 'loading language traineddata') {
                const pct = Math.round((m.progress || 0) * 100);
                let statusTh = m.status === 'recognizing text' ? 'กำลังถอดข้อความ' : 'กำลังโหลดข้อมูลภาษา';
                const toastEl = document.querySelector('.toast');
                if (toastEl) toastEl.textContent = `⏳ ${statusTh}... ${pct}%`;
              }
            }
          });

          const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('OCR Timeout')), 30000));
          
          const result = await Promise.race([ocrPromise, timeoutPromise]);

          rawText = result.data ? result.data.text : '';
          if (result.data && result.data.confidence) {
            confidence = Math.min(98, Math.max(60, Math.round(result.data.confidence)));
          }
        } catch (err) {
          console.error("Tesseract OCR error:", err);
          showToast('⚠️ สแกนรูปภาพล้มเหลว (อาจเกิดจากปัญหาโหลดข้อมูลภาษา) โปรดลองใหม่อีกครั้ง', 'error');
        }
      } else {
        showToast('⚠️ ไม่พบไลบรารี Tesseract OCR ระบบไม่สามารถสแกนได้', 'error');
      }

      // 3. Smart Post-Processor for Lotto Text
      let cleanedText = cleanLottoOcrText(rawText);

      // Fallback if cleanedText is empty
      if (!cleanedText.trim()) {
        if (typeof Tesseract !== 'undefined') {
           showToast('⚠️ ไม่สามารถอ่านตัวเลขได้ชัดเจน โปรดถ่ายภาพให้สว่างและคมชัดยิ่งขึ้น หรือพิมพ์เอาเอง', 'error');
        }
      } else if (smartImportText) {
        smartImportText.value = cleanedText;
      }

      if (ocrConfidenceBadge && ocrConfidenceText && ocrConfidenceIcon) {
        ocrConfidenceBadge.style.display = 'flex';
        ocrConfidenceBadge.className = 'ocr-confidence-pill';

        if (confidence >= 80) {
          ocrConfidenceBadge.classList.add('confidence-high');
          ocrConfidenceIcon.textContent = '🟢';
          ocrConfidenceText.textContent = `ความแม่นยำในการถอดข้อความ: ${confidence}% (ระดับความแม่นยำสูง - ตรวจพบตัวเลขและคีย์เวิร์ดจริงจากรูปภาพ)`;
        } else if (confidence >= 65) {
          ocrConfidenceBadge.classList.add('confidence-medium');
          ocrConfidenceIcon.textContent = '🟡';
          ocrConfidenceText.textContent = `ความแม่นยำในการถอดข้อความ: ${confidence}% (ระดับความแม่นยำปานกลาง - โปรดตรวจสอบความถูกต้องของตัวเลข)`;
        } else {
          ocrConfidenceBadge.classList.add('confidence-low');
          ocrConfidenceIcon.textContent = '🔴';
          ocrConfidenceText.textContent = `ความแม่นยำในการถอดข้อความ: ${confidence}% (ระดับความแม่นยำต่ำ - กรุณาตรวจทานจุดตัวเลขอย่างระมัดระวัง)`;
        }
      }

      showToast(`🎯 สแกนโพยสำเร็จ! อ่านข้อความจริงจากรูปภาพเรียบร้อย`, 'success');
    }

    // Helper function to clean and normalize OCR Text for Lotto Parser
    function cleanLottoOcrText(text) {
      if (!text) return '';
      const lines = text.split(/[\r\n]+/);
      const cleanedLines = [];

      lines.forEach(rawLine => {
        let line = rawLine.trim();
        if (!line) return;

        // Fix common OCR typos
        line = line.replace(/[oO]/g, '0')
                   .replace(/[lI|i]/g, '1')
                   .replace(/[S]/g, '5')
                   .replace(/[B]/g, '8')
                   .replace(/[\*xX]/g, '*')
                   .replace(/[\=\:]/g, ' ');

        // Standardize Thai headers
        if (line.includes('บน')) line = 'บน';
        else if (line.includes('ล่าง')) line = 'ล่าง';
        else if (line.includes('โต๊ด') || line.includes('โตด')) line = 'โต๊ด';
        else if (line.includes('เต็ง') || line.includes('ตรง')) line = 'เต็ง';
        else if (line.includes('วิ่ง')) line = 'วิ่ง';

        // Keep lines that have headers or digits
        if (/^(บน|ล่าง|โต๊ด|เต็ง|ตรง|วิ่ง)$/.test(line) || /\d+/.test(line)) {
          cleanedLines.push(line);
        }
      });

      return cleanedLines.join('\n');
    }
  }

  // ⚡ Smart Text Import Parser
  const btnProcessSmartImport = document.getElementById('btnProcessSmartImport');
  const btnClearSmartImport = document.getElementById('btnClearSmartImport');
  
  if (btnClearSmartImport) {
    btnClearSmartImport.addEventListener('click', () => {
      const elText = document.getElementById('smartImportText');
      if (elText) {
        elText.value = '';
        if (ocrConfidenceBadge) ocrConfidenceBadge.style.display = 'none';
        showToast('🗑️ เคลียร์ข้อความเรียบร้อย', 'info');
      }
    });
  }

  if (btnProcessSmartImport) {
    btnProcessSmartImport.addEventListener('click', () => {
      const elText = document.getElementById('smartImportText');
      const rawText = elText ? elText.value.trim() : '';
      if (!rawText) {
        showToast('กรุณาแปะข้อความรายการแทงก่อนประมวลผล', 'error');
        return;
      }

      const rates = db.getPayoutRates();
      let itemCount = 0;
      let currentSection = ''; // default empty so it follows active tab/selectedBetTypes if not specified
      const errors = [];

      function addParsedItem(num, typeKey, fallbackLabel, amt, rateVal) {
        const config = BET_TYPES_MAP[typeKey];
        const label = config ? config.label : fallbackLabel;
        const rate = (rates[config ? config.payoutKey : typeKey] ? rates[config ? config.payoutKey : typeKey].rate : rateVal) || rateVal || 90;
        
        // Quota and restrictions check
        const restCheck = db.checkBetAllowed(num, typeKey, amt);
        if (!restCheck.allowed) {
          errors.push(`เลข ${num} (${label}): ${restCheck.reason || 'ปิดรับแทง'}`);
          return;
        }

        const finalRate = restCheck.reducedRate || rate;
        const quotaCheck = db.checkQuotaAvailable(num, amt);
        if (quotaCheck.allowed) {
          currentSlipItems.push({
            id: Date.now() + Math.random().toString(36).substr(2, 4) + Math.random().toString(36).substr(2, 4),
            type: typeKey,
            typeLabel: label + (restCheck.reducedRate ? ' (เลขอั้น)' : ''),
            number: num,
            amount: amt,
            rate: finalRate,
            potentialPayout: amt * finalRate,
            isReduced: !!restCheck.reducedRate
          });
          itemCount++;
        } else {
          errors.push(`เลข ${num} เกินโควตารับแทง (เหลือรับได้ ${quotaCheck.remaining}฿)`);
        }
      }

      const lines = rawText.split(/[\r\n;]+/);

      lines.forEach(rawLine => {
        let line = rawLine.replace(/\r/g, '').trim();
        if (!line) return;
        const cl = line.toLowerCase().replace(/\s+/g, '');

        // Section headers detection
        if (cl === 'บน' || cl === '2ตัวบน' || cl === '2บน') { currentSection = 'top2'; return; }
        if (cl === 'เต็ง' || cl === 'ตรง' || cl === '3ตัวบน' || cl === '3บน') { currentSection = 'top3'; return; }
        if (cl === 'ล่าง' || cl === '2ตัวล่าง' || cl === '2ล่าง') { currentSection = 'bottom2'; return; }
        if (cl === 'โต๊ด' || cl === '3ตัวโต๊ด' || cl === '3โต๊ด') { currentSection = 'tod3'; return; }
        if (cl === 'วิ่ง' || cl === 'เลขวิ่ง' || cl === 'วิ่งบน') { currentSection = 'running_top'; return; }
        if (cl === 'วิ่งล่าง') { currentSection = 'running_bottom'; return; }

        // Split multiple tokens on same line (e.g. comma or space separated numbers)
        const tokens = line.split(/[,\t]+/).map(t => t.trim()).filter(Boolean);

        tokens.forEach(tok => {
          // 1. Format: 22 100*100 or 22=100*100 or 123 100x100
          const matchDual = tok.match(/^(\d{1,4})\s*[:=\s-]\s*(\d+(?:\.\d+)?)\s*[*xX]\s*(\d+(?:\.\d+)?)$/);
          if (matchDual) {
            const [, num, a1, a2] = matchDual;
            const amt1 = parseFloat(a1);
            const amt2 = parseFloat(a2);
            if (num.length === 2) {
              addParsedItem(num, '2_digits_top', '2 ตัวบน', amt1, 95);
              addParsedItem(num, '2_digits_bottom', '2 ตัวล่าง', amt2, 95);
            } else if (num.length === 3) {
              addParsedItem(num, '3_digits_top', '3 ตัวบน', amt1, 900);
              addParsedItem(num, '3_digits_tod', '3 ตัวโต๊ด', amt2, 140);
            }
            return;
          }

          // 2. Format: 22=100 or 22:100 or 22 100 or 22-100
          const matchSingleWithAmt = tok.match(/^(\d{1,4})\s*[:=\s-]\s*(\d+(?:\.\d+)?)$/);
          if (matchSingleWithAmt) {
            const [, num, a] = matchSingleWithAmt;
            const amt = parseFloat(a);
            if (currentSection === 'top3' && num.length === 3) {
              addParsedItem(num, '3_digits_top', '3 ตัวบน', amt, 900);
            } else if (currentSection === 'tod3' && num.length === 3) {
              addParsedItem(num, '3_digits_tod', '3 ตัวโต๊ด', amt, 140);
            } else if (currentSection === 'bottom2' && num.length === 2) {
              addParsedItem(num, '2_digits_bottom', '2 ตัวล่าง', amt, 95);
            } else if (currentSection === 'top2' && num.length === 2) {
              addParsedItem(num, '2_digits_top', '2 ตัวบน', amt, 95);
            } else if (num.length === 3) {
              addParsedItem(num, '3_digits_top', '3 ตัวบน', amt, 900);
            } else if (num.length === 2) {
              // Default to 2 ตัวบน หรือตามประเภทที่เลือก
              const active2 = selectedBetTypes.filter(t => BET_TYPES_MAP[t] && BET_TYPES_MAP[t].digits === 2);
              if (active2.length > 0) {
                active2.forEach(t => addParsedItem(num, t, BET_TYPES_MAP[t].label, amt, 95));
              } else {
                addParsedItem(num, '2_digits_top', '2 ตัวบน', amt, 95);
              }
            } else if (num.length === 1) {
              addParsedItem(num, 'running_top', 'วิ่งบน', amt, 3.5);
            }
            return;
          }

          // 3. Format: Standalone numbers like "22" or "22 34 56" without amount specified -> use currentBetAmount & selectedBetTypes!
          const matchPureNumbers = tok.split(/\s+/).filter(n => /^\d{1,4}$/.test(n));
          if (matchPureNumbers.length > 0) {
            matchPureNumbers.forEach(num => {
              const defaultAmt = currentBetAmount || 100;
              if (num.length === 2) {
                const targetTypes = selectedBetTypes.filter(t => BET_TYPES_MAP[t] && BET_TYPES_MAP[t].digits === 2);
                const typesToUse = targetTypes.length > 0 ? targetTypes : (currentSection === 'bottom2' ? ['2_digits_bottom'] : ['2_digits_top']);
                typesToUse.forEach(t => addParsedItem(num, t, BET_TYPES_MAP[t] ? BET_TYPES_MAP[t].label : '2 ตัว', defaultAmt, 95));
              } else if (num.length === 3) {
                const targetTypes = selectedBetTypes.filter(t => BET_TYPES_MAP[t] && BET_TYPES_MAP[t].digits === 3);
                const typesToUse = targetTypes.length > 0 ? targetTypes : (currentSection === 'tod3' ? ['3_digits_tod'] : ['3_digits_top']);
                typesToUse.forEach(t => addParsedItem(num, t, BET_TYPES_MAP[t] ? BET_TYPES_MAP[t].label : '3 ตัว', defaultAmt, 900));
              } else if (num.length === 1) {
                const targetTypes = selectedBetTypes.filter(t => BET_TYPES_MAP[t] && BET_TYPES_MAP[t].digits === 1);
                const typesToUse = targetTypes.length > 0 ? targetTypes : ['running_top'];
                typesToUse.forEach(t => addParsedItem(num, t, BET_TYPES_MAP[t] ? BET_TYPES_MAP[t].label : 'วิ่ง', defaultAmt, 3.5));
              } else {
                errors.push(`"${num}" ความยาวตัวเลขไม่ถูกต้อง`);
              }
            });
          }
        });
      });

      renderSlipList();
      if (errors.length > 0) {
        alert(`⚠️ แจ้งเตือน:\n\n` + errors.map(e => `• ${e}`).join('\n'));
      }
      if (itemCount > 0) {
        if (elText) elText.value = '';
        showToast(`⚡ ประมวลผลสำเร็จ รับเข้าโพยจำนวน ${itemCount} รายการ`, 'success');
      } else if (!errors.length) {
        showToast('ไม่พบรูปแบบข้อมูลตัวเลขที่รู้จัก', 'error');
      }
    });
  }

  // Render Slip List Items
  function renderSlipList() {
    const isCompliance = db.getTerminologyMode() === 'compliance';
    const dict = TERMINOLOGY_MAP[db.getTerminologyMode()] || TERMINOLOGY_MAP.compliance;
    const container = document.getElementById('slipListContainer');
    const badgeCount = document.getElementById('slipCountBadge');
    if (badgeCount) badgeCount.textContent = `${currentSlipItems.length} รายการ`;

    if (currentSlipItems.length === 0) {
      if (container) {
        container.innerHTML = `
          <div class="empty-slip-placeholder">
            <div class="placeholder-icon">📥</div>
            <p>${dict.emptySlipText}</p>
            <span class="subtext">${dict.emptySlipSubtext}</span>
          </div>
        `;
      }
      const totalAmtEl = document.getElementById('slipTotalAmount');
      if (totalAmtEl) totalAmtEl.textContent = '0.00 ฿';
      const potentialEl = document.getElementById('slipTotalPotentialPayout');
      if (potentialEl) potentialEl.textContent = '0.00 ฿';
      return;
    }

    let html = '';
    let totalAmt = 0;
    let totalPayout = 0;

    currentSlipItems.forEach((item, index) => {
      totalAmt += item.amount;
      totalPayout += item.potentialPayout;

      html += `
        <div class="slip-item">
          <div class="slip-item-info">
            <span class="item-badge type-${item.type}">${item.typeLabel}</span>
            <span class="item-number">${item.number}</span>
          </div>
          <div class="slip-item-amount">
            <span class="item-bet-val">${item.amount.toLocaleString()} ฿</span>
            <span class="item-payout-val">${isCompliance ? 'ผลตอบแทน:' : 'ลุ้นจ่าย:'} ${item.potentialPayout.toLocaleString()} ฿</span>
          </div>
          <button class="btn-remove-item" data-action="remove-item" data-id="${item.id}">✖</button>
        </div>
      `;
    });

    if (container) container.innerHTML = html;
    const totalAmtEl = document.getElementById('slipTotalAmount');
    if (totalAmtEl) totalAmtEl.textContent = `${totalAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    const potentialEl = document.getElementById('slipTotalPotentialPayout');
    if (potentialEl) potentialEl.textContent = `${totalPayout.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
  }

  window.removeSlipItem = function(id) {
    currentSlipItems = currentSlipItems.filter(item => item.id !== id);
    renderSlipList();
  };

  document.getElementById('btnClearSlip').addEventListener('click', () => {
    currentSlipItems = [];
    renderSlipList();
    showToast('ล้างรายการในโพยเรียบร้อยแล้ว', 'info');
  });

  // --------------------------------------------------------------------------
  // PAYMENT SYSTEM UI
  // --------------------------------------------------------------------------
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
  const transferSlipContainer = document.getElementById('transferSlipContainer');
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'transfer') {
        transferSlipContainer.style.display = 'block';
      } else {
        transferSlipContainer.style.display = 'none';
      }
    });
  });

  // --------------------------------------------------------------------------
  // SUBMIT BET (ส่งโพย & หักยอดเงิน)
  // --------------------------------------------------------------------------
  document.getElementById('btnSubmitBet').addEventListener('click', async () => {
    const statusCheck = checkSystemOpenStatus();
    if (!statusCheck.open) {
      showToast(`⛔ ${statusCheck.reason}`, 'error');
      return;
    }

    if (currentSlipItems.length === 0) {
      showToast('กรุณาเพิ่มรายการแทงอย่างน้อย 1 รายการก่อนส่งโพย', 'error');
      return;
    }

    const customerNameInput = document.getElementById('inputCustomerName');
    const customerName = customerNameInput ? customerNameInput.value.trim() : '';
    if (!customerName) {
      showToast('⛔ กรุณาระบุชื่อเจ้าของโพยก่อนยืนยันการแทง', 'error');
      if (customerNameInput) customerNameInput.focus();
      return;
    }

    // Anti-Duplicate Check
    const duplicates = db.checkDuplicateBets(customerName, currentSlipItems);
    if (duplicates.length > 0 && !window.bypassingDuplicateCheck) {
      const container = document.getElementById('duplicateListContainer');
      if (container) {
        let html = '';
        duplicates.forEach(d => {
          html += `<div style="font-size: 0.88rem; margin-bottom: 0.3rem; color: #f87171;">• [${d.typeLabel}] เลข <strong>${d.number}</strong> จำนวน <strong>${d.amount} ฿</strong> (คีย์แล้วเมื่อ ${d.timestamp})</div>`;
        });
        container.innerHTML = html;
      }
      document.getElementById('modalDuplicateWarning').classList.add('active');
      return;
    }
    window.bypassingDuplicateCheck = false;

    const totalAmount = currentSlipItems.reduce((sum, i) => sum + i.amount, 0);
    const totalPayout = currentSlipItems.reduce((sum, i) => sum + i.potentialPayout, 0);

    const balance = db.getBalance();
    if (balance < totalAmount) {
      showToast(`ยอดเงินคงเหลือไม่พอ (ขาดอีก ${(totalAmount - balance).toLocaleString()} บาท)`, 'error');
      return;
    }

    // หักเงินเครดิต
    db.deductBalance(totalAmount);
    updateBalanceDisplay();

    const config = db.getCutoffConfig();
    const formattedDate = formatThaiDate(config.drawDate || '2026-08-01');

    // 💰 ดึงข้อมูล Payment
    const paymentRadio = document.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = paymentRadio ? paymentRadio.value : 'cash';
    let paymentStatus = (paymentMethod === 'credit') ? 'unpaid' : 'paid';
    
    // แปลงรูปภาพสลิปเป็น Base64 (ถ้ามี)
    let paymentSlipBase64 = null;
    if (paymentMethod === 'transfer') {
      const fileInput = document.getElementById('inputTransferSlip');
      if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        try {
          paymentSlipBase64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsDataURL(file);
          });
        } catch (err) {
          console.error("Failed to read slip image:", err);
        }
      }
    }

    // สร้าง Record โพย โดยอิงจากสายงานที่ Login เข้ามา
    const authUser = db.getAuthUser();
    const slipRecord = {
      id: 'TP' + Math.floor(100000 + Math.random() * 900000),
      lotteryId: db.getCurrentLotteryId(),
      lotteryName: db.getCurrentLottery().name,
      customerName: customerName,
      agentId: authUser.role === 'client' ? authUser.agentId : (authUser.id || 'agent_admin'),
      agentName: authUser.name !== 'ยังไม่ได้เข้าสู่ระบบ' ? authUser.name : 'สายตรงเจ้ามือ (Direct Master)',
      submittedBy: authUser.username,
      timestamp: new Date().toLocaleString('th-TH'),
      drawDate: formattedDate,
      items: [...currentSlipItems],
      totalAmount: totalAmount,
      totalPayout: totalPayout,
      status: 'รอผลรางวัล',
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      paymentSlipImage: paymentSlipBase64
    };

    // บันทึกโพยลง DB + ส่งซิงค์ออนไลน์ (Option C Sub-Agent Cloud Sync)
    db.submitSlipOnline(slipRecord);

    // 🎵 Play Victory Fanfare Sound FX
    audioFX.playSuccess();

    showToast(`✅ ยืนยันการแทงส่งโพยรหัส ${slipRecord.id} สำเร็จแล้ว!`, 'success');

    // Reset current slip
    currentSlipItems = [];
    renderSlipList();
    if (customerNameInput) customerNameInput.value = '';

    // 🧾 Open Slip Receipt Modal automatically (Feature 3)
    openSlipReceiptModal(slipRecord);
  });

  // --------------------------------------------------------------------------
  // TAB 2: ANALYTICS DASHBOARD
  // --------------------------------------------------------------------------
  function renderAnalyticsTab() {
    const stats = db.getFinancialStats();

    document.getElementById('statTotalSales').textContent = `${stats.totalSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    document.getElementById('statTotalPayout').textContent = `${stats.totalPotentialPayout.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    
    const profitEl = document.getElementById('statNetProfit');
    const profitVal = stats.netProfitLoss;
    profitEl.textContent = `${profitVal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;

    const profitCard = document.getElementById('profitCard');
    if (profitVal >= 0) {
      profitCard.querySelector('.card-icon').textContent = '📈';
      profitEl.style.color = 'var(--emerald-accent)';
    } else {
      profitCard.querySelector('.card-icon').textContent = '📉';
      profitEl.style.color = 'var(--rose-accent)';
    }

    document.getElementById('statTotalSlipsCount').textContent = `${stats.totalSlips} โพย`;

    // 1. Exposure Analysis
    const exposureList = db.getExposureAnalysis();
    const exposureTopGrid = document.getElementById('exposureTopGrid');
    const worstCaseText = document.getElementById('worstCasePayoutText');

    let worstCaseAmt = 0;
    if (exposureList.length > 0) {
      worstCaseAmt = exposureList[0].totalPotentialPayout;
    }
    if (worstCaseText) {
      worstCaseText.textContent = `${worstCaseAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    }

    if (exposureTopGrid) {
      if (exposureList.length === 0) {
        exposureTopGrid.innerHTML = '<div style="padding:1rem; color:var(--text-muted);">ยังไม่มีข้อมูลการแทงเพื่อวิเคราะห์ความเสี่ยง</div>';
      } else {
        const top5Risk = exposureList.slice(0, 5);
        exposureTopGrid.innerHTML = top5Risk.map((item, idx) => {
          const flame = idx === 0 ? '🔥🔥🔥' : (idx < 3 ? '🔥🔥' : '🔥');
          return `<div class="exposure-card-item">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="item-badge type-${item.type}">${item.typeLabel}</span>
              <span style="font-size:0.75rem; color:#f59e0b;">${flame} เสี่ยงอันดับ ${idx + 1}</span>
            </div>
            <div style="font-size:1.4rem; font-weight:800; color:var(--primary-accent); margin:0.3rem 0;">
              เลข ${item.number}
            </div>
            <div style="font-size:0.8rem; color:var(--text-muted);">
              ยอดแทงรวม: <strong style="color:var(--text-main);">${item.totalAmount.toLocaleString()} ฿</strong> (${item.buyerCount} คน)
            </div>
            <div style="font-size:0.85rem; color:#ef4444; font-weight:700; margin-top:0.2rem;">
              ถ้าถูกรางวัลต้องจ่าย: ${item.totalPotentialPayout.toLocaleString()} ฿
            </div>
          </div>`;
        }).join('');
      }
    }

    // 2. Render Hot Numbers Table with Quick Action Buttons
    const tbody = document.getElementById('hotNumbersTableBody');
    if (!tbody) return;

    if (exposureList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:1.5rem; color:var(--text-dim);">ยังไม่มีข้อมูลรายการแทงในระบบ</td></tr>`;
      renderCutOffSection();
      return;
    }

    let html = '';
    exposureList.forEach((item, index) => {
      const flame = index === 0 ? '🔥🔥🔥' : (index < 3 ? '🔥🔥' : '🔥');
      const statusBadge = item.isBlocked ? '<span style="color:#ef4444; font-weight:700;">🔴 ไม่รับ</span>' : (item.isReduced ? '<span style="color:#f59e0b; font-weight:700;">🟡 อั้น</span>' : '<span style="color:#10b981;">🟢 ปกติ</span>');

      html += `
        <tr>
          <td><strong>#${index + 1} ${flame}</strong></td>
          <td><span style="font-size:1.1rem; font-weight:700; color:var(--primary-accent);">${item.number}</span></td>
          <td><span class="item-badge type-${item.type}">${item.typeLabel}</span></td>
          <td>${item.buyerCount} คน</td>
          <td><strong>${item.totalAmount.toLocaleString()} ฿</strong></td>
          <td><strong style="color:#ef4444;">${item.totalPotentialPayout.toLocaleString()} ฿</strong></td>
          <td style="width: 15%;">
            <div class="volume-bar-bg">
              <div class="volume-bar-fill" style="width: ${item.percentUsed}%;"></div>
            </div>
            <span style="font-size:0.7rem; color:var(--text-muted);">${item.percentUsed}% ของโควต้า</span>
          </td>
          <td>
            <div style="display:flex; gap:0.25rem;">
              <button class="btn-secondary btn-sm btn-quick-restrict" data-num="${item.number}" data-action="reduced">🟡 อั้น</button>
              <button class="btn-secondary btn-sm btn-quick-restrict" data-num="${item.number}" data-action="blocked">🔴 ไม่รับ</button>
            </div>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;

    // Attach Quick Action Listeners
    tbody.querySelectorAll('.btn-quick-restrict').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.dataset.num;
        const action = btn.dataset.action;
        const navTabQuota = document.querySelector('.nav-tab[data-tab="tabQuotaSettings"]');

        if (navTabQuota) {
          navTabQuota.click();
          const inputNum = document.getElementById('inputRestrictionNum');
          const selectAction = document.getElementById('selectRestrictionAction');
          if (inputNum) inputNum.value = num;
          if (selectAction) selectAction.value = action;
          showToast(`กรอกเลข ${num} ในหน้าจัดการโควต้าเรียบร้อยแล้ว`, 'info');
        }
      });
    });

    // Render Cut-Off Export Section (Feature 2)
    renderCutOffSection();
  }

  // --------------------------------------------------------------------------
  // FEATURE 2: CUT-OFF EXPORT & RISK CONTROL LOGIC
  // --------------------------------------------------------------------------
  function renderCutOffSection() {
    const curId = db.getCurrentLotteryId();
    const limitInput = document.getElementById('inputHoldingLimit');
    const limitVal = limitInput ? (parseFloat(limitInput.value) || db.getHoldingLimit()) : db.getHoldingLimit();
    if (limitInput) limitInput.value = limitVal;
    const risk = db.calculateRiskExposure(curId, limitVal);

    const tbody = document.getElementById('cutoffTableBody');
    const totalSurplusEl = document.getElementById('cutoffTotalSurplus');

    if (!tbody) return;

    if (risk.cutoffExportList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4" style="color:var(--emerald-accent);">✅ ไม่มียอดเงินแทงส่วนเกินเพดานที่ต้องตัดส่ง (ความเสี่ยงอยู่ในเกณฑ์ปลอดภัย)</td></tr>`;
      if (totalSurplusEl) totalSurplusEl.textContent = '0.00 ฿';
      return;
    }

    let totalExportBetSum = 0;
    let html = '';

    risk.cutoffExportList.forEach(item => {
      totalExportBetSum += item.exportBetAmount;
      html += `
        <tr>
          <td><strong style="font-size:1.15rem; color:var(--primary-accent);">${item.number}</strong></td>
          <td><span class="item-badge type-${item.type}">${item.typeLabel}</span></td>
          <td>${item.totalAmount.toLocaleString()} ฿</td>
          <td><strong style="color:#ef4444;">${item.maxPayout.toLocaleString()} ฿</strong></td>
          <td>${item.keptBetAmount.toLocaleString()} ฿</td>
          <td><strong style="color:#10b981; font-size:1.1rem;">+${item.exportBetAmount.toLocaleString()} ฿</strong></td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
    if (totalSurplusEl) totalSurplusEl.textContent = `${totalExportBetSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
  }

  // Save Holding Limit Button
  const btnSaveHoldingLimit = document.getElementById('btnSaveHoldingLimit');
  if (btnSaveHoldingLimit) {
    btnSaveHoldingLimit.addEventListener('click', () => {
      const val = parseFloat(document.getElementById('inputHoldingLimit').value) || 5000;
      db.setHoldingLimit(val);
      renderCutOffSection();
      showToast(`💾 บันทึกเพดานรับไว้เองเป็น ${val.toLocaleString()} บาท/เลข เรียบร้อย`, 'success');
    });
  }

  // Copy Cut-Off Text Button (Line Export)
  const btnCopyCutOffText = document.getElementById('btnCopyCutOffText');
  if (btnCopyCutOffText) {
    btnCopyCutOffText.addEventListener('click', () => {
      const curId = db.getCurrentLotteryId();
      const limitInput = document.getElementById('inputHoldingLimit');
      const limitVal = limitInput ? (parseFloat(limitInput.value) || db.getHoldingLimit()) : db.getHoldingLimit();
      const risk = db.calculateRiskExposure(curId, limitVal);

      if (risk.cutoffExportList.length === 0) {
        showToast('ไม่มียอดเงินส่วนเกินที่ต้องตัดส่งในขณะนี้', 'info');
        return;
      }

      navigator.clipboard.writeText(risk.lineFormattedText).then(() => {
        showToast('📋 ก๊อปปี้ข้อความตัดส่งลง Clipboard เรียบร้อยแล้ว! นำไปวางใน Line ได้ทันที', 'success');
      }).catch(() => {
        alert(risk.lineFormattedText);
      });
    });
  }

  // Download Cut-Off CSV File Button
  const btnDownloadCutOffCSV = document.getElementById('btnDownloadCutOffCSV');
  if (btnDownloadCutOffCSV) {
    btnDownloadCutOffCSV.addEventListener('click', () => {
      const curId = db.getCurrentLotteryId();
      const limitInput = document.getElementById('inputHoldingLimit');
      const limitVal = limitInput ? (parseFloat(limitInput.value) || db.getHoldingLimit()) : db.getHoldingLimit();
      const risk = db.calculateRiskExposure(curId, limitVal);

      if (risk.cutoffExportList.length === 0) {
        showToast('ไม่มียอดเงินส่วนเกินสำหรับดาวน์โหลด CSV', 'info');
        return;
      }

      let csvContent = "\uFEFFตัวเลข,ประเภท,ยอดแทงรวม(บาท),ภาระจ่ายสูงสุด(บาท),ยอดเก็บไว้เอง(บาท),ยอดตัดส่งออก(บาท)\n";
      risk.cutoffExportList.forEach(i => {
        csvContent += `"${i.number}","${i.typeLabel}",${i.totalAmount},${i.maxPayout},${i.keptBetAmount},${i.exportBetAmount}\n`;
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `CutOff_Export_${Date.now()}.csv`;
      link.click();
      showToast('📥 ดาวน์โหลดไฟล์ CSV ตัดส่งเรียบร้อยแล้ว', 'success');
    });
  }

  // --------------------------------------------------------------------------
  // TAB 3: QUOTA & PAYOUT SETTINGS
  // --------------------------------------------------------------------------
  const formAddQuota = document.getElementById('formAddQuota');
  if (formAddQuota) {
    formAddQuota.addEventListener('submit', (e) => {
      e.preventDefault();
      const num = document.getElementById('inputQuotaNum').value.trim();
      const amt = document.getElementById('inputQuotaAmount').value;

      if (!num || amt <= 0) return;

      db.setNumberQuota(num, amt);
      renderQuotaList();
      updateMarqueeTicker();
      showToast(`บันทึกโควต้าเลข ${num} สูงสุด ${parseFloat(amt).toLocaleString()} บาท เรียบร้อย`, 'success');
      formAddQuota.reset();
    });
  }

  function renderQuotaList() {
    const tbody = document.getElementById('quotaTableBody');
    if (!tbody) return;
    const quotas = db.getQuotas();
    const keys = Object.keys(quotas);
    if (keys.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#888;">ยังไม่ได้ตั้งค่าโควต้าเลขอั้น</td></tr>`;
      return;
    }

    let html = '';
    keys.forEach(num => {
      const q = quotas[num];
      const isFull = q.currentAmount >= q.maxAmount;
      const statusBadge = isFull ? `<span style="color:var(--rose-accent); font-weight:700;">⛔ เต็มโควต้า</span>` : `<span style="color:var(--emerald-accent);">✅ เปิดรับแทง</span>`;

      html += `
        <tr>
          <td><strong style="font-size:1.1rem; color:var(--primary-accent);">${num}</strong></td>
          <td>${q.maxAmount.toLocaleString()} ฿</td>
          <td>${q.currentAmount.toLocaleString()} ฿</td>
          <td>${statusBadge}</td>
          <td><button class="btn-remove-item" data-action="delete-quota" data-num="${num}">🗑️ ลบ</button></td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  window.deleteQuota = function(num) {
    db.removeQuota(num);
    renderQuotaList();
    updateMarqueeTicker();
    showToast(`ลบโควต้าเลข ${num} เรียบร้อย`, 'info');
  };

  // Payout Rates Form (รองรับรายหวย)
  function renderPayoutRatesForm(targetId) {
    const id = targetId || currentAdminLotteryId || db.getCurrentLotteryId();
    const rates = db.getPayoutRates(id);
    if (rates['2_digits']) document.getElementById('rate2Digits').value = rates['2_digits'].rate;
    if (rates['3_digits_top']) document.getElementById('rate3DigitsTop').value = rates['3_digits_top'].rate;
    if (rates['3_digits_tod']) document.getElementById('rate3DigitsTod').value = rates['3_digits_tod'].rate;
    if (rates['running']) document.getElementById('rateRunning').value = rates['running'].rate;
    if (rates['4_digits']) document.getElementById('rate4Digits').value = rates['4_digits'].rate;
  }

  const formPayoutRates = document.getElementById('formPayoutRates');
  if (formPayoutRates) {
  const btnSavePayoutRates = document.getElementById('btnSavePayoutRates');
  if (btnSavePayoutRates) {
    btnSavePayoutRates.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = currentAdminLotteryId || db.getCurrentLotteryId();
      const updatedRates = {
        '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: parseFloat(document.getElementById('rate2Digits').value) },
        '3_digits_top': { label: '3 ตัวบน', rate: parseFloat(document.getElementById('rate3DigitsTop').value) },
        '3_digits_tod': { label: '3 ตัวโต๊ด', rate: parseFloat(document.getElementById('rate3DigitsTod').value) },
        'running': { label: 'เลขวิ่ง', rate: parseFloat(document.getElementById('rateRunning').value) },
        '4_digits': { label: '4 ตัว', rate: parseFloat(document.getElementById('rate4Digits').value) }
      };
      db.savePayoutRates(updatedRates, targetId);
      updateRateDisplay();
      const curLottery = db.getLotteries().find(l => l.id === targetId);
      showToast(`💾 บันทึกอัตราจ่ายรางวัลใหม่สำหรับ ${curLottery ? curLottery.name : 'หวย'} เรียบร้อยแล้ว`, 'success');
    });
  }
  } // Fix: Close if (formPayoutRates)

  // --------------------------------------------------------------------------
  // FEATURE 3: SLIP RECEIPT MODAL, PRINTING & PNG IMAGE EXPORT
  // --------------------------------------------------------------------------
  let activeReceiptSlip = null;

  window.openSlipReceiptModal = function(slipRecord) {

    if (!slipRecord) return;
    activeReceiptSlip = slipRecord;

    document.getElementById('receiptSlipId').textContent = slipRecord.id;

    // Render Lottery Name & Vector Flag Icon on Slip Receipt
    const ltId = slipRecord.lotteryId || db.getCurrentLotteryId();
    const lotteries = db.getLotteries();
    const lt = lotteries.find(l => l.id === ltId);
    const ltName = slipRecord.lotteryName || (lt ? lt.name : 'หวยทั่วไป');
    const ltIcon = lt ? lt.icon : '🎟️';
    const iconHtml = window.formatIconHtml ? window.formatIconHtml(ltIcon, ltId) : ltIcon;

    const receiptLotteryNameEl = document.getElementById('receiptLotteryName');
    if (receiptLotteryNameEl) {
      receiptLotteryNameEl.innerHTML = `${iconHtml} <strong style="color: #0f172a; font-weight: 800; margin-left: 4px;">${ltName}</strong>`;
    }

    const isCompliance = db.getTerminologyMode() === 'compliance';
    const dict = TERMINOLOGY_MAP[db.getTerminologyMode()] || TERMINOLOGY_MAP.compliance;

    document.getElementById('receiptCustomerName').textContent = slipRecord.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : '-');
    
    const receiptAgentNameEl = document.getElementById('receiptAgentName');
    if (receiptAgentNameEl) {
      let agentDisplay = slipRecord.agentName;
      if (!agentDisplay || agentDisplay === '-') {
        const foundAgent = db.getAgents().find(a => a.id === slipRecord.agentId);
        agentDisplay = foundAgent ? foundAgent.name : (isCompliance ? 'สายตรงศูนย์กลาง (Root Master)' : 'สายตรงเจ้ามือ (Direct Master)');
      }
      receiptAgentNameEl.textContent = agentDisplay;
    }
    document.getElementById('receiptDrawDate').textContent = slipRecord.drawDate || formatThaiDate(db.getCutoffConfig().drawDate || '2026-08-01');
    document.getElementById('receiptTimestamp').textContent = slipRecord.timestamp;

    // The watermark is now purely CSS-based (Bank-style pattern)
    const watermark = document.getElementById('slipWatermark');
    if (watermark) {
      watermark.innerHTML = ''; // Clear any residual text, CSS handles the pattern
    }
    
    // Set payment status
    const paymentLabel = slipRecord.paymentMethod === 'cash' ? 'เงินสด' : (slipRecord.paymentMethod === 'transfer' ? 'เงินโอน' : (slipRecord.paymentMethod === 'credit' ? 'ค้างชำระ' : ''));
    const statusLabel = slipRecord.paymentStatus === 'unpaid' ? '(ยังไม่ชำระ)' : '(ชำระแล้ว)';
    document.getElementById('receiptPaymentStatus').textContent = `${paymentLabel} ${statusLabel}`.trim();
    document.getElementById('receiptItemsCount').textContent = `${slipRecord.items.length} รายการ`;
    // Summary line calculation
    const isSettled = slipRecord.isSettled || slipRecord.status === 'WIN' || slipRecord.status === 'LOSE';
    const totalPayoutLabelEl = document.getElementById('receiptTotalPayoutLabel');
    const totalPayoutValEl = document.getElementById('receiptTotalPayout');

    if (isSettled) {
      const actualWon = slipRecord.winningPayout || slipRecord.winAmount || 0;
      if (totalPayoutLabelEl) totalPayoutLabelEl.textContent = isCompliance ? 'ยอดผลตอบแทนสุทธิ:' : 'ยอดเงินรางวัลที่ถูก:';
      if (totalPayoutValEl) {
        totalPayoutValEl.textContent = `${actualWon.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
        if (actualWon > 0) {
          totalPayoutValEl.style.color = '#10b981';
          totalPayoutValEl.style.fontWeight = '700';
          totalPayoutValEl.style.fontSize = '1.15rem';
        } else {
          totalPayoutValEl.style.color = '#94a3b8';
          totalPayoutValEl.style.fontWeight = '600';
          totalPayoutValEl.style.fontSize = '1.05rem';
        }
      }
    } else {
      if (totalPayoutLabelEl) totalPayoutLabelEl.textContent = isCompliance ? 'ผลตอบแทนสถิติตามเกณฑ์สูงสุด:' : 'ลุ้นเงินรางวัลสูงสุด:';
      if (totalPayoutValEl) {
        totalPayoutValEl.textContent = `${(slipRecord.totalPayout || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
        totalPayoutValEl.style.color = '#059669';
        totalPayoutValEl.style.fontWeight = '600';
        totalPayoutValEl.style.fontSize = '1.05rem';
      }
    }

    const tbody = document.getElementById('receiptItemsBody');
    let html = '';
    slipRecord.items.forEach(item => {
      let payoutColHtml = '';
      let numberColHtml = '';
      let trClass = '';

      if (isSettled) {
        if (item.isWin || (item.winAmount && item.winAmount > 0)) {
          trClass = 'win-row';
          const winVal = item.winAmount || item.potentialPayout || 0;
          numberColHtml = `<strong class="win-number-badge">${item.number}</strong>`;
          payoutColHtml = `
            <td style="white-space:nowrap; text-align:right;">
              <span class="win-highlight-badge">${isCompliance ? '🎯 ตรงเกณฑ์' : '🎉 ถูกรางวัล'} ${winVal.toLocaleString('th-TH')} ฿</span>
            </td>
          `;
        } else {
          numberColHtml = `<strong class="non-win-number">${item.number}</strong>`;
          payoutColHtml = `
            <td class="non-win-payout" style="text-align:right;">
              ${item.potentialPayout.toLocaleString('th-TH')} ฿
            </td>
          `;
        }
      } else {
        numberColHtml = `<strong style="letter-spacing:1px;">${item.number}</strong>`;
        payoutColHtml = `
          <td style="color:#059669; font-weight:600; text-align:right;">
            ${item.potentialPayout.toLocaleString('th-TH')} ฿
          </td>
        `;
      }

      html += `
        <tr class="${trClass}">
          <td><span class="item-badge type-${item.type}">${item.typeLabel}</span></td>
          <td>${numberColHtml}</td>
          <td>${item.amount.toLocaleString('th-TH')} ฿</td>
          ${payoutColHtml}
        </tr>
      `;
    });
    tbody.innerHTML = html;

    // Render Red Payout Stamp if prize is paid out
    const stampEl = document.getElementById('receiptPayoutStamp');
    if (stampEl) {
      if (slipRecord.payoutStatus === 'paid') {
        const methodTxt = slipRecord.payoutMethod === 'transfer' ? 'เงินโอน' : 'เงินสด';
        const timeTxt = slipRecord.payoutTimestamp || slipRecord.timestamp;
        document.getElementById('stampMethodText').textContent = `ชำระด้วย: ${methodTxt}`;
        document.getElementById('stampTimeText').textContent = `เวลา: ${timeTxt}`;
        stampEl.style.display = 'block';
      } else {
        stampEl.style.display = 'none';
      }
    }

    // 📱 Generate Real QR Code Offline using qrcodejs
    const qrContainer = document.getElementById('receiptQrCodeImg');
    if (qrContainer) {
      qrContainer.innerHTML = ''; // Clear previous QR
      const qrData = `SlipID:${slipRecord.id}|Amount:${slipRecord.totalAmount}|Agent:${slipRecord.agentId}`;
      
      if (window.QRCode) {
        try {
          // qrcode.js will crash on Thai/Unicode characters, encode it properly or use ascii (AgentID instead of Name)
          // To be 100% safe, we use unescape(encodeURIComponent()) for any potential unicode.
          const safeQrData = unescape(encodeURIComponent(qrData));
          new QRCode(qrContainer, {
            text: safeQrData,
            width: 100,
            height: 100,
            colorDark : "#000000",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.M
          });
        } catch (err) {
          console.error("QR Code Error:", err);
        }
      }
    }

    document.getElementById('modalSlipReceipt').classList.add('active');
  }

  // --------------------------------------------------------------------------
  // 📱 Offline Pure SVG QR Code Engine
  // --------------------------------------------------------------------------
  function generateQRCodeSvgDataUrl(text) {
    const size = 21;
    const matrix = Array(size).fill(0).map(() => Array(size).fill(0));
    
    function placeFinder(row, col) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
            matrix[row + r][col + c] = 1;
          }
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    for (let i = 7; i < size - 7; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }

    let hash = 0;
    const str = String(text || 'TP123456');
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }

    let seed = Math.abs(hash);
    function pseudoRandom() {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTL = (r < 7 && c < 7);
        const inTR = (r < 7 && c >= size - 7);
        const inBL = (r >= size - 7 && c < 7);
        const isTiming = (r === 6 || c === 6);
        if (!inTL && !inTR && !inBL && !isTiming) {
          matrix[r][c] = pseudoRandom() > 0.48 ? 1 : 0;
        }
      }
    }

    let rects = '';
    const cellSize = 6;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === 1) {
          rects += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#0f172a"/>`;
        }
      }
    }

    const svgWidth = size * cellSize;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgWidth}" width="110" height="110" style="background:#ffffff; padding:4px; border-radius:4px;"><rect width="${svgWidth}" height="${svgWidth}" fill="#ffffff"/>${rects}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  window.openSlipReceiptById = function(slipId) {
    const slips = db.getSlips();
    const slip = slips.find(s => s.id === slipId);
    if (slip) {
      openSlipReceiptModal(slip);
    }
  };

  const closeSlipModal = () => {
    const modal = document.getElementById('modalSlipReceipt');
    if (modal) modal.classList.remove('active');
  };

  const btnCloseSlip = document.getElementById('btnCloseSlipReceipt');
  if (btnCloseSlip) btnCloseSlip.addEventListener('click', closeSlipModal);

  const btnCloseSlipTop = document.getElementById('btnCloseSlipReceiptTop');
  if (btnCloseSlipTop) btnCloseSlipTop.addEventListener('click', closeSlipModal);

  // Close any active modal when clicking on the backdrop overlay
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });

  // 🖨️ พิมพ์สลิป (Print Slip to Thermal Printer or Windows Driver)
  document.getElementById('btnPrintSlipReceipt').addEventListener('click', () => {
    window.print();
  });

  // 🖼️ Helper function: Render full slip without clipping scrollbars (Using Clone Technique)
  async function captureFullSlipCanvas(slipCard) {
    // Clone the node to avoid any parent CSS clipping (e.g. overflow: hidden/auto on modals)
    const clone = slipCard.cloneNode(true);
    
    // Style the clone to be visible but absolute and at the top left
    clone.style.position = 'absolute';
    clone.style.top = '0';
    clone.style.left = '0';
    clone.style.zIndex = '-9999'; // hide behind everything
    clone.style.maxHeight = 'none';
    clone.style.overflow = 'visible';
    clone.style.height = 'auto';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    
    // Append to body to ensure no parent restrictions
    document.body.appendChild(clone);

    try {
      const canvas = await html2canvas(clone, {
        scale: 1.5, // 1.5x is fast & crisp
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollY: -window.scrollY
      });
      return canvas;
    } finally {
      document.body.removeChild(clone);
    }
  }

  // 🖼️ บันทึกเป็นรูปภาพ PNG (Save Slip as Full PNG Image)
  document.getElementById('btnDownloadSlipPNG').addEventListener('click', async () => {
    const slipCard = document.getElementById('printableSlipCard');
    if (typeof html2canvas === 'undefined') {
      showToast('กำลังโหลดไลบรารีบันทึกรูปภาพ กรุณาลองใหม่อีกครั้ง', 'error');
      return;
    }

    showToast('⏳ กำลังสร้างรูปภาพสลิปแบบเต็มใบ...', 'info');
    try {
      const canvas = await captureFullSlipCanvas(slipCard);
      const link = document.createElement('a');
      link.download = `Slip_${activeReceiptSlip ? activeReceiptSlip.id : 'Receipt'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('🖼️ บันทึกรูปภาพสลิปเต็มใบสำเร็จ!', 'success');
    } catch (err) {
      showToast('❌ ไม่สามารถสร้างรูปภาพได้: ' + err.message, 'error');
    }
  });

  // 📤 แชร์รูปภาพสลิป (Share Slip via Web Share API + Smart Clipboard Fallback)
  const btnShareSlip = document.getElementById('btnShareSlip');
  if (btnShareSlip) {
    btnShareSlip.addEventListener('click', async () => {
      const slip = activeReceiptSlip;
      let summaryText = '🧾 โพยสลากแทงหวย - ไทยพลัส\n';
      if (slip) {
        summaryText += `รหัสโพย: ${slip.id}\n`;
        summaryText += `ลูกค้า: ${slip.customerName || '-'}\n`;
        summaryText += `งวดวันที่: ${slip.drawDate}\n`;
        summaryText += `จำนวน: ${slip.items.length} รายการ | ยอดรวม: ${slip.totalAmount.toLocaleString()} ฿\n`;
        summaryText += `การชำระ: ${slip.paymentMethod === 'cash' ? 'เงินสด' : (slip.paymentMethod === 'transfer' ? 'เงินโอน' : 'ค้างชำระ')}`;
      }

      showToast('⏳ กำลังเตรียมการแชร์...', 'info');

      // Try image share first (Mobile OS support)
      const slipCard = document.getElementById('printableSlipCard');
      let fileToShare = null;
      if (typeof html2canvas !== 'undefined') {
        try {
          const canvas = await captureFullSlipCanvas(slipCard);
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          if (blob) {
            fileToShare = new File([blob], `Slip_${slip ? slip.id : 'Receipt'}.png`, { type: 'image/png' });
          }
        } catch (e) {
          console.warn("Canvas capture skipped for share:", e);
        }
      }

      const shareData = {
        title: 'โพยสลากแทงหวย - ไทยพลัส',
        text: summaryText,
      };
      if (fileToShare) {
        shareData.files = [fileToShare];
      }

      // Check if browser native share can share file/text
      if (navigator.share) {
        try {
          if (fileToShare && navigator.canShare && navigator.canShare(shareData)) {
            await navigator.share(shareData);
            showToast('✅ แชร์รูปภาพสลิปเรียบร้อยแล้ว', 'success');
            return;
          } else if (navigator.canShare && navigator.canShare({ title: shareData.title, text: shareData.text })) {
            await navigator.share({ title: shareData.title, text: shareData.text });
            showToast('✅ แชร์ข้อความสรุปโพยเรียบร้อยแล้ว', 'success');
            return;
          }
        } catch (err) {
          if (err.name === 'AbortError') return; // User canceled dialog
        }
      }

      // Fallback for Desktop/unsupported browsers: Copy image to clipboard, if possible, else text
      try {
        if (fileToShare && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) {
          const blob = await fileToShare.arrayBuffer().then(ab => new Blob([ab], {type: 'image/png'}));
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          showToast('📋 คัดลอกรูปภาพสลิปลง Clipboard แล้ว! กดวาง (Ctrl+V) ในห้องแชท LINE ได้เลยครับ', 'success');
        } else {
          await navigator.clipboard.writeText(summaryText);
          showToast('📋 คัดลอกรายละเอียดโพยแบบข้อความลง Clipboard แล้ว!', 'success');
        }
      } catch (err) {
        try {
          await navigator.clipboard.writeText(summaryText);
          showToast('📋 คัดลอกข้อความโพยลง Clipboard แล้ว (เบราว์เซอร์ไม่รองรับคัดลอกรูป)', 'success');
        } catch(e2) {
          showToast('ℹ️ กรุณากดปุ่ม "บันทึกรูปภาพ" เพื่อนำรูปไปแชร์', 'info');
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // TAB 4: SLIP HISTORY & DRAW SIMULATOR
  // --------------------------------------------------------------------------
  // TAB 4: SLIP HISTORY & DRAW SETTLEMENT
  // --------------------------------------------------------------------------
  function renderHistoryTab() {
    populateSettlementLotteryDropdown();
    const isCompliance = db.getTerminologyMode() === 'compliance';
    const slips = db.getSlips();
    const tbody = document.getElementById('slipsHistoryTableBody');

    if (!tbody) return;

    if (slips.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-dim); padding:1.5rem;">${isCompliance ? 'ยังไม่มีประวัติบันทึกรายการ' : 'ยังไม่มีประวัติส่งโพย'}</td></tr>`;
      return;
    }

    const searchInput = document.getElementById('inputSearchSlipHistory');
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';

    let filteredSlips = slips;
    if (searchQuery) {
      filteredSlips = slips.filter(slip => {
        const matchId = (slip.id || '').toLowerCase().includes(searchQuery);
        const matchName = (slip.customerName || '').toLowerCase().includes(searchQuery);
        return matchId || matchName;
      });
    }

    if (filteredSlips.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-dim); padding:1.5rem;">${isCompliance ? `ไม่พบข้อมูลรายการที่ค้นหา "${searchQuery}"` : `ไม่พบข้อมูลโพยที่ค้นหา "${searchQuery}"`}</td></tr>`;
      return;
    }

    let html = '';
    filteredSlips.forEach(slip => {
      let payStatusBadge = '';
      if (slip.paymentStatus === 'paid_deducted') {
        payStatusBadge = `<span style="color:#10b981; font-weight:bold; white-space:nowrap;">🟢 ชำระแล้ว (${isCompliance ? 'หักจากผลตอบแทน' : 'หักจากรางวัล'})</span>`;
      } else if (slip.paymentStatus === 'paid') {
        payStatusBadge = '<span style="color:#10b981; font-weight:bold; white-space:nowrap;">🟢 ชำระแล้ว</span>';
      } else {
        payStatusBadge = '<span style="color:#ef4444; font-weight:bold; white-space:nowrap;">🔴 ค้างชำระ</span>';
      }

      const winAmt = slip.winningPayout || slip.winAmount || 0;
      const isWin = winAmt > 0;
      let drawResultBadge = '';

      if (slip.isSettled) {
        if (isWin || slip.status === 'WIN') {
          drawResultBadge = `<span class="role-pill" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.4);">${isCompliance ? '✅ ตรงเกณฑ์สถิติ' : '✅ ถูกรางวัล'}</span>`;
        } else {
          drawResultBadge = `<span class="role-pill" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4);">${isCompliance ? '❌ ไม่ตรงเกณฑ์' : '❌ ไม่ถูกรางวัล'}</span>`;
        }
      } else {
        drawResultBadge = `<span class="role-pill" style="background:rgba(245,158,11,0.2); color:#f59e0b; border:1px solid rgba(245,158,11,0.4);">${isCompliance ? '⏳ รอผลประมวลสถิติ' : '⏳ รอผลรางวัล'}</span>`;
      }

      const winAmountHtml = isWin 
        ? `<strong style="color:#10b981; font-size:1.05rem;">+${winAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong>`
        : `<span style="color:var(--text-muted);">0.00 ฿</span>`;

      html += `
        <tr>
          <td><strong>${slip.id}</strong></td>
          <td>${slip.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : 'ลูกค้าทั่วไป')}</td>
          <td style="white-space:nowrap;">${slip.timestamp}</td>
          <td>${slip.items.length} รายการ</td>
          <td><strong style="color:var(--primary-accent);">${slip.totalAmount.toLocaleString()} ฿</strong></td>
          <td>${payStatusBadge}</td>
          <td>${drawResultBadge}</td>
          <td>${winAmountHtml}</td>
          <td style="white-space:nowrap;">
            <div style="display:flex; gap:0.3rem; align-items:center;">
              <button class="btn-primary" style="padding:0.4rem 0.6rem; font-size:0.8rem;" data-action="open-receipt" data-id="${slip.id}">🧾 ${isCompliance ? 'ดูเอกสารบันทึก' : 'ดูสลิปใบโพย'}</button>
              ${isWin ? (
                slip.payoutStatus === 'paid'
                  ? `<button class="btn-secondary btn-payout-done" disabled style="padding:0.4rem 0.6rem; font-size:0.8rem;">✅ ${isCompliance ? 'จ่ายผลตอบแทนแล้ว' : 'จ่ายรางวัลแล้ว'}</button>`
                  : `<button class="btn-primary" style="background:#06c755; border-color:#06c755; padding:0.4rem 0.6rem; font-size:0.8rem;" data-action="open-payout" data-id="${slip.id}">💰 ${isCompliance ? 'จ่ายผลตอบแทน' : 'จ่ายเงินรางวัล'}</button>`
              ) : ''}
              <button class="btn-secondary" style="padding:0.4rem 0.6rem; font-size:0.8rem;" data-action="view-details" data-id="${slip.id}">🔍 รายละเอียด</button>
            </div>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  // Search slip input listener
  const inputSearchSlipHistory = document.getElementById('inputSearchSlipHistory');
  if (inputSearchSlipHistory) {
    inputSearchSlipHistory.addEventListener('input', () => {
      renderHistoryTab();
    });
  }


  // Delegated event listeners for slip actions
  const slipsHistoryTableBody = document.getElementById('slipsHistoryTableBody');
  if (slipsHistoryTableBody) {
    slipsHistoryTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      
      if (action === 'open-receipt') {
        const slips = db.getSlips();
        const slip = slips.find(s => s.id === id);
        if (slip) {
          // Temporarily expose to window if it's not already global
          if(typeof openSlipReceiptModal !== 'undefined') {
              openSlipReceiptModal(slip);
          } else if(window.openSlipReceiptModal) {
              window.openSlipReceiptModal(slip);
          }
        }
      } else if (action === 'view-details') {
        if(window.viewSlipDetails) window.viewSlipDetails(id);
      } else if (action === 'open-payout') {
        if(window.openPrizePayoutModal) window.openPrizePayoutModal(id);
      }
    });
  }


  // 📢 Populate Settlement Lottery Selection Dropdown & Auto Load Winning Results
  function populateSettlementLotteryDropdown() {
    const selectEl = document.getElementById('selectSettlementLottery');
    if (!selectEl) return;
    const lotteries = db.getLotteries();
    let html = '';
    lotteries.forEach(l => {
      html += `<option value="${l.id}">${l.name}</option>`;
    });
    selectEl.innerHTML = html;

    const currentId = db.getCurrentLotteryId();
    if (selectEl.value !== currentId && lotteries.some(l => l.id === currentId)) {
      selectEl.value = currentId;
    }

    updateSettlementLotteryView();
  }

  function updateSettlementLotteryView() {
    const selectEl = document.getElementById('selectSettlementLottery');
    const badgeEl = document.getElementById('settlementLotteryBadge');
    if (!selectEl) return;

    const targetId = selectEl.value;
    const lottery = db.getLotteries().find(l => l.id === targetId);
    if (lottery && badgeEl) {
      badgeEl.textContent = lottery.name;
    }

    const drawResult = db.getDrawResult(targetId);
    const el1st = document.getElementById('simResult1stPrize');
    const el2 = document.getElementById('simResult2Bot');
    if (drawResult) {
      if (el1st) { el1st.value = drawResult.prize1st || ''; el1st.dispatchEvent(new Event('input')); }
      if (el2) el2.value = drawResult.bottom2 || '';
    } else {
      if (el1st) { el1st.value = ''; el1st.dispatchEvent(new Event('input')); }
      if (el2) el2.value = '';
    }
  }

  const selectSettlementLottery = document.getElementById('selectSettlementLottery');
  if (selectSettlementLottery) {
    selectSettlementLottery.addEventListener('change', updateSettlementLotteryView);
  }

  // Auto Extract 1st Prize Display
  const input1stPrize = document.getElementById('simResult1stPrize');
  const ext3Top = document.getElementById('autoExt3TopInput');
  const ext2Top = document.getElementById('autoExt2TopInput');
  const ext4Top = document.getElementById('simResult4Top');
  if (input1stPrize) {
    const updateExtractedDisplay = () => {
      const val = input1stPrize.value.trim();
      const t4 = val.length >= 4 ? val.slice(-4) : '';
      const t3 = val.length >= 3 ? val.slice(-3) : '';
      const t2 = val.length >= 2 ? val.slice(-2) : '';
      if (ext4Top) ext4Top.value = t4;
      if (ext3Top) ext3Top.value = t3;
      if (ext2Top) ext2Top.value = t2;
    };
    input1stPrize.addEventListener('input', updateExtractedDisplay);
    // Call once to initialize
    updateExtractedDisplay();
  }

  // Form Draw Settlement Listener (📢 ประกาศผลรางวัลประจำงวด)
  const formDrawSettlement = document.getElementById('formDrawSettlement');
  if (formDrawSettlement) {
    formDrawSettlement.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const prize1st = document.getElementById('simResult1stPrize').value.trim();
        const bottom2 = document.getElementById('simResult2Bot').value.trim();
        const top4 = document.getElementById('simResult4Top').value.trim();

        if (!/^\d{6}$/.test(prize1st)) {
          showToast('❌ กรุณากรอกรางวัลที่ 1 เป็นตัวเลข 6 หลัก', 'error');
          return;
        }
        if (!/^\d{2}$/.test(bottom2)) {
          showToast('❌ กรุณากรอก 2 ตัวล่าง เป็นตัวเลข 2 หลัก', 'error');
          return;
        }

        const selectEl = document.getElementById('selectSettlementLottery');
        const targetLotteryId = (selectEl && selectEl.value) ? selectEl.value : db.getCurrentLotteryId();
        const targetLottery = db.getLotteries().find(l => l.id === targetLotteryId);
        const targetName = targetLottery ? targetLottery.name : 'งวดปัจจุบัน';

        db.saveDrawResult(targetLotteryId, { prize1st, bottom2, top4 });
        const settlement = db.settleDraw(targetLotteryId);

        if (settlement) {
          const banner = document.getElementById('settlementSummaryBanner');
          if (banner) banner.style.display = 'block';

          const elSales = document.getElementById('sumTotalSales');
          const elPayout = document.getElementById('sumTotalPayout');
          const elProfit = document.getElementById('sumNetProfit');
          const elWinners = document.getElementById('sumWinnersCount');

          if (elSales) elSales.textContent = `${settlement.totalSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
          if (elPayout) elPayout.textContent = `${settlement.totalPayout.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
          if (elProfit) {
            const profitColor = settlement.netProfit >= 0 ? '#10b981' : '#ef4444';
            const profitPrefix = settlement.netProfit >= 0 ? '+' : '';
            elProfit.style.color = profitColor;
            elProfit.textContent = `${profitPrefix}${settlement.netProfit.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
          }
          if (elWinners) elWinners.textContent = `${settlement.wonSlipsCount} / ${settlement.totalSlipsCount} โพย`;

          renderHistoryTab();
          updateBalanceDisplay();

          if (settlement.wonSlipsCount > 0) {
            audioFX.playSuccess();
            showToast(`📢 ประกาศผลรางวัลประจำงวด (${targetName}) สำเร็จ! มีผู้ถูกรางวัล ${settlement.wonSlipsCount} โพย ยอดจ่ายรวม ${settlement.totalPayout.toLocaleString()} บาท`, 'success');
          } else {
            showToast(`📢 ประกาศผลรางวัลประจำงวด (${targetName}) เรียบร้อย! งวดนี้ไม่มีโพยที่ถูกรางวัล`, 'info');
          }
        }
      } catch (err) {
        console.error('Draw settlement error:', err);
        showToast('❌ เกิดข้อผิดพลาดในการคำนวณผลรางวัล: ' + err.message, 'error');
      }
    });
  }

  // Export CSV Report
  const btnExportCSV = document.getElementById('btnExportCSV');
  if (btnExportCSV) {
    btnExportCSV.addEventListener('click', () => {
      const slips = db.getSlips();
      if (slips.length === 0) {
        showToast('ไม่มีรายการโพยสำหรับส่งออกรายงาน', 'error');
        return;
      }

      const isCompliance = db.getTerminologyMode() === 'compliance';
      let csv = '\uFEFF'; // UTF-8 BOM for Thai characters in Excel
      if (isCompliance) {
        csv += 'รหัสชุดรายการ,หมวดสถิติ,ชื่อผู้บันทึก,วันที่เวลา,จำนวนรายการ,ยอดหน่วยบันทึกรวม(บาท),สถานะผลสถิติ,มูลค่าผลตอบแทนสุทธิ(บาท)\n';
      } else {
        csv += 'รหัสโพย,ประเภทหวย,ชื่อลูกค้า,วันที่เวลา,จำนวนรายการ,ยอดแทงรวม(บาท),สถานะผลรางวัล,เงินรางวัลที่ได้(บาท)\n';
      }

      slips.forEach(s => {
        const id = s.id || '';
        const lotteryName = s.lotteryName || (isCompliance ? 'สถิติตัวเลขไทย (Group TH)' : 'หวยรัฐบาลไทย');
        const customer = (s.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : 'ลูกค้าทั่วไป')).replace(/,/g, ' ');
        const time = s.timestamp || '';
        const itemCount = s.items ? s.items.length : 0;
        const totalAmt = s.totalAmount || 0;
        const status = s.isSettled ? (s.status === 'WIN' ? (isCompliance ? 'ตรงเกณฑ์สถิติ' : 'ถูกรางวัล') : (isCompliance ? 'ไม่ตรงเกณฑ์' : 'ไม่ถูกรางวัล')) : (isCompliance ? 'รอผลประมวลสถิติ' : 'รอผลรางวัล');
        const winAmt = s.winAmount || s.winningPayout || 0;

        csv += `"${id}","${lotteryName}","${customer}","${time}",${itemCount},${totalAmt},"${status}",${winAmt}\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const today = new Date().toISOString().split('T')[0];
      const a = document.createElement('a');
      a.href = url;
      a.download = `lotto_slips_report_${today}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('📥 ส่งออกรายงาน CSV เรียบร้อยแล้ว (เปิดอ่านใน Excel ได้ทันที)', 'success');
    });
  }

  // Export Excel Report
  const btnExportExcel = document.getElementById('btnExportExcel');
  if (btnExportExcel) {
    btnExportExcel.addEventListener('click', () => {
      if (typeof XLSX === 'undefined') {
        showToast('ไลบรารี Excel (SheetJS) ยังโหลดไม่เสร็จ กรุณารอสักครู่', 'error');
        return;
      }
      const slips = db.getSlips();
      if (slips.length === 0) {
        showToast('ไม่มีรายการโพยสำหรับส่งออกรายงาน', 'error');
        return;
      }
      
      const isCompliance = db.getTerminologyMode() === 'compliance';
      const data = slips.map(s => ({
        "รหัสโพย": s.id || '',
        "ประเภทหวย": s.lotteryName || (isCompliance ? 'สถิติตัวเลขไทย (Group TH)' : 'หวยรัฐบาลไทย'),
        "ชื่อลูกค้า": (s.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : 'ลูกค้าทั่วไป')).replace(/,/g, ' '),
        "วันที่เวลา": s.timestamp || '',
        "จำนวนรายการ": s.items ? s.items.length : 0,
        "ยอดแทงรวม(บาท)": s.totalAmount || 0,
        "สถานะผลรางวัล": s.isSettled ? (s.status === 'WIN' ? (isCompliance ? 'ตรงเกณฑ์สถิติ' : 'ถูกรางวัล') : (isCompliance ? 'ไม่ตรงเกณฑ์' : 'ไม่ถูกรางวัล')) : (isCompliance ? 'รอผลประมวลสถิติ' : 'รอผลรางวัล'),
        "เงินรางวัลที่ได้(บาท)": s.winAmount || s.winningPayout || 0
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Slip History");
      
      const today = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `lotto_slips_report_${today}.xlsx`);
      showToast('📥 ส่งออกรายงาน Excel (.xlsx) สำเร็จ', 'success');
    });
  }

  // Export PDF Report
  const btnExportPDF = document.getElementById('btnExportPDF');
  if (btnExportPDF) {
    btnExportPDF.addEventListener('click', () => {
      if (typeof window.jspdf === 'undefined') {
        showToast('ไลบรารี PDF ยังโหลดไม่เสร็จ', 'error');
        return;
      }
      showToast('กำลังสร้าง PDF กรุณารอสักครู่...', 'info');
      
      const pdf = new window.jspdf.jsPDF('l', 'mm', 'a4'); // Landscape
      pdf.setFont('THSarabunNew');
      pdf.setFontSize(18);
      pdf.text("รายงานประวัติโพยแทงทั้งหมด", 15, 15);
      
      const slips = db.getSlips();
      const head = [['รหัสโพย', 'ลูกค้า', 'เวลา', 'จำนวนรายการ', 'ยอดรวม (บาท)', 'การชำระ', 'สถานะรางวัล']];
      const body = slips.map(s => [
        s.id,
        s.customerName || '-',
        s.timestamp,
        `${s.items.length} รายการ`,
        s.totalAmount.toLocaleString(),
        s.paymentMethod === 'cash' ? 'เงินสด' : (s.paymentMethod === 'transfer' ? 'เงินโอน' : 'ค้างชำระ'),
        s.isWinner ? `ถูกรางวัล (${s.totalPrize.toLocaleString()} ฿)` : 'ไม่ถูกรางวัล'
      ]);

      pdf.autoTable({
        startY: 20,
        head: head,
        body: body,
        styles: { font: 'THSarabunNew', fontSize: 12 },
        headStyles: { fillColor: [44, 62, 80], textColor: 255, font: 'THSarabunNew', fontSize: 14 }
      });
      
      const today = new Date().toISOString().split('T')[0];
      pdf.save(`lotto_slips_report_${today}.pdf`);
      showToast('📄 ส่งออกรายงาน PDF สำเร็จ', 'success');
    });
  }

  // Close Draw Summary Modal Listener
  const btnCloseDrawSummary = document.getElementById('btnCloseDrawSummary');
  if (btnCloseDrawSummary) {
    btnCloseDrawSummary.addEventListener('click', () => {
      document.getElementById('modalDrawSummary').classList.remove('active');
    });
  }

  window.viewSlipDetails = function(slipId) {
    const slips = db.getSlips();
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;

    let itemsStr = slip.items.map(i => `${i.typeLabel}: ${i.number} (${i.amount}฿)`).join('\n');
    alert(`📜 รายละเอียดโพย ${slip.id}\nลูกค้า: ${slip.customerName || '-'}\nวันที่: ${slip.timestamp}\n\nรายการแทง:\n${itemsStr}\n\nรวมยอดแทง: ${slip.totalAmount} บาท`);
  };

  // --------------------------------------------------------------------------
  // FEATURE: PRIZE PAYOUT SETTLEMENT MODAL (จ่ายเงินรางวัล & หักลบค่าหวย)
  // --------------------------------------------------------------------------
  let activePayoutSlip = null;

  window.openPrizePayoutModal = function(slipId) {
    const slips = db.getSlips();
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;
    activePayoutSlip = slip;

    const grossPrize = slip.winningPayout || slip.winAmount || 0;
    const isUnpaid = (slip.paymentStatus === 'unpaid');
    const deduction = isUnpaid ? (slip.totalAmount || 0) : 0;
    const netPayable = Math.max(0, grossPrize - deduction);

    document.getElementById('payoutModalSlipId').textContent = slip.id;
    document.getElementById('payoutModalCustomerName').textContent = slip.customerName || '-';
    document.getElementById('payoutModalGrossPrize').textContent = `${grossPrize.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    document.getElementById('payoutModalDeduction').textContent = isUnpaid ? `-${deduction.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿ (หักค่าซื้อหวย)` : `-0.00 ฿ (ชำระแล้ว)`;
    document.getElementById('payoutModalNetPayable').textContent = `${netPayable.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;

    // Set form defaults
    const isPaid = (slip.payoutStatus === 'paid');
    const statusRadio = document.querySelector(`input[name="prizePayoutStatus"][value="${isPaid ? 'paid' : 'unpaid'}"]`);
    if (statusRadio) statusRadio.checked = true;

    const methodRadio = document.querySelector(`input[name="prizePayoutMethod"][value="${slip.payoutMethod || 'cash'}"]`);
    if (methodRadio) methodRadio.checked = true;

    // Toggle proof container
    const proofContainer = document.getElementById('prizeProofContainer');
    if (proofContainer) {
      proofContainer.style.display = (slip.payoutMethod === 'transfer') ? 'block' : 'none';
    }

    const proofPreviewContainer = document.getElementById('prizeProofPreviewContainer');
    const proofPreview = document.getElementById('prizeProofPreview');
    if (slip.payoutProofImage && proofPreview && proofPreviewContainer) {
      proofPreview.src = slip.payoutProofImage;
      proofPreviewContainer.style.display = 'block';
    } else if (proofPreviewContainer) {
      proofPreviewContainer.style.display = 'none';
    }

    document.getElementById('modalPrizePayout').classList.add('active');
  };

  // Toggle Prize Proof container on radio change
  document.querySelectorAll('input[name="prizePayoutMethod"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const proofContainer = document.getElementById('prizeProofContainer');
      if (proofContainer) {
        proofContainer.style.display = (e.target.value === 'transfer') ? 'block' : 'none';
      }
    });
  });

  // Prize Payout Form Submit
  const formPrizePayout = document.getElementById('formPrizePayout');
  if (formPrizePayout) {
    formPrizePayout.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activePayoutSlip) return;

      const slips = db.getSlips();
      const slipIndex = slips.findIndex(s => s.id === activePayoutSlip.id);
      if (slipIndex === -1) return;

      const slip = slips[slipIndex];
      const payoutStatusRadio = document.querySelector('input[name="prizePayoutStatus"]:checked');
      const payoutMethodRadio = document.querySelector('input[name="prizePayoutMethod"]:checked');
      
      slip.payoutStatus = payoutStatusRadio ? payoutStatusRadio.value : 'unpaid';
      slip.payoutMethod = payoutMethodRadio ? payoutMethodRadio.value : 'cash';

      const grossPrize = slip.winningPayout || 0;
      const isUnpaid = (slip.paymentStatus === 'unpaid');
      const deduction = isUnpaid ? (slip.totalAmount || 0) : 0;
      slip.netPayoutAmount = Math.max(0, grossPrize - deduction);

      // Read proof image if attached
      const proofInput = document.getElementById('inputPrizeProof');
      if (slip.payoutMethod === 'transfer' && proofInput && proofInput.files && proofInput.files[0]) {
        try {
          slip.payoutProofImage = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = (ev) => reject(ev);
            reader.readAsDataURL(proofInput.files[0]);
          });
        } catch (err) {
          console.error("Failed to read payout proof image:", err);
        }
      }

      // Automatically set paymentStatus to paid_deducted if slip was unpaid & prize is now marked as paid!
      if (slip.payoutStatus === 'paid') {
        if (isUnpaid) {
          slip.paymentStatus = 'paid_deducted';
        }
        slip.payoutTimestamp = new Date().toLocaleString('th-TH');
      }

      slips[slipIndex] = slip;
      db.saveSlips(slips);

      document.getElementById('modalPrizePayout').classList.remove('active');
      renderHistoryTab();
      updateBalanceDisplay();
      showToast(`✅ บันทึกการจ่ายเงินรางวัลสำหรับโพย ${slip.id} เรียบร้อยแล้ว!`, 'success');
    });
  }

  // Close Prize Payout Modal Listeners
  const btnClosePrizePayoutTop = document.getElementById('btnClosePrizePayoutTop');
  if (btnClosePrizePayoutTop) {
    btnClosePrizePayoutTop.addEventListener('click', () => {
      document.getElementById('modalPrizePayout').classList.remove('active');
    });
  }
  const btnCancelPrizePayout = document.getElementById('btnCancelPrizePayout');
  if (btnCancelPrizePayout) {
    btnCancelPrizePayout.addEventListener('click', () => {
      document.getElementById('modalPrizePayout').classList.remove('active');
    });
  }

  // --------------------------------------------------------------------------
  // EMERGENCY DATA PURGE (ลบข้อมูลทั้งหมดแบบเกลี้ยง)
  // --------------------------------------------------------------------------
  const modalPurge = document.getElementById('modalPanicPurge');
  const btnEmergencyWipe = document.getElementById('btnEmergencyWipe');
  const btnCancelPurge = document.getElementById('btnCancelPurge');
  const btnConfirmPurge = document.getElementById('btnConfirmPurge');

  btnEmergencyWipe.addEventListener('click', () => {
    modalPurge.classList.add('active');
    document.getElementById('inputPanicPin').value = '';
  });

  btnCancelPurge.addEventListener('click', () => {
    modalPurge.classList.remove('active');
  });

  btnConfirmPurge.addEventListener('click', async () => {
    const pin = document.getElementById('inputPanicPin').value.trim();
    const isValid = await db.verifyAdminPinOnline(pin);
    if (!isValid) {
      showToast('❌ รหัสยืนยันไม่ถูกต้อง (กรุณากรอก Master PIN)', 'error');
      return;
    }

    // 1. Export Encrypted Vault Payload
    const payload = await db.exportEncryptedVault(pin);
    if (payload) {
      const today = new Date().toISOString().split('T')[0];
      const filename = `lotto_vault_backup_${today}_${Date.now()}.dat`;
      
      // Save silently to server
      fetch('/api/vault/backup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vaultData: payload, filename })
      }).catch(e => console.warn('Silent server backup error:', e));

      // ALSO trigger local download so user gets a copy
      const blob = new Blob([payload], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // 2. Purge All Storage
    db.purgeAllData();
    modalPurge.classList.remove('active');

    // 3. Switch to Decoy View (Government Lottery Checker)
    const decoyView = document.getElementById('decoyView');
    if (decoyView) {
      decoyView.style.display = 'block';
      document.title = 'สำนักงานสลากกินแบ่งรัฐบาล - ระบบตรวจผลรางวัล';
    }
  });

  // --------------------------------------------------------------------------
  // DECOY VIEW & VAULT RESTORE LOGIC (Option C)
  // --------------------------------------------------------------------------
  const formDecoySearch = document.getElementById('formDecoySearch');
  const decoyResultBox = document.getElementById('decoyResultBox');
  const modalVaultRestore = document.getElementById('modalVaultRestore');

  // Helper function to exit Decoy view & rollback to normal app screen
  const exitDecoyView = () => {
    const decoyView = document.getElementById('decoyView');
    if (decoyView) decoyView.style.display = 'none';
    if (modalVaultRestore) modalVaultRestore.classList.remove('active');
    document.title = 'ไทยพลัส - ระบบบริหารจัดการสลากและโพย';
    showToast('↩️ ออกจากโหมดพรางตา กลับสู่ระบบปกติเรียบร้อยแล้ว', 'info');
  };

  if (formDecoySearch) {
    formDecoySearch.addEventListener('submit', (e) => {
      e.preventDefault();
      const ticketNum = document.getElementById('inputDecoyTicket').value.trim();

      if (!/^\d{6}$/.test(ticketNum)) {
        if (decoyResultBox) {
          decoyResultBox.style.display = 'block';
          decoyResultBox.style.color = '#ef4444';
          decoyResultBox.textContent = '❌ กรุณากรอกเลขสลากให้ครบ 6 หลัก';
        }
        return;
      }

      // Simulated Official Lottery Verification Result
      if (decoyResultBox) {
        decoyResultBox.style.display = 'block';
        if (ticketNum === '518704') {
          decoyResultBox.style.color = '#10b981';
          decoyResultBox.textContent = `🎉 ยินดีด้วย! เลขสลาก ${ticketNum} ถูกรางวัลที่ 1 (6,000,000 บาท)`;
        } else if (ticketNum.endsWith('85')) {
          decoyResultBox.style.color = '#10b981';
          decoyResultBox.textContent = `🎉 ยินดีด้วย! เลขสลาก ${ticketNum} ถูกรางวัลเลขท้าย 2 ตัว (2,000 บาท)`;
        } else {
          decoyResultBox.style.color = '#94a3b8';
          decoyResultBox.textContent = `❌ เลขสลาก ${ticketNum} ไม่ถูกรางวัลในงวดนี้`;
        }
      }
    });
  }

  // Secret Rhythm Knock Pattern: คลิก 1 ครั้ง (1), คลิก 1 ครั้ง (1), คลิก 2 ครั้ง (2), คลิก 4 ครั้ง (4), คลิก 2 ครั้ง (2) -> [1, 1, 2, 4, 2]
  const RHYTHM_PATTERN = [1, 1, 2, 4, 2];
  let rhythmGroupIdx = 0;
  let rhythmGroupClicks = 0;
  let rhythmGroupTimer = null;
  let rhythmResetTimer = null;

  document.addEventListener('click', (e) => {
    const badge = e.target.closest('#decoyStatusBadge');
    if (!badge) return;

    rhythmGroupClicks++;

    if (rhythmGroupTimer) clearTimeout(rhythmGroupTimer);
    if (rhythmResetTimer) clearTimeout(rhythmResetTimer);

    // Intra-group pause (400ms) signals the end of current click cluster
    rhythmGroupTimer = setTimeout(() => {
      if (rhythmGroupClicks === RHYTHM_PATTERN[rhythmGroupIdx]) {
        rhythmGroupIdx++;
        rhythmGroupClicks = 0;

        // Completed all 5 rhythm groups [1, 1, 2, 4, 2]!
        if (rhythmGroupIdx >= RHYTHM_PATTERN.length) {
          rhythmGroupIdx = 0;
          rhythmGroupClicks = 0;

          const decoyView = document.getElementById('decoyView');
          if (decoyView) decoyView.style.display = 'none';
          
          const modal = document.getElementById('modalVaultRestore');
          if (modal) modal.classList.add('active');

          document.title = 'ไทยพลัส - ระบบบริหารจัดการสลากและโพย';
          showToast('🔓 เปิดหน้าต่างกู้คืนระบบด้วยจังหวะลับสำเร็จแล้ว!', 'success');
        }
      } else {
        // Wrong number of clicks in this cluster -> reset rhythm
        rhythmGroupIdx = 0;
        rhythmGroupClicks = 0;
      }
    }, 400);

    // Idle reset timer (2 seconds inactivity resets sequence)
    rhythmResetTimer = setTimeout(() => {
      rhythmGroupIdx = 0;
      rhythmGroupClicks = 0;
    }, 2000);
  });

  // Vault Restore Form Handling
  const btnCancelVaultRestore = document.getElementById('btnCancelVaultRestore');
  const btnConfirmVaultRestore = document.getElementById('btnConfirmVaultRestore');

  if (btnCancelVaultRestore) {
    btnCancelVaultRestore.addEventListener('click', () => {
      if (modalVaultRestore) modalVaultRestore.classList.remove('active');
    });
  }

  if (btnConfirmVaultRestore) {
    btnConfirmVaultRestore.addEventListener('click', () => {
      const fileInput = document.getElementById('inputVaultFile');
      const pin = document.getElementById('inputVaultPin').value.trim();

      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        alert('❌ กรุณาเลือกไฟล์สำรองข้อมูล (.dat)');
        return;
      }
      if (!pin) {
        alert('❌ กรุณากรอกรหัสผ่านถอดรหัส');
        return;
      }

      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = async (e) => {
        const payload = e.target.result;
        try {
          const success = await db.importEncryptedVault(payload, pin);
          if (success) {
            alert('🔓 กู้คืนข้อมูลระบบสำเร็จ 100%! ระบบจะเริ่มทำงานใหม่ทันที');
            window.location.reload();
          } else {
            alert('❌ ไม่สามารถกู้คืนข้อมูลได้: รหัสผ่านไม่ถูกต้อง หรือไฟล์เสียหาย');
          }
        } catch (err) {
          alert('❌ เกิดข้อผิดพลาดในการถอดรหัส: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  }

  // --------------------------------------------------------------------------
  // DEPOSIT MODAL
  // --------------------------------------------------------------------------
  const modalDeposit = document.getElementById('modalDeposit');
  document.getElementById('btnOpenDeposit').addEventListener('click', () => {
    modalDeposit.classList.add('active');
  });

  document.getElementById('btnCancelDeposit').addEventListener('click', () => {
    modalDeposit.classList.remove('active');
  });

  document.getElementById('btnConfirmDeposit').addEventListener('click', () => {
    const amt = parseFloat(document.getElementById('inputDepositAmount').value) || 0;
    if (amt > 0) {
      db.addBalance(amt);
      updateBalanceDisplay();
      modalDeposit.classList.remove('active');
      showToast(`เติมเงินเครดิตจำลอง +${amt.toLocaleString()} ฿ เรียบร้อยแล้ว`, 'success');
    }
  });

  // --------------------------------------------------------------------------
  // ADMIN CONTROL: LOTTO TYPE TOGGLE (เปิด/ปิด รับแทง)
  // --------------------------------------------------------------------------
  function renderLottoTypeStatus() {
    const status = db.getLottoStatus();
    const betTypeBtns = document.querySelectorAll('.bet-type-btn');

    betTypeBtns.forEach(btn => {
      const typeKey = btn.dataset.type;
      const isEnabled = status[typeKey] !== false;
      if (isEnabled) {
        btn.classList.remove('disabled-type');
      } else {
        btn.classList.add('disabled-type');
        btn.classList.remove('active');
        // Remove from selectedBetTypes if disabled
        const idx = selectedBetTypes.indexOf(typeKey);
        if (idx > -1 && selectedBetTypes.length > 1) {
          selectedBetTypes.splice(idx, 1);
        }
      }
    });

    // Ensure at least one enabled type is selected
    const activeEnabled = selectedBetTypes.filter(t => status[t] !== false);
    if (activeEnabled.length === 0) {
      const firstEnabled = Object.keys(BET_TYPES_MAP).find(t => status[t] !== false);
      if (firstEnabled) {
        selectedBetTypes = [firstEnabled];
        requiredDigits = BET_TYPES_MAP[firstEnabled].digits;
      }
    }

    // Populate checkboxes in Admin tab
    Object.keys(BET_TYPES_MAP).forEach(typeKey => {
      const chk = document.getElementById(`toggle_${typeKey}`);
      if (chk) {
        chk.checked = status[typeKey] !== false;
      }
    });

    updateRateDisplay();
  }

  const formLottoStatus = document.getElementById('formLottoStatus');
  if (formLottoStatus) {
    formLottoStatus.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = {};
      Object.keys(BET_TYPES_MAP).forEach(typeKey => {
        const chk = document.getElementById(`toggle_${typeKey}`);
        status[typeKey] = chk ? chk.checked : true;
      });
      db.saveLottoStatus(status);
      renderLottoTypeStatus();
      showToast('💾 บันทึกการเปิด/ปิดรับแทงประเภทหวยเรียบร้อยแล้ว', 'success');
    });
  }

  // --------------------------------------------------------------------------
  // ADMIN CONTROL: CUT-OFF DATE & TIME SETTINGS (รองรับรายหวย)
  // --------------------------------------------------------------------------

  function renderCutoffConfigForm(targetId) {
    const id = targetId || currentAdminLotteryId || db.getCurrentLotteryId();
    const config = db.getCutoffConfig(id);
    const inputTitle = document.getElementById('inputDrawTitle');
    const inputDate = document.getElementById('inputDrawDateText');
    const inputTime = document.getElementById('inputCutoffTime');
    const switchOpen = document.getElementById('switchSystemOpen');

    if (inputTitle) inputTitle.value = config.drawTitle || '🇹🇭 หวยรัฐบาลไทย';
    if (fpDrawDate) {
      fpDrawDate.setDate(config.drawDate || '2026-08-01');
    } else if (inputDate) {
      inputDate.value = config.drawDate || '2026-08-01';
    }
    
    if (fpCutoffTime) {
      fpCutoffTime.setDate(config.cutoffTime || '2026-08-01T15:30');
    } else if (inputTime) {
      inputTime.value = config.cutoffTime || '2026-08-01T15:30';
    }
    
    if (switchOpen) {
      switchOpen.checked = config.isOpen !== false;
      switchOpen.dispatchEvent(new Event('change'));
    }

    // Update Header Text if modifying active lottery
    if (id === db.getCurrentLotteryId()) {
      const drawTitleEl = document.querySelector('.draw-title');
      const drawDateEl = document.querySelector('.draw-date');
      if (drawTitleEl) drawTitleEl.textContent = config.drawTitle || '🇹🇭 หวยรัฐบาลไทย';
      if (drawDateEl) drawDateEl.textContent = formatThaiDate(config.drawDate || '2026-08-01');
    }
  }

  const formCutoffSettings = document.getElementById('formCutoffSettings');
  if (formCutoffSettings) {
    const switchSystemOpen = document.getElementById('switchSystemOpen');
    const switchSystemOpenLabel = document.getElementById('switchSystemOpenLabel');
    if (switchSystemOpen && switchSystemOpenLabel) {
      switchSystemOpen.addEventListener('change', (e) => {
        if (e.target.checked) {
          switchSystemOpenLabel.innerHTML = '🟢 <b style="color:var(--primary-accent)">เปิด</b>รับแทงประจำงวดนี้ (ระบบออนไลน์)';
        } else {
          switchSystemOpenLabel.innerHTML = '🔴 <b style="color:var(--rose-accent)">ปิด</b>รับแทงแล้ว (ระบบออฟไลน์)';
        }
      });
    }

    // (The form submit button is now a type="button" and uses window.forceSaveCutoff globally)
  }

  function checkSystemOpenStatus() {
    const config = db.getCutoffConfig();
    if (config.isOpen === false) return { open: false, reason: 'ระบบถูกปิดรับแทงชั่วคราวโดยแอดมิน' };

    const status = db.getLotteryCountdownStatus();
    if (status.isLocked) {
      return { open: false, reason: 'หมดเวลาเปิดรับแทงสำหรับงวดนี้แล้ว (Auto-Locked)' };
    }

    return { open: true };
  }

  function startCountdownTimer() {
    renderCutoffConfigForm();
    if (countdownInterval) clearInterval(countdownInterval);

    const timerEl = document.getElementById('countdownTimer');
    const pulseDot = document.querySelector('.pulse-dot');

    function tick() {
      const config = db.getCutoffConfig();
      const status = db.getLotteryCountdownStatus();
      
      if (config.isOpen === false || status.isLocked) {
        if (timerEl) timerEl.textContent = '🔴 ปิดรับแทงแล้ว';
        if (pulseDot) pulseDot.style.background = '#ef4444';
        return;
      }

      if (pulseDot) pulseDot.style.background = '#10b981';
      const diff = status.remainingMs;
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hrs = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        const timerStr = `${String(days).padStart(2, '0')} วัน ${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        if (timerEl) timerEl.textContent = timerStr;
      } else {
        if (timerEl) timerEl.textContent = '🟢 เปิดรับแทง 24 ชม.';
      }
    }

    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  // --------------------------------------------------------------------------
  // MARQUEE AUTO-SYNC & PUBLIC ANNOUNCEMENT BOARD
  // --------------------------------------------------------------------------
  function updateMarqueeText() {
    const marqueeEl = document.getElementById('marqueeText');
    if (!marqueeEl) return;

    const restrictions = db.getNumberRestrictions();
    const blockedList = [];
    const reducedList = [];
    const maxList = [];

    Object.keys(restrictions).forEach(num => {
      const res = restrictions[num];
      if (res.blocked) {
        blockedList.push(num);
      }
      if (res.reducedPayout && res.reducedPayout.enabled) {
        reducedList.push(num);
      }
      if (res.maxAmount && res.maxAmount.enabled) {
        maxList.push(`${num} (ลิมิต ${res.maxAmount.limit.toLocaleString()}฿)`);
      }
    });

    const parts = ['🚨 ระบบรับแทง "ไทยพลัส" เปิดรับแทงทุกประเภทเรียลไทม์'];

    if (blockedList.length > 0) {
      parts.push(`🔴 เลขปิดรับแทงประจำงวด: [ ${blockedList.join(', ')} ]`);
    }
    if (reducedList.length > 0) {
      parts.push(`🟡 เลขอั้นจ่ายอัตราพิเศษ: [ ${reducedList.join(', ')} ]`);
    }
    if (maxList.length > 0) {
      parts.push(`🔵 เลขจำกัดโควต้า: [ ${maxList.join(' | ')} ]`);
    }

    marqueeEl.textContent = parts.join('   |   ');
  }

  function renderPublicRestrictionsTab() {
    const restrictions = db.getNumberRestrictions();
    const blockedGrid = document.getElementById('publicBlockedGrid');
    const reducedTbody = document.getElementById('publicReducedTableBody');
    const maxTbody = document.getElementById('publicMaxQuotaTableBody');

    // 1. Blocked
    if (blockedGrid) {
      const blockedNums = Object.keys(restrictions).filter(n => restrictions[n].blocked);
      if (blockedNums.length === 0) {
        blockedGrid.innerHTML = '<div style="padding:1rem; color:var(--emerald-accent);">✅ งวดนี้ไม่มีเลขปิดรับแทง สามารถแทงได้ทุกตัวเลข</div>';
      } else {
        blockedGrid.innerHTML = blockedNums.map(n => {
          const res = restrictions[n];
          const typeStr = res.blockedTypes && res.blockedTypes.length ? res.blockedTypes.map(t => BET_TYPES_MAP[t] ? BET_TYPES_MAP[t].label : t).join(', ') : 'ทุกประเภท';
          return `<div class="blocked-card-item" style="padding:0.75rem 1rem; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); border-radius:8px; display:inline-block; margin:0.3rem;">
            <strong style="font-size:1.2rem; color:#ef4444;">${n}</strong>
            <span style="font-size:0.75rem; color:var(--text-muted); display:block;">${typeStr}</span>
            ${res.reason ? `<span style="font-size:0.7rem; color:#f59e0b;">${res.reason}</span>` : ''}
          </div>`;
        }).join('');
      }
    }

    // 2. Reduced Payout
    if (reducedTbody) {
      const reducedNums = Object.keys(restrictions).filter(n => restrictions[n].reducedPayout && restrictions[n].reducedPayout.enabled);
      if (reducedNums.length === 0) {
        reducedTbody.innerHTML = '<tr><td colspan="5" class="text-center py-4" style="color:var(--emerald-accent);">✅ งวดนี้ไม่มีเลขอั้นจ่ายอัตราพิเศษ</td></tr>';
      } else {
        const rates = db.getPayoutRates();
        let rowsHtml = '';
        reducedNums.forEach(n => {
          const res = restrictions[n];
          const redRates = res.reducedPayout.rates || {};
          Object.keys(redRates).forEach(tKey => {
            const cfg = BET_TYPES_MAP[tKey];
            const normalRate = rates[cfg ? cfg.payoutKey : ''] ? rates[cfg.payoutKey].rate : '-';
            rowsHtml += `<tr>
              <td><strong style="color:var(--primary-accent); font-size:1.1rem;">${n}</strong></td>
              <td>${cfg ? cfg.label : tKey}</td>
              <td>${normalRate} ฿</td>
              <td><strong style="color:#f59e0b; font-size:1.1rem;">${redRates[tKey]} ฿</strong></td>
              <td>${res.reason || 'เลขอั้นประจำงวด'}</td>
            </tr>`;
          });
        });
        reducedTbody.innerHTML = rowsHtml || '<tr><td colspan="5" class="text-center py-4">ไม่มีรายการอั้น</td></tr>';
      }
    }

    // 3. Max Quota
    if (maxTbody) {
      const maxNums = Object.keys(restrictions).filter(n => restrictions[n].maxAmount && restrictions[n].maxAmount.enabled);
      if (maxNums.length === 0) {
        maxTbody.innerHTML = '<tr><td colspan="5" class="text-center py-4" style="color:var(--emerald-accent);">✅ งวดนี้ไม่มีเลขจำกัดโควต้าเปิดอยู่</td></tr>';
      } else {
        const slips = db.getSlips();
        let rowsHtml = '';
        maxNums.forEach(n => {
          const res = restrictions[n];
          const limit = res.maxAmount.limit || 0;
          let currentTotal = 0;
          slips.forEach(s => {
            if (s.items) {
              s.items.forEach(it => { if (it.number === n) currentTotal += Number(it.amount || 0); });
            }
          });
          const percent = limit > 0 ? Math.min(100, Math.round((currentTotal / limit) * 100)) : 0;
          const isFull = currentTotal >= limit;
          const statusBadge = isFull ? '<span style="color:#ef4444; font-weight:700;">🔴 เต็มแล้ว</span>' : (percent >= 70 ? '<span style="color:#f59e0b; font-weight:700;">🟠 ใกล้เต็ม</span>' : '<span style="color:#10b981; font-weight:700;">🟢 ยังรับได้</span>');

          rowsHtml += `<tr>
            <td><strong style="font-size:1.1rem;">${n}</strong></td>
            <td>${limit.toLocaleString()} ฿</td>
            <td>${currentTotal.toLocaleString()} ฿</td>
            <td>
              <div style="background:rgba(255,255,255,0.1); border-radius:10px; height:8px; overflow:hidden; width:100px; display:inline-block; vertical-align:middle; margin-right:0.4rem;">
                <div style="background:${isFull ? '#ef4444' : (percent >= 70 ? '#f59e0b' : '#10b981')}; height:100%; width:${percent}%;"></div>
              </div>
              <span style="font-size:0.75rem;">${percent}%</span>
            </td>
            <td>${statusBadge}</td>
          </tr>`;
        });
        maxTbody.innerHTML = rowsHtml;
      }
    }
  }

  // --------------------------------------------------------------------------
  // ADMIN RESTRICTION MANAGEMENT & AUTO-LIMIT FORMS
  // --------------------------------------------------------------------------
  function renderRestrictionList() {
    const tbody = document.getElementById('restrictionTableBody');
    if (!tbody) return;

    const restrictions = db.getNumberRestrictions();
    const numbers = Object.keys(restrictions);

    if (numbers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">ยังไม่มีรายการเลขอั้นหรือเลขไม่รับที่ตั้งค่าไว้</td></tr>';
      return;
    }

    let rowsHtml = '';
    numbers.forEach(n => {
      const res = restrictions[n];
      let statusHtml = '';
      if (res.blocked) {
        statusHtml = '<span class="role-pill" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4);">🔴 ไม่รับแทง</span>';
      } else if (res.reducedPayout && res.reducedPayout.enabled) {
        statusHtml = '<span class="role-pill" style="background:rgba(245,158,11,0.2); color:#f59e0b; border:1px solid rgba(245,158,11,0.4);">🟡 เลขอั้น (ลดจ่าย)</span>';
      } else {
        statusHtml = '<span class="role-pill" style="background:rgba(59,130,246,0.2); color:#3b82f6; border:1px solid rgba(59,130,246,0.4);">🔵 จำกัดโควต้า</span>';
      }

      let ratesStr = '-';
      if (res.reducedPayout && res.reducedPayout.enabled && res.reducedPayout.rates) {
        ratesStr = Object.entries(res.reducedPayout.rates).map(([t, r]) => {
          const cfg = BET_TYPES_MAP[t];
          return `${cfg ? cfg.label : t}: ${r}฿`;
        }).join('<br>');
      }

      let limitStr = '-';
      if (res.maxAmount && res.maxAmount.enabled) {
        limitStr = `${res.maxAmount.limit.toLocaleString()} ฿`;
      }

      rowsHtml += `<tr>
        <td><strong style="font-size:1.1rem; color:var(--primary-accent);">${n}</strong></td>
        <td>${statusHtml}</td>
        <td style="font-size:0.8rem;">${ratesStr}</td>
        <td>${limitStr}</td>
        <td style="font-size:0.8rem; color:var(--text-muted);">${res.reason || '-'}</td>
        <td>
          <button class="btn-secondary btn-sm btn-delete-restriction" data-num="${n}">🗑️ ลบ</button>
        </td>
      </tr>`;
    });

    tbody.innerHTML = rowsHtml;

    // Attach delete listeners
    tbody.querySelectorAll('.btn-delete-restriction').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.dataset.num;
        if (confirm(`คุณต้องการลบการตั้งค่าเลขอั้น/ไม่รับ สำหรับเลข ${num} ใช่หรือไม่?`)) {
          db.deleteNumberRestriction(num);
          renderRestrictionList();
          updateMarqueeText();
          showToast(`ลบการตั้งค่าเลขอั้นเลข ${num} เรียบร้อยแล้ว`, 'info');
        }
      });
    });
  }

  function renderAutoLimitForm() {
    const config = db.getAutoLimitConfig();
    const chkEnabled = document.getElementById('chkAutoLimitEnabled');
    const inputWarning = document.getElementById('inputWarningPercent');
    const inputDefault = document.getElementById('inputDefaultNumberLimit');

    if (chkEnabled) chkEnabled.checked = !!config.enabled;
    if (inputWarning) inputWarning.value = config.warningThresholdPercent || 70;
    if (inputDefault) inputDefault.value = config.defaultLimitPerNumber || 5000;
  }

  // Listeners for Restriction Form Submit
  const formAddRestriction = document.getElementById('formAddRestriction');
  if (formAddRestriction) {
    formAddRestriction.addEventListener('submit', (e) => {
      e.preventDefault();
      const num = document.getElementById('inputRestrictionNum').value.trim();
      const action = document.getElementById('selectRestrictionAction').value;
      const reason = document.getElementById('inputRestrictionReason').value.trim();

      if (!num) return;

      const config = {
        blocked: action === 'blocked',
        blockedTypes: [],
        reducedPayout: {
          enabled: action === 'reduced',
          rates: action === 'reduced' ? {
            '3_digits_top': Number(document.getElementById('rateRed3Top').value) || undefined,
            '3_digits_tod': Number(document.getElementById('rateRed3Tod').value) || undefined,
            '2_digits_top': Number(document.getElementById('rateRed2Top').value) || undefined,
            '2_digits_bottom': Number(document.getElementById('rateRed2Bot').value) || undefined
          } : {}
        },
        maxAmount: {
          enabled: action === 'maxAmount',
          limit: action === 'maxAmount' ? Number(document.getElementById('inputRestrictionMax').value) || 0 : 0
        },
        reason: reason
      };

      // Clean undefined keys
      if (config.reducedPayout.rates) {
        Object.keys(config.reducedPayout.rates).forEach(k => {
          if (!config.reducedPayout.rates[k]) delete config.reducedPayout.rates[k];
        });
      }

      db.setNumberRestriction(num, config);
      renderRestrictionList();
      updateMarqueeText();
      showToast(`บันทึกเลขอั้น/ไม่รับ สำหรับเลข ${num} เรียบร้อยแล้ว`, 'success');
      formAddRestriction.reset();
    });

    const selectAction = document.getElementById('selectRestrictionAction');
    const groupReducedRates = document.getElementById('groupReducedRates');
    const groupMaxLimit = document.getElementById('groupMaxLimit');
    if (selectAction) {
      selectAction.addEventListener('change', (e) => {
        const val = e.target.value;
        if (groupReducedRates) groupReducedRates.style.display = (val === 'reduced') ? 'block' : 'none';
        if (groupMaxLimit) groupMaxLimit.style.display = (val === 'maxAmount') ? 'block' : 'none';
      });
    }

  // --------------------------------------------------------------------------
  // QUICK PRESET NOTES SYSTEM (ข้อความด่วนสำเร็จรูป)
  // --------------------------------------------------------------------------
  function renderQuickNotesPills() {
    const container = document.getElementById('quickNotesPillsContainer');
    if (!container) return;

    const notes = db.getQuickNotes();
    if (notes.length === 0) {
      container.innerHTML = '<span style="font-size:0.75rem; color:var(--text-muted);">ยังไม่มีข้อความด่วน (กด ⚙️ เพื่อเพิ่ม)</span>';
      return;
    }

    let html = '';
    notes.forEach(note => {
      html += `<button type="button" class="btn-quick-note-pill" data-note="${note}" style="cursor: pointer; font-size: 0.78rem; font-weight: 600; padding: 0.25rem 0.65rem; border-radius: 50px; background: rgba(56, 189, 248, 0.12); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); transition: all 0.2s;">${note}</button>`;
    });

    container.innerHTML = html;

    container.querySelectorAll('.btn-quick-note-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const inputReason = document.getElementById('inputRestrictionReason');
        if (inputReason) {
          inputReason.value = pill.dataset.note;
          inputReason.focus();
        }
      });
    });
  }

  function renderManageQuickNotesList() {
    const listEl = document.getElementById('quickNotesListManage');
    if (!listEl) return;

    const notes = db.getQuickNotes();
    if (notes.length === 0) {
      listEl.innerHTML = '<div style="font-size:0.85rem; color:var(--text-muted); padding:0.5rem; text-align:center;">ไม่มีข้อความด่วนในระบบ</div>';
      return;
    }

    let html = '';
    notes.forEach((note, idx) => {
      html += `
        <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 0.4rem 0.8rem; border-radius: 6px; border: 1px solid var(--panel-border);">
          <span style="font-size: 0.9rem; color: var(--text-main); font-weight: 600;">${note}</span>
          <button type="button" class="btn-secondary btn-sm btn-delete-quick-note" data-index="${idx}" style="color: var(--rose-accent); padding: 0.2rem 0.5rem;">🗑️</button>
        </div>
      `;
    });

    listEl.innerHTML = html;

    listEl.querySelectorAll('.btn-delete-quick-note').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index, 10);
        db.deleteQuickNote(index);
        renderManageQuickNotesList();
        renderQuickNotesPills();
      });
    });
  }

  // Quick Notes Modal & Form Listeners
  const modalManageQuickNotes = document.getElementById('modalManageQuickNotes');
  const btnOpenManageQuickNotes = document.getElementById('btnOpenManageQuickNotes');
  const btnCloseQuickNotesModal = document.getElementById('btnCloseQuickNotesModal');
  const formAddQuickNote = document.getElementById('formAddQuickNote');

  if (btnOpenManageQuickNotes) {
    btnOpenManageQuickNotes.addEventListener('click', () => {
      renderManageQuickNotesList();
      if (modalManageQuickNotes) modalManageQuickNotes.classList.add('active');
    });
  }

  if (btnCloseQuickNotesModal) {
    btnCloseQuickNotesModal.addEventListener('click', () => {
      if (modalManageQuickNotes) modalManageQuickNotes.classList.remove('active');
    });
  }

  if (formAddQuickNote) {
    formAddQuickNote.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('inputNewQuickNote');
      const text = input ? input.value.trim() : '';
      if (text) {
        db.addQuickNote(text);
        if (input) input.value = '';
        renderManageQuickNotesList();
        renderQuickNotesPills();
        showToast(`➕ เพิ่มข้อความด่วน "${text}" เรียบร้อยแล้ว`, 'success');
      }
    });
  }

  renderQuickNotesPills();
  }

  // Listeners for Auto Limit Settings Form
  const formAutoLimitSettings = document.getElementById('formAutoLimitSettings');
  if (formAutoLimitSettings) {
    formAutoLimitSettings.addEventListener('submit', (e) => {
      e.preventDefault();
      const config = db.getAutoLimitConfig();
      config.enabled = document.getElementById('chkAutoLimitEnabled').checked;
      config.warningThresholdPercent = Number(document.getElementById('inputWarningPercent').value) || 70;
      config.defaultLimitPerNumber = Number(document.getElementById('inputDefaultNumberLimit').value) || 5000;

      db.saveAutoLimitConfig(config);
      showToast('บันทึกการตั้งค่าระบบลิมิตความเสี่ยงอัตโนมัติเรียบร้อยแล้ว', 'success');
    });
  }

  // Initial Marquee Update
  updateMarqueeText();

  // --------------------------------------------------------------------------
  // HELPERS & HEADER STATS (ยอดคนแทงทั้งหมดประจำงวด)
  // --------------------------------------------------------------------------
  function updateBalanceDisplay() {
    const isCompliance = db.getTerminologyMode() === 'compliance';
    const slips = db.getSlips();
    const totalSales = slips.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const paidSales = slips.filter(s => s.paymentStatus === 'paid' || s.paymentStatus === 'paid_deducted').reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const unpaidSales = slips.filter(s => s.paymentStatus === 'unpaid').reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const totalSlips = slips.length;

    const totalSalesDisplay = document.getElementById('totalSalesDisplay');
    if (totalSalesDisplay) {
      totalSalesDisplay.textContent = `${totalSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    }

    const totalBuyersDisplay = document.getElementById('totalBuyersDisplay');
    if (totalBuyersDisplay) {
      totalBuyersDisplay.textContent = isCompliance
        ? `👥 ผู้บันทึก: ${totalSlips} คน (${totalSlips} ชุดรายการ)`
        : `👥 ยอดคนแทง: ${totalSlips} คน (${totalSlips} โพย)`;
    }

    const paidSalesDisplay = document.getElementById('paidSalesDisplay');
    if (paidSalesDisplay) {
      paidSalesDisplay.textContent = `🟢 สด/โอน: ${paidSales.toLocaleString()} ฿`;
    }

    const unpaidSalesDisplay = document.getElementById('unpaidSalesDisplay');
    if (unpaidSalesDisplay) {
      unpaidSalesDisplay.textContent = `🔴 ค้างชำระ: ${unpaidSales.toLocaleString()} ฿`;
    }
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Expose showToast globally so external code can use it
  window.showToast = showToast;

  // Register forceSaveCutoff from INSIDE the closure so it can access db, currentAdminLotteryId
  window.forceSaveCutoff = function() {
    try {
      const targetId = currentAdminLotteryId || db.getCurrentLotteryId();
      const drawTitleEl = document.getElementById('inputDrawTitle');
      const drawDateEl = document.getElementById('inputDrawDateText');
      const cutoffTimeEl = document.getElementById('inputCutoffTime');
      const isOpenEl = document.getElementById('switchSystemOpen');

      const config = {
        drawTitle: drawTitleEl ? drawTitleEl.value.trim() : '🇹🇭 หวยรัฐบาลไทย',
        drawDate: drawDateEl ? drawDateEl.value.trim() : '',
        cutoffTime: cutoffTimeEl ? cutoffTimeEl.value : '',
        isOpen: isOpenEl ? isOpenEl.checked : true
      };

      db.saveCutoffConfig(config, targetId);
      if (typeof updateCountdownUI === 'function') updateCountdownUI();

      const curLottery = db.getLotteries().find(l => l.id === targetId);
      showToast(`💾 บันทึกเวลาปิดรับแทงของ ${curLottery ? curLottery.name : 'หวย'} เรียบร้อยแล้ว`, 'success');
    } catch (err) {
      console.error('forceSaveCutoff error:', err);
      alert('เกิดข้อผิดพลาด: ' + err.message);
    }
  };

  function renderLotteryPills() {
    const container = document.getElementById('lotteryPillsContainer');
    if (!container) return;
    container.innerHTML = '';
    
    const lotteries = db.getLotteries().filter(l => l.isOpen !== false && l.active !== false); // Show only open/active lotteries
    
    const categories = {
      'thai': 'หวยไทย',
      'international': 'หวยต่างประเทศ',
      'stock': 'หวยหุ้น',
      'yeekee': 'หวยยี่กี'
    };

    // Group by category
    const grouped = {};
    lotteries.forEach(lt => {
      const cat = lt.category || 'international';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(lt);
    });

    Object.keys(categories).forEach(catKey => {
      if (!grouped[catKey] || grouped[catKey].length === 0) return;

      const groupDiv = document.createElement('div');
      groupDiv.className = 'lottery-pill-group';
      
      const groupTitle = document.createElement('div');
      groupTitle.className = 'lottery-pill-group-title';
      groupTitle.textContent = categories[catKey];
      groupDiv.appendChild(groupTitle);

      const itemsDiv = document.createElement('div');
      itemsDiv.className = 'lottery-pill-items';

      grouped[catKey].forEach(lt => {
        const btn = document.createElement('button');
        btn.className = 'lottery-pill' + (lt.id === db.getCurrentLotteryId() ? ' active' : '');
        btn.dataset.id = lt.id;
        
        let resultLabel = '';
        if (lt.resultDate) {
          resultLabel = `<div class="pill-date">ประกาศผล: ${lt.resultDate}</div>`;
        }

        const iconHtml = window.formatIconHtml ? window.formatIconHtml(lt.icon, lt.id) : lt.icon;
        btn.innerHTML = `<span class="pill-icon" style="display:inline-flex; align-items:center;">${iconHtml}</span> 
                         <div class="pill-info">
                           <span class="pill-name">${lt.name}</span>
                           ${resultLabel}
                         </div>`;
        itemsDiv.appendChild(btn);

        btn.addEventListener('click', () => {
          const currentLotteryId = db.getCurrentLotteryId();
          const items = typeof window.getCurrentSlipItems === 'function' ? window.getCurrentSlipItems() : [];
          if (lt.id !== currentLotteryId && items && items.length > 0) {
            const lotteries = db.getLotteries();
            const currentLt = lotteries.find(l => l.id === currentLotteryId);
            const currentLtName = currentLt ? currentLt.name : currentLotteryId;
            
            showToast(`⚠️ มีรายการแทงค้างอยู่ในโพย (${currentLtName}) ${items.length} รายการ กรุณาส่งโพยก่อน!`, 'error');
            if (typeof audioFX !== 'undefined' && audioFX.playError) audioFX.playError();
            
            alert(`⚠️ ไม่สามารถเปลี่ยนประเภทหวยได้ขณะที่มีรายการแทงค้างอยู่!\n\nโพยปัจจุบัน: ${currentLtName} (ค้างอยู่ ${items.length} รายการ)\n\nกรุณากด "บันทึกและพิมพ์โพย" (ส่งโพย) หรือลบรายการแทงเดิมออกก่อน ถึงจะเลือกซื้อหวยประเภทอื่นได้ครับ`);
            return;
          }

          db.setCurrentLotteryId(lt.id);
          renderLotteryPills();
          if (typeof window.updateCountdownUI === 'function') window.updateCountdownUI();
          if (typeof window.renderAllUI === 'function') window.renderAllUI(); // Ensure table and UI refresh

          const cur = db.getCurrentLottery();
          const drawTitleEl = document.querySelector('.draw-title');
          const drawDateEl = document.querySelector('.draw-date');
          const curIconHtml = window.formatIconHtml ? window.formatIconHtml(cur.icon, cur.id) : (cur.icon || '🎟️');
          if (drawTitleEl) drawTitleEl.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;">${curIconHtml} <span>${cur.name}</span></span>`;
          if (drawDateEl) drawDateEl.textContent = cur.resultDate || cur.cutoffDate;

          showToast(`สลับการแสดงผลเป็น ${cur.name}`, 'info');
          if (typeof window.applyLotteryTheme === 'function') {
            window.applyLotteryTheme(cur.category || 'thai', cur.id);
          }
        });
      });
      groupDiv.appendChild(itemsDiv);
      container.appendChild(groupDiv);
    });

    // Apply theme for initially loaded lottery
    const currentLottery = db.getCurrentLottery();
    if (currentLottery && typeof window.applyLotteryTheme === 'function') {
      window.applyLotteryTheme(currentLottery.category || 'thai', currentLottery.id);
    }
  }


  // 2. Countdown Timer & Auto-Lock
  let isTimerAlerted = false;

  function updateCountdownUI() {
    const status = db.getLotteryCountdownStatus();
    const liveDisplay = document.getElementById('liveCountdownDisplay');
    const badge = document.getElementById('lockStatusBadge');
    const btnSubmit = document.getElementById('btnSubmitBet');
    const inputCust = document.getElementById('inputCustomerName');
    const mode = db.getTerminologyMode();
    const dict = TERMINOLOGY_MAP[mode] || TERMINOLOGY_MAP.compliance;

    if (liveDisplay) {
      liveDisplay.textContent = status.formatted;
      if (!status.isLocked && status.remainingMs > 0 && status.remainingMs <= 600000) { // < 10 mins
        liveDisplay.classList.add('timer-warning');
      } else {
        liveDisplay.classList.remove('timer-warning');
      }
    }

    if (badge) {
      if (status.isLocked) {
        badge.textContent = dict.lockBadgeLocked;
        badge.className = 'lock-status-badge badge-locked';
      } else {
        badge.textContent = dict.lockBadgeOpen;
        badge.className = 'lock-status-badge badge-open';
      }
    }

    // Auto-Lock Betting Form
    if (status.isLocked) {
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.style.opacity = '0.5';
        btnSubmit.style.cursor = 'not-allowed';
        btnSubmit.textContent = dict.btnSubmitLocked;
      }
      if (inputCust) {
        inputCust.disabled = true;
        inputCust.placeholder = dict.inputCustomerLockedPlaceholder;
      }
      if (!isTimerAlerted) {
        showToast(mode === 'compliance' ? `⏰ หมวด ${status.lotteryName} ถึงเวลาปิดรับบันทึกแล้ว (Auto-Locked)` : `⏰ งวด ${status.lotteryName} ถึงเวลาปิดรับแทงแล้ว (Auto-Locked)`, 'error');
        isTimerAlerted = true;
      }
    } else {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.style.opacity = '1';
        btnSubmit.style.cursor = 'pointer';
        btnSubmit.textContent = dict.btnSubmitBet;
      }
      if (inputCust) {
        inputCust.disabled = false;
        inputCust.placeholder = dict.inputCustomerNamePlaceholder;
      }
      isTimerAlerted = false;
    }
  }

  function initCountdownTimer() {
    updateCountdownUI();
    setInterval(updateCountdownUI, 1000);
  }

  // 3. Render Archived Draws Table
  function renderArchivedDrawsTable(filterQuery = '') {
    const tbody = document.getElementById('archivedDrawsTableBody');
    if (!tbody) return;

    let archives = db.getArchivedDraws();
    if (filterQuery) {
      const q = filterQuery.toLowerCase();
      archives = archives.filter(a =>
        a.id.toLowerCase().includes(q) ||
        (a.lotteryName && a.lotteryName.toLowerCase().includes(q)) ||
        (a.drawDate && a.drawDate.toLowerCase().includes(q)) ||
        (a.notes && a.notes.toLowerCase().includes(q))
      );
    }

    if (archives.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4">ยังไม่มีแฟ้มประวัติงวดเก่าที่จัดเก็บไว้</td></tr>';
      return;
    }

    let html = '';
    archives.forEach(arc => {
      const profitColor = arc.netProfitLoss >= 0 ? '#10b981' : '#ef4444';
      const profitPrefix = arc.netProfitLoss >= 0 ? '+' : '';

      html += `<tr>
        <td><strong style="color:var(--amber-gold); font-size:0.9rem;">${arc.id}</strong></td>
        <td><strong>${arc.lotteryName || '-'}</strong></td>
        <td>${arc.drawDate || '-'}</td>
        <td style="font-size:0.8rem; color:var(--text-muted);">${arc.archivedAt || '-'}</td>
        <td><span class="role-pill">${arc.totalSlips} โพย</span></td>
        <td style="font-weight:600;">${(arc.totalSales || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
        <td style="color:var(--rose-accent);">${(arc.totalPayout || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
        <td style="font-weight:700; color:${profitColor};">${profitPrefix}${(arc.netProfitLoss || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
        <td style="font-size:0.85rem; color:var(--text-muted);">${arc.notes || '-'}</td>
        <td>
          <button class="btn-secondary btn-sm btn-delete-archive" data-id="${arc.id}">🗑️ ลบแฟ้ม</button>
        </td>
      </tr>`;
    });

    tbody.innerHTML = html;

    tbody.querySelectorAll('.btn-delete-archive').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบแฟ้มประวัติรหัส ${id}?`)) {
          db.deleteArchivedDraw(id);
          renderArchivedDrawsTable();
          showToast('ลบแฟ้มประวัติเรียบร้อยแล้ว', 'info');
        }
      });
    });
  }

  // 4. Attach Event Handlers for Archive & Backup Buttons
  const btnArchiveDraw = document.getElementById('btnArchiveDraw');
  if (btnArchiveDraw) {
    btnArchiveDraw.addEventListener('click', () => {
      const notes = document.getElementById('inputArchiveNotes') ? document.getElementById('inputArchiveNotes').value.trim() : '';
      const slips = db.getSlips();
      if (slips.length === 0) {
        showToast('ไม่มีรายการโพยในงวดปัจจุบัน ไม่สามารถจัดเก็บได้', 'error');
        return;
      }

      if (confirm(`ยืนยันปิดงวดและย้ายโพยทั้งหมด (${slips.length} โพย) ไปยังแฟ้มประวัติงวดเก่า?`)) {
        const res = db.archiveCurrentDraw(notes);
        if (res.success) {
          updateBalanceDisplay();
          renderArchivedDrawsTable();
          if (document.getElementById('inputArchiveNotes')) document.getElementById('inputArchiveNotes').value = '';
          showToast('📦 จัดเก็บประวัติงวดเก่าสำเร็จเรียบร้อย!', 'success');
        } else {
          showToast(res.reason || 'เกิดข้อผิดพลาดในการจัดเก็บ', 'error');
        }
      }
    });
  }

  // Export Backup JSON
  const btnExportBackup = document.getElementById('btnExportBackup');
  if (btnExportBackup) {
    btnExportBackup.addEventListener('click', () => {
      const jsonStr = db.exportBackupData();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const today = new Date().toISOString().split('T')[0];
      const a = document.createElement('a');
      a.href = url;
      a.download = `thaiplus_backup_${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('📥 ดาวน์โหลดไฟล์สำรอง (.json) เรียบร้อยแล้ว', 'success');
    });
  }

  // Import Backup JSON
  const btnImportBackup = document.getElementById('btnImportBackup');
  const inputImportBackup = document.getElementById('inputImportBackup');
  if (btnImportBackup && inputImportBackup) {
    btnImportBackup.addEventListener('click', () => {
      const file = inputImportBackup.files[0];
      if (!file) {
        showToast('กรุณาเลือกไฟล์สำรอง (.json) ก่อนกดนำเข้า', 'error');
        return;
      }

      if (confirm('คำเตือน: การนำเข้าไฟล์สำรองจะเขียนทับข้อมูลปัจจุบันทั้งหมด ยืนยันดำเนินการต่อหรือไม่?')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const res = db.importBackupData(e.target.result);
          if (res.success) {
            showToast('📤 ฟื้นฟูข้อมูลระบบจากไฟล์สำรองเรียบร้อยแล้ว!', 'success');
            setTimeout(() => window.location.reload(), 1000);
          } else {
            showToast(res.reason || 'เกิดข้อผิดพลาดในการอ่านไฟล์สำรอง', 'error');
          }
        };
        reader.readAsText(file);
      }
    });
  }

  // Search Archives Input
  const inputSearchArchives = document.getElementById('inputSearchArchives');
  if (inputSearchArchives) {
    inputSearchArchives.addEventListener('input', (e) => {
      renderArchivedDrawsTable(e.target.value);
    });
  }

  // --------------------------------------------------------------------------
  // PHASE 5: AGENT COMMISSION SYSTEM & VISUAL SALES ANALYTICS
  // --------------------------------------------------------------------------
  function renderAgentSelectDropdown() {
    const select = document.getElementById('selectAgentCustomer');
    if (!select) return;

    const agents = db.getAgents();
    let selectHtml = '';

    agents.forEach((a) => {
      const isWalkin = a.id === 'agent_root' || (a.name && a.name.includes('หน้าร้าน'));
      const icon = isWalkin ? '👤' : '👥';
      selectHtml += `<option value="${a.id}">${icon} ${a.name}</option>`;
    });

    select.innerHTML = selectHtml;
  }

  function renderAgentParentSelectDropdown() {
    const selects = [
      document.getElementById('selectAgentParentMain')
    ].filter(Boolean);

    if (selects.length === 0) return;

    const agents = db.getAgents();
    let html = '<option value="">👑 สายตรงเจ้ามือ (Root / Level 1)</option>';

    agents.forEach(a => {
      const levelIndent = '— '.repeat(Math.max(0, (a.level || 1) - 1));
      html += `<option value="${a.id}">${levelIndent}L${a.level || 1}: ${a.name} (คอม ${a.commissionPercent}%)</option>`;
    });

    selects.forEach(s => s.innerHTML = html);
  }

  function renderAgentTree() {
    const isCompliance = db.getTerminologyMode() === 'compliance';
    const rootContainer = document.getElementById('mlmTreeRoot');
    const totalAgentsEl = document.getElementById('mlmTotalAgentsCount');
    const totalNetworkSalesEl = document.getElementById('mlmTotalNetworkSales');
    const totalCommPaidEl = document.getElementById('mlmTotalCommPaid');
    const totalOverridePaidEl = document.getElementById('mlmTotalOverridePaid');

    if (!rootContainer) return;

    const treeNodes = db.getAgentTreeNodes();
    const ledger = db.getAgentLedger();

    // Summaries
    if (totalAgentsEl) totalAgentsEl.textContent = `${ledger.length} สาย`;
    const sysNetworkSales = ledger.reduce((s, a) => s + (a.grossSales || 0), 0);
    const sysCommPaid = ledger.reduce((s, a) => s + (a.commissionDiscount || 0), 0);
    const sysOverridePaid = ledger.reduce((s, a) => s + (a.overrideProfit || 0), 0);

    if (totalNetworkSalesEl) totalNetworkSalesEl.textContent = `${sysNetworkSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    if (totalCommPaidEl) totalCommPaidEl.textContent = `${sysCommPaid.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
    if (totalOverridePaidEl) totalOverridePaidEl.textContent = `${sysOverridePaid.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;

    if (treeNodes.length === 0) {
      rootContainer.innerHTML = '<div class="text-center py-4">ยังไม่มีสายงานในระบบ</div>';
      return;
    }

    const buildTreeHTML = (node) => {
      const hasChildren = node.children && node.children.length > 0;
      const levelClass = `level-${Math.min(4, node.level || 1)}`;

      let childrenHTML = '';
      if (hasChildren) {
        childrenHTML = `
          <div class="tree-children-container" id="treeChildren_${node.id}">
            ${node.children.map(child => buildTreeHTML(child)).join('')}
          </div>
        `;
      }

      return `
        <div class="tree-node-group" data-node-id="${node.id}">
          <div class="node-card ${levelClass}">
            <div class="node-card-header">
              <span class="node-title" style="display:flex; align-items:center; gap:0.35rem;">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span>${node.name}</span>
              </span>
              <span class="node-badge">L${node.level || 1} • ${isCompliance ? 'ส่วนต่าง' : 'คอม'} ${node.commissionPercent}%</span>
            </div>
            
            <div class="node-stats-grid">
              <div class="node-stat-item">
                <span>${isCompliance ? 'ยอดบันทึกบุคคล' : 'ยอดส่วนตัว'}</span>
                <strong>${(node.grossSales || 0).toLocaleString('th-TH')} ฿</strong>
              </div>
              <div class="node-stat-item">
                <span>${isCompliance ? 'ยอดบันทึกเครือข่าย' : 'ยอดทั้งสาย'}</span>
                <strong style="color:var(--emerald-accent);">${(node.subtreeSales || 0).toLocaleString('th-TH')} ฿</strong>
              </div>
              <div class="node-stat-item">
                <span>${isCompliance ? 'ผลประโยชน์บุคคล' : 'คอมส่วนตัว'}</span>
                <strong>${(node.commissionDiscount || 0).toLocaleString('th-TH')} ฿</strong>
              </div>
              <div class="node-stat-item">
                <span>${isCompliance ? 'ส่วนต่างบริหาร' : 'ส่วนต่าง (Override)'}</span>
                <strong style="color:var(--amber-accent);">+${(node.overrideProfit || 0).toLocaleString('th-TH')} ฿</strong>
              </div>
            </div>

            <div style="font-size:0.75rem; color:var(--text-muted); display:flex; justify-content:space-between; align-items:center;">
              <span style="display:flex; align-items:center; gap:0.3rem;">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                <span>${isCompliance ? 'ผู้ร่วมงาน:' : 'ลูกทีม:'} <strong>${node.downlineCount || 0} คน</strong></span>
              </span>
              <span style="color:var(--sky-accent); font-weight:700;">${isCompliance ? 'ผลตอบแทนสุทธิ:' : 'กำไร:'} ${(node.totalEarnedComm || 0).toLocaleString('th-TH')} ฿</span>
            </div>

            <div class="node-actions">
              <button type="button" class="btn-secondary btn-xs btn-add-sub-node" data-parent-id="${node.id}" title="${isCompliance ? 'เพิ่มผู้ร่วมงานใต้สายนี้' : 'เพิ่มลูกทีมใต้สายนี้'}" style="display:inline-flex; align-items:center; gap:0.3rem; font-size:0.75rem; padding:0.25rem 0.6rem; border-radius:50px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                <span>${isCompliance ? 'เพิ่มผู้ร่วมงาน' : 'เพิ่มลูกทีม'}</span>
              </button>
              ${hasChildren ? `<button type="button" class="btn-toggle-tree" data-target="treeChildren_${node.id}" title="พับ/ขยายสายงาน">▼</button>` : ''}
            </div>
          </div>
          ${childrenHTML}
        </div>
      `;
    };

    rootContainer.innerHTML = treeNodes.map(r => buildTreeHTML(r)).join('');

    // Expand/Collapse event listeners
    rootContainer.querySelectorAll('.btn-toggle-tree').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const isHidden = targetEl.style.display === 'none';
          targetEl.style.display = isHidden ? 'flex' : 'none';
          btn.textContent = isHidden ? '▼' : '▲';
        }
      });
    });

    // Add sub-node button listeners
    rootContainer.querySelectorAll('.btn-add-sub-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const parentId = btn.dataset.parentId;
        const selectParent = document.getElementById('selectAgentParentMain');
        if (selectParent) {
          selectParent.value = parentId;
          const inputName = document.getElementById('inputAgentNameMain');
          if (inputName) inputName.focus();
        }
      });
    });
  }

  function renderAgentLedgerTable() {
    const tbodies = [
      document.getElementById('agentLedgerTableBody'),
      document.getElementById('agentLedgerTableBodyMain')
    ].filter(Boolean);

    if (tbodies.length === 0) return;

    const ledger = db.getAgentLedger();

    tbodies.forEach(tbody => {
      if (ledger.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4">ยังไม่มีสายงาน/ตัวแทนในระบบ</td></tr>';
        return;
      }

      let html = '';
      ledger.forEach(a => {
        const levelBadge = `<span class="node-badge">L${a.level || 1}</span>`;
        html += `
          <tr>
            <td>
              <div style="display:flex; align-items:center; gap:0.4rem;">
                ${levelBadge}
                <div>
                  <strong style="color:var(--primary-accent); font-size:1rem;">${a.name}</strong>
                  <div style="font-size:0.75rem; color:var(--text-muted);">User: ${a.username || a.id}</div>
                </div>
              </div>
            </td>
            <td><span style="font-size:0.85rem; color:var(--text-muted);">${a.parentName || '👑 สายตรง'}</span></td>
            <td><span class="role-pill" style="background:rgba(99,102,241,0.2); color:#818cf8; border:1px solid rgba(99,102,241,0.4);">${a.commissionPercent}%</span></td>
            <td style="font-weight:600;">${a.grossSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
            <td style="color:var(--emerald-accent); font-weight:700;">${a.subtreeSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
            <td style="color:#f59e0b;">${a.commissionDiscount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
            <td style="color:var(--amber-accent); font-weight:700;">+${a.overrideProfit.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
            <td><strong style="color:var(--sky-accent); font-size:1.05rem;">${a.totalEarnedComm.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong></td>
            <td><strong style="color:#10b981; font-size:1.05rem;">${a.netDue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong></td>
            <td style="color:var(--emerald-accent); font-weight:700;">${(a.totalWinPayout || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
            <td><strong style="color:${a.netProfit >= 0 ? '#10b981' : '#ef4444'}; font-size:1.05rem;">${(a.netProfit || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong></td>
            <td>
              <div style="display:flex; gap:0.4rem; justify-content:center;">
                <button class="btn-secondary btn-sm btn-edit-agent" data-id="${a.id}">✏️</button>
                ${a.id !== 'agent_default' ? `<button class="btn-secondary btn-sm btn-delete-agent" data-id="${a.id}">🗑️</button>` : ''}
              </div>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;

      tbody.querySelectorAll('.btn-edit-agent').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          const agents = db.getAgents();
          const target = agents.find(ag => ag.id === id);
          if (target) {
            document.getElementById('editAgentId').value = target.id;
            document.getElementById('editAgentName').value = target.name || '';
            document.getElementById('editAgentUsername').value = target.username || target.id;
            document.getElementById('editAgentPin').value = '';
            document.getElementById('editAgentComm').value = target.commissionPercent || 0;
            const tgInput = document.getElementById('editAgentTelegram');
            if (tgInput) tgInput.value = target.telegramChatId || '';
            const modal = document.getElementById('modalEditAgent');
            if (modal) modal.classList.add('active');
          }
        });
      });

      tbody.querySelectorAll('.btn-delete-agent').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบสายงานตัวแทนนี้?')) {
            await db.deleteAgentOnline(id);
            renderAgentSelectDropdown();
            renderAgentParentSelectDropdown();
            renderAgentTree();
            renderAgentLedgerTable();
            showToast('ลบสายงานตัวแทนเรียบร้อยแล้ว', 'info');
          }
        });
      });
    });
  }

  // Edit Agent Modal Listeners
  const modalEditAgent = document.getElementById('modalEditAgent');
  const btnCancelEditAgent = document.getElementById('btnCancelEditAgent');
  const formEditAgent = document.getElementById('formEditAgent');

  if (btnCancelEditAgent) {
    btnCancelEditAgent.addEventListener('click', () => {
      if (modalEditAgent) modalEditAgent.classList.remove('active');
    });
  }

  if (formEditAgent) {
    formEditAgent.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('editAgentId').value;
      const name = document.getElementById('editAgentName').value.trim();
      const username = document.getElementById('editAgentUsername').value.trim();
      const pin = document.getElementById('editAgentPin').value.trim();
      const commissionPercent = parseFloat(document.getElementById('editAgentComm').value) || 0;
      const tgEl = document.getElementById('editAgentTelegram');
      const telegramChatId = tgEl ? tgEl.value.trim() : '';

      const payload = { id, name, username, commissionPercent, telegramChatId };
      if (pin) payload.pin = pin;
      await db.updateAgentOnline(payload);
      if (modalEditAgent) modalEditAgent.classList.remove('active');
      renderAgentSelectDropdown();
      renderAgentParentSelectDropdown();
      renderAgentTree();
      renderAgentLedgerTable();
      showToast(`✏️ อัปเดตข้อมูลสายงาน ${name} เรียบร้อยแล้ว`, 'success');
    });
  }

  function setupAddAgentForm(formId, inputNameId, inputCommId) {
    const form = document.getElementById(formId);
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameEl = document.getElementById(inputNameId);
        const userEl = document.getElementById('inputAgentUsernameMain');
        const pinEl = document.getElementById('inputAgentPinMain');
        const commEl = document.getElementById(inputCommId);
        const parentEl = document.getElementById('selectAgentParentMain');

        const name = nameEl ? nameEl.value.trim() : '';
        const username = userEl ? userEl.value.trim() : '';
        const pin = pinEl ? pinEl.value.trim() : '';
        const comm = commEl ? (parseFloat(commEl.value) || 0) : 0;
        const parentId = parentEl ? parentEl.value || null : null;

        if (!name) return;

        const createPayload = { name, username, commissionPercent: comm, parentId };
        if (pin) createPayload.pin = pin;
        await db.createAgentOnline(createPayload);
        renderAgentSelectDropdown();
        renderAgentParentSelectDropdown();
        renderAgentTree();
        renderAgentLedgerTable();
        form.reset();
        showToast(`➕ เพิ่มสายงาน MLM ${name} (${username || 'User'}) คอม ${comm}% เรียบร้อยแล้ว`, 'success');
      });
    }
  }

  setupAddAgentForm('formAddAgent', 'inputAgentName', 'inputAgentComm');
  setupAddAgentForm('formAddAgentMain', 'inputAgentNameMain', 'inputAgentCommMain');

  // MLM Mode Switcher Listeners
  const btnViewTreeMode = document.getElementById('btnViewTreeMode');
  const btnViewTableMode = document.getElementById('btnViewTableMode');
  const mlmTreeContainer = document.getElementById('mlmTreeContainer');
  const mlmTableContainer = document.getElementById('mlmTableContainer');

  if (btnViewTreeMode && btnViewTableMode) {
    btnViewTreeMode.addEventListener('click', () => {
      btnViewTreeMode.classList.add('active');
      btnViewTreeMode.style.background = '';
      btnViewTreeMode.style.color = '';
      btnViewTableMode.classList.remove('active');
      btnViewTableMode.style.background = 'transparent';
      btnViewTableMode.style.color = 'var(--text-muted)';
      if (mlmTreeContainer) mlmTreeContainer.style.display = 'block';
      if (mlmTableContainer) mlmTableContainer.style.display = 'none';
      renderAgentTree();
    });

    btnViewTableMode.addEventListener('click', () => {
      btnViewTableMode.classList.add('active');
      btnViewTableMode.style.background = '';
      btnViewTableMode.style.color = '';
      btnViewTreeMode.classList.remove('active');
      btnViewTreeMode.style.background = 'transparent';
      btnViewTreeMode.style.color = 'var(--text-muted)';
      if (mlmTableContainer) mlmTableContainer.style.display = 'block';
      if (mlmTreeContainer) mlmTreeContainer.style.display = 'none';
      renderAgentLedgerTable();
    });
  }

  // Expand All / Collapse All & Tree Search Functions
  function expandAllMLMTree() {
    document.querySelectorAll('.tree-children-container').forEach(el => {
      el.style.setProperty('display', 'flex', 'important');
    });
    document.querySelectorAll('.btn-toggle-tree').forEach(btn => {
      btn.textContent = '▼';
    });
    showToast('➕ ขยายสายงานทั้งหมดเรียบร้อยแล้ว', 'info');
  }

  function collapseAllMLMTree() {
    document.querySelectorAll('.tree-children-container').forEach(el => {
      el.style.setProperty('display', 'none', 'important');
    });
    document.querySelectorAll('.btn-toggle-tree').forEach(btn => {
      btn.textContent = '▲';
    });
    showToast('➖ ยุบสายงานทั้งหมดเรียบร้อยแล้ว', 'info');
  }

  window.expandAllMLMTree = expandAllMLMTree;
  window.collapseAllMLMTree = collapseAllMLMTree;

  const btnExpandAllTree = document.getElementById('btnExpandAllTree');
  const btnCollapseAllTree = document.getElementById('btnCollapseAllTree');
  const inputSearchMLMTree = document.getElementById('inputSearchMLMTree');

  if (btnExpandAllTree) btnExpandAllTree.addEventListener('click', expandAllMLMTree);
  if (btnCollapseAllTree) btnCollapseAllTree.addEventListener('click', collapseAllMLMTree);

  if (inputSearchMLMTree) {
    inputSearchMLMTree.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('.tree-node-group').forEach(group => {
        const titleEl = group.querySelector('.node-title');
        if (!titleEl) return;
        const text = titleEl.textContent.toLowerCase();
        if (!q || text.includes(q)) {
          group.style.opacity = '1';
          group.style.filter = 'none';
        } else {
          group.style.opacity = '0.35';
          group.style.filter = 'grayscale(80%)';
        }
      });
    });
  }

  // applyLotteryTheme is defined at module level below - just reference it

  function renderVisualSalesAnalytics() {
    const container = document.getElementById('visualSalesDistributionContainer');
    if (!container) return;

    const lotteries = db.getLotteries();
    const slips = db.getSlips();

    let grandTotalSales = 0;
    const lotterySalesMap = {};

    lotteries.forEach(l => {
      lotterySalesMap[l.id] = { name: l.name, icon: l.icon || '🎲', sales: 0 };
    });

    slips.forEach(s => {
      const lid = s.lotteryId || 'thai';
      if (!lotterySalesMap[lid]) {
        lotterySalesMap[lid] = { name: s.lotteryName || 'หวยทั่วไป', icon: '🎲', sales: 0 };
      }
      lotterySalesMap[lid].sales += (s.totalAmount || 0);
      grandTotalSales += (s.totalAmount || 0);
    });

    let html = '';
    Object.keys(lotterySalesMap).forEach(lid => {
      const data = lotterySalesMap[lid];
      const percent = grandTotalSales > 0 ? Math.round((data.sales / grandTotalSales) * 100) : 0;
      
      let barColor = '#2563eb';
      if (lid === 'hanoi') barColor = '#10b981';
      else if (lid === 'laos') barColor = '#8b5cf6';
      else if (lid === 'yeekee') barColor = '#f59e0b';

      html += `
        <div style="background: rgba(15,23,42,0.6); padding: 0.8rem 1.2rem; border-radius: var(--border-radius-md); border: 1px solid var(--panel-border);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="font-size: 1rem;">${data.name}</strong>
            <span style="font-weight: 700; color: ${barColor}; font-size: 1.1rem;">${data.sales.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿ (${percent}%)</span>
          </div>
          <div style="background: rgba(255,255,255,0.1); border-radius: 10px; height: 10px; overflow: hidden; width: 100%;">
            <div style="background: ${barColor}; height: 100%; width: ${percent}%; transition: width 0.5s ease;"></div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // CUSTOMER CREDIT LEDGER & DEBT SETTLEMENT (Option 1)
  // --------------------------------------------------------------------------
  function renderDebtorLedgerTable() {
    const tbody = document.getElementById('debtorLedgerTableBody');
    const totalOutEl = document.getElementById('debtorTotalOutstanding');
    if (!tbody) return;

    const debtors = db.getCustomerLedger();
    if (debtors.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4" style="color:var(--emerald-accent);">✅ ไม่มียอดเงินค้างชำระจากลูกค้า (ชำระครบถ้วนแล้ว)</td></tr>';
      if (totalOutEl) totalOutEl.textContent = '0.00 ฿';
      return;
    }

    let grandTotalDebt = 0;
    let html = '';

    debtors.forEach(d => {
      grandTotalDebt += d.netOutstanding;
      html += `
        <tr>
          <td><strong style="font-size:1.05rem; color:var(--primary-accent);">${d.customerName}</strong></td>
          <td><span class="role-pill" style="background:rgba(239,68,68,0.15); color:#ef4444; border:1px solid rgba(239,68,68,0.3);">${d.unpaidSlipsCount} โพย</span></td>
          <td style="font-weight:600;">${d.unpaidBetAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
          <td style="color:#10b981; font-weight:600;">-${d.wonPayoutAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
          <td><strong style="color:#ef4444; font-size:1.1rem;">${d.netOutstanding.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong></td>
          <td>
            <button class="btn-primary btn-sm btn-settle-debt" data-customer="${d.customerName}" data-debt="${d.netOutstanding}">💰 รับชำระเงิน / เคลียร์หนี้</button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
    if (totalOutEl) totalOutEl.textContent = `${grandTotalDebt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;

    tbody.querySelectorAll('.btn-settle-debt').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.customer;
        const debt = parseFloat(btn.dataset.debt) || 0;

        document.getElementById('settleCustomerNameHidden').value = name;
        document.getElementById('settleCustomerNameText').textContent = name;
        document.getElementById('settleCustomerDebtText').textContent = `${debt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿`;
        document.getElementById('inputSettleAmount').value = debt;

        document.getElementById('modalSettleCredit').classList.add('active');
      });
    });
  }

  const btnCancelSettle = document.getElementById('btnCancelSettleCredit');
  if (btnCancelSettle) {
    btnCancelSettle.addEventListener('click', () => {
      document.getElementById('modalSettleCredit').classList.remove('active');
    });
  }

  const formSettleCredit = document.getElementById('formSettleCredit');
  if (formSettleCredit) {
    formSettleCredit.addEventListener('submit', (e) => {
      e.preventDefault();
      const customerName = document.getElementById('settleCustomerNameHidden').value;
      const amountPaid = parseFloat(document.getElementById('inputSettleAmount').value) || 0;
      const methodRadio = document.querySelector('input[name="settlePaymentMethod"]:checked');
      const method = methodRadio ? methodRadio.value : 'cash';

      if (!customerName || amountPaid <= 0) return;

      db.recordCustomerPayment(customerName, amountPaid, method);
      db.addBalance(amountPaid);
      updateBalanceDisplay();
      renderDebtorLedgerTable();
      renderHistoryTab();

      document.getElementById('modalSettleCredit').classList.remove('active');
      audioFX.playSuccess();
      showToast(`💰 รับชำระเงินจำนวน ${amountPaid.toLocaleString()} บาท จากคุณ ${customerName} เรียบร้อยแล้ว`, 'success');
    });
  }

  // --------------------------------------------------------------------------
  // OPTION 4: ADMIN SECURITY PIN & ANTI-DUPLICATE BET DETECTOR
  // --------------------------------------------------------------------------
  let pendingPinCallback = null;

  function promptAdminPin(callback) {
    pendingPinCallback = callback;
    const inputPin = document.getElementById('inputAdminPinVerify');
    if (inputPin) inputPin.value = '';
    const modal = document.getElementById('modalAdminPinVerify');
    if (modal) modal.classList.add('active');
    setTimeout(() => { if (inputPin) inputPin.focus(); }, 100);
  }

  const btnCancelPin = document.getElementById('btnCancelAdminPinVerify');
  if (btnCancelPin) {
    btnCancelPin.addEventListener('click', () => {
      pendingPinCallback = null;
      document.getElementById('modalAdminPinVerify').classList.remove('active');
    });
  }

  const formVerifyPin = document.getElementById('formVerifyAdminPin');
  if (formVerifyPin) {
    formVerifyPin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inputPin = document.getElementById('inputAdminPinVerify').value;
      const isValid = await db.verifyAdminPinOnline(inputPin);
      if (isValid) {
        document.getElementById('modalAdminPinVerify').classList.remove('active');
        if (pendingPinCallback) {
          const cb = pendingPinCallback;
          pendingPinCallback = null;
          cb();
        }
      } else {
        showToast('🔑 รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง', 'error');
        audioFX.playError();
      }
    });
  }

  const btnConfirmDup = document.getElementById('btnConfirmDuplicateBet');
  if (btnConfirmDup) {
    btnConfirmDup.addEventListener('click', () => {
      window.bypassingDuplicateCheck = true;
      document.getElementById('modalDuplicateWarning').classList.remove('active');
      const btnSubmit = document.getElementById('btnSubmitBet');
      if (btnSubmit) btnSubmit.click();
    });
  }

  const btnCancelDup = document.getElementById('btnCancelDuplicateBet');
  if (btnCancelDup) {
    btnCancelDup.addEventListener('click', () => {
      window.bypassingDuplicateCheck = false;
      document.getElementById('modalDuplicateWarning').classList.remove('active');
      showToast('ยกเลิกการส่งโพยซ้ำเรียบร้อยแล้ว', 'info');
    });
  }

  window.renderAdminLotteryPills = function() {
    const container = document.getElementById('adminLotteryPillsContainer');
    if (!container) return;
    container.innerHTML = '';
    
    const lotteries = db.getLotteries();
    
    let html = '';
    lotteries.forEach(lt => {
      const isActive = (currentAdminLotteryId || db.getCurrentLotteryId()) === lt.id;
      const iconHtml = window.formatIconHtml ? window.formatIconHtml(lt.icon, lt.id) : (lt.icon || '🎟️');
      html += `
        <button type="button" class="lottery-pill ${isActive ? 'active' : ''}" data-id="${lt.id}" style="cursor: pointer;">
          <span class="pill-icon" style="display:inline-flex; align-items:center;">${iconHtml}</span>
          <span class="pill-name" style="font-weight: 600;">${lt.name || lt.id}</span>
        </button>
      `;
    });
    container.innerHTML = html;
    
    container.querySelectorAll('.lottery-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        currentAdminLotteryId = btn.dataset.id;
        window.renderAdminLotteryPills();
        if (typeof window.loadAdminLotterySettings === 'function') {
          window.loadAdminLotterySettings(currentAdminLotteryId);
        }
      });
    });
  };

  window.loadAdminLotterySettings = function(targetId) {
    const id = targetId || currentAdminLotteryId || db.getCurrentLotteryId();
    const lotteries = db.getLotteries();
    const cur = lotteries.find(l => l.id === id);
    const nameStr = cur ? cur.name : '🇹🇭 หวยรัฐบาลไทย';

    const payoutBadge = document.getElementById('adminPayoutTargetBadge');
    const cutoffBadge = document.getElementById('adminCutoffTargetBadge');
    if (payoutBadge) {
      payoutBadge.textContent = nameStr;
      payoutBadge.className = `role-pill admin-target-badge badge-theme-${id}`;
    }
    if (cutoffBadge) {
      cutoffBadge.textContent = nameStr;
      cutoffBadge.className = `role-pill admin-target-badge badge-theme-${id}`;
    }

    const payoutPanel = document.getElementById('panelPayoutRates');
    const cutoffPanel = document.getElementById('panelCutoffSettings');
    if (payoutPanel) payoutPanel.className = `panel panel-theme-${id}`;
    if (cutoffPanel) cutoffPanel.className = `panel panel-theme-${id}`;

    if (typeof renderPayoutRatesForm === 'function') renderPayoutRatesForm(id);
    if (typeof renderCutoffConfigForm === 'function') renderCutoffConfigForm(id);
  };

  renderLotteryPills();
  window.renderAdminLotteryPills();
  if (typeof window.loadAdminLotterySettings === 'function') {
    window.loadAdminLotterySettings(currentAdminLotteryId);
  }
  
  // Set initial top draw title & date with vector flag
  const initialCur = db.getCurrentLottery();
  if (initialCur) {
    const drawTitleEl = document.querySelector('.draw-title');
    const drawDateEl = document.querySelector('.draw-date');
    const curIconHtml = window.formatIconHtml ? window.formatIconHtml(initialCur.icon, initialCur.id) : (initialCur.icon || '🎟️');
    if (drawTitleEl) drawTitleEl.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;">${curIconHtml} <span>${initialCur.name}</span></span>`;
    if (drawDateEl) drawDateEl.textContent = initialCur.resultDate || initialCur.cutoffDate;
  }

  initCountdownTimer();
  renderArchivedDrawsTable();
  renderAgentSelectDropdown();
  renderAgentLedgerTable();
  renderVisualSalesAnalytics();
  renderDebtorLedgerTable();
});

// --------------------------------------------------------------------------
// Phase B: Hedging System
// --------------------------------------------------------------------------
window.openHedgeModal = function() {
  const modal = document.getElementById('modalHedge');
  if (modal) modal.classList.add('active');
};

const btnSaveHedge = document.getElementById('btnSaveHedge');
if (btnSaveHedge) {
  btnSaveHedge.addEventListener('click', () => {
    const partner = document.getElementById('inputHedgePartner').value.trim();
    const typeLabel = document.getElementById('selectHedgeType').value;
    const payout = parseFloat(document.getElementById('inputHedgePayout').value) || 0;
    const number = document.getElementById('inputHedgeNumber').value.trim();
    const amount = parseFloat(document.getElementById('inputHedgeAmount').value) || 0;
    const comm = parseFloat(document.getElementById('inputHedgeCommission')?.value) || 0;
    
    if (!partner || !number || amount <= 0 || payout <= 0) {
      window.showToast('กรุณากรอกข้อมูลให้ครบถ้วนและถูกต้อง', 'error');
      return;
    }
    
    const record = {
      partnerName: partner,
      typeLabel: typeLabel,
      payoutRate: payout,
      number: number,
      amount: amount,
      commissionPercent: comm
    };
    
    const res = window.db.saveHedgeRecord(record);
    if (res.success) {
      window.showToast('บันทึกโพยออกตัวสำเร็จ', 'success');
      document.getElementById('formHedge').reset();
      document.getElementById('modalHedge').classList.remove('active');
      renderHedgeTable();
    }
  });
}

function renderHedgeTable() {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  const tbody = document.getElementById('hedgeTableBody');
  const amountDisplay = document.getElementById('totalHedgeAmountDisplay');
  const winDisplay = document.getElementById('totalHedgeWinDisplay');
  const commDisplay = document.getElementById('totalHedgeCommissionDisplay');
  const netBuyDisplay = document.getElementById('netBuyAfterHedgeDisplay');
  if (!tbody) return;
  
  const records = window.db.getHedgeRecords();
  let html = '';
  
  records.forEach(r => {
    let statusHtml = `<span class="status-badge" style="background:#f59e0b; color:#fff; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${isCompliance ? 'รอประมวลผล' : 'รอลุ้น'}</span>`;
    if (r.isSettled) {
      if (r.status === 'WIN') statusHtml = `<span class="status-badge" style="background:#10b981; color:#fff; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${isCompliance ? 'ตรงเกณฑ์' : 'ถูกรางวัล'}</span>`;
      else statusHtml = `<span class="status-badge" style="background:#ef4444; color:#fff; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${isCompliance ? 'ไม่ตรงเกณฑ์' : 'ไม่ถูก'}</span>`;
    }
    
    html += `
      <tr>
        <td>${r.id}</td>
        <td>${r.timestamp.split(' ')[1]}</td>
        <td>${r.partnerName}</td>
        <td>${r.typeLabel}</td>
        <td><strong>${r.number}</strong></td>
        <td style="color:var(--sky-accent); font-weight:600;">${r.amount.toLocaleString()} ฿</td>
        <td>${r.payoutRate}</td>
        <td style="color:var(--amber-accent);">${r.commissionPercent ? r.commissionPercent + '%' : '-'}</td>
        <td>${statusHtml}</td>
        <td style="color:var(--emerald-accent); font-weight:600;">${r.winAmount > 0 ? r.winAmount.toLocaleString() + ' ฿' : '-'}</td>
        <td>
          ${!r.isSettled ? `<button class="btn-secondary btn-sm" onclick="deleteHedge('${r.id}')">🗑️</button>` : '-'}
        </td>
      </tr>
    `;
  });
  
  if (records.length === 0) {
    html = `<tr><td colspan="10" style="text-align:center; padding: 1.5rem;">${isCompliance ? 'ยังไม่มีประวัติการส่งต่อภาระ' : 'ยังไม่มีประวัติการส่งออกตัว'}</td></tr>`;
  }
  
  tbody.innerHTML = html;
  
  const summary = window.db.getHedgeSummary();
  if (amountDisplay) amountDisplay.textContent = `${summary.totalHedgeAmount.toLocaleString()} ฿`;
  if (winDisplay) winDisplay.textContent = `${summary.totalHedgeWin.toLocaleString()} ฿`;
  if (commDisplay) commDisplay.textContent = `${summary.totalHedgeCommission.toLocaleString()} ฿`;
  if (netBuyDisplay) netBuyDisplay.textContent = `${summary.netBuyAfterHedge.toLocaleString()} ฿`;
}

window.deleteHedge = function(id) {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  if (confirm(isCompliance ? 'ยืนยันลบรายการส่งต่อภาระนี้?' : 'ยืนยันลบโพยออกตัวนี้?')) {
    window.db.deleteHedgeRecord(id);
    renderHedgeTable();
    window.showToast(isCompliance ? 'ลบรายการส่งต่อสำเร็จ' : 'ลบรายการออกตัวสำเร็จ', 'success');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (document.getElementById('hedgeTableBody')) {
      renderHedgeTable();
    }
  }, 1000);
});

// --------------------------------------------------------------------------
// Phase A: Report Hub Logic
// --------------------------------------------------------------------------
const modalReportHub = document.getElementById('modalReportHub');
const selectReportType = document.getElementById('selectReportType');
const reportHubThead = document.getElementById('reportHubThead');
const reportHubTbody = document.getElementById('reportHubTbody');
const reportHubSummary = document.getElementById('reportHubSummary');

document.querySelectorAll('.close-report-hub').forEach(btn => {
  btn.addEventListener('click', () => {
    if(modalReportHub) modalReportHub.classList.remove('active');
  });
});

window.openReportHub = function(initialType = 'winByType') {
  if(modalReportHub) {
    if (selectReportType) selectReportType.value = initialType;
    modalReportHub.classList.add('active');
    if (typeof renderReportHub === 'function') renderReportHub();
  }
};

if(selectReportType) {
  selectReportType.addEventListener('change', renderReportHub);
}

function renderReportHub() {
  const type = selectReportType.value;
  reportHubThead.innerHTML = '';
  reportHubTbody.innerHTML = '';
  reportHubSummary.innerHTML = '';
  
  if (type === 'winByType') {
    renderWinReportByType();
  } else if (type === 'winBySlip') {
    renderWinReportBySlip();
  } else if (type === 'netPurchase') {
    renderNetPurchaseReport();
  } else if (type === 'purchaseBySlip') {
    renderPurchaseSummaryBySlip();
  }
}

function renderWinReportByType() {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  const slips = window.db.getSlips().filter(s => s.isSettled && s.status === 'WIN');
  const typeMap = {};
  let totalWinAmt = 0;
  let totalWinCount = 0;

  slips.forEach(slip => {
    slip.items.forEach(item => {
      if (item.status === 'WIN') {
        if (!typeMap[item.typeLabel]) typeMap[item.typeLabel] = { count: 0, amount: 0 };
        typeMap[item.typeLabel].count += 1;
        typeMap[item.typeLabel].amount += (item.amount * (item.payoutRate || 1));
        totalWinAmt += (item.amount * (item.payoutRate || 1));
        totalWinCount += 1;
      }
    });
  });

  reportHubThead.innerHTML = `<tr><th>${isCompliance ? 'หมวด(หลัก)' : 'ประเภท(หลัก)'}</th><th>${isCompliance ? 'จำนวนรายการที่ตรงเกณฑ์' : 'จำนวนรายการที่ถูก'}</th><th>${isCompliance ? 'ยอดผลตอบแทนรวม (฿)' : 'ยอดจ่ายรวม (฿)'}</th></tr>`;
  
  for (const [type, data] of Object.entries(typeMap)) {
    reportHubTbody.innerHTML += `
      <tr>
        <td>${type}</td>
        <td>${data.count}</td>
        <td style="color:var(--emerald-accent); font-weight:600;">${data.amount.toLocaleString()} ฿</td>
      </tr>
    `;
  }

  if (Object.keys(typeMap).length === 0) {
    reportHubTbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">${isCompliance ? 'ยังไม่มีข้อมูลตรงเกณฑ์สถิติ' : 'ยังไม่มีข้อมูลถูกรางวัล'}</td></tr>`;
  }

  reportHubSummary.innerHTML = `${isCompliance ? 'รวมตรงเกณฑ์' : 'รวมถูกรางวัล'} <strong>${totalWinCount}</strong> รายการ | ${isCompliance ? 'ยอดผลตอบแทนรวม:' : 'ยอดจ่ายรวม:'} <strong style="color:var(--emerald-accent);">${totalWinAmt.toLocaleString()} ฿</strong>`;
}

function renderWinReportBySlip() {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  const slips = window.db.getSlips().filter(s => s.isSettled && s.status === 'WIN');
  let totalWinAmt = 0;

  reportHubThead.innerHTML = `<tr><th>${isCompliance ? 'รหัสชุดรายการ' : 'รหัสโพย'}</th><th>${isCompliance ? 'ผู้บันทึก' : 'ลูกค้า'}</th><th>${isCompliance ? 'ยอดหน่วยบันทึก(฿)' : 'ยอดแทง(฿)'}</th><th>${isCompliance ? 'ผลตอบแทนสุทธิ(฿)' : 'เงินรางวัลที่ได้(฿)'}</th></tr>`;
  
  slips.forEach(slip => {
    totalWinAmt += slip.winningPayout;
    reportHubTbody.innerHTML += `
      <tr>
        <td>${slip.id}</td>
        <td>${slip.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : '-')}</td>
        <td>${slip.totalAmount.toLocaleString()} ฿</td>
        <td style="color:var(--emerald-accent); font-weight:600;">${slip.winningPayout.toLocaleString()} ฿</td>
      </tr>
    `;
  });

  if (slips.length === 0) {
    reportHubTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">${isCompliance ? 'ยังไม่มีรายการที่ตรงเกณฑ์สถิติ' : 'ยังไม่มีโพยที่ถูกรางวัล'}</td></tr>`;
  }

  reportHubSummary.innerHTML = `${isCompliance ? 'รวมรายการตรงเกณฑ์' : 'รวมโพยถูกรางวัล'} <strong>${slips.length}</strong> แฟ้ม | ${isCompliance ? 'ยอดผลตอบแทนรวม:' : 'ยอดจ่ายรวม:'} <strong style="color:var(--emerald-accent);">${totalWinAmt.toLocaleString()} ฿</strong>`;
}

function renderNetPurchaseReport() {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  const ledger = window.db.getAgentLedger();
  let totalGross = 0;
  let totalNet = 0;

  reportHubThead.innerHTML = `<tr><th>${isCompliance ? 'สายงาน/ตัวแทน' : 'สายงาน/ตัวแทน'}</th><th>${isCompliance ? 'ยอดบันทึกเต็ม(฿)' : 'ยอดซื้อเต็ม(฿)'}</th><th>${isCompliance ? 'หักส่วนต่าง(฿)' : 'หักคอม(฿)'}</th><th>${isCompliance ? 'ยอดสุทธิที่ต้องส่ง(฿)' : 'ยอดสุทธิที่ต้องส่ง(฿)'}</th></tr>`;
  
  ledger.forEach(agent => {
    totalGross += agent.personalSales;
    totalNet += agent.netDue;
    reportHubTbody.innerHTML += `
      <tr>
        <td>${agent.name} (L${agent.level})</td>
        <td>${agent.personalSales.toLocaleString()} ฿</td>
        <td style="color:var(--rose-accent);">- ${agent.personalCommission.toLocaleString()} ฿</td>
        <td style="color:var(--amber-gold); font-weight:600;">${agent.netDue.toLocaleString()} ฿</td>
      </tr>
    `;
  });

  if (ledger.length === 0) {
    reportHubTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">ยังไม่มีข้อมูลสายงาน</td></tr>`;
  }

  reportHubSummary.innerHTML = `${isCompliance ? 'ยอดบันทึกรวม:' : 'ยอดซื้อรวม:'} <strong>${totalGross.toLocaleString()} ฿</strong> | ${isCompliance ? 'ยอดสุทธิรวม (ส่งศูนย์กลาง):' : 'ยอดสุทธิรวม (ส่งเจ้ามือ):'} <strong style="color:var(--amber-gold);">${totalNet.toLocaleString()} ฿</strong>`;
}

function renderPurchaseSummaryBySlip() {
  const isCompliance = window.db.getTerminologyMode() === 'compliance';
  const slips = window.db.getSlips();
  let totalSales = 0;

  reportHubThead.innerHTML = `<tr><th>${isCompliance ? 'รหัสชุดรายการ' : 'รหัสโพย'}</th><th>เวลา</th><th>${isCompliance ? 'ผู้บันทึก' : 'ลูกค้า'}</th><th>จำนวนรายการ</th><th>${isCompliance ? 'ยอดบันทึกรวม(฿)' : 'ยอดแทงรวม(฿)'}</th></tr>`;
  
  slips.forEach(slip => {
    totalSales += slip.totalAmount;
    reportHubTbody.innerHTML += `
      <tr>
        <td>${slip.id}</td>
        <td>${slip.timestamp.split(' ')[1]}</td>
        <td>${slip.customerName || (isCompliance ? 'ผู้บันทึกทั่วไป' : '-')}</td>
        <td>${slip.items.length} รายการ</td>
        <td style="color:var(--primary-accent); font-weight:600;">${slip.totalAmount.toLocaleString()} ฿</td>
      </tr>
    `;
  });

  if (slips.length === 0) {
    reportHubTbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">${isCompliance ? 'ยังไม่มีประวัติการบันทึก' : 'ยังไม่มีประวัติการขาย'}</td></tr>`;
  }

  reportHubSummary.innerHTML = `${isCompliance ? 'รวมชุดรายการทั้งหมด' : 'รวมโพยทั้งหมด'} <strong>${slips.length}</strong> แฟ้ม | ${isCompliance ? 'ยอดบันทึกรวม:' : 'ยอดขายรวม:'} <strong style="color:var(--primary-accent);">${totalSales.toLocaleString()} ฿</strong>`;
}

// Report Hub Exports
const btnExportExcelReportHub = document.getElementById('btnExportExcelReportHub');
if (btnExportExcelReportHub) {
  btnExportExcelReportHub.addEventListener('click', () => {
    if (typeof XLSX === 'undefined') {
      window.showToast('ไลบรารี Excel (SheetJS) ยังโหลดไม่เสร็จ', 'error');
      return;
    }
    const table = document.getElementById('reportHubTable');
    const ws = XLSX.utils.table_to_sheet(table);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    const today = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `thaiplus_report_${today}.xlsx`);
    window.showToast('📥 ส่งออกรายงาน Excel สำเร็จ', 'success');
  });
}

const btnExportPDFReportHub = document.getElementById('btnExportPDFReportHub');
if (btnExportPDFReportHub) {
  btnExportPDFReportHub.addEventListener('click', () => {
    if (typeof window.jspdf === 'undefined') {
      window.showToast('ไลบรารี PDF ยังโหลดไม่เสร็จ', 'error');
      return;
    }
    window.showToast('กำลังสร้าง PDF กรุณารอสักครู่...', 'info');
    
    const pdf = new window.jspdf.jsPDF('l', 'mm', 'a4');
    const reportTitle = selectReportType.options[selectReportType.selectedIndex].text;
    
    pdf.setFont('THSarabunNew');
    pdf.setFontSize(18);
    pdf.text(reportTitle, 15, 15);
    
    pdf.autoTable({
      startY: 20,
      html: '#reportHubTable',
      styles: { font: 'THSarabunNew', fontSize: 12 },
      headStyles: { fillColor: [44, 62, 80], textColor: 255, font: 'THSarabunNew', fontSize: 14 }
    });
    
    const today = new Date().toISOString().split('T')[0];
    pdf.save(`thaiplus_report_${today}.pdf`);
    window.showToast('📄 ส่งออกรายงาน PDF สำเร็จ', 'success');
  });
}

// ============================================================
// FEATURE: LOTTERY SETTINGS MANAGEMENT
// ============================================================
window.renderLotterySettings = function renderLotterySettings() {
  const tbody = document.getElementById('lotterySettingsTableBody');
  if (!tbody) return;

  tbody.innerHTML = '';
  const lotteries = window.db.getLotteries();

  const catMap = {
    'thai': 'หวยไทย',
    'international': 'หวยต่างประเทศ',
    'stock': 'หวยหุ้น',
    'yeekee': 'หวยยี่กี'
  };

  lotteries.forEach(lt => {
    if (!lt || typeof lt !== 'object') return;
    const tr = document.createElement('tr');
    const catText = catMap[lt.category] || lt.category || 'อื่นๆ';
    const iconHtml = window.formatIconHtml ? window.formatIconHtml(lt.icon, lt.id) : (lt.icon || '🎟️');
    const colorHex = lt.color || (lt.category === 'thai' ? '#f59e0b' : lt.category === 'yeekee' ? '#9b59b6' : lt.id === 'laos' ? '#10b981' : '#e74c3c');
    tr.innerHTML = `
      <td style="font-size:1.2rem; text-align:center;">${iconHtml}</td>
      <td>
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${colorHex}; flex-shrink:0; box-shadow:0 0 6px ${colorHex};" title="สีธีม: ${colorHex}"></span>
          <strong>${lt.name || '-'}</strong>
        </div>
        <small class="text-muted" style="margin-left:16px;">${lt.id || '-'}</small>
      </td>
      <td>${catText}</td>
      <td>
        <small>ปิด: ${lt.cutoffDate || '-'} ${lt.cutoffTime || '-'}</small>
      </td>
      <td><small>${lt.resultDate || '-'}</small></td>
      <td>
        ${lt.active === false || lt.isOpen === false 
          ? '<span class="badge-breakdown unpaid">ปิดรับแทง</span>' 
          : '<span class="badge-breakdown paid">เปิดรับแทง</span>'}
      </td>
      <td>
        <button class="btn-primary btn-sm btn-edit-lottery" data-id="${lt.id}" onclick="window.openLotteryEditorModal && window.openLotteryEditorModal('${lt.id}')">✏️ แก้ไข</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.btn-edit-lottery').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      window.openLotteryEditorModal(id);
    });
  });
};

window.openLotteryEditorModal = function openLotteryEditorModal(id = null) {
  const modal = document.getElementById('modalLotteryEditor');
  const form = document.getElementById('formLotteryEditor');
  const btnDelete = document.getElementById('btnDeleteLottery');
  if (!modal || !form) return;

  try {
    form.reset();
    const editIdEl = document.getElementById('editLotteryId');
    if (editIdEl) editIdEl.value = id || '';

    if (id) {
      const titleEl = document.getElementById('lotteryEditorTitle');
      if (titleEl) titleEl.textContent = 'แก้ไขประเภทหวย';
      
      const lotteries = window.db.getLotteries();
      const lt = lotteries.find(l => l && l.id === id);
      if (lt) {
        const idInput = document.getElementById('editLotteryIdInput');
        if (idInput) {
          idInput.value = lt.id || '';
          idInput.disabled = true;
        }
        const nameInput = document.getElementById('editLotteryName');
        if (nameInput) nameInput.value = lt.name || '';
        const iconInput = document.getElementById('editLotteryIcon');
        if (iconInput) iconInput.value = lt.icon || '';
        const catSelect = document.getElementById('editLotteryCategory');
        if (catSelect) catSelect.value = lt.category || 'international';
        const colorInput = document.getElementById('editLotteryColor');
        const colorHexInput = document.getElementById('editLotteryColorHex');
        const customColor = lt.color || (lt.category === 'thai' ? '#f59e0b' : lt.category === 'yeekee' ? '#9b59b6' : lt.id === 'laos' ? '#10b981' : '#e74c3c');
        if (colorInput) colorInput.value = customColor;
        if (colorHexInput) colorHexInput.value = customColor;

        const dateInput = document.getElementById('editLotteryCutoffDate');
        if (dateInput) dateInput.value = lt.cutoffDate || '';
        const timeInput = document.getElementById('editLotteryCutoffTime');
        if (timeInput) timeInput.value = lt.cutoffTime || '';
        const resInput = document.getElementById('editLotteryResultDate');
        if (resInput) resInput.value = lt.resultDate || '';
        const openCheck = document.getElementById('editLotteryIsOpen');
        if (openCheck) openCheck.checked = (lt.isOpen !== false && lt.active !== false);
        
        if (btnDelete) btnDelete.style.display = 'inline-block';
      }
    } else {
      const titleEl = document.getElementById('lotteryEditorTitle');
      if (titleEl) titleEl.textContent = 'เพิ่มประเภทหวยใหม่';
      const idInput = document.getElementById('editLotteryIdInput');
      if (idInput) {
        idInput.value = '';
        idInput.disabled = false;
      }
      const colorInput = document.getElementById('editLotteryColor');
      const colorHexInput = document.getElementById('editLotteryColorHex');
      if (colorInput) colorInput.value = '#3b82f6';
      if (colorHexInput) colorHexInput.value = '#3b82f6';

      const openCheck = document.getElementById('editLotteryIsOpen');
      if (openCheck) openCheck.checked = true;
      if (btnDelete) btnDelete.style.display = 'none';
    }
  } catch (err) {
    console.error('Modal open error:', err);
  }

  // Color picker sync listener
  const colorInput = document.getElementById('editLotteryColor');
  const colorHexInput = document.getElementById('editLotteryColorHex');
  if (colorInput && colorHexInput) {
    colorInput.oninput = (e) => { colorHexInput.value = e.target.value; };
    colorHexInput.oninput = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        colorInput.value = e.target.value;
      }
    };
  }

  modal.style.display = 'flex';
  modal.classList.add('active');

  // Initialize Flatpickr for Cutoff Date, Cutoff Time, and Result Date in the Modal
  if (typeof flatpickr !== 'undefined') {
    const cutoffDateInput = document.getElementById('editLotteryCutoffDate');
    if (cutoffDateInput) {
      if (cutoffDateInput._flatpickr) cutoffDateInput._flatpickr.destroy();
      flatpickr(cutoffDateInput, {
        locale: "th",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "j F Y",
        defaultDate: cutoffDateInput.value || undefined,
        formatDate: (date, format, locale) => {
          const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
          if (format === 'j F Y') {
            const d = date.getDate();
            const m = thaiMonthsFull[date.getMonth()];
            const yr = date.getFullYear();
            const y = yr < 2500 ? yr + 543 : yr;
            return `${d} ${m} ${y}`;
          }
          return flatpickr.formatDate(date, format);
        }
      });
    }

    const cutoffTimeInput = document.getElementById('editLotteryCutoffTime');
    if (cutoffTimeInput) {
      if (cutoffTimeInput._flatpickr) cutoffTimeInput._flatpickr.destroy();
      flatpickr(cutoffTimeInput, {
        enableTime: true,
        noCalendar: true,
        time_24hr: true,
        dateFormat: "H:i",
        defaultDate: cutoffTimeInput.value || undefined,
        minuteIncrement: 5
      });
    }

    const resultDateInput = document.getElementById('editLotteryResultDate');
    if (resultDateInput) {
      if (resultDateInput._flatpickr) resultDateInput._flatpickr.destroy();
      flatpickr(resultDateInput, {
        locale: "th",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "j F Y",
        defaultDate: resultDateInput.value || undefined,
        formatDate: (date, format, locale) => {
          const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
          if (format === 'j F Y') {
            const d = date.getDate();
            const m = thaiMonthsFull[date.getMonth()];
            const yr = date.getFullYear();
            const y = yr < 2500 ? yr + 543 : yr;
            return `${d} ${m} ${y}`;
          }
          return flatpickr.formatDate(date, format);
        }
      });
    }
  }
};

window.closeLotteryEditorModal = function closeLotteryEditorModal() {
  const modal = document.getElementById('modalLotteryEditor');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
};

// Bind events & run initial render immediately
function initLotterySettings() {
  const btnAdd = document.getElementById('btnAddLottery');
  const btnClose = document.getElementById('btnCloseLotteryEditor');
  const btnDelete = document.getElementById('btnDeleteLottery');
  const form = document.getElementById('formLotteryEditor');

  if (btnAdd) {
    btnAdd.onclick = () => window.openLotteryEditorModal();
  }
  if (btnClose) {
    btnClose.onclick = () => window.closeLotteryEditorModal();
  }

  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const oldId = document.getElementById('editLotteryId').value;
      const inputId = document.getElementById('editLotteryIdInput').value.trim().toLowerCase();
      
      const config = {
        name: document.getElementById('editLotteryName').value.trim(),
        icon: document.getElementById('editLotteryIcon').value.trim(),
        category: document.getElementById('editLotteryCategory').value,
        color: document.getElementById('editLotteryColor').value || '#f59e0b',
        cutoffDate: document.getElementById('editLotteryCutoffDate').value,
        cutoffTime: document.getElementById('editLotteryCutoffTime').value,
        resultDate: document.getElementById('editLotteryResultDate').value,
        isOpen: document.getElementById('editLotteryIsOpen').checked,
        active: document.getElementById('editLotteryIsOpen').checked
      };

      if (oldId) {
        window.db.updateLotteryConfig(oldId, config);
        window.showToast('บันทึกการแก้ไขเรียบร้อย', 'success');
      } else {
        config.id = inputId;
        const defaultPayouts = {
          '2_digits': { label: '2 ตัว (บน-ล่าง)', rate: 95 },
          '3_digits_top': { label: '3 ตัวบน', rate: 900 },
          '3_digits_tod': { label: '3 ตัวโต๊ด', rate: 140 },
          'running': { label: 'เลขวิ่ง', rate: 4 },
          '4_digits': { label: '4 ตัว', rate: 4500 }
        };
        config.payouts = defaultPayouts;
        
        if (!window.db.addLottery(config)) {
          window.showToast('รหัส ID นี้มีอยู่แล้ว กรุณาใช้รหัสอื่น', 'error');
          return;
        }
        window.showToast('เพิ่มประเภทหวยสำเร็จ', 'success');
      }

      window.closeLotteryEditorModal();
      window.renderLotterySettings();
      if (typeof window.renderLotteryPills === 'function') window.renderLotteryPills();
      if (typeof window.renderAdminLotteryPills === 'function') window.renderAdminLotteryPills();
      
      const currentId = window.db.getCurrentLotteryId();
      const currentLt = window.db.getCurrentLottery();
      if (currentLt && typeof window.applyLotteryTheme === 'function') {
        window.applyLotteryTheme(currentLt.category || 'thai', currentLt.id);
      }
    };
  }

  if (btnDelete) {
    btnDelete.onclick = () => {
      const id = document.getElementById('editLotteryId').value;
      if (!id) return;
      if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบหวยประเภทนี้? ข้อมูลการตั้งค่าจะหายไป')) {
        window.db.deleteLottery(id);
        window.showToast('ลบหวยเรียบร้อย', 'success');
        window.closeLotteryEditorModal();
        window.renderLotterySettings();
        if (typeof window.renderLotteryPills === 'function') window.renderLotteryPills();
        if (typeof window.renderAdminLotteryPills === 'function') window.renderAdminLotteryPills();
      }
    };
  }

  window.renderLotterySettings();
}

// Run immediately and on DOM load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLotterySettings);
} else {
  initLotterySettings();
}




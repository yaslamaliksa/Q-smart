/*
 * كيو للتسوق الذكي — محاكاة محلية لرحلة التسوق الذاتي.
 * كل الحالة في كائن state واحد، وكل زر يستدعي إجراءً في actions يتحقق
 * من شروطه بنفسه (إضافة إلى تعطيل الزر) ثم يعيد رسم الواجهة.
 * لا توجد خدمة خلفية: تأكيدات الأجهزة والحساسات محاكاة بتأخير قصير.
 */
'use strict';
(() => {
  // ---------- النصوص المعتمدة ----------
  const TEXT = Object.freeze({
    title: 'كيو للتسوق الذكي',
    start: 'ابدأ التسوق',
    ref: 'هذا مرجع زيارتك. استخدمه لربط العربة.',
    bound: 'تم ربط العربة بزيارتك. يمكنك الآن بدء التسوق.',
    waitScan: 'خرجت قطعة واحدة. أدخلها في العربة لتأكيد القراءة.',
    limit: 'وصلت إلى الحد المسموح لهذا الصنف في زيارتك.',
    returned: 'تم استلام الصنف وتحديث إجمالي السلة.',
    pay: 'راجع مشترياتك ثم أكّد الدفع التجريبي.',
    pack: 'ضع مشترياتك في الأكياس، ثم أكّد اكتمال التغليف.',
    awaitExit: 'امسح معرّف العربة للتحقق من تسوية الزيارة.',
    exitReject: 'تعذّر التحقق من العربة. تأكد من المعرّف وحالة الفاتورة.',
    exitAllow: 'تم التحقق من العربة. يمكنك العبور الآن.',
    farewell: 'نورتنا بتسوقك معنا',
    cartReturned: 'أُعيدت العربة إلى المرسى وأُضيفت لك نقطة.'
  });

  const STATIONS = [
    { name: 'الدخول', icon: 'entry' },
    { name: 'ربط العربة', icon: 'cart' },
    { name: 'التسوق', icon: 'shelf' },
    { name: 'الاسترجاع', icon: 'returns' },
    { name: 'الكاشير', icon: 'cashier' },
    { name: 'التغليف', icon: 'bag' },
    { name: 'الخروج', icon: 'gate' },
    { name: 'إعادة العربة', icon: 'dock' }
  ];
  const S = { ENTRY: 0, BIND: 1, SHOP: 2, RETURNS: 3, CASHIER: 4, PACK: 5, EXIT: 6, DOCK: 7 };

  // ---------- أيقونات بسيطة ----------
  const ICONS = {
    entry: '<path d="M4 21h16"/><path d="M6 21V4h12v17"/><path d="M14.5 12.5h.01"/>',
    cart: '<path d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    shelf: '<path d="M4 3v18M20 3v18M4 9h16M4 15h16M4 21h16"/><rect x="7" y="5" width="3" height="4"/><rect x="13" y="11" width="4" height="4"/>',
    returns: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    cashier: '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V5h10v5"/><path d="M7 15h4M15 15h2"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    gate: '<path d="M4 21V4M20 21V4"/><path d="M4 8h16"/><path d="M8 8v13M12 8v13M16 8v13"/>',
    dock: '<path d="M3 20h18"/><path d="M5 20v-5h14v5"/><rect x="8" y="5" width="8" height="7" rx="1.5"/><path d="M10 5V3.5a2 2 0 0 1 4 0V5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
    nfc: '<path d="M6 8.5a5 5 0 0 1 0 7"/><path d="M9.5 6a8.5 8.5 0 0 1 0 12"/><path d="M13 3.5a12 12 0 0 1 0 17"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'
  };
  const icon = (name, cls = 'icon') =>
    '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';

  // ---------- أدوات ----------
  const byId = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const moneyFmt = new Intl.NumberFormat('ar-SA-u-nu-latn', { style: 'currency', currency: 'SAR', minimumFractionDigits: 2 });
  const money = amount => '<bdi>' + esc(moneyFmt.format(Math.round(amount * 100) / 100)) + '</bdi>';
  const timeFmt = new Intl.DateTimeFormat('ar-SA-u-nu-latn-ca-gregory', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateTimeFmt = new Intl.DateTimeFormat('ar-SA-u-nu-latn-ca-gregory', { dateStyle: 'medium', timeStyle: 'medium' });
  const code = value => '<bdi dir="ltr" class="code">' + esc(value) + '</bdi>';
  // يعزل أكواد الزيارة والعربة والفاتورة داخل الجمل العربية حتى لا يختلط اتجاهها
  const escCodes = text => esc(text).replace(/\b((?:VIS|INV|CART|RV|LN)-[0-9A-Z-]*[0-9A-Z])/g, '<bdi dir="ltr" class="code">$1</bdi>');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let sensorDelay = 450;

  const randomHex = len => {
    const bytes = new Uint8Array(Math.ceil(len / 2));
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('').slice(0, len).toUpperCase();
  };

  // ---------- الحالة الموحدة ----------
  const freshProducts = () => [
    { name: 'حليب طازج', code: '1001', price: 7.5, stock: 6, limit: 2 },
    { name: 'أرز بسمتي', code: '1002', price: 24, stock: 4, limit: 1 },
    { name: 'مياه معدنية', code: '1003', price: 2, stock: 8, limit: 3 },
    { name: 'تمر سكري', code: '1004', price: 18.75, stock: 3, limit: 2 }
  ];

  const state = {
    step: S.ENTRY,
    visit: null,           // { ref, startedAt, closed, closedAt }
    usedRefs: new Set(),
    cartId: null,
    carts: [
      { id: 'CART-014', status: 'ready' },
      { id: 'CART-021', status: 'ready' },
      { id: 'CART-009', status: 'maintenance' }
    ],
    products: freshProducts(),
    lines: [],             // { uid, code, name, price, status: 'pending' | 'in-cart' }
    selected: null,
    compartmentOpen: false,
    receipt: null,         // { id, amount, lines, paidAt }
    settled: false,
    packed: false,
    gate: 'closed',        // closed | authorized
    crossed: false,
    reward: 0,
    points: 0,
    returnsBin: [],        // { uid, code, name, price, ref, cart, at, status: held | approved | discarded }
    review: [],            // { id, type, detail, at, resolved }
    events: [],            // { at, text, kind, ref }
    busy: null,            // اسم الجهاز الذي ننتظر تأكيده
    lastSensor: null,
    notice: { kind: 'info', text: 'اضغط «' + TEXT.start + '» لإنشاء مرجع زيارة تجريبي.' },
    basketOpen: false,
    drafts: {},            // قيم الحقول أثناء الكتابة
    seq: 0
  };

  const nextId = prefix => prefix + '-' + String(++state.seq).padStart(4, '0');
  const countInVisit = codeValue => state.lines.filter(l => l.code === codeValue).length;
  const pendingLine = () => state.lines.find(l => l.status === 'pending');
  const inCartLines = () => state.lines.filter(l => l.status === 'in-cart');
  const total = () => state.lines.reduce((sum, l) => sum + l.price, 0);
  const cartById = id => state.carts.find(c => c.id === id);
  const draft = (id, fallback) => (id in state.drafts ? state.drafts[id] : fallback);

  // ---------- الرسائل والسجل ----------
  const KIND_LABEL = { success: 'تم', error: 'خطأ', warn: 'تنبيه', info: 'معلومة' };
  const KIND_ICON = { success: 'check', error: 'x', warn: 'warn', info: 'info' };

  function notify(kind, text, { log = true } = {}) {
    state.notice = { kind, text };
    if (log) {
      state.events.unshift({ at: new Date(), text, kind, ref: state.visit ? state.visit.ref : '—' });
      if (state.events.length > 200) state.events.length = 200;
    }
    noticeChanged = true;
  }
  function fail(text) { notify('error', text); render(); return false; }
  function addReview(type, detail) {
    state.review.unshift({ id: nextId('RV'), type, detail, at: new Date(), resolved: false });
  }

  /* محاكاة تأكيد جهاز: يمنع أي إجراء آخر حتى يصل التأكيد، ثم ينفذ commit مرة واحدة. */
  async function device(label, commit) {
    state.busy = label;
    render();
    await wait(sensorDelay);
    state.busy = null;
    state.lastSensor = { label, at: new Date() };
    const result = commit();
    render();
    return result !== false;
  }

  // ---------- الإجراءات ----------
  const actions = {
    start() {
      if (state.busy || state.step !== S.ENTRY || state.visit) return false;
      let ref;
      do { ref = 'VIS-' + randomHex(8); } while (state.usedRefs.has(ref));
      state.usedRefs.add(ref);
      state.visit = { ref, startedAt: new Date(), closed: false, closedAt: null };
      state.drafts = { cartInput: firstReadyCart() };
      state.step = S.BIND;
      notify('success', 'أُنشئ مرجع الزيارة ' + ref + '. ' + TEXT.ref);
      render();
      return true;
    },

    async copyRef() {
      if (!state.visit) return false;
      try {
        await navigator.clipboard.writeText(state.visit.ref);
        notify('success', 'تم نسخ مرجع الزيارة.', { log: false });
      } catch (err) {
        const el = byId('refValue');
        if (el) { const range = document.createRange(); range.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); }
        notify('info', 'حدّدنا المرجع، انسخه يدويًا من القائمة.', { log: false });
      }
      render();
      return true;
    },

    bindNfc() { return bindCart(state.visit ? state.visit.ref : '', 'بطاقة NFC'); },
    bindManual() { return bindCart(draft('refInput', ''), 'المرجع'); },

    select(index) {
      if (state.busy || state.step !== S.SHOP) return false;
      const i = Number(index), p = state.products[i];
      if (!p) return false;
      if (state.selected !== null) return fail('أكمل اختيارك الحالي أو ألغِه أولًا.');
      if (pendingLine()) return fail('أدخل القطعة السابقة في العربة أولًا لتأكيد قراءتها.');
      if (countInVisit(p.code) >= p.limit) return fail(TEXT.limit);
      if (p.stock <= 0) return fail('نفد مخزون الرف لهذا الصنف.');
      state.selected = i;
      notify('info', 'اخترت ' + p.name + '. مرّر البطاقة لتأكيد إخراج قطعة واحدة.', { log: false });
      render();
      return true;
    },

    cancel() {
      if (state.busy || state.selected === null) return false;
      state.selected = null;
      notify('info', 'أُلغي الاختيار. لم تخرج أي قطعة.', { log: false });
      render();
      return true;
    },

    dispense() {
      if (state.busy || state.step !== S.SHOP || state.selected === null) return false;
      const p = state.products[state.selected];
      if (pendingLine()) return fail('أدخل القطعة السابقة في العربة أولًا لتأكيد قراءتها.');
      if (countInVisit(p.code) >= p.limit) { state.selected = null; return fail(TEXT.limit); }
      if (p.stock <= 0) { state.selected = null; return fail('نفد مخزون الرف لهذا الصنف.'); }
      return device('حساس مرور رف الصرف', () => {
        p.stock -= 1;
        state.lines.push({ uid: nextId('LN'), code: p.code, name: p.name, price: p.price, status: 'pending' });
        state.selected = null;
        notify('success', TEXT.waitScan + ' (' + p.name + ')');
      });
    },

    scan(readCode) {
      if (state.busy || state.step !== S.SHOP) return false;
      const line = pendingLine();
      if (!line) return fail('لا توجد قطعة بانتظار المسح. لم تتغير السلة.');
      const value = readCode || line.code;
      if (value !== line.code) {
        return fail('قرأ ماسح العربة الكود ' + value + ' ولا يطابق القطعة المصروفة. لم تتغير السلة، أعد إدخال القطعة الصحيحة.');
      }
      const uid = line.uid;
      return device('ماسح العربة', () => {
        const target = state.lines.find(l => l.uid === uid && l.status === 'pending');
        if (!target) return false;
        target.status = 'in-cart'; // تغيير حالة فقط؛ لا تُضاف قطعة جديدة
        notify('success', 'طابق ماسح العربة كود ' + target.name + '. القطعة الآن داخل العربة.');
      });
    },

    scanWrong() {
      const line = pendingLine();
      return actions.scan(line ? (line.code === '9999' ? '9998' : '9999') : '9999');
    },

    goReturns() {
      if (state.busy || state.step !== S.SHOP) return false;
      if (state.selected !== null || pendingLine()) return fail('أكمل مسح القطعة المعلقة قبل الانتقال إلى الاسترجاع.');
      if (!inCartLines().length) return fail('لا توجد قطع داخل العربة لإرجاعها.');
      state.step = S.RETURNS;
      state.compartmentOpen = false;
      notify('info', 'وصلت إلى محطة الاسترجاع. مرّر بطاقة الزيارة لربط المحطة بعربتك.');
      render();
      return true;
    },

    openCompartment() {
      if (state.busy || state.step !== S.RETURNS || state.compartmentOpen) return false;
      if (!state.visit || state.visit.closed || !state.cartId) return fail('تعذّر ربط محطة الاسترجاع بالزيارة.');
      return device('قارئ NFC بمحطة الاسترجاع', () => {
        state.compartmentOpen = true;
        notify('success', 'طابقت المحطة الزيارة والعربة ' + state.cartId + '، وفُتحت حجرة العربة.');
      });
    },

    returnItem(codeValue) {
      if (state.busy || state.step !== S.RETURNS) return false;
      if (!state.compartmentOpen) return fail('مرّر البطاقة أولًا لفتح حجرة العربة.');
      const line = [...state.lines].reverse().find(l => l.code === codeValue && l.status === 'in-cart');
      if (!line) return fail('الصنف غير موجود في سلتك. لم يُخصم شيء.');
      const uid = line.uid;
      return device('حساس محطة الاسترجاع', () => {
        const index = state.lines.findIndex(l => l.uid === uid && l.status === 'in-cart');
        if (index < 0) return false;
        const [removed] = state.lines.splice(index, 1);
        state.returnsBin.unshift({ ...removed, ref: state.visit.ref, cart: state.cartId, at: new Date(), status: 'held' });
        notify('success', TEXT.returned + ' (' + removed.name + ')');
      });
    },

    endReturns() {
      if (state.busy || state.step !== S.RETURNS) return false;
      state.compartmentOpen = false;
      state.step = S.SHOP;
      notify('info', 'أُغلقت حجرة العربة. يمكنك متابعة التسوق.');
      render();
      return true;
    },

    checkout() {
      if (state.busy || state.step !== S.SHOP) return false;
      if (!state.lines.length) return fail('السلة فارغة. اختر «إنهاء التسوق دون شراء» للخروج.');
      if (state.selected !== null) return fail('أكمل اختيارك الحالي أو ألغِه أولًا.');
      if (pendingLine()) return fail('لا يمكن الدفع: توجد قطعة بانتظار المسح في العربة.');
      return device('قارئ وسم العربة بالكاشير', () => {
        state.step = S.CASHIER;
        notify('info', 'قرأ الكاشير وسم العربة ' + state.cartId + '. ' + TEXT.pay);
      });
    },

    backToShop() {
      if (state.busy || state.step !== S.CASHIER || state.receipt) return false;
      state.step = S.SHOP;
      notify('info', 'عدت إلى التسوق. لم يُنفذ أي دفع.');
      render();
      return true;
    },

    pay() {
      if (state.busy || state.step !== S.CASHIER || state.receipt) return false;
      if (!state.lines.length) return fail('لا توجد مشتريات للدفع.');
      if (pendingLine()) return fail('لا يمكن الدفع: توجد قطعة بانتظار المسح في العربة.');
      return device('تأكيد الدفع التجريبي', () => {
        if (state.receipt) return false;
        const paidAt = new Date();
        state.receipt = {
          id: state.visit.ref.replace('VIS', 'INV') + '-' + String(paidAt.getTime()).slice(-4),
          amount: total(),
          lines: state.lines.map(l => ({ ...l })),
          paidAt
        };
        state.lines = [];
        state.settled = true;
        state.step = S.PACK;
        notify('success', 'نجح الدفع التجريبي وصدرت الفاتورة ' + state.receipt.id + '. ' + TEXT.pack);
      });
    },

    pack() {
      if (state.busy || state.step !== S.PACK) return false;
      if (!state.receipt || !state.settled) return fail('لا توجد فاتورة مسددة للتغليف.');
      if (state.packed) return false;
      state.packed = true;
      state.step = S.EXIT;
      notify('success', 'تم تأكيد اكتمال التغليف. ' + TEXT.awaitExit);
      render();
      return true;
    },

    emptyExit() {
      if (state.busy || state.step !== S.SHOP) return false;
      if (state.lines.length || state.selected !== null) return fail('السلة ليست فارغة. أكمل الدفع أو استرجع القطع أولًا.');
      state.settled = true;
      state.step = S.EXIT;
      notify('success', 'تمت تسوية الزيارة دون مشتريات. ' + TEXT.awaitExit);
      render();
      return true;
    },

    gateScan(scanned) {
      if (state.busy || state.step !== S.EXIT || state.gate !== 'closed' || state.crossed) return false;
      const value = String(scanned || '').trim().toUpperCase();
      return device('قارئ بوابة الخروج', () => {
        const ok = value === state.cartId &&
          state.visit && !state.visit.closed &&
          state.settled && state.lines.length === 0 &&
          (!state.receipt || state.packed);
        if (!ok) {
          addReview('رفض بوابة الخروج', 'قُرئ المعرّف ' + (value || '—') + ' للزيارة ' + state.visit.ref);
          notify('error', TEXT.exitReject);
          return;
        }
        state.gate = 'authorized';
        notify('success', TEXT.exitAllow);
      });
    },

    gateWrong() { return actions.gateScan('CART-999'); },

    cross() {
      if (state.busy || state.step !== S.EXIT || state.gate !== 'authorized' || state.crossed) return false;
      return device('حساس عبور البوابة', () => {
        if (state.crossed) return false;
        state.crossed = true;
        state.gate = 'closed';
        state.visit.closed = true;
        state.visit.closedAt = new Date();
        const cart = cartById(state.cartId);
        if (cart) cart.status = 'out';
        state.step = S.DOCK;
        notify('success', 'أكد حساس البوابة خروج العربة ' + state.cartId + ' وأُقفلت الزيارة. ' + TEXT.farewell);
      });
    },

    returnCart() {
      if (state.busy || state.step !== S.DOCK || !state.crossed || state.reward) return false;
      return device('قارئ مرسى الإرجاع', () => {
        if (state.reward) return false;
        state.reward = 1;
        state.points += 1;
        const cart = cartById(state.cartId);
        if (cart) cart.status = 'ready';
        notify('success', TEXT.cartReturned);
      });
    },

    newVisit() {
      if (state.busy || state.step !== S.DOCK || !state.reward) return false;
      Object.assign(state, {
        step: S.ENTRY, visit: null, cartId: null, lines: [], selected: null, compartmentOpen: false,
        receipt: null, settled: false, packed: false, gate: 'closed', crossed: false, reward: 0,
        basketOpen: false, drafts: {}
      });
      notify('info', 'بوابة الدخول جاهزة لزيارة جديدة. اضغط «' + TEXT.start + '».');
      render();
      return true;
    },

    toggleBasket() {
      state.basketOpen = !state.basketOpen;
      render();
      return true;
    },

    // ----- لوحة المشغل -----
    setLimit(index) {
      const i = Number(index), p = state.products[i];
      if (!p) return false;
      const raw = draft('limit-' + i, String(p.limit)).trim();
      const value = Number(raw);
      if (raw === '' || !Number.isInteger(value) || value < 0 || value > 99) {
        notify('error', 'أدخل حدًا صحيحًا من 0 إلى 99 لصنف ' + p.name + '.', { log: false });
        render();
        return false;
      }
      p.limit = value;
      delete state.drafts['limit-' + i];
      notify('success', 'تم تحديث حد ' + p.name + ' إلى ' + value + ' لكل زيارة.');
      render();
      return true;
    },

    approveReturn(uid) {
      const item = state.returnsBin.find(r => r.uid === uid && r.status === 'held');
      if (!item) return false;
      const p = state.products.find(x => x.code === item.code);
      item.status = 'approved';
      if (p) p.stock += 1;
      notify('success', 'اعتُمدت قطعة ' + item.name + ' بعد الفحص وأُعيدت لمخزون البيع.');
      render();
      return true;
    },

    discardReturn(uid) {
      const item = state.returnsBin.find(r => r.uid === uid && r.status === 'held');
      if (!item) return false;
      item.status = 'discarded';
      notify('warn', 'استُبعدت قطعة ' + item.name + ' من البيع بعد الفحص.');
      render();
      return true;
    },

    simulateFault() {
      addReview('عطل حساس', 'لم يصل تأكيد حساس رف الصرف خلال المهلة. تُحفظ العملية حتى تُراجع.');
      notify('warn', 'سُجّل عطل حساس تجريبي في مسار المراجعة.');
      render();
      return true;
    },

    resolveReview(id) {
      const item = state.review.find(r => r.id === id && !r.resolved);
      if (!item) return false;
      item.resolved = true;
      notify('success', 'أُغلقت حالة المراجعة ' + id + '.');
      render();
      return true;
    }
  };

  function firstReadyCart() {
    const cart = state.carts.find(c => c.status === 'ready');
    return cart ? cart.id : '';
  }

  function bindCart(refValue, via) {
    if (state.busy || state.step !== S.BIND || !state.visit) return false;
    const ref = String(refValue || '').trim().toUpperCase();
    const cartValue = String(draft('cartInput', '')).trim().toUpperCase();
    if (!ref) return fail('أدخل مرجع الزيارة أو مرّر بطاقة NFC.');
    if (ref !== state.visit.ref) return fail('مرجع الزيارة غير مطابق. بقي قفل المرسى مغلقًا.');
    if (!cartValue) return fail('أدخل معرّف العربة الظاهر على الملصق.');
    const cart = cartById(cartValue);
    if (!cart) return fail('معرّف العربة ' + cartValue + ' غير موجود في المرسى. بقي القفل مغلقًا.');
    if (cart.status !== 'ready') return fail('العربة ' + cartValue + ' غير متاحة حاليًا (' + cartStatusText(cart.status) + '). بقي القفل مغلقًا.');
    return device('قفل المرسى · ' + via, () => {
      if (cart.status !== 'ready' || state.cartId) return false;
      cart.status = 'in-use';
      state.cartId = cart.id;
      state.step = S.SHOP;
      notify('success', TEXT.bound + ' العربة ' + cart.id + '.');
    });
  }

  function cartStatusText(status) {
    return {
      ready: 'جاهزة ومقفلة في المرسى',
      'in-use': 'محررة ومرتبطة بزيارة',
      out: 'خارج البوابة',
      maintenance: 'في الصيانة'
    }[status] || status;
  }

  // ---------- الرسم ----------
  let noticeChanged = true;
  let lastStep = -1;
  const watched = new Map();

  const btn = (label, action, opts = {}) => {
    const cls = 'btn ' + (opts.variant ? 'btn-' + opts.variant : 'btn-primary') + (opts.small ? ' btn-small' : '');
    const disabled = Boolean(opts.disabled || state.busy);
    return '<button type="' + (opts.submit ? 'submit' : 'button') + '" class="' + cls + '" data-action="' + action + '"' +
      (opts.arg !== undefined ? ' data-arg="' + esc(opts.arg) + '"' : '') +
      (opts.describedby ? ' aria-describedby="' + opts.describedby + '"' : '') +
      (disabled ? ' disabled' : '') + '>' + (opts.icon ? icon(opts.icon) : '') + '<span>' + label + '</span></button>';
  };
  const note = (kind, text, id) =>
    '<p class="note note-' + kind + '"' + (id ? ' id="' + id + '"' : '') + '>' + icon(KIND_ICON[kind] || 'info') + '<span><strong>' + KIND_LABEL[kind] + ':</strong> ' + text + '</span></p>';
  const watch = (key, value, html) => '<span data-watch="' + key + '" data-val="' + esc(value) + '">' + html + '</span>';

  function renderProgress() {
    const st = STATIONS[state.step];
    byId('stepLabel').innerHTML = 'المرحلة <span class="num">' + (state.step + 1) + '</span> من ' + STATIONS.length + ' · ' + st.name;
    byId('steps').innerHTML = STATIONS.map((s, i) => {
      const status = i === state.step ? 'current' : i < state.step ? 'done' : 'todo';
      const sr = status === 'current' ? ' (الحالية)' : status === 'done' ? ' (مكتملة)' : '';
      return '<li data-state="' + status + '"' + (status === 'current' ? ' aria-current="step"' : '') + '><span class="n" aria-hidden="true">' +
        (status === 'done' ? '✓' : i + 1) + '</span>' + s.name + '<span class="visually-hidden">' + sr + '</span></li>';
    }).join('');
  }

  function renderNotice() {
    const el = byId('notice');
    const { kind, text } = state.notice;
    el.dataset.kind = kind;
    el.innerHTML = icon(KIND_ICON[kind], 'icon') + '<p><strong>' + KIND_LABEL[kind] + ':</strong> ' + escCodes(text) + '</p>';
    if (noticeChanged && !reducedMotion.matches) {
      el.classList.remove('entering'); void el.offsetWidth; el.classList.add('entering');
    }
    noticeChanged = false;
  }

  function sensorLine() {
    return state.busy ? '<p class="sensor" role="status"><span class="spinner" aria-hidden="true"></span><span>بانتظار تأكيد: ' + esc(state.busy) + '…</span></p>' : '';
  }

  function stationHead(sub) {
    const st = STATIONS[state.step];
    return '<div class="station-head"><span class="station-icon">' + icon(st.icon) + '</span><div><h2 id="stationTitle" tabindex="-1">' + st.name + '</h2>' +
      (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>';
  }

  function stationBody() {
    switch (state.step) {
      case S.ENTRY:
        return stationHead('بوابة الدخول') +
          '<p class="lead">نُنشئ لك مرجع زيارة تجريبيًا ونربطه ببطاقة NFC افتراضية. لا نطلب أي بيانات شخصية.</p>' +
          '<div class="actions">' + btn(TEXT.start, 'start', { icon: 'entry' }) + '</div>';

      case S.BIND: {
        const refInvalid = state.notice.kind === 'error' && /مرجع/.test(state.notice.text);
        const cartInvalid = state.notice.kind === 'error' && /العربة/.test(state.notice.text);
        return stationHead('مرسى العربات') +
          '<p>' + TEXT.ref + '</p>' +
          '<div class="ref-box"><span id="refValue">' + code(state.visit.ref) + '</span>' +
          btn('نسخ المرجع', 'copyRef', { variant: 'secondary', small: true, icon: 'copy' }) + '</div>' +
          '<form data-submit="bindManual" novalidate>' +
          '<div class="field"><label for="refInput">مرجع الزيارة</label>' +
          '<input class="input" id="refInput" name="refInput" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="VIS-…" value="' + esc(draft('refInput', '')) + '"' + (refInvalid ? ' aria-invalid="true"' : '') + '></div>' +
          '<div class="field"><label for="cartInput">معرّف العربة</label>' +
          '<input class="input" id="cartInput" name="cartInput" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" value="' + esc(draft('cartInput', '')) + '" aria-describedby="cartHint"' + (cartInvalid ? ' aria-invalid="true"' : '') + '>' +
          '<p class="hint" id="cartHint">في المرسى: ' + state.carts.map(c => code(c.id) + ' ' + cartStatusText(c.status)).join(' · ') + '</p></div>' +
          '<div class="actions">' + btn('تمرير بطاقة NFC وفك القفل', 'bindNfc', { icon: 'nfc' }) +
          btn('مطابقة المرجع المكتوب', 'bindManual', { variant: 'secondary', submit: true }) + '</div></form>' + sensorLine();
      }

      case S.SHOP: {
        const pending = pendingLine();
        let html = stationHead('أرفف الصرف · العربة ' + code(state.cartId));
        if (pending) {
          html += '<div class="panel" role="group" aria-labelledby="pendingTitle"><h3 id="pendingTitle">' + esc(pending.name) + ' · بانتظار المسح</h3><p>' + TEXT.waitScan + '</p>' +
            '<div class="actions">' + btn('أدخل القطعة ليقرأ الماسح الكود', 'scan', { icon: 'scan' }) +
            btn('تجربة كود غير مطابق', 'scanWrong', { variant: 'test' }) + '</div></div>';
        } else if (state.selected !== null) {
          const p = state.products[state.selected];
          html += '<div class="panel" role="group" aria-labelledby="selTitle"><h3 id="selTitle">' + esc(p.name) + ' · ' + money(p.price) + '</h3><p>يخرج من الرف قطعة واحدة بعد تأكيد حساس المرور.</p>' +
            '<div class="actions">' + btn('تمرير البطاقة وتأكيد إخراج قطعة', 'dispense', { icon: 'nfc' }) +
            btn('إلغاء الاختيار', 'cancel', { variant: 'secondary' }) + '</div></div>';
        }
        html += sensorLine();
        html += '<div class="products">' + state.products.map((p, i) => {
          const qty = countInVisit(p.code);
          const atLimit = qty >= p.limit;
          const out = p.stock <= 0;
          const blocked = atLimit || out || state.selected !== null || Boolean(pending);
          return '<article class="product" data-selected="' + (state.selected === i) + '" aria-labelledby="p' + i + '">' +
            '<div class="product-head"><h3 id="p' + i + '">' + esc(p.name) + '</h3><span class="price">' + money(p.price) + '</span></div>' +
            '<p class="meta">الكود ' + code(p.code) + ' · مخزون الرف <b>' + watch('stock-' + p.code, p.stock, p.stock) + '</b> · حد الزيارة <b>' + p.limit + '</b></p>' +
            '<p class="meta">في زيارتك: <b>' + watch('qty-' + p.code, qty, qty) + '</b> من ' + p.limit + '</p>' +
            (atLimit ? note('warn', TEXT.limit, 'lim' + i) : out ? note('warn', 'نفد مخزون الرف لهذا الصنف.', 'lim' + i) : '') +
            btn('لمس زر الرف', 'select', { arg: i, variant: 'secondary', icon: 'shelf', disabled: blocked, describedby: (atLimit || out) ? 'lim' + i : '' }) +
            '</article>';
        }).join('') + '</div>';
        const blockedReason = pending ? 'أدخل القطعة المعلقة في العربة قبل الدفع أو الاسترجاع.' : state.selected !== null ? 'أكمل اختيارك الحالي أو ألغِه.' : '';
        html += '<div class="actions">';
        if (state.lines.length) {
          html += btn('مسح وسم العربة عند الكاشير', 'checkout', { icon: 'cashier', disabled: Boolean(pending) || state.selected !== null, describedby: blockedReason ? 'blockedReason' : '' });
          html += btn('الذهاب إلى محطة الاسترجاع', 'goReturns', { variant: 'secondary', icon: 'returns', disabled: Boolean(pending) || state.selected !== null || !inCartLines().length });
        } else if (state.selected === null) {
          html += btn('إنهاء التسوق دون شراء', 'emptyExit', { variant: 'secondary', icon: 'gate' });
        }
        html += '</div>' + (blockedReason ? note('warn', blockedReason, 'blockedReason') : '');
        return html;
      }

      case S.RETURNS: {
        let html = stationHead('محطة الاسترجاع المركزية') +
          '<p>' + (state.compartmentOpen ? 'الحجرة مفتوحة. أدخل الصنف عبر بوابة الإدخال الأحادية، وتُخصم قطعة واحدة بعد تأكيد الحساس.' : 'مرّر بطاقة الزيارة لربط المحطة بزيارتك وعربتك وفتح حجرة العربة.') + '</p>' +
          '<p class="gate-state">' + (state.compartmentOpen
            ? '<span class="badge badge-ok">' + icon('unlock') + watch('compartment', 'open', 'الحجرة مفتوحة') + '</span>'
            : '<span class="badge">' + icon('lock') + watch('compartment', 'closed', 'الحجرة مقفلة') + '</span>') + '</p>';
        html += '<div class="actions">';
        if (!state.compartmentOpen) {
          html += btn('تمرير NFC وفتح الحجرة', 'openCompartment', { icon: 'nfc' });
        } else {
          const codes = [...new Set(inCartLines().map(l => l.code))];
          html += codes.length ? codes.map(c => {
            const p = state.products.find(x => x.code === c);
            return btn('إرجاع قطعة من ' + esc(p.name) + ' (' + inCartLines().filter(l => l.code === c).length + ' في العربة)', 'returnItem', { arg: c, icon: 'returns' });
          }).join('') : note('info', 'لم تعد هناك قطع في العربة.');
        }
        html += btn('إنهاء الاسترجاع والعودة للتسوق', 'endReturns', { variant: 'secondary' }) + '</div>' + sensorLine();
        return html;
      }

      case S.CASHIER: {
        const groups = groupLines(state.lines);
        return stationHead('كاشير ذاتي · العربة ' + code(state.cartId)) +
          '<p>' + TEXT.pay + '</p>' + invoiceTable(groups, total()) +
          '<div class="actions">' + btn('تأكيد الدفع التجريبي · ' + money(total()), 'pay', { icon: 'check' }) +
          btn('العودة للتسوق', 'backToShop', { variant: 'secondary' }) + '</div>' + sensorLine();
      }

      case S.PACK: {
        const r = state.receipt;
        return stationHead('طاولة التغليف الذاتي') +
          '<p>' + TEXT.pack + '</p>' +
          '<p class="gate-state"><span class="badge badge-ok">' + icon('check') + 'فاتورة ' + code(r.id) + ' مدفوعة</span>' +
          '<span class="badge">' + watch('paidCount', r.lines.length, r.lines.length + ' قطع مدفوعة') + '</span></p>' +
          '<ul class="list"><li>ضع الأثقل في الأسفل والقابل للكسر في الأعلى.</li><li>تأكد من نقل كل القطع المدفوعة من العربة.</li></ul>' +
          '<div class="actions">' + btn('تأكيد اكتمال التغليف', 'pack', { icon: 'bag' }) + '</div>';
      }

      case S.EXIT: {
        const authorized = state.gate === 'authorized';
        let html = stationHead('بوابة الخروج الذكية') +
          '<p>' + (authorized ? TEXT.exitAllow : TEXT.awaitExit) + '</p>' +
          '<p class="gate-state">' + (authorized
            ? '<span class="badge badge-ok">' + icon('unlock') + watch('gate', 'auth', 'مصرّح بالعبور') + '</span><span class="badge">لم تُسجَّل مغادرة العربة بعد</span>'
            : '<span class="badge">' + icon('lock') + watch('gate', 'closed', 'البوابة مغلقة') + '</span>') + '</p>';
        html += '<div class="actions">';
        html += authorized
          ? btn('عبور العربة (حساس العبور)', 'cross', { icon: 'gate' })
          : btn('مسح معرّف ' + code(state.cartId), 'gateScan', { arg: state.cartId, icon: 'scan' }) + btn('تجربة معرّف عربة خاطئ', 'gateWrong', { variant: 'test' });
        html += '</div>' + sensorLine();
        return html;
      }

      case S.DOCK: {
        let html = '<p class="farewell" data-watch="farewell" data-val="1">' + TEXT.farewell + '</p>' + stationHead('مرسى إعادة العربات') +
          '<p class="gate-state"><span class="badge badge-ok">' + icon('check') + 'خرجت العربة</span><span class="badge">الزيارة مقفلة</span></p>' +
          (state.receipt ? '<p>فاتورة ' + code(state.receipt.id) + ' · مدفوعة · ' + money(state.receipt.amount) + '</p>' : '<p>زيارة دون مشتريات.</p>');
        if (state.reward) {
          html += note('success', TEXT.cartReturned) + '<div class="actions">' + btn('بدء زيارة جديدة', 'newVisit', { icon: 'entry' }) + '</div>';
        } else {
          html += '<p>بعد تفريغ العربة، امسح وسمها عند مرسى الإرجاع لتسجيل حالتها وقفلها.</p><div class="actions">' + btn('تأكيد فراغ العربة وإعادتها', 'returnCart', { icon: 'dock' }) + '</div>';
        }
        return html + sensorLine();
      }
    }
    return '';
  }

  function groupLines(lines) {
    const map = new Map();
    lines.forEach(l => {
      const g = map.get(l.code) || { name: l.name, price: l.price, qty: 0 };
      g.qty += 1; map.set(l.code, g);
    });
    return [...map.values()];
  }

  function invoiceTable(groups, amount) {
    return '<table class="table"><caption class="visually-hidden">تفاصيل الفاتورة</caption><thead><tr><th scope="col">الصنف</th><th scope="col" class="num">الكمية</th><th scope="col" class="num">المبلغ</th></tr></thead><tbody>' +
      groups.map(g => '<tr><td>' + esc(g.name) + '</td><td class="num">' + g.qty + '</td><td class="num">' + money(g.price * g.qty) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><td>المستحق</td><td></td><td class="num">' + money(amount) + '</td></tr></tfoot></table>';
  }

  function renderSummary() {
    const paid = Boolean(state.receipt);
    const rows = paid ? state.receipt.lines : state.lines;
    const amount = paid ? state.receipt.amount : total();
    const pendingCount = state.lines.filter(l => l.status === 'pending').length;
    const cart = state.cartId ? cartById(state.cartId) : null;
    const lockText = !state.cartId ? '—'
      : state.compartmentOpen ? 'حجرة الاسترجاع مفتوحة'
      : cart.status === 'in-use' ? 'محررة ومرتبطة بالزيارة'
      : cart.status === 'out' ? 'خارج البوابة'
      : cart.status === 'ready' ? 'مقفلة في مرسى الجاهزة' : cartStatusText(cart.status);
    const statusLabel = l => paid ? '<span class="badge badge-ok">مدفوع</span>' : l.status === 'pending' ? '<span class="badge badge-warn">بانتظار المسح</span>' : '<span class="badge badge-mint">داخل العربة</span>';

    byId('summary').innerHTML =
      '<div class="summary-top"><div><span class="label">' + (paid ? 'المدفوع' : 'الإجمالي') + '</span>' +
      '<strong class="total" data-watch="total" data-val="' + amount.toFixed(2) + (paid ? 'p' : '') + '">' + money(amount) + '</strong></div>' +
      '<p class="summary-meta">' + rows.length + ' ' + (rows.length === 1 ? 'قطعة' : 'قطع') + (pendingCount ? ' · ' + pendingCount + ' بانتظار المسح' : '') + '</p></div>' +
      '<div class="actions">' + '<button type="button" class="btn btn-secondary" data-action="toggleBasket" aria-expanded="' + state.basketOpen + '" aria-controls="basketDetails">' + icon('list') + '<span>' + (state.basketOpen ? 'إخفاء السلة' : 'عرض السلة') + '</span></button></div>' +
      '<div class="basket-details" id="basketDetails"' + (state.basketOpen ? '' : ' hidden') + '>' +
      (rows.length
        ? '<table class="table"><caption class="visually-hidden">محتويات السلة</caption><thead><tr><th scope="col">الصنف</th><th scope="col" class="num">السعر</th><th scope="col">الحالة</th></tr></thead><tbody>' +
          rows.map(l => '<tr><td>' + esc(l.name) + '</td><td class="num">' + money(l.price) + '</td><td>' + statusLabel(l) + '</td></tr>').join('') + '</tbody></table>'
        : '<p class="muted">السلة فارغة.</p>') + '</div>' +
      '<dl class="facts">' +
      '<div><dt>مرجع الزيارة</dt><dd>' + (state.visit ? code(state.visit.ref) : '—') + '</dd></div>' +
      '<div><dt>العربة</dt><dd>' + (state.cartId ? code(state.cartId) + ' · ' : '') + watch('lock', lockText, esc(lockText)) + '</dd></div>' +
      '<div><dt>الفاتورة</dt><dd>' + (paid ? code(state.receipt.id) + ' · ' + esc(dateTimeFmt.format(state.receipt.paidAt)) : state.settled ? 'لا مشتريات' : 'غير مسددة') + '</dd></div>' +
      '<div><dt>الزيارة</dt><dd>' + (!state.visit ? '—' : state.visit.closed ? 'مقفلة' : 'نشطة') + '</dd></div>' +
      '<div><dt>نقاط إعادة العربة</dt><dd>' + watch('points', state.points, state.points) + '</dd></div>' +
      '</dl>';
  }

  function renderOperator() {
    const held = state.returnsBin.filter(r => r.status === 'held');
    const openReviews = state.review.filter(r => !r.resolved);
    const cart = state.cartId ? cartById(state.cartId) : null;
    const devices = [
      ['قفل المرسى', !state.cartId ? 'مقفل' : cart && cart.status === 'ready' ? 'مقفل (أُعيدت العربة)' : 'محرر'],
      ['حجرة العربة', state.compartmentOpen ? 'مفتوحة' : 'مقفلة'],
      ['بوابة الخروج', state.gate === 'authorized' ? 'مصرّح بالعبور' : state.crossed ? 'مغلقة · عبرت العربة' : 'مغلقة'],
      ['جهاز قيد التأكيد', state.busy || 'لا يوجد'],
      ['آخر تأكيد حساس', state.lastSensor ? state.lastSensor.label + ' · ' + timeFmt.format(state.lastSensor.at) : '—']
    ];
    byId('operatorBody').innerHTML =
      '<div class="op-section"><h3>' + icon('tool') + 'حالة الأجهزة</h3>' +
      devices.map(([k, v]) => '<div class="op-row"><span class="muted">' + k + '</span><strong>' + esc(v) + '</strong></div>').join('') +
      '<h3 style="margin-top:12px">' + icon('cart') + 'العربات</h3>' +
      state.carts.map(c => '<div class="op-row">' + code(c.id) + '<span>' + cartStatusText(c.status) + '</span></div>').join('') + '</div>' +

      '<div class="op-section"><h3>' + icon('shelf') + 'المخزون وحدود الأصناف</h3><p class="muted">الحد يحسب الكمية القائمة في الزيارة، والمرتجع لا يعود للمخزون إلا بعد اعتماده.</p>' +
      state.products.map((p, i) => '<div class="op-row"><label class="grow" for="limit-' + i + '">' + esc(p.name) + ' <span class="muted">· مخزون ' + p.stock + '</span></label>' +
        '<input class="input" type="number" inputmode="numeric" min="0" max="99" step="1" id="limit-' + i + '" value="' + esc(draft('limit-' + i, String(p.limit))) + '">' +
        btn('حفظ الحد', 'setLimit', { arg: i, variant: 'secondary', small: true }) + '</div>').join('') + '</div>' +

      '<div class="op-section"><h3>' + icon('returns') + 'حاوية فحص المرتجعات (' + held.length + ')</h3>' +
      (state.returnsBin.length ? state.returnsBin.map(r => '<div class="op-row"><span class="grow">' + esc(r.name) + ' · ' + code(r.ref) + '<br><span class="muted">' +
        { held: 'بانتظار الفحص', approved: 'أُعيدت للبيع', discarded: 'مستبعدة' }[r.status] + ' · ' + timeFmt.format(r.at) + '</span></span>' +
        (r.status === 'held' ? '<span class="op-actions">' + btn('اعتماد للبيع', 'approveReturn', { arg: r.uid, variant: 'secondary', small: true }) +
          btn('استبعاد', 'discardReturn', { arg: r.uid, variant: 'test', small: true }) + '</span>' : '') + '</div>').join('')
        : '<p class="muted">لا توجد قطع في الحاوية.</p>') + '</div>' +

      '<div class="op-section"><h3>' + icon('warn') + 'مسار المراجعة: الحالات العالقة والأعطال (' + openReviews.length + ')</h3>' +
      (state.review.length ? state.review.map(r => '<div class="op-row"><span class="grow"><strong>' + esc(r.type) + '</strong> ' + code(r.id) + '<br><span class="muted">' + escCodes(r.detail) + ' · ' + timeFmt.format(r.at) + '</span></span>' +
        (r.resolved ? '<span class="badge badge-ok">مغلقة</span>' : btn('إغلاق الحالة', 'resolveReview', { arg: r.id, variant: 'secondary', small: true })) + '</div>').join('')
        : '<p class="muted">لا توجد حالات مفتوحة.</p>') +
      '<div class="actions">' + btn('محاكاة عطل حساس', 'simulateFault', { variant: 'test' }) + '</div></div>' +

      '<div class="op-section"><h3>' + icon('list') + 'سجل العمليات</h3>' +
      (state.events.length ? '<ol class="log">' + state.events.map(e => '<li><time datetime="' + e.at.toISOString() + '">' + timeFmt.format(e.at) + ' · <bdi dir="ltr">' + esc(e.ref) + '</bdi></time><span class="k-' + e.kind + '">' + KIND_LABEL[e.kind] + ': ' + escCodes(e.text) + '</span></li>').join('') + '</ol>'
        : '<p class="muted">لا توجد عمليات بعد.</p>') + '</div>';
  }

  function render() {
    // احفظ التركيز لاستعادته بعد إعادة الرسم
    const active = document.activeElement;
    const activeId = active && active.id;
    const activeAction = active && active.dataset ? active.dataset.action + '|' + (active.dataset.arg || '') : null;
    const selStart = active && 'selectionStart' in active ? active.selectionStart : null;

    renderProgress();
    renderNotice();
    const station = byId('station');
    station.innerHTML = stationBody();
    station.setAttribute('aria-busy', state.busy ? 'true' : 'false');
    renderSummary();
    renderOperator();

    // ومضة قصيرة للقيم التي تغيّرت
    document.querySelectorAll('[data-watch]').forEach(el => {
      const key = el.dataset.watch, val = el.dataset.val;
      if (watched.has(key) && watched.get(key) !== val && !reducedMotion.matches) el.classList.add('flash');
      watched.set(key, val);
    });

    if (state.step !== lastStep) {
      const first = lastStep === -1;
      lastStep = state.step;
      if (!first) {
        if (!reducedMotion.matches) { station.classList.remove('entering'); void station.offsetWidth; station.classList.add('entering'); }
        const title = byId('stationTitle');
        if (title) title.focus({ preventScroll: true });
        const top = byId('app').getBoundingClientRect().top + window.scrollY - 8;
        window.scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
      return;
    }
    if (activeId && byId(activeId) && byId(activeId) !== active) {
      const el = byId(activeId);
      el.focus({ preventScroll: true });
      if (selStart !== null && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(selStart, selStart); } catch (e) { /* number inputs */ } }
    } else if (activeAction && !document.body.contains(active)) {
      const [action, arg] = activeAction.split('|');
      const twin = [...document.querySelectorAll('[data-action="' + action + '"]')].find(b => (b.dataset.arg || '') === arg);
      if (twin) twin.focus({ preventScroll: true });
    }
  }

  // ---------- الأحداث ----------
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    if (target.type === 'submit') event.preventDefault();
    const fn = actions[target.dataset.action];
    if (fn) fn(target.dataset.arg);
  });
  document.addEventListener('submit', event => {
    const form = event.target.closest('form[data-submit]');
    if (!form) return;
    event.preventDefault();
    const fn = actions[form.dataset.submit];
    if (fn && !state.busy) fn();
  });
  document.addEventListener('input', event => {
    if (event.target.id) state.drafts[event.target.id] = event.target.value;
  });
  // أبقِ الحقل ظاهرًا فوق لوحة المفاتيح على الجوال
  document.addEventListener('focusin', event => {
    if (event.target.matches('input')) setTimeout(() => event.target.scrollIntoView({ block: 'center', behavior: 'auto' }), 250);
  });

  // واجهة اختبار للمطورين (لا تغيّر قواعد التشغيل)
  window.QSim = {
    get state() { return state; },
    act: (name, arg) => actions[name](arg),
    setInput: (id, value) => { state.drafts[id] = value; render(); },
    setDelay: ms => { sensorDelay = Math.max(0, Number(ms) || 0); },
    text: TEXT
  };

  render();
})();

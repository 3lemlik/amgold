'use strict';
/* ===== أدوات ===== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = n => String(n).padStart(2, '0');
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const MON = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const RI = x => '\u2067' + x + '\u2069';
const h12 = (h, m) => { const ap = h < 12 ? 'ص' : 'م', hh = h % 12 || 12; return RI(`${hh}:${pad(m)} ${ap}`); };
const hm = t => { const d = new Date(t); return h12(d.getHours(), d.getMinutes()); };
const t12 = s => { const [h, m] = String(s || '00:00').split(':').map(Number); return h12(h, m); };
const dfmt = t => { const d = new Date(t), n = new Date(); if (dayKey(t) === dayKey(n)) return 'اليوم ' + hm(t); const y = new Date(n); y.setDate(y.getDate() - 1); if (dayKey(t) === dayKey(y)) return 'أمس ' + hm(t); return `${d.getDate()} ${MON[d.getMonth()]} ${hm(t)}`; };
const since = t => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'الآن'; if (m < 60) return `منذ ${m} دقيقة`; const h = Math.round(m / 60); if (h < 24) return `منذ ${h} ساعة`; return `منذ ${Math.round(h / 24)} يوم`; };
const durTxt = ms => { const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); return RI(h ? `${h} س و${m % 60} د` : `${m} د`); };
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('');
const fmtN = n => Math.round(n || 0).toLocaleString('en-US');
let toastT; function toast(m, k = '') { const t = $('#toast'); t.textContent = m; t.className = 'show ' + k; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 2800); }
const distM = (a, b) => { const R = 6371000, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng), s = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
const mapUrl = l => `https://maps.google.com/?q=${l.lat},${l.lng}`;

/* ===== البيانات (نسخة تجريبية محفوظة في المتصفح، تُربط بقاعدة البيانات في المرحلة القادمة) ===== */
const KEY = 'sat_db_v1';
const STATUS = { open: ['مفتوحة', 'open'], prog: ['قيد العمل', 'prog'], res: ['بانتظار التأكيد', 'res'], closed: ['مغلقة', 'closed'] };
const FAULT = { device: ['جهاز المشترك', 'i-phone'], router: ['الراوتر', 'i-router'], fiber: ['الكيبل الضوئي', 'i-fiber'], prov: ['المزوّد', 'i-globe'] };
const TYPES = ['انقطاع الخدمة', 'بطء الإنترنت', 'ضعف الإشارة', 'تبديل راوتر', 'قطع كيبل', 'نصب جديد', 'نقل خط', 'أخرى'];
function seed() {
  const now = Date.now(), D = 864e5;
  const users = [{ id: 'u1', name: 'المدير العام', role: 'admin', user: 'admin', pass: '1234', phone: '07700000000' }, { id: 'u2', name: 'سارة حميد', role: 'office', user: 'office', pass: '1234', phone: '07711111111' },
    { id: 't1', name: 'علي حسين', role: 'tech', user: 'tech1', pass: '1234', phone: '07801234567', shift: { start: '09:00', end: '17:00' } }, { id: 't2', name: 'مصطفى كريم', role: 'tech', user: 'tech2', pass: '1234', phone: '07812345678', shift: { start: '09:00', end: '17:00' } },
    { id: 't3', name: 'حيدر عباس', role: 'tech', user: 'tech3', pass: '1234', phone: '07823456789', shift: { start: '10:00', end: '18:00' } }, { id: 't4', name: 'أحمد جبار', role: 'tech', user: 'tech4', pass: '1234', phone: '07834567890', shift: { start: '12:00', end: '20:00' } }];
  const subs = [['محمد مهدي هاشم', '07806272288', 'Mu51f9p2', 'حي العسكري', 'HWTCF8268E1F'], ['زينب علي كاظم', '07712233445', 'zainab.k', 'حي الحسين', 'HWTC1A22B9C0'], ['كرار سعد', '07809988776', 'karrar88', 'حي الجمهوري', 'ZTEG4C5512AA'], ['نور الهدى جاسم', '07733445566', 'noor.h', 'حي النصر', 'HWTC77EE1290'], ['عباس فاضل', '07801122334', 'abbas.f', 'حي العسكري', 'HWTC3399AB10'], ['رقية محمد', '07724455667', 'ruqaya', 'حي الحسين', 'ZTEG90AC11B2']];
  const tickets = []; let no = 1000;
  const mk = (sub, techId, st, ageH, type, fault, prio, ex = {}) => { const at = now - ageH * 36e5; const s = subs[sub]; const t = { id: uid(), no: ++no, at, by: 'u2', sub: { name: s[0], phone: s[1], user: s[2], area: s[3], serial: s[4] }, type, fault, prio, desc: ex.desc || '', techId, status: st, updates: [{ id: uid(), at, by: 'u2', kind: 'sys', text: 'تم فتح التذكرة وإسنادها إلى الفني' }], rx: ex.rx || null };
    if (st !== 'open') t.updates.push({ id: uid(), at: at + 40 * 6e4, by: techId, kind: 'arr', text: 'وصلت إلى موقع المشترك', loc: { lat: 31.3099 + Math.random() * .01, lng: 45.2803 + Math.random() * .01, acc: 12 } });
    if (st === 'res' || st === 'closed') t.updates.push({ id: uid(), at: at + 95 * 6e4, by: techId, kind: 'res', text: ex.fix || 'تم إصلاح العطل وفحص الخدمة', loc: { lat: 31.31, lng: 45.281, acc: 9 } });
    if (st === 'closed') { t.closedAt = at + 130 * 6e4; t.closedBy = 'u2'; t.updates.push({ id: uid(), at: t.closedAt, by: 'u2', kind: 'sys', text: 'تم التأكد من حل المشكلة وإغلاق التذكرة' }); }
    tickets.push(t); };
  mk(0, 't1', 'closed', 26 * 24, 'ضعف الإشارة', 'fiber', 'normal', { rx: { b: -27.4, a: -19.7 }, fix: 'تنظيف الكونكتر واستبدال البج كورد' });
  mk(0, 't1', 'closed', 9 * 24, 'انقطاع الخدمة', 'fiber', 'urgent', { rx: { b: -40, a: -20.1 }, fix: 'لحام الكيبل بعد القطع' });
  mk(1, 't2', 'closed', 6 * 24, 'بطء الإنترنت', 'router', 'normal', { fix: 'تحديث إعدادات الراوتر وتغيير القناة' });
  mk(2, 't3', 'closed', 4 * 24, 'تبديل راوتر', 'router', 'normal', { fix: 'تم تبديل الراوتر بجهاز جديد' });
  mk(3, 't1', 'closed', 2 * 24, 'قطع كيبل', 'fiber', 'urgent', { rx: { b: -38, a: -21.3 } });
  mk(4, 't4', 'res', 5, 'ضعف الإشارة', 'fiber', 'normal', { rx: { b: -28, a: -22.4 } });
  mk(0, 't2', 'prog', 3, 'انقطاع الخدمة', 'fiber', 'urgent', { desc: 'المشترك يفيد بانقطاع كامل منذ الصباح والضوء الأحمر يعمل' });
  mk(5, 't3', 'open', 1, 'بطء الإنترنت', 'device', 'normal', { desc: 'السرعة ضعيفة على الهاتف فقط' });
  mk(2, null, 'open', .4, 'نقل خط', 'prov', 'normal');
  const att = [], alerts = [];
  for (let d = 1; d <= 20; d++) { const day = new Date(now - d * D); if (day.getDay() === 5) continue; ['t1', 't2', 't3', 't4'].forEach((tid, k) => { if ((d + k) % 9 === 0) return; const sh = users.find(u => u.id === tid).shift, [sh1, sm1] = sh.start.split(':').map(Number), [eh, em] = sh.end.split(':').map(Number); const st = new Date(day); st.setHours(sh1, sm1 + ((d * 7 + k * 3) % 15) - 5, 0, 0); const en = new Date(day); en.setHours(eh, em + ((d * 11 + k * 5) % 70) - 10, 0, 0);
    att.push({ id: uid(), tid, day: dayKey(st), in: { at: st.getTime(), loc: { lat: 31.3102, lng: 45.2805, acc: 15 } }, out: { at: en.getTime(), loc: { lat: 31.3101, lng: 45.2806, acc: 18 } } }); }); }
  const today = new Date(); ['t1', 't2', 't4'].forEach((tid, k) => { const st = new Date(today); st.setHours(9 + (k === 2 ? 3 : 0), 3 + k * 4, 0, 0); if (st.getTime() < now) att.push({ id: uid(), tid, day: dayKey(st), in: { at: st.getTime(), loc: { lat: 31.3102, lng: 45.2805, acc: 14 } }, out: null }); });
  alerts.push({ id: uid(), tid: 't3', at: now - 50 * 6e4, type: 'locoff', status: 'pending', note: 'أوقف خدمة الموقع أثناء الدوام' });
  alerts.push({ id: uid(), tid: 't2', at: now - 3 * D, type: 'locoff', status: 'excused', note: 'أوقف خدمة الموقع أثناء الدوام' });
  const ded = [{ id: uid(), tid: 't2', n: 1, reason: 'تأخر عن موعد الزيارة دون إبلاغ', at: now - 5 * D, by: 'u1' }];
  return { users, tickets, att, alerts, ded, no, settings: { office: { lat: 31.3102, lng: 45.2805, radius: 150, set: false }, repeatDays: 30, ticketVal: 0 }, log: [] };
}
let DB = (() => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.users) return d; } catch (e) { } const d = seed(); localStorage.setItem(KEY, JSON.stringify(d)); return d; })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('مساحة التخزين ممتلئة، احذف بعض الصور', 'bad'); } };
const U = id => DB.users.find(u => u.id === id) || { name: 'غير مسند', id: '' };
const techs = () => DB.users.filter(u => u.role === 'tech' && !u.off);
const logA = (text) => { DB.log.unshift({ at: Date.now(), by: ME && ME.id, text }); DB.log = DB.log.slice(0, 300); };

/* ===== الحسابات ===== */
const monthKey = t => dayKey(t).slice(0, 7);
function techStats(tid, mk = monthKey(Date.now())) {
  const T = DB.tickets.filter(t => t.techId === tid), inM = t => monthKey(t.at) === mk;
  const closed = T.filter(t => t.status === 'closed' && !t.noCount && monthKey(t.closedAt) === mk).length;
  const visits = T.reduce((a, t) => a + t.updates.filter(u => u.kind === 'arr' && monthKey(u.at) === mk && u.by === tid).length, 0);
  const ded = DB.ded.filter(d => d.tid === tid && monthKey(d.at) === mk).reduce((a, d) => a + d.n, 0);
  const A = DB.att.filter(a => a.tid === tid && a.day.slice(0, 7) === mk), u = U(tid), sh = u.shift || { start: '09:00', end: '17:00' };
  const shiftMin = (() => { const [a, b] = sh.start.split(':').map(Number), [c, d] = sh.end.split(':').map(Number); return (c * 60 + d) - (a * 60 + b); })();
  let work = 0, extra = 0, days = 0, late = 0; A.forEach(a => { if (!a.in) return; days++; const end = a.out ? a.out.at : (a.day === dayKey(Date.now()) ? Date.now() : a.in.at); const m = (end - a.in.at) / 6e4; work += m; extra += Math.max(0, m - shiftMin); const [h, mi] = sh.start.split(':').map(Number), s = new Date(a.in.at); if (s.getHours() * 60 + s.getMinutes() > h * 60 + mi + 10) late++; });
  const absent = DB.alerts.filter(x => x.tid === tid && x.status === 'absent' && monthKey(x.at) === mk).length;
  return { closed, visits, ded, net: Math.max(0, closed - ded), open: T.filter(t => t.status !== 'closed').length, workMin: work, extraMin: extra, days, late, absent, shiftMin, newM: T.filter(inM).length };
}
function repeats(sub, exceptId) { const d = DB.settings.repeatDays * 864e5, k = norm(sub.phone) || norm(sub.user) || norm(sub.serial);
  if (!k) return []; return DB.tickets.filter(t => t.id !== exceptId && Date.now() - t.at < d && [norm(t.sub.phone), norm(t.sub.user), norm(t.sub.serial)].some(x => x && (x === norm(sub.phone) || x === norm(sub.user) || x === norm(sub.serial)))).sort((a, b) => b.at - a.at); }
const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, '');
const attToday = tid => DB.att.find(a => a.tid === tid && a.day === dayKey(Date.now()));

/* ===== الأيقونات ===== */
const ICONS = { dash: 'M3 13h8V3H3zM13 21h8V11h-8zM13 3v6h8V3zM3 21h8v-6H3z', tk: 'M4 7a2 2 0 012-2h12a2 2 0 012 2v3a2 2 0 000 4v3a2 2 0 01-2 2H6a2 2 0 01-2-2v-3a2 2 0 000-4zM10 5v14', users: 'M16 20v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 11a4 4 0 100-8 4 4 0 000 8M22 20v-1a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8', clock: 'M12 7v5l3 2M12 21a9 9 0 110-18 9 9 0 010 18', rep: 'M4 19V9M10 19V5M16 19v-7M22 19H2', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', srch: 'M11 18a7 7 0 110-14 7 7 0 010 14zM21 21l-5-5', bell: 'M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 004 0', moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z', sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4', out: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9', menu: 'M3 6h18M3 12h18M3 18h18',
  pin: 'M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5', cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7', ck: 'M5 12.5l4.5 4.5L19 7.5', alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z', phone: 'M7 2h10a1 1 0 011 1v18a1 1 0 01-1 1H7a1 1 0 01-1-1V3a1 1 0 011-1zM11 18h2', router: 'M3 14h18v6H3zM7 17h.01M11 17h.01M8 10a6 6 0 018 0M5.5 7.5a10 10 0 0113 0', fiber: 'M12 21V10M8 5l4 5 4-5M6 3l6 7 6-7M9 21h6', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18',
  call: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2', back: 'M9 6l6 6-6 6', minus: 'M5 12h14', home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', user: 'M20 21v-1a5 5 0 00-5-5H9a5 5 0 00-5 5v1M12 11a4 4 0 100-8 4 4 0 000 8', fp: 'M12 11v3M8 9a4 4 0 018 0v4a8 8 0 01-1 4M6 13V9a6 6 0 0110.5-4M4 16c.5-1 1-2 1-3M12 18v3M9 21c1-2 1.5-4 1.5-7', dl: 'M12 4v11M7 10l5 5 5-5M5 20h14', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6', swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7' };
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24"><path d="${ICONS[n] || ''}"/></svg>`;

/* ===== الجلسة والسمة ===== */
let ME = null;
const theme = localStorage.getItem('sat_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = theme;
function toggleTheme() { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('sat_theme', t); }
function logo(cls = '', full = false) { const f = full ? 'full' : 'mark'; return `<img class="logo-l ${cls}" src="${f}.png" alt="صدى الوتد"><img class="logo-d ${cls}" src="${f}-d.png" alt="صدى الوتد">`; }
function boot() { const s = sessionStorage.getItem('sat_me') || localStorage.getItem('sat_me'); ME = s ? DB.users.find(u => u.id === s) : null; if (!ME) return renderLogin(); if (ME.role === 'tech') renderTech(); else renderDesk(); }

/* ===== تسجيل الدخول ===== */
function renderLogin() { const y = new Date().getFullYear(); $('#root').innerHTML = `<div id="login">
  <aside class="lg-side"><div class="lg-brand"><img src="mark-d.png" alt=""><div><b>صدى الوتد</b><small>لحلول التقنية والطاقة</small></div></div>
   <div class="lg-copy"><span class="lg-pill">${ic('tk')}نظام إدارة الصيانة والفنيين</span><h2>كل تذكرة موثّقة،<br>وكل فني في مكانه الصحيح.</h2><p>متابعة الأعطال من لحظة البلاغ حتى التأكد من حلّها، مع حضور مرتبط بموقع المكتب وتقارير شهرية جاهزة.</p></div>
   <div class="lg-mock" aria-hidden="true">
    <div class="mk mk1"><div class="mk-h"><span class="num">#1024</span><span class="mk-b ok">تم الحل</span></div><b>انقطاع الخدمة</b><small>حي العسكري · الكيبل الضوئي</small><div class="mk-sig"><span class="num">-19.7</span> dBm <i></i></div></div>
    <div class="mk mk2"><span class="mk-ic">${ic('fp')}</span><div><b>تسجيل الحضور</b><small>ضمن نطاق المكتب · <span class="num">08:57</span></small></div><span class="mk-ck">${ic('ck')}</span></div>
    <div class="mk mk3"><small>إنجاز الشهر</small><div class="mk-bars"><i style="height:46%"></i><i style="height:72%"></i><i style="height:58%"></i><i style="height:90%"></i><i style="height:64%"></i><i style="height:80%"></i></div></div>
   </div>
   <div class="lg-foot">© ${y} صدى الوتد. جميع الحقوق محفوظة.</div></aside>
  <main class="lg-main"><button class="ib lg-theme" data-ltheme title="تبديل الوضع">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
   <div class="lg-box"><div class="lgo">${logo('', true)}</div><h1>مرحباً بعودتك</h1><p>سجّل الدخول للوصول إلى لوحة الصيانة</p>
   <form class="lg-form" id="lgF" autocomplete="on"><div class="fld"><label>اسم المستخدم أو رقم الهاتف</label><div class="inp-ic">${ic('user')}<input class="inp" id="lgU" autocomplete="username" autocapitalize="off" dir="auto" placeholder="أدخل اسم المستخدم"></div></div>
   <div class="fld"><label>كلمة المرور</label><div class="inp-ic">${ic('lock')}<input class="inp" id="lgP" type="password" autocomplete="current-password" placeholder="••••••••"><button type="button" class="eye" data-eye title="إظهار كلمة المرور">${ic('eye')}</button></div></div>
   <label class="rem"><input type="checkbox" id="lgR" checked> تذكّرني على هذا الجهاز</label>
   <button class="btn grad lg blk">تسجيل الدخول</button><div class="lg-err" id="lgE"></div></form>
   <div class="demo"><b>حسابات العرض التجريبي</b> — كلمة المرور <span class="num">1234</span><div class="demo-b"><button data-demo="admin">${ic('gear')}المدير</button><button data-demo="office">${ic('tk')}موظف المكتب</button><button data-demo="tech1">${ic('user')}فني</button></div></div>
   <div class="foot">© ${y} صدى الوتد لحلول التقنية والطاقة</div></div></main></div>`;
  $('#lgF').onsubmit = e => { e.preventDefault(); const u = $('#lgU').value.trim().toLowerCase(), p = $('#lgP').value; const x = DB.users.find(y => (y.user.toLowerCase() === u || y.phone === u) && y.pass === p && !y.off);
    if (!x) { $('#lgE').textContent = 'بيانات الدخول غير صحيحة'; $('#lgP').value = ''; $('.lg-box').classList.remove('shake'); void $('.lg-box').offsetWidth; $('.lg-box').classList.add('shake'); return; } ME = x; ($('#lgR').checked ? localStorage : sessionStorage).setItem('sat_me', x.id); boot(); };
  $('[data-eye]').onclick = () => { const i = $('#lgP'); i.type = i.type === 'password' ? 'text' : 'password'; };
  $('[data-ltheme]').onclick = () => { toggleTheme(); renderLogin(); };
  $$('[data-demo]').forEach(b => b.onclick = () => { $('#lgU').value = b.dataset.demo; $('#lgP').value = '1234'; $('#lgF').requestSubmit(); }); }
function logout() { localStorage.removeItem('sat_me'); sessionStorage.removeItem('sat_me'); ME = null; stopWatch(); renderLogin(); }

/* مزامنة بين التبويبات المفتوحة على نفس الجهاز */
window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { DB = JSON.parse(e.newValue); } catch (x) { return; } if (!ME) return; ME = DB.users.find(u => u.id === ME.id) || ME; if (document.querySelector('.mdl,.drw,.lb')) return; if (ME.role === 'tech') { TT ? techTicket(TT) : renderTech(); } else renderDesk(); });

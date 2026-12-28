{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ST = { 1: 'أشاهد', 2: 'أفهم', 3: 'أتدرب' }, L = ['أ', 'ب', 'ج', 'د'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- المشهد ---------- */
const cv = $('gl'); let R, has3d = true;
try { R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
catch (e) { has3d = false; R = { setPixelRatio() { }, setSize() { }, render() { } }; } // جهاز لا يدعم المجسمات: يبقى النص والأسئلة R.outputEncoding = THREE.sRGBEncoding; THREE.ColorManagement.legacyMode = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .05, 60);
scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c2a0, .85)); const sun = new THREE.DirectionalLight(0xffffff, .9); sun.position.set(2, 4, 3); scene.add(sun);
const root = new THREE.Group(); scene.add(root); let cur = null, card = null, mode = 'home', stream = null, bounce = 0;
const tp = new THREE.Vector3(), tq = new THREE.Quaternion(), sp = new THREE.Vector3(1, 1, 1); let seen = 0, spin = 0, idle = 0, sway = 0, ts = 1, first = true;
function show3d(id, title) { if (cur) root.remove(cur.g); cur = Scenes.make(id, title); root.add(cur.g); }
let W = 1, H = 1, F = 1;
function size() {
  const v = $('cam'), sw = innerWidth, sh = innerHeight; let w = sw, h = sh;
  if (stream && v.videoWidth) { const k = Math.max(sw / v.videoWidth, sh / v.videoHeight); w = v.videoWidth * k; h = v.videoHeight * k; }
  $('fit').style.width = w + 'px'; $('fit').style.height = h + 'px'; W = w; H = h; F = .82 * Math.max(w, h);
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = 2 * Math.atan(h / 2 / F) * 180 / Math.PI; cam.updateProjectionMatrix();
}
addEventListener('resize', size);
/* ---------- وضع ثابت أمام الشاشة ---------- */
const wide = () => innerWidth >= 900 && !$('sheet').hidden;
function front() {
  const vis = Math.min(innerWidth, innerHeight * .9), z = -F * ($('sheet').hidden || wide() ? 2.5 : 2.75) / Math.min(vis, innerHeight * .5); const k = -z / F;
  tp.set(wide() ? (innerWidth * .15) * k * -1 : 0, ((mode === 'home' || !$('sheet').hidden && !wide()) ? innerHeight * .2 : 0) * k - (mode === 'home' ? .75 : .62), z);
  tq.setFromEuler(new THREE.Euler(.28, spin + sway, 0)); ts = 1;
}
/* ---------- وضعية البطاقة من زوايا الرمز الأربع ---------- */
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;[A[i], A[p]] = [A[p], A[i]];[b[i], b[p]] = [b[p], b[i]]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
function pose(pts, w, h, f) { // pts: TL,TR,BR,BL بالبكسل
  const M = [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]], A = [], b = [];
  pts.forEach((p, i) => { const [X, Y] = M[i], x = (p.x - w / 2) / f, y = (p.y - h / 2) / f; A.push([X, Y, 1, 0, 0, 0, -x * X, -x * Y]); b.push(x); A.push([0, 0, 0, X, Y, 1, -y * X, -y * Y]); b.push(y); });
  const q = solve(A, b); if (q.some(v => !isFinite(v))) return null; const h1 = new THREE.Vector3(q[0], q[3], q[6]), h2 = new THREE.Vector3(q[1], q[4], q[7]), t = new THREE.Vector3(q[2], q[5], 1), s = 2 / (h1.length() + h2.length());
  t.multiplyScalar(s); const a = h1.clone().normalize(), c = h2.clone().normalize(), m = a.clone().add(c).normalize(), n = a.clone().cross(c).normalize(), o = n.clone().cross(m), r1 = m.clone().sub(o).normalize(), r2 = m.clone().add(o).normalize(), r3 = r1.clone().cross(r2);
  const mt = new THREE.Matrix4().set(r1.x, r2.x, r3.x, 0, -r1.y, -r2.y, -r3.y, 0, -r1.z, -r2.z, -r3.z, 0, 0, 0, 0, 1);
  return { q: new THREE.Quaternion().setFromRotationMatrix(mt).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)), p: new THREE.Vector3(t.x, -t.y, -t.z) };
}
window.__pose = pose;
/* ---------- قراءة البطاقة ---------- */
const work = document.createElement('canvas'), wx = work.getContext('2d', { willReadFrequently: true }); let last = 0;
function scan(now) {
  const v = $('cam'); if (!stream || v.readyState < 2 || now - last < 70) return; last = now; const k = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)); work.width = v.videoWidth * k | 0; work.height = v.videoHeight * k | 0; wx.drawImage(v, 0, 0, work.width, work.height);
  const d = wx.getImageData(0, 0, work.width, work.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' }); if (!r) return; const m = /(?:^MHT-|#)(S\d\d-[123])$/.exec(r.data.trim()); if (!m) { $('hint').textContent = 'هذه ليست بطاقة محطة'; return; }
  const l = r.location, p = pose([l.topLeftCorner, l.topRightCorner, l.bottomRightCorner, l.bottomLeftCorner], work.width, work.height, .82 * Math.max(work.width, work.height)); if (!p) return;
  if (card !== m[1]) { open(m[1]); first = true; } seen = now; tp.copy(p.p); tq.copy(p.q); ts = .62; if (first) { root.position.copy(tp); root.quaternion.copy(tq); first = false; }
}
let t0 = performance.now();
function loop(now) {
  requestAnimationFrame(loop); const t = calm ? 1.6 : (now - t0) / 1000; if (stream) scan(now); const track = stream && card && now - seen < 900; if (!track) { if (drag == null && !calm) { idle += .006; sway = Math.sin(idle) * .55; } front(); }
  $('frame').hidden = !(stream && !card); const e = track ? .35 : .12; root.position.lerp(tp, e); root.quaternion.slerp(tq, e); bounce *= .94; const s = ts * (1 + Math.sin(bounce * 18) * .25 * bounce); root.scale.lerp(sp.set(s, s, s), .3); if (cur) cur.tick(t); R.render(scene, cam);
}
let drag = null; cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag != null) { spin += (e.clientX - drag) * .01; drag = e.clientX; } }); cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);
/* ---------- الكاميرا ---------- */
async function camera() {
  $('msg').textContent = 'اسمحي باستعمال الكاميرا.';
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); const v = $('cam'); v.srcObject = stream; v.hidden = false; await v.play(); $('msg').textContent = ''; mode = 'scan'; $('home').hidden = true; if (card) { draw(); size(); return true; } if (cur) { root.remove(cur.g); cur = null; } $('hint').hidden = false; $('hint').textContent = 'ضعي البطاقة داخل الإطار'; size(); }
  catch (e) { stream = null; $('msg').textContent = 'الكاميرا غير متاحة هنا. اضغطي: اختاري بطاقة بلا كاميرا.'; return false; }
}
$('start').onclick = camera;
/* ---------- قائمة البطاقات ---------- */
$('pick').innerHTML = '<div class="top"><h2>اختاري بطاقة</h2><button id="pc">رجوع</button></div>' + DATA.map(s => `<section><h3>الجلسة ${s.n}: ${esc(s.focus)}</h3><div class="row">${(s.n === 2 ? [1] : [1, 2, 3]).map(k => `<button data-c="S${String(s.n).padStart(2, '0')}-${k}">${s.n === 2 ? 'بطاقة التجربة' : 'محطة ' + ST[k]}</button>`).join('')}</div></section>`).join('');
$('list').onclick = () => { $('pick').hidden = false; }; $('pc').onclick = () => { $('pick').hidden = true; };
$('pick').addEventListener('click', e => { const c = e.target.dataset.c; if (c) { $('pick').hidden = true; $('home').hidden = true; mode = 'view'; open(c); } });
/* ---------- لوحة المحطة ---------- */
let sess, stn, step, sub, tries, noCam = false;
function open(c) { card = c; sess = DATA.find(s => s.n === +c.slice(1, 3)); stn = +c[4]; step = 0; sub = 0; tries = []; spin = 0; idle = 0; show3d(sess.scene, sess.title); $('hint').hidden = true; $('sheet').hidden = false; draw(); sign(c); }
function close() { card = null; $('sheet').hidden = true; if (stream) { root.remove(cur.g); cur = null; $('hint').hidden = false; $('hint').textContent = 'ضعي البطاقة التالية داخل الإطار'; } else { $('pick').hidden = false; } }
let signUrl = null; async function sign(c) { signUrl = null; try { const r = await fetch(`media/${c}.mp4`, { method: 'HEAD' }); if (r.ok && /video/.test(r.headers.get('content-type') || '') && card === c) { signUrl = `media/${c}.mp4`; draw(); } } catch (e) { } }
const words = s => { let h = esc(s); sess.v.forEach(([w], i) => { h = h.replace(esc(w), `<button class="w" data-w="${i}">${esc(w)}</button>`); }); return h; };
const dots = (n, k) => `<div class="dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>`;
const nav = (b, f) => `<div class="row" style="justify-content:space-between">${b ? '<button data-a="back">السابق</button>' : '<span></span>'}<button class="go" data-a="next">${f}</button></div>`;
const text = `النص`;
function draw(extra = '') {
  let h = `<div class="top"><b>${sess.n === 2 ? 'تجربة' : ST[stn]}</b><span>${esc(sess.focus)}</span><button data-a="close" aria-label="إغلاق البطاقة">إغلاق</button></div>`;
  if (has3d && !stream && !noCam && navigator.mediaDevices) h += '<div class="row"><button data-a="cam">اعرضي المجسم فوق البطاقة</button></div>';
  if (signUrl) h += `<details><summary>شاهدي بلغة الإشارة</summary><video class="sign" controls playsinline src="${signUrl}"></video></details>`;
  const full = `<details><summary>اعرضي النص</summary><p>${esc(sess.x.join(' '))}</p></details>`;
  if (stn === 1) {
    const n = sess.x.length; if (step < n) h += dots(n + 1, step) + `<p class="sent">${words(sess.x[step])}</p>` + extra + nav(step, step < n - 1 ? 'الجملة التالية' : 'خطوات المهارة');
    else h += dots(n + 1, n) + `<p class="q">${sess.n === 2 ? 'كيف أستعمل البطاقة' : 'خطوات المهارة'}</p><ol>${sess.st.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` + nav(1, sess.n === 2 ? 'انتهيت' : 'إلى محطة أفهم');
  } else if (stn === 2) {
    const q = sess.w, d = step >= q.th.length; h += full + `<p class="q">${esc(q.s)}</p><div class="op">${q.o.map((o, i) => `<button disabled style="opacity:1" class="${d && i === q.a ? 'ok' : ''}">${L[i]}. ${esc(o)}</button>`).join('')}</div>` + (step ? `<ol>${q.th.slice(0, step).map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '') + (d ? `<p class="note ok">الإجابة الصحيحة: ${esc(q.o[q.a])}</p>` : '') + nav(0, d ? 'إلى محطة أتدرب' : 'خطوة التفكير التالية');
  } else {
    const q = sess.g[sub], done = tries.includes(q.a), wrong = tries.filter(i => i !== q.a).length; h += dots(sess.g.length, sub) + full + `<p class="q">${esc(q.s)}</p><div class="op">${q.o.map((o, i) => `<button data-o="${i}" class="${tries.includes(i) ? (i === q.a ? 'ok' : 'no') : ''}" ${done || tries.includes(i) ? 'disabled style="opacity:1"' : ''}>${L[i]}. ${esc(o)}</button>`).join('')}</div>`;
    if (done) h += `<p class="note ok">أحسنتِ. ${esc(q.y)}</p>`; else { if (wrong) h += `<p class="note">حاولي مرة أخرى.</p>`; q.h.slice(0, Math.min(2, Math.max(step, wrong))).forEach((x, i) => h += `<p class="mean">تلميح ${i + 1}: ${esc(x)}</p>`); }
    h += done ? nav(0, sub < sess.g.length - 1 ? 'السؤال التالي' : 'إلى محطة أطبق') : `<div class="row">${Math.max(step, wrong) < 2 ? '<button data-a="hint">أريد تلميحًا</button>' : ''}</div>`;
  }
  $('sheet').innerHTML = h; const last = $('sheet').lastElementChild; $('sheet').scrollTop = 0; if (step || tries.length || extra) last.scrollIntoView({ block: 'nearest' });
}
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
  if (b.dataset.w) { const [w, m] = sess.v[b.dataset.w]; bounce = .5; return draw(`<p class="mean">${esc(w)}: ${esc(m)}</p>`); }
  if (b.dataset.o) { const i = +b.dataset.o; tries.push(i); if (i === sess.g[sub].a) bounce = 1; return draw(); }
  if (a === 'cam') { b.disabled = true; camera().then(ok => { if (!ok) { noCam = true; draw('<p class="note">الكاميرا غير متاحة هنا. أكملي القراءة، ودوّري المجسم بإصبعك.</p>'); } }); return; }
  if (a === 'close') return close(); if (a === 'back') { step--; return draw(); } if (a === 'hint') { step = Math.max(step, tries.length) + 1; return draw(); }
  if (a === 'next') { const end = stn === 1 ? step >= sess.x.length : stn === 2 ? step >= sess.w.th.length : sub >= sess.g.length - 1; if (!end) { if (stn === 3) { sub++; step = 0; tries = []; } else step++; bounce = .3; return draw(); } finish(); }
});
function finish() { const n = { 1: 'أحسنتِ. خذي بطاقة محطة أفهم.', 2: 'أحسنتِ. خذي بطاقة محطة أتدرب.', 3: 'أحسنتِ. افتحي كتيبك في محطة أطبق، وأجيبي وحدك دون تطبيق.' }[stn]; $('sheet').innerHTML = `<p class="q">${sess.n === 2 ? 'أحسنتِ. أنتِ مستعدة للمحطات.' : n}</p><button class="go" data-a="close">حسنًا</button>`; bounce = 1; }
size(); show3d('palm', null); front(); root.position.copy(tp); root.quaternion.copy(tq); requestAnimationFrame(loop);
/* ---------- فتح المحطة مباشرة من رابط البطاقة، مثل #S03-2 ---------- */
function route() { const m = /^#S(\d\d)-([123])$/.exec(location.hash); if (!m || !DATA.some(s => s.n === +m[1]) || (+m[1] === 2 && m[2] !== '1')) return; $('home').hidden = true; $('pick').hidden = true; if (mode === 'home') mode = 'view'; open(location.hash.slice(1)); }
addEventListener('hashchange', route); route();
window.__app = { open, get card() { return card; }, root };
if (document.fonts) document.fonts.load('700 40px Cairo', 'نص');
}

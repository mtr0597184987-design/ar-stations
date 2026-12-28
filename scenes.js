// مجسمات ثلاثية الأبعاد: لكل نص مجسم يُبنى من أشكال بسيطة. y إلى الأعلى والأرض عند 0.
const Scenes = (() => {
  const T = THREE;
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, flatShading: true, ...o });
  const add = (g, geo, c, x = 0, y = 0, z = 0, o) => { const m = new T.Mesh(geo, c.isMaterial ? c : mat(c, o)); m.position.set(x, y, z); g.add(m); return m; };
  const box = (g, w, h, d, c, x, y, z, o) => add(g, new T.BoxGeometry(w, h, d), c, x, y, z, o);
  const cyl = (g, a, b, h, c, x, y, z, n = 18, o) => add(g, new T.CylinderGeometry(a, b, h, n), c, x, y, z, o);
  const sph = (g, r, c, x, y, z, o) => add(g, new T.SphereGeometry(r, 16, 12), c, x, y, z, o);
  const base = (g, c) => cyl(g, .72, .76, .06, c, 0, .03, 0, 40);
  const S = {
    palm(g) {
      base(g, 0xe9c98f); const crown = new T.Group(); crown.position.y = 1.12;
      for (let i = 0; i < 8; i++) cyl(g, .065 - i * .002, .08 - i * .002, .15, i % 2 ? 0x9a6b3f : 0x86592f, Math.sin(i * .25) * .02, .12 + i * .135, 0, 9);
      for (let i = 0; i < 9; i++) { const f = new T.Group(); for (let j = 0; j < 5; j++) { const l = box(f, .175, .02, .13 - j * .02, j % 2 ? 0x2f8f4e : 0x3aa55c, .09 + j * .115, .06 + Math.sin(j * .75) * .09 - j * j * .022, 0); l.rotation.z = .35 - j * .28; } f.rotation.y = i * Math.PI * 2 / 9; crown.add(f); }
      for (let i = 0; i < 14; i++) sph(crown, .035, 0xb5541c, Math.cos(i * 1.3) * .12, -.07 - (i % 4) * .045, Math.sin(i * 1.3) * .12);
      g.add(crown); const sun = sph(g, .13, 0xffc533, .55, 1.35, -.3, { emissive: 0xffa800, emissiveIntensity: .6 });
      return t => { crown.rotation.z = Math.sin(t * 1.4) * .04; sun.position.y = 1.35 + Math.sin(t) * .03; };
    },
    dallah(g) {
      base(g, 0x7a2e2e); const gold = mat(0xd9a531, { metalness: .5, roughness: .35, flatShading: false }); const d = new T.Group();
      const pts = [[0, 0], [.24, 0], [.27, .1], [.2, .3], [.12, .42], [.15, .56], [.19, .62], [0, .62]].map(p => new T.Vector2(p[0], p[1]));
      add(d, new T.LatheGeometry(pts, 28), gold); add(d, new T.ConeGeometry(.17, .22, 24), gold, 0, .73, 0); sph(d, .04, gold, 0, .87, 0);
      const sp = add(d, new T.ConeGeometry(.07, .36, 14), gold, .28, .52, 0); sp.rotation.z = -1.05; const h = add(d, new T.TorusGeometry(.19, .025, 8, 24, Math.PI), gold, -.17, .34, 0); h.rotation.z = Math.PI / 2; d.position.set(-.12, .06, 0); g.add(d);
      const cups = [[.38, .22], [.48, -.12], [.2, .42]].map(([x, z]) => cyl(g, .075, .045, .1, 0xffffff, x, .11, z)); const st = [0, 1, 2].map(i => sph(g, .03, 0xffffff, .38, .2, .22, { transparent: true, opacity: .6 }));
      return t => { d.rotation.z = Math.sin(t * .9) * .06; st.forEach((s, i) => { const k = (t * .4 + i / 3) % 1; s.position.set(.38 + Math.sin(k * 6 + i) * .03, .18 + k * .4, .22); s.material.opacity = .7 * (1 - k); }); };
    },
    tap(g) {
      base(g, 0xbfe3ee); const m = mat(0xb9c4cc, { metalness: .5, roughness: .3, flatShading: false }); cyl(g, .07, .07, .9, m, -.35, .5, 0); const a = cyl(g, .065, .065, .5, m, -.12, .93, 0); a.rotation.z = Math.PI / 2; cyl(g, .06, .06, .18, m, .12, .85, 0); const k = new T.Group(); box(k, .3, .05, .07, 0xff6b4a); k.position.set(-.35, 1.03, 0); g.add(k); cyl(g, .035, .035, .1, m, -.35, .98, 0);
      cyl(g, .26, .2, .22, 0x2b8fb3, .12, .17, 0, 24); const w = cyl(g, .24, .24, .02, 0x7fd3ee, .12, .27, 0, 24); const drops = [0, 1, 2].map(() => { const s = sph(g, .04, 0x35b5e5, .12, .7, 0); s.scale.y = 1.4; return s; });
      return t => { drops.forEach((d, i) => { const q = (t * .7 + i / 3) % 1; d.position.y = .76 - q * q * .48; d.visible = q < .98; }); w.scale.setScalar(1 + Math.sin(t * 6) * .01); k.rotation.y = Math.sin(t * .6) * .5; };
    },
    bee(g) {
      base(g, 0x8fce6b); const fl = (x, z, c) => { cyl(g, .018, .018, .5, 0x3a8f3f, x, .3, z, 6); sph(g, .06, 0xffc533, x, .57, z); for (let i = 0; i < 6; i++) { const p = sph(g, .06, c, x + Math.cos(i * 1.047) * .1, .56, z + Math.sin(i * 1.047) * .1); p.scale.y = .45; } }; fl(-.4, .15, 0xff7fa5); fl(.4, .2, 0xffffff); fl(.02, -.4, 0xff6b4a);
      const b = new T.Group(); const s = sph(b, .17, 0xffc22e, 0, 0, 0); s.scale.set(1.35, 1, 1); [-.09, .03, .14].forEach(x => { const r = cyl(b, .172, .172, .045, 0x2b2118, x, 0, 0, 18); r.rotation.z = Math.PI / 2; r.scale.setScalar(x === .14 ? .82 : 1); }); sph(b, .1, 0x2b2118, -.25, .02, 0); [-.05, .05].forEach(z => sph(b, .022, 0xffffff, -.33, .05, z)); const wg = [-1, 1].map(z => { const w = sph(b, .13, 0xffffff, .03, .17, z * .1, { transparent: true, opacity: .7 }); w.scale.set(.7, .12, 1.2); return w; }); g.add(b);
      return t => { b.position.set(Math.cos(t * .8) * .38, .95 + Math.sin(t * 2.2) * .07, Math.sin(t * .8) * .38); b.rotation.y = -t * .8 - Math.PI / 2 + Math.PI; wg[0].rotation.x = Math.sin(t * 40) * .5; wg[1].rotation.x = -wg[0].rotation.x; };
    },
    bins(g) {
      base(g, 0xd8dde0); const lids = [[-.42, 0x2f7fd1], [0, 0xf2b92c], [.42, 0x3aa55c]].map(([x, c]) => { box(g, .32, .5, .32, c, x, .31, 0); const l = new T.Group(); box(l, .36, .05, .36, c, 0, 0, .18); l.position.set(x, .59, -.18); g.add(l); box(g, .16, .16, .01, 0xffffff, x, .34, .166); return l; });
      const paper = box(g, .2, .015, .26, 0xffffff, -.42, 1.1, 0), bottle = new T.Group(); cyl(bottle, .06, .06, .2, 0x9fdcf2); cyl(bottle, .025, .05, .07, 0x9fdcf2, 0, .13, 0); g.add(bottle); const ap = sph(g, .075, 0xe0452f, .42, 1, 0);
      return t => { [paper, bottle, ap].forEach((o, i) => { const k = (t * .3 + i / 3) % 1; o.position.set([-.42, 0, .42][i], 1.35 - k * 1.05, 0); o.rotation.x = k * 5; o.visible = k < .82; lids[i].rotation.x = k > .35 && k < .9 ? -1.2 : -.02; }); };
    },
    phone(g) {
      base(g, 0xf0d9b5); cyl(g, .6, .6, .05, 0x9a6b3f, 0, .5, 0, 30); [[.35, .35], [-.35, .35], [.35, -.35], [-.35, -.35]].forEach(([x, z]) => cyl(g, .035, .035, .46, 0x7a5230, x, .26, z, 8)); [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + .4; cyl(g, .12, .1, .02, 0xffffff, Math.cos(a) * .42, .54, Math.sin(a) * .42); sph(g, .05, 0xe58b3a, Math.cos(a) * .42, .57, Math.sin(a) * .42); }); const bk = cyl(g, .16, .12, .12, 0xc98f4e, 0, .59, 0, 12);
      const ph = new T.Group(); box(ph, .24, .44, .03, 0x20262b); const sc = box(ph, .2, .37, .005, 0x46c2e8, 0, 0, .018, { emissive: 0x1d8fb8, emissiveIntensity: .7 }); g.add(ph);
      return t => { const k = (Math.sin(t * .8) + 1) / 2; ph.position.set(0, .8 + k * .4, 0); ph.rotation.y = Math.sin(t * .8) * .8; sc.material.emissiveIntensity = .2 + k; };
    },
    camel(g) {
      base(g, 0xeac27e); const c = 0xc68a4b, b = new T.Group(); const bd = sph(b, .27, c, 0, .68, 0); bd.scale.set(1.35, .85, .8); const hp = sph(b, .17, 0xb87b3d, 0, .92, 0); hp.scale.set(1, 1.05, .8); const legs = [[-.22, .12], [-.22, -.12], [.22, .12], [.22, -.12]].map(([x, z]) => { const l = new T.Group(); cyl(l, .045, .035, .46, c, 0, -.23, 0, 8); cyl(l, .06, .065, .04, 0x8b5a2b, 0, -.46, 0, 10); l.position.set(x, .55, z); b.add(l); return l; });
      const n = new T.Group(); const n1 = cyl(n, .06, .09, .45, c, -.1, .16, 0, 9); n1.rotation.z = .55; const hd = sph(n, .1, c, -.29, .37, 0); hd.scale.set(1.5, .85, .85); [-.05, .05].forEach(z => { sph(n, .018, 0x20160c, -.31, .42, z * 1.5); const e = add(n, new T.ConeGeometry(.025, .07, 6), c, -.2, .47, z); }); n.position.set(-.3, .72, 0); b.add(n); const tl = cyl(b, .015, .02, .25, 0x8b5a2b, .38, .6, 0, 6); tl.rotation.z = .3; g.add(b); [[.5, .35], [-.5, -.38]].forEach(([x, z]) => { const d = sph(g, .2, 0xf2d193, x, .03, z); d.scale.y = .35; });
      return t => { legs.forEach((l, i) => l.rotation.z = Math.sin(t * 3 + (i % 3 ? Math.PI : 0)) * .28); n.rotation.z = Math.sin(t * 1.5) * .07; b.position.y = Math.abs(Math.sin(t * 3)) * .02; };
    },
    plant(g) {
      base(g, 0xf3e6d0); cyl(g, .24, .17, .3, 0xd0673a, 0, .21, 0, 20); cyl(g, .22, .22, .02, 0x5b3a21, 0, .36, 0, 20); const p = new T.Group(); p.position.y = .36; g.add(p); cyl(p, .02, .028, .62, 0x3a8f3f, 0, .31, 0, 7); const lv = []; for (let i = 0; i < 7; i++) { const l = sph(p, .13, 0xd9c23a, Math.cos(i * 2.2) * .14, .14 + i * .07, Math.sin(i * 2.2) * .14); l.scale.set(1.2, .2, .7); l.rotation.y = -i * 2.2; lv.push(l); } const fw = new T.Group(); fw.position.y = .68; for (let i = 0; i < 6; i++) { const q = sph(fw, .07, 0xff5f8a, Math.cos(i * 1.047) * .1, 0, Math.sin(i * 1.047) * .1); q.scale.y = .5; } sph(fw, .06, 0xffd13a, 0, .02, 0); p.add(fw); const sun = sph(g, .14, 0xffc533, 0, 0, 0, { emissive: 0xffa800, emissiveIntensity: .7 });
      const y = new T.Color(0xd9b83a), gr = new T.Color(0x35a24f);
      return t => { const k = T.MathUtils.smoothstep((Math.sin(t * .55 - 1.2) + 1) / 2, .2, .8); lv.forEach(l => l.material.color.copy(y).lerp(gr, k)); p.rotation.z = (1 - k) * .22; fw.scale.setScalar(Math.max(.01, (k - .5) * 2)); sun.position.set(.75 - k * .2, .5 + k * .75, -.2); };
    },
    rock(g) {
      base(g, 0xeec18a); const c = 0xc9814a; const main = add(g, new T.DodecahedronGeometry(.5, 1), c, 0, .5, -.1); main.scale.set(1.05, 1.1, .7); box(g, .5, .72, .2, 0xd8935a, 0, .42, .22); box(g, .56, .06, .24, 0xb06d39, 0, .8, .22); [0, 1, 2, 3].forEach(i => [box(g, .1, .05 + (i % 2) * .05, .2, 0xb06d39, -.2 + i * .135, .87, .22)]); box(g, .18, .32, .03, 0x4a2c17, 0, .24, .32); [-.18, .18].forEach(x => cyl(g, .028, .034, .58, 0xb06d39, x, .4, .335, 10)); [[.55, .1, .2], [-.55, -.2, .26], [.5, -.35, .16]].forEach(([x, z, r]) => add(g, new T.DodecahedronGeometry(r), 0xb9743f, x, r * .6, z)); const sun = sph(g, .12, 0xffb52e, 0, 1.3, -.4, { emissive: 0xff9a00, emissiveIntensity: .7 });
      return t => { sun.position.set(Math.cos(t * .4) * .65, 1.15 + Math.sin(t * .8) * .1, -.4); };
    },
    books(g) {
      base(g, 0xd9e6d3); box(g, .95, .05, .3, 0x8a5a33, 0, .12, -.1); box(g, .95, .05, .3, 0x8a5a33, 0, .62, -.1); box(g, .05, 1.05, .3, 0x74482a, -.5, .6, -.1); box(g, .05, 1.05, .3, 0x74482a, .5, .6, -.1); box(g, 1.05, .05, .3, 0x8a5a33, 0, 1.12, -.1); const cs = [0xe0452f, 0x2f7fd1, 0xf2b92c, 0x3aa55c, 0x7a4fa3, 0xff8a5c, 0x1f9aa8]; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const h = .3 + (i * 7 % 5) * .03; box(g, .085, h, .22, cs[(i + r * 3) % 7], -.38 + i * .11, .15 + r * .5 + h / 2, -.1); }
      const b = new T.Group(); const L = new T.Group(), R = new T.Group(); box(L, .22, .02, .3, 0xffffff, -.11, .015, 0); box(L, .23, .015, .31, 0xe0452f, -.115, 0, 0); box(R, .22, .02, .3, 0xffffff, .11, .015, 0); box(R, .23, .015, .31, 0xe0452f, .115, 0, 0); b.add(L, R); b.position.set(0, .4, .42); b.rotation.x = .5; g.add(b);
      return t => { const a = .25 + Math.sin(t * 1.3) * .2; L.rotation.z = -a; R.rotation.z = a; b.position.y = .4 + Math.sin(t) * .05; };
    },
    wallet(g) {
      base(g, 0x9fd17a); [-.2, 0, .2].forEach(z => box(g, 1, .04, .14, 0xa8713f, 0, .36, z)); [[-.4], [.4]].forEach(([x]) => box(g, .06, .3, .5, 0x4b4f55, x, .2, 0)); const w = new T.Group(); box(w, .34, .22, .06, 0x7a3b1f); const fl = new T.Group(); box(fl, .35, .15, .02, 0x91492a, 0, -.075, .04); sph(fl, .02, 0xffcf3f, 0, -.12, .055); fl.position.y = .11; w.add(fl); const nt = [0, 1].map(i => box(w, .28, .14, .008, i ? 0x7fc08f : 0xa9d6b4, 0, .1, -.012 + i * .02)); g.add(w); const ht = new T.Group(); sph(ht, .07, 0xff4f6d, -.05, 0, 0); sph(ht, .07, 0xff4f6d, .05, 0, 0); const hc = add(ht, new T.ConeGeometry(.105, .16, 14), 0xff4f6d, 0, -.09, 0); hc.rotation.z = Math.PI; g.add(ht);
      return t => { const k = (Math.sin(t) + 1) / 2; w.position.set(0, .6 + k * .1, 0); w.rotation.y = Math.sin(t * .6) * .5; fl.rotation.x = -k * 1.6; nt.forEach((n, i) => n.position.y = .04 + k * (.09 + i * .03)); ht.position.set(0, 1.08 + Math.sin(t * 2) * .04, 0); ht.scale.setScalar(.9 + Math.sin(t * 5) * .08); };
    },
    turtle(g) {
      base(g, 0xf0d49a); const sea = cyl(g, .73, .73, .03, 0x39b0cf, 0, .065, 0, 40); sea.scale.set(1, 1, .42); sea.position.z = -.42; const u = new T.Group(); const sh = add(u, new T.SphereGeometry(.3, 10, 7, 0, 6.3, 0, 1.6), 0x3c7d46, 0, .05, 0); sh.scale.set(1, .7, 1.2); const bl = cyl(u, .27, .27, .05, 0xd8c98a, 0, .05, 0, 20); bl.scale.z = 1.2; const h = new T.Group(); sph(h, .1, 0x7fae58, 0, .03, 0); [-.05, .05].forEach(x => sph(h, .018, 0x1c1c14, x, .07, .075)); h.position.set(0, .07, .42); u.add(h); const fs = [[.3, .2, 1], [-.3, .2, -1], [.24, -.25, 1], [-.24, -.25, -1]].map(([x, z, s]) => { const f = sph(u, .13, 0x7fae58, x, .04, z); f.scale.set(1.25, .22, .6); f.userData = s; return f; }); g.add(u); [[-.42, .38], [-.33, .45], [-.45, .48]].forEach(([x, z]) => sph(g, .06, 0xfffbef, x, .09, z));
      return t => { u.position.set(.08, .06, .28 - (Math.sin(t * .4) + 1) * .12); fs.forEach((f, i) => f.rotation.y = f.userData * Math.sin(t * 2.4 + i) * .4); h.position.z = .42 + Math.sin(t * 1.3) * .03; sea.position.z = -.42 + Math.sin(t) * .02; };
    }
  };
  S.star = S.books;
  function label(txt) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d'); x.font = '700 84px Cairo, sans-serif'; const w = Math.min(980, x.measureText(txt).width + 90);
    x.fillStyle = '#ffffff'; const l = 512 - w / 2; x.beginPath(); x.moveTo(l + 40, 20); x.arcTo(l + w, 20, l + w, 180, 40); x.arcTo(l + w, 180, l, 180, 40); x.arcTo(l, 180, l, 20, 40); x.arcTo(l, 20, l + w, 20, 40); x.fill(); x.fillStyle = '#0b3f4a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(txt, 512, 104, 940);
    const s = new T.Sprite(new T.SpriteMaterial({ map: Object.assign(new T.CanvasTexture(c), { encoding: T.sRGBEncoding }), depthTest: false })); s.scale.set(1.7, .332, 1); s.position.y = 1.75; s.renderOrder = 9; return s;
  }
  return { make(id, title) { const g = new T.Group(); const tick = (S[id] || S.books)(g); if (title) g.add(label(title)); return { g, tick }; }, ids: Object.keys(S) };
})();

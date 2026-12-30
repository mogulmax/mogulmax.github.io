/* The 3D objects. Each builder returns a THREE.Group about 3 units across. */
window.OBJECTS = (() => {
  const T = THREE;
  const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .38, clearcoat: .7, clearcoatRoughness: .25, ...o });
  const metal = (color, r = .22) => new T.MeshStandardMaterial({ color, metalness: 1, roughness: r });
  const add = (g, geo, m, p = [0, 0, 0], r = [0, 0, 0]) => { const x = new T.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); g.add(x); return x; };

  // rounded slab, lying in XY, extruded on Z and centred
  function slab(w, h, d, r, bevel = .04) {
    const s = new T.Shape(), x = -w / 2 + bevel, y = -h / 2 + bevel, W = w - 2 * bevel, H = h - 2 * bevel; r = Math.max(.001, r - bevel);
    s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.absarc(x + W - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + W, y + H - r); s.absarc(x + W - r, y + H - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + H); s.absarc(x + r, y + H - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * bevel), bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 });
    g.center(); return g;
  }
  function screen(w, h, px, draw) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const ctx = c.getContext("2d");
    const redraw = s => { ctx.clearRect(0, 0, c.width, c.height); draw(ctx, c.width, c.height, s); tex.needsUpdate = true; };
    return { mesh: new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })), redraw };
  }
  function heartShape(s = 1) {
    const h = new T.Shape();
    h.moveTo(0, -.9 * s); h.bezierCurveTo(-1.5 * s, .1 * s, -.95 * s, 1.1 * s, 0, .45 * s); h.bezierCurveTo(.95 * s, 1.1 * s, 1.5 * s, .1 * s, 0, -.9 * s);
    return h;
  }
  const heartGeo = s => { const g = new T.ExtrudeGeometry(heartShape(s), { depth: .22 * s, bevelSize: .1 * s, bevelThickness: .12 * s, bevelSegments: 5, curveSegments: 16 }); g.center(); return g; };

  function ball() {
    // real 32-panel pattern: nearest of 12 pentagon and 20 hexagon planes
    const f = (1 + Math.sqrt(5)) / 2, P = [], H = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) H.push([a, b, c]); H.push([0, a / f, b * f], [a / f, b * f, 0], [a * f, 0, b / f]); }
    const n = (v, k, pent) => { const l = Math.hypot(...v); return [v[0] / l / k, v[1] / l / k, v[2] / l / k, pent]; };
    const F = [...P.map(v => n(v, .9393, 1)), ...H.map(v => n(v, .9149, 0))];
    const W = 1400, Hh = 700, mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = Hh; return c; };
    const c1 = mk(), c2 = mk(), x1 = c1.getContext("2d"), x2 = c2.getContext("2d"), d1 = x1.createImageData(W, Hh), d2 = x2.createImageData(W, Hh);
    const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let j = 0, i = 0; j < Hh; j++) {
      const th = (j + .5) / Hh * Math.PI, sy = Math.cos(th), r = Math.sin(th);
      for (let k = 0; k < W; k++, i += 4) {
        const ph = (k + .5) / W * Math.PI * 2, x = -Math.cos(ph) * r, z = Math.sin(ph) * r;
        let a = -9, b = -9, pent = 0;
        for (const q of F) { const d = q[0] * x + q[1] * sy + q[2] * z; if (d > a) { b = a; a = d; pent = q[3]; } else if (d > b) b = d; }
        const e = a - b, seam = ss(.004, .014, e), hgt = ss(0, .04, e);
        const col = pent ? [28, 24, 34] : [250, 248, 244];
        for (let m = 0; m < 3; m++) { d1.data[i + m] = 40 + (col[m] - 40) * seam; d2.data[i + m] = 255 * hgt; }
        d1.data[i + 3] = d2.data[i + 3] = 255;
      }
    }
    x1.putImageData(d1, 0, 0); x2.putImageData(d2, 0, 0);
    const map = new T.CanvasTexture(c1); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const g = new T.Group();
    add(g, new T.SphereGeometry(1.5, 96, 64), mat("#fff", { map, bumpMap: new T.CanvasTexture(c2), bumpScale: 1.8, roughness: .42, clearcoat: .5 }));
    return g;
  }

  function headset() {
    const g = new T.Group(), shell = mat("#ffffff"), dark = mat("#161a2c", { roughness: .7, clearcoat: .1 }), pop = mat("#ffc62b");
    add(g, new T.TorusGeometry(1.22, .11, 24, 90, Math.PI), shell, [0, .1, 0]);
    add(g, new T.TorusGeometry(1.09, .1, 20, 80, Math.PI * .62), dark, [0, .1, 0], [0, 0, Math.PI * .19]);
    for (const s of [-1, 1]) {
      const cup = new T.Group(); cup.position.set(s * 1.2, -.3, 0); cup.rotation.z = s * .08; g.add(cup);
      add(cup, new T.CapsuleGeometry(.1, .42, 8, 16), shell, [0, .3, 0]);
      const pts = [[0, -.2], [.44, -.2], [.55, -.13], [.6, 0], [.55, .15], [.42, .22], [0, .22]].map(p => new T.Vector2(...p));
      const sm = new T.SplineCurve(pts.slice(1, 6)).getPoints(24);
      add(cup, new T.LatheGeometry([pts[0], ...sm, pts[6]], 56), shell, [s * .1, 0, 0], [0, 0, -s * Math.PI / 2]);
      add(cup, new T.CylinderGeometry(.27, .27, .05, 40), pop, [s * .33, 0, 0], [0, 0, Math.PI / 2]);
      add(cup, new T.TorusGeometry(.4, .17, 20, 50), dark, [-s * .16, 0, 0], [0, Math.PI / 2, 0]);
    }
    const c = new T.CatmullRomCurve3([[-1.3, -.55, .1], [-1.32, -1.0, .45], [-1.0, -1.32, .95], [-.42, -1.36, 1.15]].map(p => new T.Vector3(...p)));
    add(g, new T.TubeGeometry(c, 50, .05, 14), dark);
    add(g, new T.CapsuleGeometry(.13, .26, 10, 20), pop, [-.3, -1.35, 1.16], [0, .1, Math.PI / 2]);
    const box = new T.Group(); box.add(g); g.position.y = .15; g.scale.setScalar(1.05);
    return box;
  }

  function phone() {
    const g = new T.Group();
    add(g, slab(1.62, 3.2, .2, .28, .06), mat("#1b1420", { roughness: .3 }));
    const s = screen(1.46, 3.04, 512, (x, w, h, st) => {
      x.save(); x.beginPath(); x.roundRect(0, 0, w, h, 78); x.clip();
      const gr = x.createLinearGradient(0, 0, w * .4, h); gr.addColorStop(0, "#ffd34a"); gr.addColorStop(.5, "#ff7a3d"); gr.addColorStop(1, "#c81e6e"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      // pitch lines
      x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 9; x.beginPath(); x.moveTo(0, h * .5); x.lineTo(w, h * .5); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, w * .32, 0, 7); x.stroke();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(w / 2, h / 2, 72, 0, 7); x.fill();
      x.fillStyle = "#c81e6e"; x.beginPath(); x.moveTo(w / 2 - 20, h / 2 - 34); x.lineTo(w / 2 + 38, h / 2); x.lineTo(w / 2 - 20, h / 2 + 34); x.fill();
      x.fillStyle = "#fff"; x.font = "900 84px Archivo, sans-serif"; x.fillText(Math.round(st.views).toLocaleString("en-US") + (st.views >= 30000 ? "+" : ""), 40, h - 122);
      x.font = "600 34px Archivo, sans-serif"; x.fillText("views", 44, h - 72);
      x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(0, h - 14, w, 14); x.fillStyle = "#fff"; x.fillRect(0, h - 14, w * st.views / 30000, 14);
      x.fillStyle = "#1b1420"; x.beginPath(); x.roundRect(w / 2 - 70, 26, 140, 40, 20); x.fill(); x.restore();
    });
    s.mesh.position.z = .105; g.add(s.mesh); s.redraw({ views: 30000 });
    const pink = mat("#ff2f6d"), hs = [];
    for (const [x, y, z, k, r] of [[1.12, .95, .45, .34, -.25], [-1.12, -.55, .5, .27, .3], [1.05, -.95, .7, .2, -.1]]) { const m = add(g, heartGeo(k), pink, [x, y, z], [0, 0, r]); m.userData.y = y; hs.push(m); }
    g.userData = { redraw: s.redraw, hearts: hs };
    return g;
  }

  function whistle() {
    const g = new T.Group(), body = mat("#e8302a", { roughness: .28 }), dark = mat("#2a0b08", { roughness: .8, clearcoat: 0 }), steel = metal("#e9edf2");
    const s = new T.Shape();
    s.moveTo(2.0, .8); s.lineTo(1.0, .8); s.lineTo(.62, .36); s.lineTo(.424, .678);
    s.absarc(0, 0, .8, 1.012, Math.PI * 2 + .39, false); s.lineTo(2.0, .3); s.closePath();
    const geo = new T.ExtrudeGeometry(s, { depth: .66, bevelSize: .07, bevelThickness: .07, bevelSegments: 6, curveSegments: 180 }); geo.translate(0, 0, -.33);
    add(g, geo, body);
    for (const z of [-1, 1]) { add(g, new T.TorusGeometry(.56, .045, 14, 60), steel, [0, 0, z * .4]); add(g, new T.CylinderGeometry(.5, .5, .04, 50), mat("#ffffff"), [0, 0, z * .4], [Math.PI / 2, 0, 0]); }
    add(g, slab(.05, .3, .5, .02, .01), dark, [2.07, .55, 0]);
    add(g, slab(.34, .64, .9, .08), mat("#1c1c22", { roughness: .7 }), [1.72, .55, 0]);
    add(g, new T.TorusGeometry(.2, .05, 14, 40), steel, [-.93, .28, 0], [Math.PI / 2 - .4, 0, 0]);
    const c = new T.CatmullRomCurve3([[-1.05, .3, 0], [-1.75, .1, .35], [-1.7, -.95, .5], [-.5, -1.35, .55], [.95, -1.1, .4], [1.7, -.55, -.3], [1.0, -.75, -.8], [-.7, -1.0, -.75], [-1.75, -.2, -.35]].map(p => new T.Vector3(...p)), true);
    add(g, new T.TubeGeometry(c, 160, .06, 12, true), mat("#1f5df0", { roughness: .7, clearcoat: .1 }));
    const box = new T.Group(); box.add(g); g.position.set(-.3, .22, 0); g.scale.setScalar(.95);
    return box;
  }

  function cap() {
    const g = new T.Group(), cloth = mat("#1d1430", { roughness: .62, clearcoat: .25 }), gold = mat("#ffc62b", { roughness: .4 });
    const b = add(g, slab(2.5, 2.5, .13, .1, .05), cloth, [0, .42, 0]); b.rotation.order = "YXZ"; b.rotation.set(Math.PI / 2, Math.PI / 4, 0);
    const pr = [[.98, .38], [.97, 0], [1.0, -.42], [.94, -.44], [.9, 0], [.9, .38]].map(p => new T.Vector2(...p));
    const m = cloth.clone(); m.side = T.DoubleSide; add(g, new T.LatheGeometry(pr, 64), m);
    add(g, new T.CylinderGeometry(1.015, 1.02, .1, 64, 1, true), gold, [0, -.34, 0]);
    add(g, new T.SphereGeometry(.12, 24, 16), gold, [0, .52, 0], [0, 0, 0]).scale.y = .6;
    const c = new T.CatmullRomCurve3([[0, .54, 0], [.5, .53, .32], [1.02, .52, .62], [1.13, .4, .7], [1.14, -.1, .72]].map(p => new T.Vector3(...p)));
    add(g, new T.TubeGeometry(c, 60, .035, 10), gold);
    add(g, new T.SphereGeometry(.1, 20, 14), gold, [1.14, -.14, .72]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; add(g, new T.CylinderGeometry(.022, .028, .55, 6), gold, [1.14 + Math.cos(a) * .065, -.45, .72 + Math.sin(a) * .065], [Math.sin(a) * .07, 0, -Math.cos(a) * -.07]); }
    const box = new T.Group(); box.add(g); g.position.y = .05; g.scale.setScalar(1.02);
    return box;
  }

  const LINES = ["$ python daily_brief.py", "fetching NewsAPI", "fetching OpenWeatherAPI", "asking Gemini for a summary", "sending notification", "done"];
  function laptop() {
    const g = new T.Group(), alu = new T.MeshPhysicalMaterial({ color: "#dfe4e8", metalness: .55, roughness: .36, clearcoat: .3 }), key = mat("#20262b", { roughness: .6, clearcoat: .1 });
    add(g, slab(3.1, 2.1, .13, .16, .04), alu, [0, -.8, .1], [-Math.PI / 2, 0, 0]);
    const kg = slab(.19, .17, .05, .035, .012), keys = new T.InstancedMesh(kg, key, 13 * 4), o = new T.Object3D(); let i = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { o.position.set((c - 6) * .215, -.72, -.55 + r * .2); o.rotation.x = -Math.PI / 2; o.updateMatrix(); keys.setMatrixAt(i++, o.matrix); }
    g.add(keys);
    add(g, slab(1.05, .6, .02, .06, .005), mat("#c9d0d5"), [0, -.735, .68], [-Math.PI / 2, 0, 0]);
    const lid = new T.Group(); lid.position.set(0, -.76, -.93); lid.rotation.x = -.26; g.add(lid);
    add(lid, slab(3.1, 2.1, .1, .16, .04), alu, [0, 1.05, 0]);
    const s = screen(2.92, 1.92, 1024, (x, w, h, st) => {
      x.save(); x.beginPath(); x.roundRect(0, 0, w, h, 34); x.clip(); x.fillStyle = "#0a2126"; x.fillRect(0, 0, w, h);
      ["#ff6b5e", "#ffc62b", "#42d07b"].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.arc(48 + k * 40, 46, 13, 0, 7); x.fill(); });
      x.font = "600 46px ui-monospace, Menlo, monospace"; let left = st.chars;
      LINES.forEach((l, k) => { if (left <= 0) return; const t = l.slice(0, left); left -= l.length; x.fillStyle = k === 0 ? "#fff" : k === 5 ? "#ffc62b" : "#6ff0c0"; x.fillText(t + (left <= 0 ? "▌" : ""), 48, 150 + k * 82); });
      x.restore();
    });
    s.mesh.position.set(0, 1.05, .056); lid.add(s.mesh); s.redraw({ chars: 999 });
    const box = new T.Group(); box.add(g); g.position.y = -.05; box.userData = { redraw: s.redraw, total: LINES.join("").length };
    return box;
  }

  // small drifting pieces for each scene
  const bits = {
    home: () => new T.IcosahedronGeometry(.07, 2),
    headset: () => new T.TorusGeometry(.1, .025, 10, 28),
    ball: () => new T.CapsuleGeometry(.022, .26, 4, 8),
    phone: () => heartGeo(.1),
    whistle: () => new T.ConeGeometry(.09, .2, 24),
    cap: () => new T.BoxGeometry(.13, .17, .012),
    laptop: () => slab(.15, .15, .06, .035, .012),
  };
  return { build: { ball, headset, phone, whistle, cap, laptop }, bits, mat };
})();

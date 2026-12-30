(() => {
  const S = window.SITE, scenes = S.scenes, $ = s => document.querySelector(s), root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let cur = 0, open = false;

  /* ---------- page furniture ---------- */
  const badge = (j, sc) => `<span class="badge ${j.mono.length > 2 ? "l3" : ""}" style="--b:${sc.ink === "#ffffff" ? sc.color : sc.deep};--bi:${sc.ink}">${j.logo ? `<img src="${esc(j.logo)}" alt="">` : esc(j.mono)}</span>`;
  const links = [["LinkedIn", S.linkedin], ["GitHub", S.github]].filter(l => l[1]);
  $("#brand").textContent = S.name;
  $("#mail").href = "mailto:" + S.email;
  links.forEach(([t, u]) => $("#mail").insertAdjacentHTML("beforebegin", `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`));
  $("#rail").innerHTML = scenes.map((s, i) => `<button type="button" data-i="${i}" data-label="${esc(s.label)}" aria-label="${esc(s.label)}">${badge(s.jobs ? s.jobs[0] : { mono: "MM" }, s)}</button>`).join("");
  $("#rail").onclick = e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); };
  if (S.photo) { const p = $("#photo"); p.onload = () => { p.hidden = false; hasPhoto = true; }; p.src = S.photo; p.alt = S.name; }
  let hasPhoto = false;

  /* ---------- plain resume ---------- */
  const entry = j => `<div class="entry"><h3>${esc(j.org)}${j.place ? ", " + esc(j.place) : ""}</h3><p class="meta">${esc([j.role, j.dates].filter(Boolean).join(", "))}</p><ul>${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>`;
  const by = id => scenes.find(s => s.id === id), school = by("stlawrence"), proj = by("projects");
  const start = j => Date.parse("1 " + j.dates.split(" – ")[0]);
  const work = scenes.filter(s => s.jobs && s !== school && s !== proj).flatMap(s => s.jobs).sort((a, b) => start(b) - start(a));
  $("#resumeBody").innerHTML = `<h1 id="resumeName">${esc(S.name)}</h1><p>${esc(S.tagline)}</p><p class="meta">${esc(S.location)}, <a href="mailto:${S.email}">${esc(S.email)}</a>${links.map(([t, u]) => `, <a href="${esc(u)}">${t}</a>`).join("")}</p>
    <h2>Experience</h2>${work.map(entry).join("")}<h2>Education</h2>${school.jobs.map(entry).join("")}<h2>Projects</h2>${proj.jobs.map(entry).join("")}
    <h2>Technical skills</h2>${Object.entries(proj.skills).map(([k, v]) => `<p><strong>${k}:</strong> ${v.map(esc).join(", ")}</p>`).join("")}`;
  $("#openResume").onclick = () => { $("#resume").showModal(); $("#resume").scrollTop = 0; };
  $("#closeResume").onclick = () => $("#resume").close();
  $("#printResume").onclick = () => print();
  $("#resume").onclick = e => { if (e.target.id === "resume") e.target.close(); };

  /* ---------- giant word, fitted with the font's width axis ---------- */
  function fit(el) {
    const n = el.children.length, W = innerWidth * .95, maxH = innerHeight * (innerWidth > innerHeight ? .78 : .5);
    const width = st => { el.style.fontStretch = st + "%"; el.style.fontSize = "100px"; let w = 0; for (const c of el.children) w += c.offsetWidth; return w / 100; };
    let lo = 62, hi = 125;
    if (width(62) * maxH < W) { for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; width(m) * maxH < W ? lo = m : hi = m; } }
    el.style.fontSize = Math.min(maxH, W / width(lo)) + "px";
  }
  function setWord(s) {
    const box = $("#words"); box.querySelectorAll(".word").forEach(w => { if (w.classList.contains("out")) return w.remove(); w.classList.add("out"); setTimeout(() => w.remove(), 600); });
    const w = document.createElement("div"); w.className = "word"; w.style.setProperty("--wink", s.ink === "#ffffff" ? "#fff" : "#fff7dc");
    w.innerHTML = [...s.word].map((c, i) => `<span style="--i:${i}">${c}</span>`).join(""); box.append(w); fit(w);
  }

  /* ---------- scenes ---------- */
  function render() {
    const s = scenes[cur];
    for (const [k, v] of [["--color", s.color], ["--deep", s.deep], ["--ink", s.ink], ["--panelink", s.ink === "#ffffff" ? s.deep : "#8a4b00"]]) root.style.setProperty(k, v);
    $("meta[name=theme-color]").content = s.color;
    const b = document.createElement("div"); b.style.background = `radial-gradient(120% 95% at 50% 42%, ${s.color} 35%, ${s.deep} 115%)`;
    $("#backdrop").append(b); while ($("#backdrop").children.length > 2) $("#backdrop").firstChild.remove();
    setWord(s);
    $("#caption").innerHTML = s.jobs
      ? `<div><h2>${esc(s.title)}</h2><p>${esc(s.role)}${s.dates ? "<br>" + esc(s.dates) : ""}</p><button type="button" class="go">${s.id === "projects" ? "See the projects" : "See the full story"}</button></div>`
      : `<div><h1>${esc(S.name)}</h1><p>${esc(S.tagline)}</p><button type="button" class="go">Start the tour</button></div>`;
    $("#caption .go").onclick = () => s.jobs ? openPanel() : go(1);
    document.querySelectorAll("#rail button").forEach((b, i) => b.setAttribute("aria-current", i === cur));
    $("#photo").classList.toggle("away", cur !== 0);
    document.title = cur ? `${s.label} | ${S.name}` : S.name;
    resetPlay(); setBits(s);
  }
  function go(i) { i = Math.max(0, Math.min(scenes.length - 1, i)); if (i === cur) return; cur = i; render(); history.replaceState(null, "", cur ? "#" + scenes[cur].id : location.pathname + location.search); }

  function fillPanel() {
    const s = scenes[cur], nx = scenes[cur + 1];
    $("#panelBody").innerHTML = s.jobs.map((j, i) => `<section class="job">${badge(j, s)}<h2 ${i ? "" : 'id="panelTitle"'}>${esc(j.org)}</h2><p class="role">${esc(j.role)}</p>${j.dates || j.place ? `<p class="when">${esc([j.dates, j.place].filter(Boolean).join(", "))}</p>` : ""}
      ${j.stats ? `<div class="stats">${j.stats.map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>` : ""}
      ${j.story && j.story.length ? `<div class="story">${j.story.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
      <ul class="points">${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>${j.tools ? `<ul class="chips">${j.tools.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</section>`).join("")
      + (s.skills ? `<section class="skills">${Object.entries(s.skills).map(([k, v]) => `<h3>${k}</h3><ul class="chips">${v.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}</section>` : "")
      + `<button type="button" class="next">${nx ? "Next: " + esc(nx.label) : "Back to the start"}</button>`;
    $(".next").onclick = () => { if (nx) { go(cur + 1); fillPanel(); $("#panelBody").focus(); } else { closePanel(); go(0); } };
    $("#panelBody").scrollTop = 0; $("#hint").textContent = s.tap;
  }
  function openPanel() {
    if (open || !scenes[cur].jobs) return; open = true; fillPanel();
    document.body.classList.add("open"); $("#panel").inert = false; ["#top", "#caption", "#rail"].forEach(q => $(q).inert = true); $("#panelBody").focus({ preventScroll: true }); resetPlay();
  }
  function closePanel() {
    if (!open) return; open = false; document.body.classList.remove("open"); $("#panel").inert = true; ["#top", "#caption", "#rail"].forEach(q => $(q).inert = false); resetPlay();
    setTimeout(() => { if (!open) $("#caption .go")?.focus({ preventScroll: true }); }, 360);
  }
  $("#closePanel").onclick = closePanel;
  $("#brand").onclick = () => { closePanel(); go(0); };

  /* ---------- 3D ---------- */
  const T = THREE, D = {}, kinds = ["ball", "headset", "phone", "whistle", "cap", "laptop"];
  let gl, scene, cam, bitsMesh, bitsData = [], vw = 6, vh = 6;
  const base = { ball: [.2, 0, .15], headset: [.12, -.5, .06], phone: [.05, -.38, .1], whistle: [.18, -.42, .22], cap: [.5, -.3, -.12], laptop: [.24, -.5, 0] };
  // opening scene: [x, y] as a share of the view, size, depth
  const wide = { ball: [0, -.02, 1, 0], headset: [-.26, .2, .5, .4], phone: [.25, .17, .47, .3], whistle: [-.21, -.2, .42, 1], cap: [.2, -.21, .5, .9], laptop: [.385, -.06, .4, -.3] };
  const tall = { ball: [0, -.055, .56, 0], headset: [-.27, .245, .46, .3], phone: [.29, .24, .4, .2], whistle: [-.29, -.02, .34, .8], cap: [.29, -.05, .4, .7], laptop: [.01, .3, .36, -.6] };
  try { gl = new T.WebGLRenderer({ canvas: $("#gl"), alpha: true, antialias: true }); } catch (e) { console.warn("No WebGL, showing the site without 3D objects"); }

  function init3D() {
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, .1, 60); cam.position.z = 11;
    // softbox studio used only for reflections
    const room = new T.Scene(), lamp = (c, k, p, s) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(...p); room.add(m); };
    room.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: "#8a8f9c", side: T.BackSide })));
    lamp("#fff", 9, [0, 12, 3], [12, .3, 8]); lamp("#fff", 6, [-13, 3, 5], [.3, 10, 6]); lamp("#fff", 3.5, [13, 0, 3], [.3, 9, 4]); lamp("#333843", .4, [0, -13, 0], [26, .3, 26]);
    const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .03).texture; scene.environmentIntensity = .75;
    const key = new T.DirectionalLight("#fff", 2.1); key.position.set(-4, 6, 6); scene.add(key);
    for (const k of kinds) { const g = OBJECTS.build[k](); scene.add(g); D[k] = { g, x: 0, y: 14, z: 0, s: .3, vx: 0, vy: 0, vz: 0, vs: 0, sx: 0, sy: 0, wx: 0, wy: 0 }; }
    size(); requestAnimationFrame(tick);
  }
  function size() {
    if (!gl) return; const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); vh = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360); vw = vh * cam.aspect;
  }
  const portrait = () => innerWidth <= 820 || innerWidth <= innerHeight;
  let rz; addEventListener("resize", () => { size(); clearTimeout(rz); rz = setTimeout(() => { const w = $(".word:not(.out)"); if (w) fit(w); }, 80); });

  function setBits(s) {
    if (!gl) return; if (bitsMesh) { scene.remove(bitsMesh); bitsMesh.geometry.dispose(); bitsMesh.material.dispose(); }
    const N = portrait() ? 26 : 46, c = { home: "#ffffff", headset: "#ffc62b", ball: "#ffffff", phone: "#ffd6e6", whistle: "#ff6a1f", cap: "#ffc62b", laptop: "#7df0cf" }[s.object];
    bitsMesh = new T.InstancedMesh(OBJECTS.bits[s.object](), OBJECTS.mat(c), N); bitsMesh.frustumCulled = false;
    bitsData = Array.from({ length: N }, () => ({ x: Math.random() - .5, y: Math.random() - .5, z: -3 + Math.random() * 5.5, v: .25 + Math.random() * .5, r: Math.random() * 6, w: (Math.random() - .5) * 2, k: .5 + Math.random() })); scene.add(bitsMesh);
  }

  /* ---------- tap toys ---------- */
  let play = {}, audio;
  function resetPlay() { play = { y: 0, vy: 0, on: false, n: 0, t: 9, flip: 0 }; if (D.phone) { D.phone.g.userData.redraw({ views: 30000 }); D.laptop.g.userData.redraw({ chars: 999 }); } }
  function sound(kind) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const t = audio.currentTime, out = audio.createGain(); out.connect(audio.destination);
      const osc = (f, a, b, type = "sine") => { const o = audio.createOscillator(); o.type = type; o.frequency.value = f; o.connect(out); o.start(t + a); o.stop(t + b); return o; };
      if (kind === "whistle") { out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.06, t + .02); out.gain.setValueAtTime(.06, t + .4); out.gain.linearRampToValueAtTime(0, t + .5); const lfo = audio.createOscillator(), d = audio.createGain(); lfo.frequency.value = 38; d.gain.value = 130; lfo.connect(d); for (const f of [2350, 2520]) d.connect(osc(f, 0, .5).frequency); lfo.start(t); lfo.stop(t + .5); }
      if (kind === "dial") { out.gain.value = .035; [[697, 1209], [770, 1336], [852, 1477], [941, 1336]].forEach((p, i) => p.forEach(f => osc(f, i * .13, i * .13 + .09))); }
      if (kind === "kick") { out.gain.setValueAtTime(.22, t); out.gain.exponentialRampToValueAtTime(.001, t + .13); osc(150, 0, .14).frequency.exponentialRampToValueAtTime(55, t + .12); }
    } catch (e) { }
  }
  const hint = t => $("#hint").textContent = t;
  function tapObject(k) {
    if (k === "ball") {
      if (play.on && play.y > vh * .32) return; play.on = true; play.n++; play.vy = 5.6; D.ball.wx -= 5; D.ball.wy += (Math.random() - .5) * 6; hint(play.n + (play.n === 1 ? " touch" : " touches")); return sound("kick");
    }
    play.t = 0;
    if (k === "whistle") sound("whistle");
    if (k === "headset") sound("dial");
    if (k === "cap" && !play.on) { play.on = true; play.vy = 7; play.flip = 0; }
  }
  function toys(k, dt) {
    const o = { y: 0, rx: 0, rz: 0 }; play.t += dt;
    if (k === "ball" && play.on) {
      play.vy -= 9.5 * dt; play.y += play.vy * dt; if (play.y < -vh * .3) { const best = Math.max(play.n, +(localStorage.getItem("touches") || 0)); try { localStorage.setItem("touches", best); } catch (e) { } hint(`${play.n} ${play.n === 1 ? "touch" : "touches"}. Best: ${best}. Go again`); play.on = false; play.n = 0; }
    } else if (k === "ball") play.y += (0 - play.y) * Math.min(1, dt * 5);
    if (k === "cap" && play.on) { play.vy -= 11 * dt; play.y += play.vy * dt; play.flip += dt * 9.87; if (play.y <= 0) { play.y = 0; play.on = false; play.flip = 0; } o.rx = -play.flip; }
    if ((k === "whistle" || k === "headset") && play.t < .55) o.rz = Math.sin(play.t * 70) * .07 * (1 - play.t / .55);
    if (k === "phone" && play.t < 1.7) D.phone.g.userData.redraw({ views: 30000 * Math.min(1, 1 - Math.pow(1 - Math.min(1, play.t / 1.5), 3)) });
    if (k === "laptop" && play.t < 4) D.laptop.g.userData.redraw({ chars: Math.floor(play.t * 34) + 1 });
    o.y = play.y; return o;
  }

  /* ---------- loop ---------- */
  const mouse = { x: 0, y: 0 }, dummy = new T.Object3D(); let last = 0, time = 0;
  function target(k, i) {
    const p = portrait(), fitS = Math.min(1.12, vw / 3.5), home = scenes[cur].object === "home";
    if (home) { const c = (p ? tall : wide)[k], m = p ? Math.min(1, vw / 3.1) : Math.min(1.05, vw / 8); let [x, y, s, z] = c; if (hasPhoto && k === "ball") { x = p ? .3 : -.1; y = -.3; s = .42; z = 1.2; if (p) y = -.02; } return [x * vw, y * vh, z, s * m]; }
    const my = scenes.findIndex(s => s.object === k), d = my - cur;
    if (d) return [Math.sign(d) * (vw * .5 + 3.5), -.4 * Math.sign(d), -1, .7];
    if (open) return p ? [0, vh * .29, 0, Math.min(.62, vw / 4)] : [-vw * .25, 0, 0, Math.min(1, vw / 7.5)];
    return p ? [0, vh * .1, 0, fitS * .98] : [0, 0, 0, fitS];
  }
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; if (document.hidden) return; time += dt;
    const active = scenes[cur].object, st = 46, damp = 10.5;
    kinds.forEach((k, i) => {
      const o = D[k], t = target(k, i);
      ["x", "y", "z", "s"].forEach((a, n) => { if (calm) { o[a] = t[n]; return; } const v = "v" + a; o[v] += ((t[n] - o[a]) * st - o[v] * damp) * dt; o[a] += o[v] * dt; });
      const on = k === active, f = on ? toys(k, dt) : { y: 0, rx: 0, rz: 0 }, b = base[k], w = calm ? 0 : 1;
      const keep = k === "ball" ? 1 : Math.exp(-dt * (dragging ? 0 : 1.6)); // the ball keeps its spin, the rest ease back
      o.wx *= Math.exp(-dt * 1.8); o.wy *= Math.exp(-dt * 1.8); o.sx = (o.sx + o.wx * dt) * keep; o.sy = (o.sy + o.wy * dt + (k === "ball" ? dt * .25 * w : 0)) * keep;
      o.g.position.set(o.x, o.y + f.y + Math.sin(time * 1.1 + i * 1.7) * .06 * w, o.z);
      o.g.rotation.set(b[0] + o.sx + f.rx + mouse.y * .22 + Math.sin(time * .8 + i) * .04 * w, b[1] + o.sy + mouse.x * .45 - o.vx * .06 * w, b[2] + f.rz - o.vx * .02 * w + Math.sin(time * .7 + i * 2) * .04 * w);
      o.g.scale.setScalar(Math.max(.01, o.s)); o.g.visible = Math.abs(o.x) < vw * .5 + 3;
    });
    D.phone.g.userData.hearts.forEach((h, i) => { h.position.y = h.userData.y + Math.sin(time * 1.6 + i * 2) * .07 * (calm ? 0 : 1); const p = active === "phone" && play.t < 1 ? Math.sin(Math.min(1, play.t * 1.4) * Math.PI) * .7 : 0; h.scale.setScalar(1 + p); });
    if (bitsMesh) {
      const up = active === "phone" || active === "laptop" ? 1 : -1;
      bitsData.forEach((b, i) => {
        if (!calm) { b.y += up * b.v * dt * .13; b.r += b.w * dt; if (b.y < -.6) b.y = .6; if (b.y > .6) b.y = -.6; }
        const sp = 1 - b.z / cam.position.z; dummy.position.set(b.x * vw * 1.15 * sp + mouse.x * b.z * .06, b.y * vh * sp, b.z);
        active === "ball" ? dummy.rotation.set(0, 0, .35) : dummy.rotation.set(b.r, b.r * .7, b.r * .4);
        const px = dummy.position.x / (vw * sp) + .5, py = .5 - dummy.position.y / (vh * sp), clear = portrait() ? py > .62 : px < .36 && py > .66;
        b.q = (b.q ?? 1) + ((clear ? 0 : 1) - (b.q ?? 1)) * Math.min(1, dt * 6); dummy.scale.setScalar(Math.max(.001, b.k * b.q)); // keep clear of the caption dummy.updateMatrix(); bitsMesh.setMatrixAt(i, dummy.matrix);
      }); bitsMesh.instanceMatrix.needsUpdate = true;
    }
    gl.render(scene, cam);
  }

  /* ---------- input ---------- */
  function hit(x, y) { // which object is under the pointer
    if (!gl) return null; let best = null, bz = -99; const v = new T.Vector3();
    for (const k of kinds) { const o = D[k]; if (!o.g.visible) continue; v.copy(o.g.position).project(cam); const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight, r = 1.45 * o.s * innerHeight / vh; if (Math.hypot(px - x, py - y) < r && o.z > bz) { best = k; bz = o.z; } }
    return best;
  }
  const stage = $("#stage"); let down = null, dragging = false;
  stage.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, k: hit(e.clientX, e.clientY), touch: e.pointerType === "touch", far: 0 };
    if (open && down.k === "ball" && scenes[cur].object === "ball") { tapObject("ball"); down.used = true; } });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "touch" && !calm) { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }
    if (!down) { stage.style.cursor = hit(e.clientX, e.clientY) && !e.target.closest?.("#panel") ? "pointer" : ""; return; }
    down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (down.k && !down.touch && down.far > 6) { dragging = true; stage.style.cursor = "grabbing"; const o = D[down.k]; o.sy += (e.clientX - down.lx) * .01; o.sx += (e.clientY - down.ly) * .01; o.wy = (e.clientX - down.lx) * .25; o.wx = (e.clientY - down.ly) * .25; }
    down.lx = e.clientX; down.ly = e.clientY;
  });
  const end = e => {
    if (!down) return; const d = down; down = null; dragging = false; if (e.type === "pointercancel" || d.used) return;
    if (d.far < 8) { if (!d.k) return; if (scenes[cur].object === "home") go(scenes.findIndex(s => s.object === d.k)); else if (open) tapObject(d.k); else openPanel(); return; }
    const dx = e.clientX - d.x, dy = e.clientY - d.y; if ((d.touch || !d.k) && !open && Math.max(Math.abs(dx), Math.abs(dy)) > 45) go(cur + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1));
  };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  let lock = 0; stage.addEventListener("wheel", e => { if (open) return; const n = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (n < lock) return; if (Math.abs(d) < 12) return; lock = n + 950; go(cur + Math.sign(d)); }, { passive: true });
  addEventListener("keydown", e => {
    if ($("#resume").open) return;
    if (e.key === "Escape") return closePanel();
    if (open) {
      if (e.key === "Tab") { const f = [...$("#panel").querySelectorAll("button,a")], a = document.activeElement; if (e.shiftKey && (a === f[0] || a === $("#panelBody"))) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
      return;
    }
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) go(cur + 1); if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(cur - 1);
  });
  const fromHash = () => { const i = scenes.findIndex(s => "#" + s.id === location.hash); return i < 0 ? 0 : i; };
  addEventListener("hashchange", () => { closePanel(); go(fromHash()); });

  document.fonts.load("900 100px Archivo").catch(() => { }).finally(() => { cur = fromHash(); if (gl) init3D(); render(); });
})();

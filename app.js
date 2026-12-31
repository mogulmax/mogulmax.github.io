(() => {
  const S = window.SITE, scenes = S.scenes, $ = s => document.querySelector(s), root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let cur = 0, open = false;

  /* ---------- visitor counts (GoatCounter; does nothing if it is blocked) ---------- */
  const seen = new Set();
  const count = (path, title) => { if (seen.has(path) || !window.goatcounter || !window.goatcounter.count) return; seen.add(path); window.goatcounter.count({ path, title, event: true }); };
  addEventListener("click", e => {
    const a = e.target.closest("a,button"); if (!a) return;
    if (a.id === "openResume") count("resume", "Opened the résumé");
    else if (a.id === "printResume") count("resume-print", "Printed or saved the résumé");
    else if (a.protocol === "mailto:") count("email", "Clicked email");
    else if (a.href && a.href === S.linkedin) count("linkedin", "Clicked LinkedIn");
  }, true);
  let reading; const readStory = () => { clearTimeout(reading); const s = scenes[cur]; if (open) reading = setTimeout(() => count("story-" + s.id, "Read story: " + s.label), 2000); };

  /* ---------- page furniture ---------- */
  const badge = (j, sc) => `<span class="badge ${j.mono.length > 2 ? "l3" : ""}" style="--b:${sc.ink === "#ffffff" ? sc.color : sc.deep};--bi:${sc.ink}">${j.logo ? `<img src="${esc(j.logo)}" alt="">` : esc(j.mono)}</span>`;
  const links = [["LinkedIn", S.linkedin], ["GitHub", S.github]].filter(l => l[1]);
  $("#brand").textContent = S.name;
  $("#mail").href = "mailto:" + S.email;
  links.forEach(([t, u]) => $("#mail").insertAdjacentHTML("beforebegin", `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`));
  $("#rail").innerHTML = scenes.map((s, i) => `<button type="button" data-i="${i}" data-label="${esc(s.label)}" aria-label="${esc(s.label)}">${badge(s.jobs ? s.jobs[0] : { mono: "MM" }, s)}</button>`).join("");
  $("#rail").onclick = e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); };
  if (S.photo) { const p = $("#photo"); p.onload = () => { p.hidden = false; }; document.body.classList.add("has-photo"); p.src = S.photo; p.alt = S.name; }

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
      ? `<div><h2>${esc(s.title)}</h2><p>${esc(s.role)}${s.dates ? "<br>" + esc(s.dates) : ""}</p><button type="button" class="cue">Scroll for ${s.id === "projects" ? "the projects" : "the story"}</button></div>`
      : `<div><h1>${esc(S.name)}</h1><p>${esc(S.tagline)}</p><button type="button" class="cue">Scroll to explore</button></div>`;
    $("#caption .cue").onclick = () => s.jobs ? toStory() : go(1);
    document.querySelectorAll("#rail button").forEach((b, i) => b.setAttribute("aria-current", i === cur));
    $("#photo").classList.toggle("away", cur !== 0);
    document.title = cur ? `${s.label} | ${S.name}` : S.name;
    document.body.classList.toggle("home", cur === 0); layout();
  }
  /* ---------- one continuous scroll: a full-screen scene, then its story, then the next scene ---------- */
  const track = $("#track");
  track.innerHTML = scenes.map(s => `<section class="hero" aria-label="${esc(s.label)}"></section>` + (s.jobs ? `<section class="story-wrap" style="--panelink:${s.ink === "#ffffff" ? s.deep : "#8a4b00"}"><div class="card">${s.jobs.map((j, n) => `<article class="job">${j.photos ? `<div class="photos">${j.photos.map(([f, d]) => `<img src="${esc(f)}" alt="${esc(d)}">`).join("")}</div>` : ""}${n ? badge(j, s) : ""}<h2>${esc(j.org)}</h2><p class="role">${esc(j.role)}</p>${j.dates || j.place ? `<p class="when">${esc([j.dates, j.place].filter(Boolean).join(", "))}</p>` : ""}
      ${j.stats ? `<div class="stats">${j.stats.map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>` : ""}
      ${j.story && j.story.length ? `<div class="story">${j.story.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
      <ul class="points">${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>${j.tools ? `<ul class="chips">${j.tools.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</article>`).join("")}
      ${s.skills ? `<div class="skills">${Object.entries(s.skills).map(([k, v]) => `<h3>${k}</h3><ul class="chips">${v.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}</div>` : ""}</div></section>` : "")).join("");
  const heroes = [...track.querySelectorAll(".hero")], stories = scenes.map((s, i) => s.jobs ? heroes[i].nextElementSibling : null);
  const topOf = el => el.getBoundingClientRect().top + scrollY;
  function go(i) { i = Math.max(0, Math.min(scenes.length - 1, i)); scrollTo({ top: topOf(heroes[i]), behavior: "instant" }); sync(); }
  function toStory() { const el = stories[cur]; if (el) scrollTo({ top: topOf(el) - (portrait() ? innerHeight * .42 : 0), behavior: calm ? "instant" : "smooth" }); }
  function sync() { // the scroll position decides which scene shows, and whether its story is open
    let i = 0; heroes.forEach((h, n) => { if (h.getBoundingClientRect().top < innerHeight * .5) i = n; });
    const st = stories[i], o = !!st && st.getBoundingClientRect().top < innerHeight * .7;
    if (i !== cur || o !== open) setTimeout(readStory);
    if (i !== cur) { cur = i; open = o; document.body.classList.toggle("open", o); render(); history.replaceState(null, "", cur ? "#" + scenes[cur].id : location.pathname + location.search); }
    else if (o !== open) { open = o; document.body.classList.toggle("open", o); layout(); }
  }
  let queued = false; addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; sync(); }); } }, { passive: true });
  $("#brand").onclick = () => go(0);

  /* ---------- the big logos: scattered on the opening scene, then one per scene ---------- */
  const portrait = () => innerWidth <= 820 || innerWidth <= innerHeight;
  const shown = scenes.filter(s => s.jobs);
  $("#tiles").innerHTML = shown.map(s => { const j = s.jobs[0]; return `<button type="button" class="tile" data-id="${s.id}" aria-label="${esc(s.label)}" style="--b:${s.deep}">${j.logo ? `<img src="${esc(j.logo)}" alt="" draggable="false">` : `<span>${esc(j.mono)}</span>`}</button>`; }).join("");
  const tiles = [...$("#tiles").children];
  // opening scene: [across, down, tilt], as shares of the screen
  const wide = [[.17, .19, -8], [.335, .68, 6], [.69, .17, 7], [.655, .7, -6], [.86, .68, 8], [.905, .22, -6]];
  const tall = [[.2, .175, -7], [.51, .225, 5], [.81, .17, 8], [.2, .55, 6], [.5, .595, -5], [.8, .55, 7]];
  // the same, leaving room for the photo in the middle
  const wideP = [[.17, .19, -8], [.265, .64, 6], [.69, .17, 7], [.755, .62, -6], [.895, .74, 8], [.905, .22, -6]];
  const tallP = [[.19, .15, -7], [.5, .145, 5], [.81, .15, 7], [.2, .262, 6], [.5, .257, -5], [.8, .262, -6]];
  function layout() {
    const p = portrait(), W = innerWidth, H = innerHeight, size = p ? Math.min(W * .6, H * .32) : Math.min(H * .46, W * .32);
    $("#tiles").style.setProperty("--size", size + "px");
    tiles.forEach((t, n) => {
      const i = scenes.indexOf(shown[n]), home = cur === 0, on = i === cur;
      let [x, y, a] = (S.photo ? (p ? tallP : wideP) : (p ? tall : wide))[n % 6], k = p ? (S.photo ? Math.min(.34, H * .092 / size) : .5) : .43;
      if (!home) { a = 0; [x, y, k] = on ? (open ? (p ? [.5, .255, .72] : [.25, .56, .82]) : (p ? [.5, .435, 1] : [.5, .56, .86])) : [.5, i < cur ? .2 : .6, .6]; }
      t.style.transform = `translate(${x * W - size / 2}px, ${y * H - size / 2}px) rotate(${a}deg) scale(${k})`;
      t.classList.toggle("off", !home && !on); t.tabIndex = home ? 0 : -1;
    });
  }
  $("#tiles").onclick = e => { const t = e.target.closest(".tile"); if (t) cur ? toStory() : go(scenes.findIndex(s => s.id === t.dataset.id)); };
  let rz; addEventListener("resize", () => { layout(); clearTimeout(rz); rz = setTimeout(() => { const w = $(".word:not(.out)"); if (w) fit(w); sync(); }, 80); });

  /* ---------- input ---------- */
  let down = null;
  addEventListener("touchstart", e => { down = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  addEventListener("touchend", e => { if (!down || $("#resume").open) return; const dx = e.changedTouches[0].clientX - down[0], dy = e.changedTouches[0].clientY - down[1]; down = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  addEventListener("keydown", e => { if ($("#resume").open) return; if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(open ? cur : cur - 1); });
  const fromHash = () => { const i = scenes.findIndex(s => "#" + s.id === location.hash); return i < 0 ? 0 : i; };
  addEventListener("hashchange", () => go(fromHash()));
  history.scrollRestoration = "manual";

  document.fonts.load("900 100px Archivo").catch(() => { }).finally(() => { cur = fromHash(); render(); if (cur) go(cur); else sync(); });
})();

{
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get: () => { try { return localStorage.getItem("ink"); } catch { return null; } },
                  set: v => { try { localStorage.setItem("ink", v); } catch {} } };

  // White text sits on the ink color, so light inks are deepened until it is readable.
  const readable = hex => {
    let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const lum = () => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    while (1.05 / (lum() + .05) < 4.6) c = c.map(v => v * .97);
    return `rgb(${c.map(Math.round).join(" ")})`;
  };
  const setInk = name => {
    const ink = INKS.find(i => i[0] === name) || INKS[0];
    document.documentElement.style.setProperty("--ink", readable(ink[2]));
    document.querySelectorAll(".inks button").forEach(b => b.setAttribute("aria-pressed", b.dataset.ink === ink[0]));
  };
  const inks = $("#inks");
  if (inks) {
    // Each swatch is a cotton-swab stroke: one wide pass, a darker second pass, and a pooled edge.
    inks.innerHTML = INKS.map(([n, maker, c, kind]) => `<button type="button" data-ink="${n}">
      <svg viewBox="0 0 180 120" aria-hidden="true" fill="${c}">
        <path opacity=".72" d="M8 20C40 10 120 15 172 11c5 14 1 30 4 47 1 17-3 32-1 47-46 6-110 0-163 5C5 92 10 74 7 58 9 44 4 32 8 20Z"/>
        <path opacity=".6" d="M9 62c44-6 110 2 166-5 2 17-2 33 0 48-46 6-110 0-163 5C6 94 10 78 9 62Z"/>
        <path opacity=".5" d="M160 12l12-1c5 14 1 30 4 47 1 17-3 32-1 47l-13 1c5-30-4-62-2-94Z"/>
      </svg><b>${n}</b><span>${maker}, ${kind}</span></button>`).join("");
    inks.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b) { setInk(b.dataset.ink); store.set(b.dataset.ink); }
    });
  }
  setInk(store.get());

  // Accounts and photo from config.js
  const local = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  document.querySelectorAll("[data-link]").forEach(a => {
    const key = a.dataset.link, url = SITE[key];
    if (url) { a.href = url; a.hidden = false; }
    else if (local) { a.hidden = false; a.classList.add("todo"); a.textContent += " (add link)"; a.title = "Set this in assets/config.js"; }
  });
  const photo = $("#photo");
  if (photo && SITE.photo) { photo.src = SITE.photo; photo.hidden = false; }

  // Hero: a least-squares line that refits as points are added
  const svg = $("#fit");
  if (svg) {
    const START = [[.7,2.1],[1.3,1.5],[1.9,2.9],[2.5,2.2],[3.1,3.7],[3.6,2.7],[4.3,3.5],[4.9,4.8],[5.4,3.9],[6.1,5.2],[6.6,4.4],[7.3,5.9],[7.9,5.1],[8.5,6.3]];
    let pts = START.map(p => [...p]), shown = null, raf = 0, g;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const ols = () => {
      const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
      let sxx = 0, sxy = 0, syy = 0;
      for (const [x, y] of pts) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }
      const b = sxy / sxx, a = my - b * mx, sse = Math.max(0, syy - b * sxy);
      return { a, b, n, r2: 1 - sse / syy, se: Math.sqrt(sse / (n - 2) / sxx) };
    };
    const draw = ({ a, b, t }) => {
      const W = svg.clientWidth, H = svg.clientHeight, small = W < 520;
      const L = 14, R = W - (small ? 56 : 110), T = small ? 70 : 90, B = H - 22;
      g = { X: x => L + x / 10 * (R - L), Y: y => B - y / 8 * (B - T), L, R, T, B };
      const x0 = .2, x1 = x0 + (9.7 - x0) * t, N = 40;
      const px = x => g.X(x), py = x => g.Y(a + b * x);
      // slightly uneven stroke width, as a flexing nib leaves
      const up = [], down = [];
      for (let i = 0; i <= N; i++) {
        const x = x0 + (x1 - x0) * i / N, w = 1.5 + 1.1 * Math.sin(x * .9) ** 2;
        up.push(`${px(x)},${py(x) - w}`); down.unshift(`${px(x)},${py(x) + w}`);
      }
      const resid = pts.filter(p => p[0] <= x1).map(([x, y]) => `M${px(x)} ${g.Y(y)}V${py(x)}`).join("");
      svg.innerHTML = `
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3dc9d"/><stop offset=".5" stop-color="#d3aa50"/><stop offset="1" stop-color="#94692a"/></linearGradient>
          <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".12"/><stop offset=".2" stop-color="#fff" stop-opacity=".5"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
        </defs>
        <path d="M${L} ${T - 20}V${B}H${R + 20}" fill="none" stroke="#171b20" stroke-width="1.25"/>
        <text x="${L + 10}" y="${T - 10}" font-size="15" fill="#535c66">y</text><text x="${R + 10}" y="${B - 9}" font-size="15" fill="#535c66">x</text>
        <path d="${resid}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 3" opacity=".65"/>
        ${pts.map(([x, y]) => `<circle cx="${px(x)}" cy="${g.Y(y)}" r="5" fill="#fff" stroke="var(--ink)" stroke-width="2"/>`).join("")}
        <polygon points="${up.concat(down).join(" ")}" fill="var(--ink)"/>
        <g class="pen" transform="translate(${px(x1)} ${py(x1)}) rotate(-52) scale(${small ? .62 : .95})">
          <path d="M0 0C26-3 54-24 92-25L122-19V19L92 25C54 24 26 3 0 0Z" fill="url(#gold)"/>
          <path d="M34 0C52-3 70-14 96-15V15C70 14 52 3 34 0Z" fill="#f7efdb" opacity=".75"/>
          <path d="M3 0H66" stroke="#4d3510" stroke-width="1.2"/><circle cx="69" r="4.2" fill="#4d3510"/>
          <g fill="var(--ink)"><path id="sec" d="M112-21C140-23 176-28 206-30V30C176 28 140 23 112 21Z"/><path d="M216-36H900V36H216Z"/></g>
          <g fill="url(#gloss)"><path d="M112-21C140-23 176-28 206-30V30C176 28 140 23 112 21Z"/><path d="M216-36H900V36H216Z"/></g>
          <path d="M206-34H217V34H206Z" fill="url(#gold)"/>
        </g>`;
    };
    const run = first => {
      const to = ols(), from = first ? { ...to, t: calm ? 1 : 0 } : shown, t0 = performance.now(), ms = calm ? 1 : first ? 1500 : 500;
      $("#stats").textContent = `slope ${to.b.toFixed(2)} (SE ${to.se.toFixed(2)}),  R² ${to.r2.toFixed(2)},  n = ${to.n}`;
      cancelAnimationFrame(raf);
      const step = now => {
        const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - (1 - k) ** 3;
        shown = { a: from.a + (to.a - from.a) * e, b: from.b + (to.b - from.b) * e, t: from.t + (1 - from.t) * e };
        draw(shown);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      step(t0);
    };
    svg.addEventListener("click", e => {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left - g.L) / (g.R - g.L) * 10, y = (g.B - (e.clientY - r.top)) / (g.B - g.T) * 8;
      if (x >= 0 && x <= 10 && y >= 0 && y <= 8) { pts.push([x, y]); run(); }
    });
    $("#add").addEventListener("click", () => { pts.push([Math.random() * 9 + .5, Math.random() * 7 + .5]); run(); });
    $("#reset").addEventListener("click", () => { pts = START.map(p => [...p]); run(); });
    run(true);
    const ro = new ResizeObserver(() => shown && draw(shown));
    ro.observe(svg);
  }

  // Pen case: hand-drawn with Rough.js. Pens stand nib up, and the chosen one pops out.
  const pc = $("#case");
  if (pc) {
    const NS = "http://www.w3.org/2000/svg", rc = rough.svg(pc), LINE = "#171b20";
    const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.append(n); return n; };
    const NIB = "M0 0C3 14 15 32 14 50L10 68H-10L-14 50C-15 32 -3 14 0 0Z";
    const SHAPES = {
      kakuno(p, d) {
        d(NIB, "#d5dade"); d("M0 4V26", null); 
        d("M-5 38V41M5 38V41M-6 47C-3 53 3 53 6 47", null, { strokeWidth: 1.8 });
        d("M-12 68H12L18 146H-18Z", "#8d98a3"); d("M-4 72L-6 142M5 72L7 142", null, { strokeWidth: .8 });
        d("M-20 146H20L21 390H-21Z", p.body); d("M-8 150V386M9 150V386", null, { strokeWidth: .9 });
      },
      jinhao(p, d) {
        d(NIB, "#d5dade"); d("M0 4V38M-3 42A3 3 0 1 0 3 42A3 3 0 1 0 -3 42", null);
        d("M-11 68H11L16 142H-16Z", p.body); d("M-18 142H18V152H-18Z", "#d5dade");
        d("M-20 152H20L18 390H-18Z", p.body);
        d("M-11 164L-10 380", null, { stroke: "#8a8a90", strokeWidth: 1.4 });
      },
      energel(p, d) {
        d("M-2 0H2V12H-2Z", "#d5dade"); d("M-4 12H4L13 52H-13Z", "#d5dade");
        d("M-15 52H15L18 152H-18Z", "#3a3f45");
        for (let y = 66; y < 146; y += 13) d(`M-13 ${y}H13`, null, { stroke: "#aeb6bf", strokeWidth: 1.2 });
        d("M-18 152H18V390H-18Z", p.body); d("M-6 156H6V388H-6Z", "#2e2b30");
      },
      rotring(p, d) {
        d("M0 -8V4", null, { strokeWidth: 2 }); d("M-2 4H2V24H-2Z", "#d5dade"); d("M-4 24H4L12 54H-12Z", p.body);
        d("M-15 54H15V148H-15Z", p.body);
        d("M-15 54H15V148H-15Z", LINE, { fillStyle: "cross-hatch", hachureGap: 6, fillWeight: .7 });
        d("M-15 148H15V156H-15Z", "#c4262e"); d("M-19 156H19V390H-19Z", p.body); d("M-7 160V388M8 160V388", null, { strokeWidth: .9 });
      },
    };
    const inkOf = p => INKS.find(i => i[0] === p.ink);
    const pens = PENS.map((p, i) => {
      const x = 280 + (i - (PENS.length - 1) / 2) * Math.min(112, 400 / PENS.length);
      const slot = el("g", { transform: `translate(${x} 0)` }, pc), g = el("g", { class: "slot" }, slot);
      let seed = i * 20 + 1;
      // a flat color underneath keeps pens opaque; hatching and outline go on top
      SHAPES[p.shape](p, (path, fill, o = {}) => {
        if (fill && !o.fillStyle) el("path", { d: path, fill, opacity: 1 }, g);
        g.append(rc.path(path, { stroke: LINE, strokeWidth: 1.5, roughness: 1.1, bowing: 1.2, seed: seed++,
          ...(fill ? { fill: o.fillStyle ? fill : "rgba(255,255,255,.35)", fillStyle: "hachure", hachureGap: 9, fillWeight: 1.2 } : {}), ...o }));
      });
      el("rect", { x: -32, y: -14, width: 64, height: 404, fill: "transparent" }, g);
      g.addEventListener("click", () => pick(i));
      return { p, x, g };
    });
    // the pouch sits in front of the pens
    const POUCH = "M44 338C180 330 390 332 516 338C526 420 528 540 512 632C400 646 160 646 48 632C32 540 34 420 44 338Z";
    el("path", { d: POUCH, fill: "var(--ink)" }, pc);
    pc.append(rc.path(POUCH, { stroke: LINE, strokeWidth: 2, roughness: 1.6, seed: 90, fill: "rgba(255,255,255,.16)", fillStyle: "hachure", hachureGap: 11, hachureAngle: 60, fillWeight: 1.3 }));
    pc.append(rc.path("M52 368C190 361 380 362 508 368", { stroke: "#fff", strokeWidth: 1.6, roughness: .8, seed: 92, strokeLineDash: [9, 7] }));
    pc.append(rc.path("M62 614C190 626 380 626 498 614", { stroke: "#fff", strokeWidth: 1.6, roughness: .8, seed: 93, strokeLineDash: [9, 7] }));
    const TAG = "M196 456H364V528H196Z";
    el("path", { d: TAG, fill: "#fff" }, pc);
    pc.append(rc.path(TAG, { stroke: LINE, strokeWidth: 1.6, roughness: 1.6, seed: 94 }));
    el("text", { x: 280, y: 502, "text-anchor": "middle", "font-size": 30, "font-style": "italic", "font-family": "Newsreader, Georgia, serif", fill: LINE }, pc).textContent = "Jonathan’s";
    const stroke = el("path", { class: "inkline", fill: "none", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1 }, pc);

    const chips = $("#penlist"), blurb = $("#blurb");
    chips.innerHTML = PENS.map(p => `<button type="button" class="btn">${p.name}</button>`).join("");
    let open = -1;
    const write = () => {
      stroke.classList.remove("on"); stroke.style.visibility = "hidden";
      const cur = pens[open];
      if (!cur || !cur.p.ink) return;
      const x = cur.x;
      stroke.setAttribute("d", `M${x} 70C${x - 6} 22 ${x + 50} 2 ${x + 58} 36S${x + 14} 66 ${x + 30} 32C${x + 46} -2 ${x + 104} 8 ${x + 130} 42S540 88 604 50`);
      stroke.setAttribute("stroke", inkOf(cur.p)[2]);
      stroke.getBoundingClientRect(); // restart the animation
      stroke.style.visibility = ""; stroke.classList.add("on");
    };
    const show = () => {
      pens.forEach((q, i) => q.g.classList.toggle("out", i === open));
      [...chips.children].forEach((b, i) => { b.classList.toggle("solid", i === open); b.setAttribute("aria-pressed", i === open); });
      const p = PENS[open];
      blurb.innerHTML = !p ? `<h3>All tucked in</h3><p>Pick a pen to pull it back out.</p>`
        : `<h3>${p.name}</h3><p class="meta">${p.kind}</p><p>${p.blurb}</p>` + (p.ink ? `<p class="loaded">Writing in <b></b></p>
          <div class="refill" role="group" aria-label="Refill this pen">${INKS.map(([n, m, c]) => `<button type="button" data-n="${n}" title="${m} ${n}" aria-label="${m} ${n}" style="--c:${c}"></button>`).join("")}</div><p class="hint">Pick a color to refill it.</p>` : "");
      fill();
    };
    const fill = () => {
      const p = PENS[open];
      if (p && p.ink) {
        const k = inkOf(p);
        $(".loaded b", blurb).textContent = `${k[1]} ${k[0]}`;
        blurb.querySelectorAll(".refill button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === p.ink));
      }
      write();
    };
    const pick = i => { open = open === i ? -1 : i; show(); };
    chips.addEventListener("click", e => { const i = [...chips.children].indexOf(e.target.closest("button")); if (i >= 0) pick(i); });
    blurb.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) { PENS[open].ink = b.dataset.n; fill(); } });
    pick(0);
  }
}

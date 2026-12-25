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
    inks.innerHTML = INKS.map(([n, maker, c]) => `<button type="button" data-ink="${n}">
      <svg viewBox="0 0 180 120" aria-hidden="true" fill="${c}">
        <path opacity=".72" d="M8 20C40 10 120 15 172 11c5 14 1 30 4 47 1 17-3 32-1 47-46 6-110 0-163 5C5 92 10 74 7 58 9 44 4 32 8 20Z"/>
        <path opacity=".6" d="M9 62c44-6 110 2 166-5 2 17-2 33 0 48-46 6-110 0-163 5C6 94 10 78 9 62Z"/>
        <path opacity=".5" d="M160 12l12-1c5 14 1 30 4 47 1 17-3 32-1 47l-13 1c5-30-4-62-2-94Z"/>
      </svg><b>${n}</b><span>${maker}</span></button>`).join("");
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

  // Pen case: click a pen and it slides out, then draws the box around its own blurb.
  const pc = $("#case");
  if (pc) {
    const card = $("#blurb"), stage = $(".stage");
    const xs = PENS.map((_, i) => 220 + (i - (PENS.length - 1) / 2) * Math.min(59, 236 / (PENS.length - 1)));
    const inkOf = p => INKS.find(i => i[0] === p.ink), colorOf = p => p.ink ? inkOf(p)[2] : p.line;
    pc.innerHTML = CASEART.back
      + PENS.map((p, i) => `<g transform="translate(${xs[i]} 0)"><g class="slot" role="button" tabindex="0" aria-label="${p.name}, ${p.kind}">${PENART[p.shape]}<rect class="hit" x="-28" y="-10" width="56" height="440" fill="transparent"/></g></g>`).join("")
      + CASEART.front + `<path class="inkline" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
    const slots = [...pc.querySelectorAll(".slot")], stroke = $(".inkline", pc);
    let open = -1;

    const layout = () => {
      const p = PENS[open];
      card.hidden = !p; stroke.style.visibility = p ? "" : "hidden";
      const s = pc.clientWidth / 380, x = xs[open], gap = 30, rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      // room to the right of the last pen, so the box keeps one width for every pen
      const room = stage.clientWidth - (xs.at(-1) - 30 + gap) * s, W = Math.min(19.4 * rem, room), beside = W >= 15.5 * rem;
      stage.classList.toggle("beside", beside);
      // closed: the case grows and sits in the middle. open: it slides over so the pen and its box fit together.
      const SW = stage.clientWidth, H = 860 * s;
      let k = 1, tx = beside ? Math.max(0, (SW - xs.at(-1) * s - W) / 2) : (SW - 380 * s) / 2, ty = 0, h = H;
      if (!p) {
        k = Math.min(SW / (372 * s), beside ? H / (572 * s) : 1.6);
        h = beside ? H : 572 * s * k;
        tx = SW / 2 - 190 * s * k; ty = h / 2 - 570 * s * k;
      }
      pc.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
      stage.style.height = h + "px";
      if (!p) return;
      stroke.setAttribute("stroke", colorOf(p));
      // same thickness as the 3-unit line from the nib; the card stays inside it so none of the line is hidden
      card.style.borderWidth = 3 * s + "px"; card.style.borderRadius = 12 * s + "px";
      card.style.borderColor = beside ? "transparent" : colorOf(p);
      if (beside) {
        card.style.left = tx + (x - 30 + gap) * s + "px"; card.style.top = 16 * s + "px"; card.style.width = W + "px";
        // continue from the nib into a rounded box around the card
        const l = x + gap, t = 16, r = l + W / s, b = t + card.offsetHeight / s, q = 12;
        stroke.setAttribute("d", `M${x} 68C${x} 48 ${x - 26} 46 ${x - 26} 24C${x - 26} 4 ${x - 2} 4 ${x - 2} 22C${x - 2} 38 ${x - 20} 36 ${x - 14} 22C${x - 9} 10 ${x + 8} ${t} ${l + q} ${t}H${r - q}Q${r} ${t} ${r} ${t + q}V${b - q}Q${r} ${b} ${r - q} ${b}H${l + q}Q${l} ${b} ${l} ${b - q}V${t + q}Q${l} ${t} ${l + q} ${t}`);
      } else {
        // narrow screens: the card tucks into the front pocket and the nib leaves a flourish
        card.style.left = tx + (72 - 30) * s + "px"; card.style.top = 516 * s + "px"; card.style.width = 296 * s + "px";
        const d = x > 220 ? -1 : 1, X = n => x + d * n;
        stroke.setAttribute("d", `M${x} 68C${x} 34 ${X(36)} 14 ${X(42)} 38S${X(8)} 62 ${X(20)} 34S${X(70)} 12 ${X(98)} 34S${X(150)} 52 ${X(172)} 32`);
      }
    };
    const fill = () => slots.forEach((g, i) => PENS[i].ink && g.style.setProperty("--fill", inkOf(PENS[i])[2]));
    const redraw = () => { stroke.classList.remove("on"); layout(); stroke.getBoundingClientRect(); stroke.classList.add("on"); };
    const label = () => {
      const p = PENS[open];
      if (!p || !p.ink) return;
      $(".loaded b", card).textContent = p.ink;
      card.querySelectorAll("[data-n]").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === p.ink));
    };
    const show = () => {
      const p = PENS[open];
      slots.forEach((g, i) => g.classList.toggle("out", i === open));
      slots.forEach((g, i) => g.setAttribute("aria-pressed", i === open));
      card.innerHTML = !p ? "" : `<h3>${p.name}</h3><p>${p.blurb}</p>` + (p.ink ? `<p class="loaded">Inked with <b></b></p>
        <div class="refill" role="group" aria-label="Change this pen’s ink">${INKS.map(([n, m, c]) => `<button type="button" data-n="${n}" title="${m} ${n}" aria-label="${m} ${n}" style="--c:${c}"></button>`).join("")}</div>` : "");
      label(); redraw();
    };
    const pick = i => { open = open === i ? -1 : i; show(); };
    slots.forEach((g, i) => g.addEventListener("click", e => { if (e.detail) g.blur(); pick(i); }));
    slots.forEach((g, i) => g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } }));
    // clicking the case itself, or pressing Escape, puts the pen back
    pc.addEventListener("click", e => { if (open >= 0 && !e.target.closest(".slot")) pick(open); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && open >= 0) pick(open); });
    card.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) { PENS[open].ink = b.dataset.n; fill(); label(); redraw(); } });
    fill(); show();
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("ready")));
    const co = new ResizeObserver(layout);
    co.observe(stage); co.observe(card);
  }
}

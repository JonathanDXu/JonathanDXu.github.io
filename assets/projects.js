{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // A row of buttons where one is selected
  const seg = (box, names, pick) => {
    box.innerHTML = names.map(n => `<button type="button">${n}</button>`).join("");
    const b = $$("button", box), set = i => { b.forEach((x, j) => x.setAttribute("aria-pressed", i === j)); pick(i); };
    b.forEach((x, i) => x.addEventListener("click", () => set(i)));
    set(0);
  };

  // ---- Gallery
  const track = $("#track"), cards = $$(".card", track), section = $("#projects");
  let now = 0, open = false, stopped = calm, hover = false, visible = false;
  $("#tabs").innerHTML = cards.map(c => `<button type="button">${c.dataset.tab}</button>`).join("");
  const tabs = $$("#tabs button");
  const go = i => {
    const c = cards[(i + cards.length) % cards.length];
    track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  };
  const paint = () => {
    cards.forEach((c, i) => {
      c.classList.toggle("now", i === now);
      const on = open && i === now, b = $(".more", c);
      b.textContent = on ? "Close" : "Explore the project";
      b.setAttribute("aria-expanded", on); b.setAttribute("aria-controls", c.dataset.detail);
      $("#" + c.dataset.detail).hidden = !on;
    });
    tabs.forEach((t, i) => t.setAttribute("aria-pressed", i === now));
  };
  const setPlay = () => {
    $("#gplay").setAttribute("aria-label", stopped ? "Start rotation" : "Pause rotation");
    $("#gplay path").setAttribute("d", stopped ? "M8 5l11 7-11 7z" : "M9 6v12M15 6v12");
  };
  const stop = () => { stopped = true; setPlay(); };
  let tick = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(tick);
    tick = requestAnimationFrame(() => {
      const mid = track.scrollLeft + track.clientWidth / 2, d = cards.map(c => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid)), i = d.indexOf(Math.min(...d));
      if (i !== now) { now = i; paint(); }
    });
  });
  tabs.forEach((t, i) => t.addEventListener("click", () => { stop(); go(i); }));
  $("#gprev").addEventListener("click", () => { stop(); go(now - 1); });
  $("#gnext").addEventListener("click", () => { stop(); go(now + 1); });
  $("#gplay").addEventListener("click", () => { stopped = !stopped; if (!stopped) { open = false; paint(); } setPlay(); });
  track.addEventListener("pointerdown", stop);
  track.addEventListener("keydown", e => {
    if (e.target !== track || !/^Arrow(Left|Right)$/.test(e.key)) return;
    e.preventDefault(); stop(); go(now + (e.key === "ArrowRight" ? 1 : -1));
  });
  cards.forEach((c, i) => c.addEventListener("click", e => {
    stop();
    const more = e.target.closest(".more");
    if (i !== now) { if (more) open = true; go(i); return; }
    if (!more) return;
    open = !open; paint();
    if (open) {
      const top = $("#" + c.dataset.detail).getBoundingClientRect().top, want = innerHeight * .35;
      if (top > innerHeight * .6) scrollBy({ top: top - want, behavior: calm ? "auto" : "smooth" });
    }
  }));
  for (const [on, off] of [["pointerenter", "pointerleave"], ["focusin", "focusout"]]) {
    section.addEventListener(on, () => { hover = true; }); section.addEventListener(off, () => { hover = false; });
  }
  const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: .3 });
  seen.observe(track);
  setInterval(() => { if (!stopped && !hover && !open && visible && !document.hidden) go(now + 1); }, 6000);
  const keep = new ResizeObserver(() => { const c = cards[now]; track.scrollLeft = c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2; });
  keep.observe(track);
  setPlay(); paint();

  // ---- Economist database
  const STAGES = [
    ["Collect", [["Page text", "DOE, Jane&nbsp; A. | Assoc. Prof (Labor) | Ph.D ’09 State Univ"]]],
    ["Split", [["Name", "DOE, Jane&nbsp; A."], ["Title", "Assoc. Prof"], ["Field", "(Labor)"], ["PhD", "’09"], ["School", "State Univ"]]],
    ["Clean", [["Name", "Jane A. Doe"], ["Title", "Associate Professor"], ["Field", "Labor economics"], ["PhD", "2009"], ["School", "State University"]]],
  ];
  seg($("#recseg"), STAGES.map(s => s[0]), i => {
    $("#record").innerHTML = `<dl class="rec">${STAGES[i][1].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  });
  const scale = () => {
    const n = +$("#scale").value, dots = (a, b) => { let d = ""; for (let i = a; i < b; i++) d += `M${i % 50 * 10 + 5} ${Math.floor(i / 50) * 10 + 5}h0`; return d; };
    $("#people").innerHTML = `<path d="${dots(n, 1000)}" stroke="#d3d9df"/><path d="${dots(0, n)}" stroke="var(--ink)"/>`;
    $("#scaleout").innerHTML = `<b>${n.toLocaleString("en-US")}</b> economists is about <b>${(n * 20).toLocaleString("en-US")}</b> data points, at an average of 20 each.`;
  };
  $("#scale").addEventListener("input", scale); scale();

  // ---- FedChallenge
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const when = (s, i) => { const m = i * s.step; return s.step === 3 ? `Q${m % 12 / 3 + 1} ${2016 + Math.floor(m / 12)}` : `${MON[m % 12]} ${2016 + Math.floor(m / 12)}`; };
  const pct = v => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "%";
  const line = (svg, s, at, mini) => {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W) return null;
    const ok = s.values.filter(v => v !== null), hi = Math.max(...ok), lo = Math.min(0, ...ok);
    const st = [1, 2, 5, 10, 20].find(k => (hi - lo) / k <= 5), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
    const L = 38, R = W - (mini ? 14 : 12), T = 12, B = H - 26, months = Math.max(...ECON.map(q => (q.values.length - 1) * q.step)), end = 2016 + Math.floor(months / 12);
    const X = i => L + i * s.step / months * (R - L), Y = v => B - (v - y0) / (y1 - y0) * (B - T);
    let g = "", d = "", pen = false;
    for (let v = y0; v <= y1; v += st) g += `<path d="M${L} ${Y(v)}H${R}" stroke="${v === 0 ? "#8b949d" : "#dfe4e8"}"/><text x="${L - 8}" y="${Y(v) + 4.5}" text-anchor="end">${String(v).replace("-", "−")}</text>`;
    for (let y = 2016; y <= end; y += Math.ceil((end - 2015) / (W < 420 ? 4 : 7))) g += `<text x="${L + (y - 2016) * 12 / months * (R - L)}" y="${H - 5}" text-anchor="${y === 2016 ? "start" : "middle"}">${y}</text>`;
    s.values.forEach((v, i) => { if (v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`; pen = true; });
    svg.innerHTML = `${g}<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`
      + (mini ? "" : `<path d="M${X(at)} ${T}V${B}" stroke="#535c66" stroke-dasharray="3 3"/>`)
      + `<circle cx="${X(at)}" cy="${Y(s.values[at])}" r="5" fill="var(--ink)" stroke="#fff" stroke-width="2"/>`;
    return { L, R, months };
  };
  const last = s => { let i = s.values.length - 1; while (s.values[i] === null) i--; return i; };
  const chart = $("#econ"), mini = $("#mini");
  let cur = ECON[0], at = last(cur), box = null;
  const drawEcon = () => {
    box = line(chart, cur, at) || box;
    $("#econval").textContent = pct(cur.values[at]);
    $("#econunit").textContent = `${when(cur, at)}, ${cur.unit}`;
    chart.setAttribute("aria-label", `${cur.name} since 2016. ${when(cur, at)}: ${pct(cur.values[at])}. Use the left and right arrow keys to move through time.`);
  };
  const move = i => { i = Math.max(0, Math.min(cur.values.length - 1, i)); if (cur.values[i] !== null) { at = i; drawEcon(); } };
  seg($("#econseg"), ECON.map(s => s.name), i => {
    cur = ECON[i]; at = last(cur); drawEcon();
    $("#econsrc").innerHTML = `Move across the chart to read any date. Data from ${cur.source} via <a href="https://fred.stlouisfed.org/series/${cur.id}">FRED</a>, updated ${new Date(ECON_UPDATED + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Charted for this site.${cur.values.includes(null) ? " Gaps are months with a missing figure." : ""}`;
  });
  const point = e => { if (box) move(Math.round((e.clientX - chart.getBoundingClientRect().left - box.L) / (box.R - box.L) * box.months / cur.step)); };
  chart.addEventListener("pointermove", point); chart.addEventListener("pointerdown", point);
  chart.addEventListener("keydown", e => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    let i = at + k; while (cur.values[i] === null) i += k; // step over missing months
    move(i);
  });
  const size = new ResizeObserver(() => { line(mini, ECON[0], last(ECON[0]), true); drawEcon(); });
  size.observe(chart); size.observe(mini);

  const ff = ECON.find(s => s.id === "FEDFUNDS"), infl = $("#infl"), gap = $("#gap");
  infl.value = ECON[0].values[last(ECON[0])];
  const taylor = () => {
    const p = +infl.value, y = +gap.value, r = Math.max(0, 2 + p + .5 * (p - 2) + .5 * y);
    $("#inflv").textContent = pct(p); $("#gapv").textContent = (y > 0 ? "+" : "") + pct(y);
    $("#taylor").textContent = pct(r);
    $("#taylorcmp").textContent = `suggested by the rule. The actual rate was ${pct(ff.values[last(ff)])} in ${when(ff, last(ff))}.`;
  };
  infl.addEventListener("input", taylor); gap.addEventListener("input", taylor); taylor();

  // ---- From Charge to Second Chance
  const LAW = [
    ["Arrest", "Police take someone into custody because they believe that person committed a crime. An arrest is not a conviction."],
    ["Bond", "A judge sets the terms for release while the case is open. That can mean paying money or promising to come back to court."],
    ["Charges", "A prosecutor formally files the accusation in court. Prosecutors can also decide not to pursue a case."],
    ["Outcome", "The case ends, usually through a dismissal, a plea or a trial. Each one affects a person’s record differently."],
    ["Expunction", "A court orders the records of an arrest to be removed. Only some cases qualify, usually ones that didn’t end in a conviction."],
  ];
  seg($("#lawseg"), LAW.map(l => l[0]), i => { $("#law").innerHTML = `<p class="big2">${LAW[i][0]}</p><p>${LAW[i][1]}</p>`; });
}

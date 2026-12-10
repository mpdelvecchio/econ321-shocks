(function () {
  "use strict";

  const STAGES = buildStages();
  const DEMO = /[?&]demo=1/.test(location.search);
  const PROGRESS_KEY = "econ321-shocks-stage";
  const SVGNS = "http://www.w3.org/2000/svg";
  const MAX_SHIFT = 280;

  const app = document.getElementById("app");
  let idx = loadProgress();
  let st = null;          // state of the current stage

  // ---- Progress (per browser, so a refresh doesn't restart the activity) ----
  function loadProgress() {
    try {
      const v = parseInt(localStorage.getItem(PROGRESS_KEY), 10);
      return v >= 0 && v < STAGES.length ? v : 0;
    } catch (e) { return 0; }
  }
  function saveProgress() {
    try { localStorage.setItem(PROGRESS_KEY, String(idx)); } catch (e) {}
  }
  function clearProgress() {
    try { localStorage.removeItem(PROGRESS_KEY); } catch (e) {}
  }

  function go(i) {
    idx = i;
    saveProgress();
    start();
    window.scrollTo(0, 0);
  }

  function start() {
    const s = STAGES[idx];
    st = { solved: false };
    if (s.kind === "graph") {
      st.lines = s.lines.map(l => Object.assign({}, l));
      st.shift = 0;          // which shift in s.shifts we're on
      st.phase = "choose";   // choose -> drag -> label -> (next shift | done)
      st.h = 0;              // current drag offset of the new line
      st.items = s.base.slice();
    }
    render();
  }

  // ---- Popups ----
  const modal = document.getElementById("modal");
  let modalTimer = null;
  function popup(ok, hint) {
    return new Promise(resolve => {
      clearTimeout(modalTimer);
      modal.className = "modal show " + (ok ? "ok" : "bad");
      modal.innerHTML = `
        <div class="modal-box" role="alertdialog" aria-live="assertive">
          <div class="modal-title">${ok ? "Niccceeee" : "Try again"}</div>
          ${!ok && hint ? `<div class="modal-hint">${hint}</div>` : ""}
          <button type="button" class="btn">${ok ? "Continue" : "OK"}</button>
        </div>`;
      const btn = modal.querySelector("button");
      const close = () => {
        clearTimeout(modalTimer);
        modal.className = "modal";
        modal.innerHTML = "";
        document.removeEventListener("keydown", onKey);
        resolve();
      };
      const onKey = e => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); close(); } };
      btn.addEventListener("click", close);
      modal.onclick = e => { if (e.target === modal) close(); };
      document.addEventListener("keydown", onKey);
      btn.focus();
      if (ok) modalTimer = setTimeout(close, 1400);
    });
  }

  // ---- Rendering ----
  function render() {
    const s = STAGES[idx];
    renderProgress();
    if (s.kind === "read") renderRead(s);
    else if (s.kind === "question") renderQuestion(s);
    else if (s.kind === "graph") renderGraphStage(s);
    else renderSubmit(s);
  }

  function renderProgress() {
    const bar = document.getElementById("progress");
    bar.innerHTML = STAGES.map((s, i) =>
      `<span class="pip ${i < idx ? "done" : i === idx ? "now" : ""}" title="${esc(s.title)}"></span>`).join("") +
      `<span class="count">${idx + 1} / ${STAGES.length}</span>`;
  }

  function stageHead(s) {
    return `<p class="eyebrow">${s.ex}</p><h2>${s.title}</h2>`;
  }

  function resumeNote() {
    return idx > 0 ? `<p class="resume">Picked up where you left off. <button type="button" class="link" id="restart">Start over</button></p>` : "";
  }
  function wireRestart() {
    const r = document.getElementById("restart");
    if (r) r.onclick = () => { if (confirm("Start the activity over from the beginning?")) go(0); };
  }

  function renderRead(s) {
    app.innerHTML = `
      <section class="read card">
        ${stageHead(s)}
        <div class="prose">${s.html}</div>
        <div class="actions"><button type="button" class="btn" id="next">Continue</button></div>
      </section>`;
    document.getElementById("next").onclick = () => go(idx + 1);
  }

  // Which links of the story earlier stages already covered.
  function storyList(s, finished) {
    if (!s.story) return "";
    let doneThrough = -1;
    for (let i = 0; i < idx; i++) {
      const p = STAGES[i];
      if (p.story === s.story && p.storyAt && p.storyAt.length) doneThrough = Math.max(doneThrough, ...p.storyAt);
    }
    if (finished && s.storyAt.length) doneThrough = Math.max(doneThrough, ...s.storyAt);
    const items = STORIES[s.story].map((t, i) => {
      const cls = s.storyAt.includes(i) && !finished ? "now" : i <= doneThrough ? "done" : "";
      return `<li class="${cls}"><span class="t">${t}</span></li>`;
    }).join("");
    return `<div class="story card"><h3>The story</h3><ol>${items}</ol></div>`;
  }

  function renderQuestion(s) {
    app.innerHTML = `
      <section class="stage">
        <div class="side">${stageHead(s)}${storyList(s, st.solved)}</div>
        <div class="main">
          <div class="card">
            <div class="prose">${s.prompt}</div>
            <div class="choices">${s.options.map((o, i) =>
              `<button type="button" class="choice ${st.solved && o.correct ? "right" : ""}" data-i="${i}" ${st.solved ? "disabled" : ""}>${o.html}</button>`).join("")}
            </div>
          </div>
          ${st.solved ? `<div class="card explain"><div class="prose">${s.explain}</div>
            <div class="actions"><button type="button" class="btn" id="next">Next</button></div></div>` : ""}
        </div>
      </section>`;
    app.querySelectorAll(".choice").forEach(b => b.onclick = async () => {
      const o = s.options[+b.dataset.i];
      await popup(!!o.correct);
      if (o.correct) { st.solved = true; render(); }
    });
    const n = document.getElementById("next");
    if (n) { n.onclick = () => go(idx + 1); n.focus(); }
  }

  // ---- Graph stage ----
  function renderGraphStage(s) {
    app.innerHTML = `
      ${resumeNote()}
      <section class="stage">
        <div class="side">
          ${stageHead(s)}
          <div class="card scenario"><h3>Scenario</h3><div class="prose">${s.scenario}</div></div>
          ${storyList(s, st.phase === "done")}
        </div>
        <div class="main">
          <div class="card graph"><svg id="graph" viewBox="0 130 740 430" role="img" aria-label="${esc(s.title)} graph"></svg></div>
          <div class="card task" id="task"></div>
        </div>
      </section>`;
    wireRestart();
    drawGraph(s);
    renderTask(s);
  }

  function lineById(id) { return st.lines.find(l => l.id === id); }

  function renderTask(s) {
    const task = document.getElementById("task");
    const sh = s.shifts[st.shift];
    const multi = s.shifts.length > 1 ? `<span class="tag">Shift ${st.shift + 1} of ${s.shifts.length}</span>` : "";
    const stepTag = n => `<p class="step">${multi}Step ${n} of 3</p>`;

    if (st.phase === "choose") {
      task.innerHTML = `${stepTag(1)}
        <p class="q">${sh.prompt}</p>
        <div class="linechoices">${st.lines.map(l =>
          `<button type="button" class="linebtn" data-id="${l.id}" style="--c:${COLORS[l.kind]}">${M(l.label)}</button>`).join("")}
        </div>`;
      task.querySelectorAll(".linebtn").forEach(b => b.onclick = async () => {
        const ok = b.dataset.id === sh.from;
        await popup(ok);
        if (ok) { st.phase = "drag"; st.h = 0; drawGraph(s); renderTask(s); }
      });
    } else if (st.phase === "drag") {
      task.innerHTML = `${stepTag(2)}
        <p class="q">Drag the new ${M(lineById(sh.from).label)} line (the one marked <b>?</b>) into place.</p>
        <p class="small">Grab it anywhere along the line. Keyboard: click the line, then use the arrow keys.</p>
        <div class="actions"><button type="button" class="btn" id="lock">Lock it in</button></div>`;
      document.getElementById("lock").onclick = () => checkPlacement(s);
      const mover = document.getElementById("mover");
      if (mover) mover.focus({ preventScroll: true });
    } else if (st.phase === "label") {
      const opts = sh.labels.map(l => `<option value="${esc(l)}">${esc(uni(l))}</option>`).join("");
      task.innerHTML = `${stepTag(3)}
        <p class="q">Label the new line.</p>
        <select id="labelpick" class="labelpick"><option value="">Choose a label…</option>${opts}</select>`;
      const sel = document.getElementById("labelpick");
      sel.onchange = async () => {
        if (!sel.value) return;
        const ok = sel.value === sh.to.label;
        await popup(ok);
        if (!ok) { sel.value = ""; sel.focus(); return; }
        finishShift(s);
      };
      sel.focus();
    } else {
      task.innerHTML = `
        <p class="step">Done</p>
        <div class="prose">${s.explain}</div>
        <div class="actions"><button type="button" class="btn" id="next">Next</button></div>`;
      const n = document.getElementById("next");
      n.onclick = () => go(idx + 1);
      n.focus({ preventScroll: true });
    }
  }

  function targetShift(s) {
    const sh = s.shifts[st.shift];
    const from = lineById(sh.from);
    return xAtY(sh.to, from.y1) - from.x1;
  }

  async function checkPlacement(s) {
    const sh = s.shifts[st.shift];
    const want = targetShift(s);
    const dir = Math.sign(want);
    let ok, hint;
    if (Math.abs(st.h) < 12) { ok = false; hint = "Move the new line away from the original first."; }
    else if (Math.sign(st.h) !== dir) { ok = false; hint = "Wrong direction. " + sh.hint; }
    else if (sh.mode === "point") {
      ok = Math.abs(st.h - want) <= (sh.tol || 18);
      if (!ok) hint = "Right direction, but not quite in place. " + sh.pointHint;
    } else {
      ok = Math.abs(st.h) >= 25;
      if (!ok) hint = "Right direction. Drag it a bit further.";
    }
    await popup(ok, hint);
    if (!ok) { const m = document.getElementById("mover"); if (m) m.focus({ preventScroll: true }); return; }
    // Snap to the slide's position.
    st.h = want;
    st.phase = "label";
    drawGraph(s);
    renderTask(s);
  }

  function finishShift(s) {
    const sh = s.shifts[st.shift];
    st.lines.push(Object.assign({}, sh.to));
    if (sh.after) st.items = st.items.concat(sh.after);
    if (st.shift + 1 < s.shifts.length) {
      st.shift++;
      st.phase = "choose";
    } else {
      st.phase = "done";
      st.items = st.items.filter(it => it.t !== "target").concat(s.after || []);
      // Re-render the side panel so the story list marks this stage done.
      renderGraphStage(s);
      return;
    }
    drawGraph(s);
    renderTask(s);
  }

  // ---- SVG drawing ----
  function el(name, attrs, parent) {
    const e = document.createElementNS(SVGNS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Math label as SVG <text> with sub/superscript tspans.
  function mathText(parent, label, x, y, opts) {
    opts = opts || {};
    const t = el("text", {
      x, y, class: "mlab" + (opts.cls ? " " + opts.cls : ""),
      "text-anchor": opts.anchor || "middle", "font-size": opts.size || 22
    }, parent);
    if (opts.fill) t.setAttribute("fill", opts.fill);
    let shift = 0;
    mathTokens(label).forEach(tok => {
      const span = el("tspan", {}, t);
      span.textContent = tok.t;
      const target = tok.k === "sub" ? 0.32 : tok.k === "sup" ? -0.45 : 0;
      if (target !== shift) { span.setAttribute("dy", (target - shift) + "em"); shift = target; }
      if (tok.k !== "n") span.setAttribute("font-size", "70%");
    });
    return t;
  }

  // Axis title: plain text with $...$ segments in italic math.
  function axisText(parent, lines, x, y, anchor) {
    lines.forEach((line, i) => {
      const t = el("text", { x, y: y + i * 20, class: "axt", "text-anchor": anchor }, parent);
      line.split("$").forEach((part, j) => {
        if (!part) return;
        const span = el("tspan", j % 2 ? { class: "axm" } : {}, t);
        span.textContent = part;
      });
    });
  }

  function arrow(parent, x1, y1, x2, y2, cls) {
    el("line", { x1, y1, x2, y2, class: "arrow " + (cls || ""), "marker-end": "url(#head)" }, parent);
  }

  function lineLabelPos(l) {
    const p = l.lab.p === 1 ? { x: l.x1, y: l.y1 } : { x: l.x2, y: l.y2 };
    return { x: p.x + l.lab.dx, y: p.y + l.lab.dy };
  }

  function drawLine(parent, l, opts) {
    opts = opts || {};
    const g = el("g", {}, parent);
    el("line", { x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, stroke: COLORS[l.kind], class: "curve", "clip-path": `url(#${opts.clip || "plot"})` }, g);
    const p = lineLabelPos(l);
    mathText(g, opts.label != null ? opts.label : l.label, p.x, p.y, { fill: opts.labelFill });
    return g;
  }

  function drawItems(under, over, items) {
    items.forEach(it => {
      if (it.t === "eq") {
        const p = intersect(lineById(it.a), lineById(it.b));
        if (!p) return;
        if (it.y) {
          el("line", { x1: AX, y1: p.y, x2: p.x, y2: p.y, class: "guide" }, under);
          mathText(over, it.y, AX - 10, p.y + 7, { anchor: "end", size: 21 });
        }
        if (it.x) {
          el("line", { x1: p.x, y1: p.y, x2: p.x, y2: AY, class: "guide" }, under);
          mathText(over, it.x, p.x, AY + 30, { size: 21 });
        }
        if (it.dot) {
          el("circle", { cx: p.x, cy: p.y, r: 5.5, class: "dot" }, over);
          mathText(over, it.dot.name, p.x + it.dot.dx, p.y + it.dot.dy, { size: 21 });
        }
      } else if (it.t === "xtick") {
        mathText(over, it.label, it.x, AY + 30, { size: 21 });
      } else if (it.t === "target") {
        el("line", { x1: AX, y1: it.y, x2: AXIS_RIGHT, y2: it.y, class: "target" }, under);
        mathText(over, it.label, AX - 10, it.y + 7, { anchor: "end", size: 21, cls: "targetlab" });
      } else if (it.t === "arrow") {
        arrow(over, it.from[0], it.from[1], it.to[0], it.to[1]);
      }
    });
  }

  function drawGraph(s) {
    const svg = document.getElementById("graph");
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    const clip = el("clipPath", { id: "plot" }, defs);
    el("rect", { x: AX + 1.5, y: 135, width: 560, height: AY - 135 - 1.5 }, clip);
    // The new line is moved with a transform, which would move its clip too, so
    // it gets its own clip that is shifted back by the same amount.
    const clipM = el("clipPath", { id: "plotm" }, defs);
    el("rect", { id: "plotm-rect", x: AX + 1.5 - st.h, y: 135, width: 560, height: AY - 135 - 1.5 }, clipM);
    const mk = el("marker", { id: "head", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0,1 L10,5 L0,9 z", fill: "currentColor" }, mk);

    // Axes and titles
    el("polyline", { points: `${AX},${AXIS_TOP} ${AX},${AY} ${AXIS_RIGHT},${AY}`, class: "axis" }, svg);
    axisText(svg, s.axes.y, 12, 177, "start");
    axisText(svg, s.axes.x, 516, AY + 25, "start");

    const under = el("g", {}, svg);
    const curves = el("g", {}, svg);
    const over = el("g", {}, svg);

    const fading = (st.phase === "drag" || st.phase === "label") ? s.shifts[st.shift].from : null;
    st.lines.forEach(l => drawLine(curves, l).classList.toggle("faded", l.id === fading));
    drawItems(under, over, st.items);

    const sh = s.shifts[st.shift];
    if (st.phase === "drag" || st.phase === "label") {
      const src = lineById(sh.from);
      // Put the "?" just right of the line, 30% down from its top end, so it
      // stays inside the plot and clear of the original line's label.
      const moving = shiftLine(src, 0, "new", "?");
      const top = src.y1 < src.y2 ? 1 : 2;
      const [tx, ty, bx, by] = top === 1 ? [src.x1, src.y1, src.x2, src.y2] : [src.x2, src.y2, src.x1, src.y1];
      moving.lab = { p: top, dx: 0.3 * (bx - tx) + 18, dy: 0.3 * (by - ty) + 6 };
      const g = el("g", {
        id: "mover", class: "mover" + (st.phase === "drag" ? " draggable" : ""),
        transform: `translate(${st.h},0)`
      }, svg);
      // Wide invisible stroke so the line is easy to grab.
      el("line", { x1: moving.x1, y1: moving.y1, x2: moving.x2, y2: moving.y2, class: "hit" }, g);
      drawLine(g, moving, { label: "?", labelFill: COLORS[src.kind], clip: "plotm" });
      if (st.phase === "drag") {
        g.setAttribute("tabindex", "0");
        g.setAttribute("role", "slider");
        g.setAttribute("aria-label", "New line. Use the arrow keys to move it.");
        wireDrag(svg, g, src);
      }
    }
  }

  function wireDrag(svg, g, src) {
    const m = slope(src);
    const vertical = !isFinite(m);
    let start = null;

    const toSvg = e => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };
    const setH = h => {
      st.h = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, h));
      g.setAttribute("transform", `translate(${st.h},0)`);
      document.getElementById("plotm-rect").setAttribute("x", AX + 1.5 - st.h);
    };

    g.addEventListener("pointerdown", e => {
      e.preventDefault();
      g.focus({ preventScroll: true });
      start = { p: toSvg(e), h: st.h };
      g.setPointerCapture(e.pointerId);
      g.classList.add("dragging");
    });
    g.addEventListener("pointermove", e => {
      if (!start) return;
      const p = toSvg(e);
      const dx = p.x - start.p.x, dy = p.y - start.p.y;
      // Shift the line so it passes through the pointer: for a sloped line a
      // vertical move of dy equals a horizontal shift of -dy/m.
      setH(start.h + dx - (vertical ? 0 : dy / m));
    });
    const end = () => { start = null; g.classList.remove("dragging"); };
    g.addEventListener("pointerup", end);
    g.addEventListener("pointercancel", end);

    g.addEventListener("keydown", e => {
      const step = e.shiftKey ? 1 : 5;
      let d = 0;
      if (e.key === "ArrowLeft") d = -step;
      else if (e.key === "ArrowRight") d = step;
      else if (!vertical && e.key === "ArrowUp") d = step / m;     // m < 0 for upward-sloping lines
      else if (!vertical && e.key === "ArrowDown") d = -step / m;
      else if (e.key === "Enter") { e.preventDefault(); document.getElementById("lock").click(); return; }
      else return;
      e.preventDefault();
      // Keep vertical moves at a steady on-screen pace for steep and flat lines.
      if (e.key === "ArrowUp" || e.key === "ArrowDown") d = Math.sign(d) * Math.min(Math.abs(d), 12);
      setH(st.h + d);
    });
  }

  // ---- Submit ----
  function renderSubmit(s) {
    const configured = SCRIPT_URL && !SCRIPT_URL.startsWith("PASTE_");
    app.innerHTML = `
      <section class="read card">
        ${stageHead(s)}
        <p>You've worked through both examples. Enter your name and any comments, then click <b>Submit</b>.</p>
        <form id="form" novalidate>
          <label for="name">Name <span class="req">(required)</span></label>
          <input id="name" name="name" type="text" autocomplete="name" maxlength="100" required>
          <label for="comments">Comments &amp; Feedback</label>
          <textarea id="comments" name="comments" rows="5" maxlength="3000"></textarea>
          <p class="msg" id="msg" role="status"></p>
          <div class="actions">
            <button type="button" class="link" id="back">Back</button>
            <button type="submit" class="btn" id="submit">Submit</button>
          </div>
        </form>
        ${!configured && !DEMO ? `<p class="warn">The Google Sheet isn't connected yet (see README.md, step 4). Add <code>?demo=1</code> to the address to try the form without saving.</p>` : ""}
      </section>`;
    document.getElementById("back").onclick = () => go(idx - 1);
    const form = document.getElementById("form");
    const msg = document.getElementById("msg");
    const btn = document.getElementById("submit");
    form.onsubmit = async e => {
      e.preventDefault();
      const name = form.name.value.trim();
      const comments = form.comments.value.trim();
      if (!name) { msg.className = "msg err"; msg.textContent = "Please enter your name."; form.name.focus(); return; }
      btn.disabled = true; btn.textContent = "Submitting…";
      msg.className = "msg"; msg.textContent = "";
      try {
        const res = await send({ name, comments });
        if (!res.ok) throw new Error(res.error || "Something went wrong.");
        clearProgress();
        app.innerHTML = `
          <section class="read card done">
            <p class="eyebrow">Submitted</p>
            <h2>Your submission was recorded.</h2>
            <p>Name: <b>${esc(name)}</b></p>
            ${DEMO ? `<p class="warn">Demo mode: nothing was saved.</p>` : ""}
            <p>You can close this page.</p>
          </section>`;
      } catch (err) {
        msg.className = "msg err";
        msg.textContent = (err && err.message ? err.message : "Couldn't submit.") + " Please try again.";
        btn.disabled = false; btn.textContent = "Submit";
      }
    };
    form.name.focus();
  }

  async function send(payload) {
    if (DEMO) { await new Promise(r => setTimeout(r, 400)); return { ok: true }; }
    if (!SCRIPT_URL || SCRIPT_URL.startsWith("PASTE_")) return { ok: false, error: "The Google Sheet isn't connected yet." };
    // text/plain keeps this a "simple" request, so the browser doesn't send a
    // CORS preflight (which Apps Script can't answer).
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return res.json();
  }

  // Jump to a stage for testing: ?stage=5
  const jump = /[?&]stage=(\d+)/.exec(location.search);
  if (jump) idx = Math.min(STAGES.length - 1, +jump[1]);

  start();
})();

/* Gráficos em SVG (sem dependências). Cores por token CSS: funcionam nos dois temas. */
"use strict";
(function (M) {
  const { esc } = M;
  let tip;
  function showTip(html, x, y) {
    if (!tip) { tip = document.createElement("div"); tip.className = "chart-tip"; tip.setAttribute("role", "status"); document.body.appendChild(tip); }
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x + 12)) + "px";
    tip.style.top = Math.max(8, y - r.height - 12) + "px";
  }
  const hideTip = () => { if (tip) tip.hidden = true; };
  window.addEventListener("scroll", hideTip, true);

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  function wire(svg, items) {
    svg.querySelectorAll("[data-i]").forEach(el => {
      const i = +el.dataset.i; const h = items[i];
      const show = ev => { const r = el.getBoundingClientRect(); showTip(h, ev?.clientX ?? r.left + r.width / 2, ev?.clientY ?? r.top); el.classList.add("hot"); };
      el.addEventListener("mousemove", show); el.addEventListener("focus", () => show());
      el.addEventListener("mouseleave", () => { hideTip(); el.classList.remove("hot"); }); el.addEventListener("blur", hideTip);
    });
  }

  /* barras (empilhadas quando há várias séries) */
  function bars(el, { labels, series, yFmt = v => v, tipFmt = v => v, height = 260, label = "Gráfico de barras", refLine = null, every = null }) {
    const W = 760, H = height, L = 52, Rm = 8, T = 10, B = 26;
    const n = labels.length; const tot = labels.map((_, i) => series.reduce((s, se) => s + (se.data[i] || 0), 0));
    const max = niceMax(Math.max(...tot, refLine || 0, 0.0001));
    const iw = (W - L - Rm) / Math.max(n, 1), bw = Math.max(2, Math.min(28, iw * .7));
    const y = v => T + (H - T - B) * (1 - v / max);
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = max * k / 4; g += `<line class="grid-line" x1="${L}" x2="${W - Rm}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${esc(yFmt(v))}</text>`; }
    const step = every || Math.ceil(n / 12);
    const tips = [];
    labels.forEach((lb, i) => {
      const x = L + iw * i + (iw - bw) / 2; let acc = 0;
      series.forEach(se => { const v = se.data[i] || 0; if (v <= 0) return; const y0 = y(acc), y1 = y(acc + v); g += `<rect x="${x}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" rx="2" style="fill:var(${se.color})"/>`; acc += v; });
      tips.push(`<b>${esc(lb)}</b>` + series.map(se => `${esc(se.name)}: ${esc(tipFmt(se.data[i] || 0))}`).join("<br>") + (series.length > 1 ? `<br><b>Total: ${esc(tipFmt(tot[i]))}</b>` : ""));
      g += `<rect data-i="${i}" tabindex="0" role="img" aria-label="${esc(lb)}: ${esc(tipFmt(tot[i]))}" x="${L + iw * i}" y="${T}" width="${iw}" height="${H - T - B}" fill="transparent"/>`;
      if (i % step === 0) g += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(lb)}</text>`;
    });
    if (refLine) g += `<line x1="${L}" x2="${W - Rm}" y1="${y(refLine)}" y2="${y(refLine)}" stroke="var(--chart-axis)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    g += `<line class="axis-line" x1="${L}" x2="${W - Rm}" y1="${H - B}" y2="${H - B}"/>`;
    el.innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}">${g}</svg></div>`;
    wire(el.querySelector("svg"), tips);
  }

  /* linhas */
  function lines(el, { labels, series, yFmt = v => v, tipFmt = v => v, height = 240, label = "Gráfico de linhas", refLine = null }) {
    const W = 760, H = height, L = 52, Rm = 12, T = 12, B = 26;
    const n = labels.length; const all = series.flatMap(s => s.data.filter(v => v != null));
    const max = niceMax(Math.max(...all, refLine || 0, 0.0001));
    const x = i => L + (n <= 1 ? 0 : (W - L - Rm) * i / (n - 1));
    const y = v => T + (H - T - B) * (1 - v / max);
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = max * k / 4; g += `<line class="grid-line" x1="${L}" x2="${W - Rm}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${esc(yFmt(v))}</text>`; }
    if (refLine) g += `<line x1="${L}" x2="${W - Rm}" y1="${y(refLine)}" y2="${y(refLine)}" stroke="var(--chart-axis)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    const step = Math.ceil(n / 10);
    labels.forEach((lb, i) => { if (i % step === 0) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(lb)}</text>`; });
    series.forEach(se => {
      let d = "", pen = false;
      se.data.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1) + " "; pen = true; });
      g += `<path d="${d}" fill="none" style="stroke:var(${se.color})" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      se.data.forEach((v, i) => { if (v != null && n <= 20) g += `<circle cx="${x(i)}" cy="${y(v)}" r="3" style="fill:var(${se.color})"/>`; });
    });
    const tips = labels.map((lb, i) => `<b>${esc(lb)}</b>` + series.map(se => `${esc(se.name)}: ${se.data[i] == null ? "—" : esc(tipFmt(se.data[i]))}`).join("<br>"));
    const iw = (W - L - Rm) / Math.max(n - 1, 1);
    labels.forEach((lb, i) => { g += `<rect data-i="${i}" tabindex="0" role="img" aria-label="${esc(lb)}" x="${x(i) - iw / 2}" y="${T}" width="${iw}" height="${H - T - B}" fill="transparent"/>`; });
    g += `<line class="axis-line" x1="${L}" x2="${W - Rm}" y1="${H - B}" y2="${H - B}"/>`;
    el.innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}">${g}</svg></div>`;
    wire(el.querySelector("svg"), tips);
  }

  /* minigráfico para cartões */
  function spark(values, color = "--chart-1") {
    const W = 120, H = 32; const v = values.filter(x => x != null); if (v.length < 2) return "";
    const mx = Math.max(...v), mn = Math.min(...v); const sp = mx - mn || 1;
    const pts = values.map((x, i) => x == null ? null : `${(i / (values.length - 1) * W).toFixed(1)},${(H - 3 - (x - mn) / sp * (H - 6)).toFixed(1)}`).filter(Boolean).join(" ");
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" style="stroke:var(${color})" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }

  /* mapa de calor dia × hora (HTML) */
  function heat(el, grid, { h0 = 4, fmt = v => v, label = "Mapa de calor" } = {}) {
    const mx = Math.max(...grid.flat(), .0001); const cols = grid[0].length;
    let h = `<span></span>` + Array.from({ length: cols }, (_, i) => `<span class="h">${(h0 + i) % 3 === 0 ? h0 + i : ""}</span>`).join("");
    for (const wd of [1, 2, 3, 4, 5, 6, 0]) h += `<span class="d">${M.DIAS[wd]}</span>` + grid[wd].map((v, i) => { const lv = v <= 0 ? 0 : Math.min(7, 1 + Math.floor(v / mx * 6.999)); return `<span class="c" style="background:var(--seq-${lv})" title="${M.DIAS[wd]} ${M.pad(h0 + i)}h: ${esc(fmt(v))}"></span>`; }).join("");
    el.innerHTML = `<div class="heat" role="img" aria-label="${esc(label)}" style="grid-template-columns:34px repeat(${cols},minmax(10px,1fr))">${h}</div><div class="seq-legend">menos ${[1, 2, 3, 4, 5, 6, 7].map(i => `<i style="background:var(--seq-${i})"></i>`).join("")} mais</div>`;
  }

  M.charts = { bars, lines, spark, heat, hideTip };
})(window.M);

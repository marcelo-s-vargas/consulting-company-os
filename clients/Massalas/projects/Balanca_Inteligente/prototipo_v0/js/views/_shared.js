/* Peças compartilhadas pelas telas. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays } = M;

  const head = ({ eyebrow = "", title, lead = "", actions = "", crumbs = null }) => `
    <div class="page-head"><div>
      ${crumbs ? `<nav class="breadcrumbs" aria-label="Trilha">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(c[0])}</span>`).join("")}</nav>` : ""}
      ${eyebrow ? `<div class="label-caps eyebrow">${eyebrow}</div>` : ""}
      <h1 tabindex="-1">${esc(title)}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}</div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ""}</div>`;

  /* rótulo do contexto atual */
  function ctxLabel(scope) {
    if (scope.todos) return "Todos os clientes";
    const emp = scope.emp?.nome || "";
    return scope.refIds.length === 1 ? emp + " · " + M.store.q.refLabel(scope.refIds[0]) : emp + (scope.refIds.length ? ` · ${scope.refIds.length} refeitórios` : "");
  }
  const modChip = scope => scope.emp ? `<span class="badge brand" title="${esc(M.MODULOS[scope.emp.modulo].desc)}">${esc(M.MODULOS[scope.emp.modulo].nome)} · ${esc(M.MODULOS[scope.emp.modulo].titulo)}</span>` : "";

  /* período compartilhado entre telas analíticas */
  const periodo = { preset: "30", de: addDays(TODAY, -29), ate: TODAY };
  function setPreset(p) {
    periodo.preset = p;
    if (p === "mes") { periodo.de = TODAY.slice(0, 8) + "01"; periodo.ate = TODAY; }
    else if (p === "mesant") { const m = M.addMes(TODAY.slice(0, 7), -1); periodo.de = m + "-01"; periodo.ate = addDays(TODAY.slice(0, 8) + "01", -1); }
    else { periodo.ate = TODAY; periodo.de = addDays(TODAY, -(+p - 1)); }
  }
  function periodoFields(presets = [["7", "7 dias"], ["30", "30 dias"], ["90", "90 dias"], ["mes", "Este mês"], ["mesant", "Mês anterior"]]) {
    return `<div class="field"><span class="field-label" id="lblPer">Período</span><div class="segmented" role="group" aria-labelledby="lblPer" id="perPreset">${presets.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${periodo.preset === v}">${l}</button>`).join("")}</div></div>
      <div class="field"><label for="perDe">De</label><input class="input" type="date" id="perDe" value="${periodo.de}" max="${TODAY}"></div>
      <div class="field"><label for="perAte">Até</label><input class="input" type="date" id="perAte" value="${periodo.ate}" max="${TODAY}"></div>`;
  }
  function wirePeriodo(el, onChange) {
    $$("#perPreset button", el).forEach(b => b.onclick = () => { setPreset(b.dataset.v); onChange(); });
    $("#perDe", el).onchange = e => { if (!e.target.value) return; periodo.de = e.target.value; if (periodo.de > periodo.ate) periodo.ate = periodo.de; periodo.preset = ""; onChange(); };
    $("#perAte", el).onchange = e => { if (!e.target.value) return; periodo.ate = e.target.value; if (periodo.ate < periodo.de) periodo.de = periodo.ate; periodo.preset = ""; onChange(); };
  }
  const anterior = () => { const len = M.dayDiff(periodo.de, periodo.ate) + 1; return { de: addDays(periodo.de, -len), ate: addDays(periodo.de, -1), len }; };

  const catTag = id => id && M.CAT[id] ? `<span class="badge" style="background:color-mix(in srgb, var(${M.CAT[id].cor}) 16%, transparent);color:var(--text-strong)"><span class="dot" style="background:var(${M.CAT[id].cor})"></span>${esc(M.CAT[id].nome)}</span>` : `<span class="badge attention"><span class="dot"></span>A classificar</span>`;
  const statusLx = l => ({ online: '<span class="badge success"><span class="dot"></span>Online</span>', offline: '<span class="badge danger"><span class="dot"></span>Sem comunicação</span>', instalacao: '<span class="badge info"><span class="dot"></span>Em instalação</span>', manutencao: '<span class="badge warning"><span class="dot"></span>Manutenção</span>' }[l.status] || "");
  const demoNote = txt => `<div class="alert attention" role="note">${icon("alerta")}<div class="alert-body"><b>Valor demonstrativo.</b><p>${txt}</p></div></div>`;

  /* opções de select de refeitórios no escopo */
  const refOptions = (scope, sel, withAll = true) => (withAll ? `<option value="all"${sel === "all" ? " selected" : ""}>Todos os refeitórios</option>` : "") + scope.refs.map(r => `<option value="${r.id}"${sel === r.id ? " selected" : ""}>${esc(M.store.q.refLabel(r.id))}</option>`).join("");

  M.vh = { head, ctxLabel, modChip, periodo, setPreset, periodoFields, wirePeriodo, anterior, catTag, statusLx, demoNote, refOptions };
})(window.M);

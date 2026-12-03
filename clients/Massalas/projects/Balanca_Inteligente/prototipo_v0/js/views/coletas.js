/* Coletas: agenda, registro de peso coletado e conferência com a balança. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays, sum, kg, nf0, nf1 } = M;
  const { head, ctxLabel } = M.vh;
  const st = { de: addDays(TODAY, -30), ate: addDays(TODAY, 14), status: "all", uni: "all" };
  const ST = { realizada: ["success", "Realizada"], agendada: ["info", "Agendada"], em_rota: ["attention", "Em rota"], cancelada: ["", "Cancelada"] };

  function render(el, { scope }) {
    const pode = M.auth.can("coleta.registrar");
    const tol = M.db.config.toleranciaColeta;
    const unis = scope.empIds.flatMap(id => M.store.q.unidadesDe(id));
    if (st.uni !== "all" && !unis.some(u => u.id === st.uni)) st.uni = "all";
    const all = scope.empIds.flatMap(id => M.model.coletasEmp(id));
    const list = all.filter(c => c.data >= st.de && c.data <= st.ate && (st.status === "all" || c.status === st.status) && (st.uni === "all" || c.unidadeId === st.uni));
    const real = list.filter(c => c.status === "realizada");
    const difs = real.filter(c => c.pesoBalanca > 5).map(c => (c.pesoColetado - c.pesoBalanca) / c.pesoBalanca * 100);
    const prox = all.filter(c => c.data >= TODAY && (c.status === "agendada" || c.status === "em_rota")).sort((a, b) => a.data.localeCompare(b.data));

    el.innerHTML = `${head({ eyebrow: "Coletas", title: "Coletas e destinação", lead: `${ctxLabel(scope)}. Coletas programadas com frota própria. O peso coletado é conferido com o peso das lixeiras com balança.`,
      actions: `${pode ? `<button class="btn btn-primary" id="agendar">${icon("calendario")}Agendar coleta</button>` : ""}${M.auth.can("relatorio.exportar") ? `<button class="btn" id="exp">${icon("download")}CSV</button>` : ""}` })}
      <div class="alert info">${icon("info")}<div class="alert-body"><b>Origem das coletas a definir.</b><p>O site cita um aplicativo de rotas da frota. Nesta demonstração as coletas são geradas e registradas aqui; a integração com o aplicativo existente precisa ser validada (H-02).</p></div></div>
      <div class="filters" data-tour="filtros">
        <div class="field"><label for="cDe">De</label><input class="input" type="date" id="cDe" value="${st.de}"></div>
        <div class="field"><label for="cAte">Até</label><input class="input" type="date" id="cAte" value="${st.ate}"></div>
        <div class="field"><label for="cSt">Situação</label><select class="select" id="cSt">${[["all", "Todas"], ["agendada", "Agendadas"], ["em_rota", "Em rota"], ["realizada", "Realizadas"], ["cancelada", "Canceladas"]].map(([v, l]) => `<option value="${v}"${st.status === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field grow"><label for="cUni">Unidade</label><select class="select" id="cUni"><option value="all">Todas as unidades</option>${unis.map(u => `<option value="${u.id}"${st.uni === u.id ? " selected" : ""}>${esc(scope.todos ? M.store.q.empresa(u.empresaId).nome + " · " : "")}${esc(u.nome)}</option>`).join("")}</select></div>
      </div>
      <div class="grid g-4">
        ${M.ui.kpi({ hero: true, label: "Peso coletado", value: M.kgOrT(sum(real, "pesoColetado")).replace(/ (kg|t)$/, ""), unit: sum(real, "pesoColetado") >= 10000 ? "t" : "kg", def: "coletado", foot: `${real.length} coletas realizadas` })}
        ${M.ui.kpi({ label: "Diferença média coleta × balança", value: difs.length ? (difs.reduce((a, b) => a + b, 0) / difs.length > 0 ? "+" : "") + nf1.format(difs.reduce((a, b) => a + b, 0) / difs.length) : "—", unit: "%", def: "coletado", foot: `tolerância ${tol}% · ${difs.filter(d => Math.abs(d) > tol).length} acima` })}
        ${M.ui.kpi({ label: "Próxima coleta", value: prox[0] ? M.fmtDM(prox[0].data) : "—", foot: prox[0] ? `${esc(M.store.q.unidade(prox[0].unidadeId)?.nome || "")} · ${prox[0].janela}` : "nenhuma agendada" })}
        ${M.ui.kpi({ label: "Bombonas recolhidas", value: nf0.format(sum(real, c => c.bombonas || 0)), foot: "volumes de 50 L (exemplo)" })}
      </div>
      <section class="card"><div id="tb"></div></section>`;
    const rr = () => M.app.rerender();
    $("#cDe").onchange = e => { if (e.target.value) { st.de = e.target.value; rr(); } };
    $("#cAte").onchange = e => { if (e.target.value) { st.ate = e.target.value; rr(); } };
    $("#cSt").onchange = e => { st.status = e.target.value; rr(); };
    $("#cUni").onchange = e => { st.uni = e.target.value; rr(); };

    M.ui.table($("#tb"), { caption: "Coletas", rows: list, pageSize: 25, sort: { key: "data", dir: "desc" }, empty: M.ui.empty({ ic: "caminhao", title: "Nenhuma coleta no período", text: "Amplie o período ou agende uma coleta." }),
      cols: [{ key: "data", label: "Data", sortVal: c => c.data, html: c => `<b>${M.DIAS[M.parseISO(c.data).getDay()]} ${M.fmtBR(c.data)}</b><span class="sub">${esc(c.janela)}</span>` },
        { key: "uni", label: scope.todos ? "Cliente · unidade" : "Unidade", sortVal: c => c.unidadeId, html: c => `${scope.todos ? `<b>${esc(M.store.q.empresa(c.empresaId).nome)}</b><span class="sub">` : ""}${esc(M.store.q.unidade(c.unidadeId)?.nome || "")}${scope.todos ? "</span>" : ""}<span class="sub">${esc(c.veiculo || "")}</span>` },
        { key: "status", label: "Situação", sortVal: c => c.status, html: c => `<span class="badge ${ST[c.status]?.[0] || ""}"><span class="dot"></span>${ST[c.status]?.[1] || c.status}</span>` },
        { key: "bal", label: "Balança (kg)", num: true, sortVal: c => c.pesoBalanca, val: c => c.status === "agendada" ? "—" : kg(c.pesoBalanca) },
        { key: "col", label: "Coletado (kg)", num: true, sortVal: c => c.pesoColetado || 0, val: c => c.pesoColetado ? kg(c.pesoColetado) : "—" },
        { key: "dif", label: "Diferença", num: true, sortVal: c => c.pesoColetado && c.pesoBalanca ? Math.abs(c.pesoColetado - c.pesoBalanca) / c.pesoBalanca : -1, html: c => { if (!c.pesoColetado || !(c.pesoBalanca > 5)) return "—"; const d = (c.pesoColetado - c.pesoBalanca) / c.pesoBalanca * 100; return `<span class="badge ${Math.abs(d) > tol ? "warning" : "success"}">${d > 0 ? "+" : ""}${nf1.format(d)}%</span>`; } },
        { key: "cert", label: "Certificado", sortVal: c => c.certificado || "", html: c => c.certificado ? `<span class="mono xs">${esc(c.certificado)}</span><span class="sub">${esc(c.destino)}</span>` : '<span class="muted">—</span>' },
        { key: "ac", label: "Ações", sortable: false, html: c => pode && (c.status === "agendada" || c.status === "em_rota") ? `<div class="row" style="flex-wrap:nowrap"><button class="btn btn-sm btn-primary" data-reg="${c.id}">Registrar</button><button class="btn btn-sm btn-ghost" data-can="${c.id}" aria-label="Cancelar coleta de ${M.fmtBR(c.data)}">Cancelar</button></div>` : "" }] });
    const wire = () => {
      $$("[data-reg]", el).forEach(b => b.onclick = () => registrar(all.find(c => c.id === b.dataset.reg)));
      $$("[data-can]", el).forEach(b => b.onclick = async () => { const c = all.find(x => x.id === b.dataset.can); if (!(await M.ui.confirm({ title: "Cancelar esta coleta?", text: `${M.fmtBR(c.data)} · ${esc(M.store.q.unidade(c.unidadeId)?.nome || "")}. O cliente verá a coleta como cancelada.`, ok: "Cancelar coleta", danger: true }))) return; M.store.commit(db => { db.coletasEdit[c.id] = { ...(db.coletasEdit[c.id] || {}), status: "cancelada" }; }, { acao: "Cancelou coleta", entidade: "Coleta", detalhe: `${M.fmtBR(c.data)} · ${M.store.q.unidade(c.unidadeId)?.nome}`, empresaId: c.empresaId }); rr(); M.ui.toast("Coleta cancelada."); });
    };
    wire(); $("#tb").addEventListener("table:draw", wire);

    function registrar(c) {
      M.ui.modal({ title: "Registrar coleta", desc: `${M.fmtBR(c.data)} · ${esc(M.store.q.empresa(c.empresaId).nome)} · ${esc(M.store.q.unidade(c.unidadeId)?.nome || "")}`,
        body: `<form id="fc" class="form-grid" novalidate><div class="field"><label for="rPeso">Peso coletado (kg)</label><input class="input num" id="rPeso" type="text" inputmode="decimal" autocomplete="off" value="${c.pesoBalanca ? Math.round(c.pesoBalanca * 1.03) : ""}"><span class="hint">Balança das lixeiras no período: ${kg(c.pesoBalanca)} kg</span></div>
          <div class="field"><label for="rBomb">Bombonas</label><input class="input" id="rBomb" type="number" min="0" step="1" value="${Math.max(1, Math.round((c.pesoBalanca || 48) / 48))}"></div>
          <div class="field full"><label for="rObs">Observação (opcional)</label><textarea class="textarea" id="rObs" maxlength="280" placeholder="Ex.: bombona com água; resíduo fora das lixeiras"></textarea></div></form>`,
        foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="rOk">Registrar coleta</button>`,
        onOpen: (dlg, close) => { $("#rOk", dlg).onclick = () => {
          if (!M.ui.validate($("#fc", dlg), { "#rPeso": v => !(M.parseNum(v) > 0) ? "Informe o peso coletado." : "", "#rBomb": v => v === "" || +v < 0 ? "Informe a quantidade de bombonas." : "" })) return;
          if (M.parseNum($("#rPeso", dlg).value) > 50000) { M.ui.setError($("#rPeso", dlg), "Peso acima do limite de uma coleta (50 t)."); return; }
          const peso = +M.parseNum($("#rPeso", dlg).value).toFixed(1);
          M.store.commit(db => { db.coletasEdit[c.id] = { ...(db.coletasEdit[c.id] || {}), status: "realizada", pesoColetado: peso, bombonas: +$("#rBomb", dlg).value, observacao: $("#rObs", dlg).value.trim(), certificado: "CDF-" + c.data.replace(/-/g, "") + "-" + M.uid("").slice(-4).toUpperCase(), registradaPor: M.auth.user().nome }; },
            { acao: "Registrou coleta", entidade: "Coleta", detalhe: `${M.fmtBR(c.data)} · ${M.nf1.format(peso)} kg`, empresaId: c.empresaId });
          close(); rr(); const d = c.pesoBalanca ? (peso - c.pesoBalanca) / c.pesoBalanca * 100 : 0;
          M.ui.toast(Math.abs(d) > tol ? `Coleta registrada. Diferença de ${nf1.format(d)}% em relação à balança: vale conferir.` : "Coleta registrada e certificado gerado.", Math.abs(d) > tol ? "warning" : "success", 5000);
        }; } });
    }
    $("#agendar") && ($("#agendar").onclick = () => {
      M.ui.modal({ title: "Agendar coleta", body: `<form id="fa" class="form-grid" novalidate>
          <div class="field full"><label for="aUni">Unidade</label><select class="select" id="aUni">${unis.map(u => `<option value="${u.id}">${esc(M.store.q.empresa(u.empresaId).nome)} · ${esc(u.nome)}</option>`).join("")}</select></div>
          <div class="field"><label for="aData">Data</label><input class="input" type="date" id="aData" min="${TODAY}" value="${addDays(TODAY, 1)}"></div>
          <div class="field"><label for="aJan">Janela</label><select class="select" id="aJan"><option>07:00–09:00</option><option>09:00–11:00</option><option>14:00–16:00</option><option>16:00–18:00</option></select></div></form>`,
        foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="aOk">Agendar</button>`,
        onOpen: (dlg, close) => { $("#aOk", dlg).onclick = () => {
          if (!M.ui.validate($("#fa", dlg), { "#aData": v => !v ? "Escolha a data." : v < TODAY ? "A data não pode estar no passado." : "" })) return;
          const u = M.store.q.unidade($("#aUni", dlg).value); const data = $("#aData", dlg).value;
          if (all.some(c => c.unidadeId === u.id && c.data === data && c.status !== "cancelada")) { M.ui.setError($("#aData", dlg), "Já existe coleta nessa data para esta unidade."); return; }
          M.store.commit(db => { db.coletasNovas.push({ id: M.uid("col"), empresaId: u.empresaId, unidadeId: u.id, data, janela: $("#aJan", dlg).value, veiculo: "Frota Massalas · a definir", status: "agendada", pesoBalanca: 0, pesoColetado: null, bombonas: null, certificado: null, destino: "Unidade de compostagem (exemplo)" }); },
            { acao: "Agendou coleta", entidade: "Coleta", detalhe: `${M.fmtBR(data)} · ${u.nome}`, empresaId: u.empresaId });
          close(); if (data > st.ate) st.ate = data; rr(); M.ui.toast(`Coleta agendada para ${M.fmtBR(data)}.`);
        }; } });
    });
    $("#exp") && ($("#exp").onclick = () => { M.download(`coletas_${st.de}_${st.ate}.csv`, M.toCSV(list, [{ label: "data", get: c => M.fmtBR(c.data) }, { label: "cliente", get: c => M.store.q.empresa(c.empresaId).nome }, { label: "unidade", get: c => M.store.q.unidade(c.unidadeId)?.nome }, { label: "situacao", get: c => ST[c.status]?.[1] }, { label: "kg_balanca", get: c => c.pesoBalanca }, { label: "kg_coletado", get: c => c.pesoColetado ?? "" }, { label: "bombonas", get: c => c.bombonas ?? "" }, { label: "certificado", get: c => c.certificado || "" }])); M.ui.toast("CSV de coletas exportado."); });
  }
  M.views.coletas = { title: "Coletas", render };
})(window.M);

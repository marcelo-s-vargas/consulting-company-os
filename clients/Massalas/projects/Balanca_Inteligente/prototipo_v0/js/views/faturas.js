/* Faturas Massalas: peso do mês × preço por kg do contrato. Emissão fiscal e cobrança fora do escopo (P-19). */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, sum, kg, nf0, nf1, brl } = M;
  const { head, ctxLabel } = M.vh;
  const ST = { aberta: ["info", "Em aberto"], a_fechar: ["attention", "Aguardando fechamento"], enviada: ["success", "Enviada ao cliente"] };
  const st = { status: "all" };

  function render(el, { scope }) {
    const pode = M.auth.can("fatura.fechar");
    const all = scope.empIds.flatMap(id => M.model.faturasEmp(id));
    const list = all.filter(f => st.status === "all" || f.status === st.status);
    const mesAt = TODAY.slice(0, 7);
    const aberto = all.filter(f => f.mes === mesAt), aFechar = all.filter(f => f.status === "a_fechar");
    const fechadas = all.filter(f => f.status === "enviada");

    el.innerHTML = `${head({ eyebrow: "Faturas", title: scope.todos ? "Faturamento da carteira" : `Faturas · ${esc(scope.emp.nome)}`, lead: `Valor cobrado pela coleta e destinação do resíduo orgânico: peso do mês × preço por kg do contrato.${M.auth.isMassalas() ? "" : " Visualização para conferência; dúvidas com a Massalas."}`,
      actions: M.auth.can("relatorio.exportar") ? `<button class="btn" id="exp">${icon("download")}CSV</button>` : "" })}
      ${M.auth.isMassalas() ? `<div class="alert info">${icon("info")}<div class="alert-body"><b>Cálculo, não cobrança.</b><p>Emissão de nota fiscal, boleto e conciliação ficam fora deste protótipo até a validação do processo financeiro da Massalas (P-05, P-19).</p></div></div>` : ""}
      <div class="grid g-4">
        ${M.ui.kpi({ hero: true, label: `Acumulado de ${M.mesLabel(mesAt)}`, value: brl(sum(aberto, "valor")), def: "fatura", foot: `${kg(sum(aberto, "kgCobrado"))} kg até hoje` })}
        ${M.ui.kpi({ label: "Aguardando fechamento", value: nf0.format(aFechar.length), def: "fatura", foot: aFechar.length ? brl(sum(aFechar, "valor")) : "nenhuma pendência" })}
        ${M.ui.kpi({ label: "Faturas enviadas", value: nf0.format(fechadas.length), def: "fatura", foot: brl(sum(fechadas, "valor")) + " no total" })}
        ${M.ui.kpi({ label: "Custo de destinação por refeição", value: (() => { const r = sum(fechadas, "refeicoes"); return r ? brl(sum(fechadas, "valor") / r) : "—"; })(), def: "fatura", foot: "média das faturas enviadas" })}
      </div>
      <div class="filters"><div class="field"><label for="fSt">Situação</label><select class="select" id="fSt">${[["all", "Todas"], ["aberta", "Em aberto"], ["a_fechar", "Aguardando fechamento"], ["enviada", "Enviadas"]].map(([v, l]) => `<option value="${v}"${st.status === v ? " selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <section class="card"><div id="tb"></div></section>`;
    $("#fSt").onchange = e => { st.status = e.target.value; M.app.rerender(); };
    M.ui.table($("#tb"), { caption: "Faturas", rows: list, pageSize: 20, sort: { key: "mes", dir: "desc" }, rowAttrs: f => `class="is-clickable" data-f="${f.id}" tabindex="0"`,
      cols: [{ key: "mes", label: "Mês", sortVal: f => f.mes, html: f => `<b>${M.mesCurto(f.mes)}</b>` },
        ...(scope.todos ? [{ key: "emp", label: "Cliente", sortVal: f => M.store.q.empresa(f.empresaId).nome, val: f => M.store.q.empresa(f.empresaId).nome }] : []),
        { key: "base", label: "Base", sortable: false, html: f => M.store.q.empresa(f.empresaId).contrato.cobranca === "coleta" ? "Coleta" : "Balança" },
        { key: "kg", label: "Peso (kg)", num: true, sortVal: f => f.kgCobrado, val: f => kg(f.kgCobrado) },
        { key: "preco", label: "R$/kg", num: true, sortVal: f => f.precoKg, val: f => brl(f.precoKg) },
        { key: "valor", label: "Valor", num: true, sortVal: f => f.valor, html: f => `<b>${brl(f.valor)}</b>` },
        { key: "rp", label: "Por refeição", num: true, sortVal: f => f.refeicoes ? f.valor / f.refeicoes : 0, val: f => f.refeicoes ? brl(f.valor / f.refeicoes) : "—" },
        { key: "status", label: "Situação", sortVal: f => f.status, html: f => `<span class="badge ${ST[f.status][0]}"><span class="dot"></span>${ST[f.status][1]}</span>` }] });
    const open = id => detalhe(all.find(f => f.id === id));
    $("#tb").addEventListener("click", e => { const tr = e.target.closest("[data-f]"); if (tr) open(tr.dataset.f); });
    $("#tb").addEventListener("keydown", e => { const tr = e.target.closest("[data-f]"); if (tr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(tr.dataset.f); } });
    $("#exp") && ($("#exp").onclick = () => { M.download("faturas.csv", M.toCSV(list, [{ label: "mes", get: f => f.mes }, { label: "cliente", get: f => M.store.q.empresa(f.empresaId).nome }, { label: "kg_cobrado", get: f => +f.kgCobrado.toFixed(1) }, { label: "preco_kg", get: f => f.precoKg }, { label: "valor", get: f => +f.valor.toFixed(2) }, { label: "situacao", get: f => ST[f.status][1] }])); M.ui.toast("CSV de faturas exportado."); });

    function detalhe(f) {
      const emp = M.store.q.empresa(f.empresaId); const refs = M.store.q.refeitoriosDe(emp.id);
      const mesDe = f.mes + "-01", mesAte = f.mes + "-31";
      const porRef = refs.map(r => { const k = sum(M.model.eventos([r.id], mesDe, mesAte), "kg"); const p = M.model.pessoas([r.id], mesDe, mesAte); return { r, k, p }; });
      const coleta = emp.contrato.cobranca === "coleta";
      M.ui.modal({ title: `Fatura de ${M.mesLabel(f.mes)}`, desc: `${esc(emp.nome)} · ${ST[f.status][1]}${f.fechadaEm ? " em " + M.fmtDateTime(f.fechadaEm) : ""}`, drawer: true,
        body: `<div class="stack">
          <div class="card card-pad" style="background:var(--surface-sunken)"><div class="row-between"><span class="small muted">${coleta ? "Peso coletado" : "Peso da balança"}</span><b class="num">${kg(f.kgCobrado)} kg</b></div><div class="row-between"><span class="small muted">Preço do contrato</span><b class="num">× ${brl(f.precoKg)}/kg</b></div><hr style="border:0;border-top:1px solid var(--border-subtle);width:100%"><div class="row-between"><b>${f.status === "aberta" ? "Acumulado" : "Valor da fatura"}</b><b style="font-size:var(--text-xl)" class="num">${brl(f.valor)}</b></div></div>
          ${coleta && f.kgBalanca ? `<div class="alert ${Math.abs(f.diferenca) > M.db.config.toleranciaColeta ? "warning" : "success"}">${icon(Math.abs(f.diferenca) > M.db.config.toleranciaColeta ? "alerta" : "ok")}<div class="alert-body"><b>Coleta × balança: ${f.diferenca > 0 ? "+" : ""}${nf1.format(f.diferenca)}%</b><p>Balança no mês: ${kg(f.kgBalanca)} kg. Diferenças acima de ${M.db.config.toleranciaColeta}% podem indicar resíduo fora das lixeiras, água ou balança descalibrada.</p></div></div>` : ""}
          <div><h3 style="margin-bottom:8px">Por refeitório</h3><div class="table-wrap"><table class="table"><thead><tr><th>Refeitório</th><th class="num">Peso balança</th><th class="num">Refeições</th></tr></thead><tbody>${porRef.map(x => `<tr><td>${esc(M.store.q.refLabel(x.r.id))}</td><td class="num">${kg(x.k)} kg</td><td class="num">${nf0.format(x.p)}</td></tr>`).join("")}</tbody></table></div></div>
          <dl class="def-list"><dt>Contrato desde</dt><dd>${M.fmtBR(emp.contrato.inicio)}</dd><dt>Base de cobrança</dt><dd>${coleta ? "Peso coletado (bombonas)" : "Peso das lixeiras com balança"}</dd><dt>Refeições no mês</dt><dd>${nf0.format(f.refeicoes)}</dd><dt>Custo por refeição</dt><dd>${f.refeicoes ? brl(f.valor / f.refeicoes) : "—"}</dd></dl></div>`,
        foot: `${pode && f.status === "a_fechar" ? `<button class="btn btn-primary" id="fechar">${icon("check")}Fechar e enviar ao cliente</button>` : f.status === "aberta" ? '<span class="small muted">Fecha automaticamente no fim do mês.</span>' : ""}<button class="btn" data-close>Fechar</button>`,
        onOpen: (dlg, close) => { $("#fechar", dlg) && ($("#fechar", dlg).onclick = async () => {
          close();
          if (!(await M.ui.confirm({ title: "Fechar e enviar a fatura?", text: `${esc(emp.nome)} · ${M.mesLabel(f.mes)} · <b>${brl(f.valor)}</b>. Depois de enviada, a fatura não pode ser editada nesta demonstração. O envio é simulado.`, ok: "Fechar e enviar" }))) return;
          M.store.commit(db => { db.faturasStatus[f.id] = { status: "enviada", em: new Date().toISOString() }; }, { acao: "Fechou e enviou fatura", entidade: "Fatura", detalhe: `${M.mesLabel(f.mes)} · ${brl(f.valor)}`, empresaId: emp.id });
          M.app.rerender(); M.ui.toast(`Fatura de ${M.mesLabel(f.mes)} enviada (simulado).`);
        }); } });
    }
  }
  M.views.faturas = { title: "Faturas", render };
})(window.M);

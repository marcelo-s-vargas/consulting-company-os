/* Auditoria demonstrativa: registro das ações feitas nesta demonstração. */
"use strict";
(function (M) {
  const { $, esc, icon } = M;
  const { head } = M.vh;
  const st = { busca: "", acao: "all", ent: "all" };
  function render(el) {
    const u = M.auth.user(); const todas = M.auth.can("auditoria.todas");
    const base = M.db.auditoria.filter(a => todas || a.empresaId === u.empresaId);
    const acoes = [...new Set(base.map(a => a.acao))].sort(), ents = [...new Set(base.map(a => a.entidade))].sort();
    const q = M.slug(st.busca);
    const list = base.filter(a => (st.acao === "all" || a.acao === st.acao) && (st.ent === "all" || a.entidade === st.ent) && (!q || M.slug(a.usuario + " " + a.detalhe + " " + a.acao).includes(q)));
    el.innerHTML = `${head({ eyebrow: "Administração", title: "Auditoria", lead: `Quem fez o quê e quando${todas ? ", em todas as empresas" : ` em ${esc(M.store.q.empresa(u.empresaId)?.nome || "")}`}. Registro local desta demonstração; em produção ficaria no servidor e não poderia ser alterado.`, actions: `<button class="btn" id="exp">${icon("download")}CSV</button>` })}
      <div class="filters" role="search"><div class="field grow"><label for="aBusca">Buscar</label><input class="input" id="aBusca" value="${esc(st.busca)}" placeholder="Usuário, ação ou detalhe"></div>
        <div class="field"><label for="aAcao">Ação</label><select class="select" id="aAcao"><option value="all">Todas</option>${acoes.map(a => `<option${st.acao === a ? " selected" : ""}>${esc(a)}</option>`).join("")}</select></div>
        <div class="field"><label for="aEnt">Entidade</label><select class="select" id="aEnt"><option value="all">Todas</option>${ents.map(a => `<option${st.ent === a ? " selected" : ""}>${esc(a)}</option>`).join("")}</select></div></div>
      <section class="card"><div id="tb"></div></section>`;
    $("#aBusca").oninput = M.debounce(e => { st.busca = e.target.value; render(el); const i = $("#aBusca"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250);
    $("#aAcao").onchange = e => { st.acao = e.target.value; render(el); };
    $("#aEnt").onchange = e => { st.ent = e.target.value; render(el); };
    M.ui.table($("#tb"), { caption: "Registro de auditoria", rows: list, pageSize: 25, sort: { key: "em", dir: "desc" }, empty: M.ui.empty({ ic: "historico", title: "Nenhum registro ainda", text: "As ações feitas nesta demonstração (cadastros, classificações, importações, logins) aparecem aqui." }),
      cols: [{ key: "em", label: "Quando", sortVal: a => a.em, html: a => `<span class="mono nowrap">${M.fmtDateTime(a.em)}</span><span class="sub">${M.relTime(a.em)}</span>` },
        { key: "usuario", label: "Usuário", sortVal: a => a.usuario, html: a => `<b>${esc(a.usuario)}</b><span class="sub">${esc(a.perfil ? M.auth.PERFIS[a.perfil]?.curto || "" : "")}</span>` },
        { key: "acao", label: "Ação", val: a => a.acao }, { key: "entidade", label: "Entidade", val: a => a.entidade },
        { key: "detalhe", label: "Detalhe", val: a => a.detalhe },
        ...(todas ? [{ key: "emp", label: "Empresa", sortVal: a => a.empresaId || "", val: a => a.empresaId ? M.store.q.empresa(a.empresaId)?.nome || "—" : "—" }] : [])] });
    $("#exp").onclick = () => { M.download("auditoria.csv", M.toCSV(list, [{ label: "quando", get: a => M.fmtDateTime(a.em) }, { label: "usuario", get: a => a.usuario }, { label: "acao", get: a => a.acao }, { label: "entidade", get: a => a.entidade }, { label: "detalhe", get: a => a.detalhe }])); M.ui.toast("CSV de auditoria exportado."); };
  }
  M.views.auditoria = { title: "Auditoria", render };
})(window.M);

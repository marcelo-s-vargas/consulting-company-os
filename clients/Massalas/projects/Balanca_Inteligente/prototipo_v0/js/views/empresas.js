/* Empresas (clientes): lista, cadastro, edição e detalhe com estrutura, contrato, implantação e usuários. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays, sum, kg, nf0, brl } = M;
  const { head } = M.vh;
  const st = { busca: "", seg: "all", status: "all", aba: "visao" };
  const STATUS = { ativa: ["success", "Ativa"], implantacao: ["info", "Em implantação"], suspensa: ["warning", "Suspensa"] };

  function render(el, args) { if (args.params[0]) return detalhe(el, args.params[0], args); lista(el); }

  function lista(el) {
    const emps = M.auth.empresasVisiveis();
    const q = M.slug(st.busca);
    const list = emps.filter(e => (!q || M.slug(e.nome + " " + e.cnpj + " " + e.cidade).includes(q)) && (st.seg === "all" || e.segmento === st.seg) && (st.status === "all" || e.status === st.status));
    el.innerHTML = `${head({ eyebrow: "Administração", title: "Empresas", lead: "Clientes da Massalas, com estrutura Empresa → Unidade → Refeitório → Lixeira, contrato e módulo contratado.", actions: M.auth.can("empresa.criar") ? `<button class="btn btn-primary" id="nova">${icon("mais")}Nova empresa</button>` : "" })}
      <div class="filters" role="search">
        <div class="field grow"><label for="eBusca">Buscar</label><div class="input-group"><input class="input" id="eBusca" value="${esc(st.busca)}" placeholder="Nome, CNPJ ou cidade"><span class="btn-icon" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);color:var(--text-secondary)" aria-hidden="true">${icon("busca")}</span></div></div>
        <div class="field"><label for="eSeg">Segmento</label><select class="select" id="eSeg"><option value="all">Todos</option>${M.SEGMENTOS.map(s => `<option${st.seg === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
        <div class="field"><label for="eSt">Situação</label><select class="select" id="eSt">${[["all", "Todas"], ["ativa", "Ativas"], ["implantacao", "Em implantação"], ["suspensa", "Suspensas"]].map(([v, l]) => `<option value="${v}"${st.status === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
      </div>
      <section class="card"><div id="tb"></div></section>`;
    $("#eBusca").oninput = M.debounce(e => { st.busca = e.target.value; lista(el); $("#eBusca").focus(); const v = $("#eBusca").value; $("#eBusca").setSelectionRange(v.length, v.length); }, 250);
    $("#eSeg").onchange = e => { st.seg = e.target.value; lista(el); };
    $("#eSt").onchange = e => { st.status = e.target.value; lista(el); };
    M.ui.table($("#tb"), { caption: "Empresas", rows: list, pageSize: 20, sort: { key: "nome", dir: "asc" }, rowAttrs: e => `class="is-clickable" data-id="${e.id}" tabindex="0"`,
      empty: M.ui.empty({ ic: "predio", title: "Nenhuma empresa encontrada", text: "Ajuste a busca ou os filtros." }),
      cols: [{ key: "nome", label: "Empresa", sortVal: e => e.nome, html: e => `<b>${esc(e.nome)}</b><span class="sub mono">${esc(e.cnpj)}</span>` },
        { key: "seg", label: "Segmento", sortVal: e => e.segmento, html: e => `<span class="small">${esc(e.segmento)}</span><span class="sub">${esc(e.cidade)}</span>` },
        { key: "mod", label: "Módulo", sortVal: e => e.modulo, html: e => `<span class="badge brand">${esc(M.MODULOS[e.modulo].nome)}</span>` },
        { key: "est", label: "Estrutura", sortable: false, val: e => { const u = M.store.q.unidadesDe(e.id).length, r = M.store.q.refeitoriosDe(e.id); return `${u} un. · ${r.length} ref. · ${M.store.q.lixeirasDe(r.map(x => x.id)).length} lix.`; } },
        { key: "preco", label: "Contrato", num: true, sortVal: e => e.contrato.precoKg, html: e => `${brl(e.contrato.precoKg)}/kg<span class="sub">${e.contrato.cobranca === "coleta" ? "pela coleta" : "pela balança"}</span>` },
        { key: "st", label: "Situação", sortVal: e => e.status, html: e => `<span class="badge ${STATUS[e.status][0]}"><span class="dot"></span>${STATUS[e.status][1]}</span>` }] });
    const open = id => { location.hash = "#/empresas/" + id; };
    $("#tb").addEventListener("click", e => { const tr = e.target.closest("[data-id]"); if (tr) open(tr.dataset.id); });
    $("#tb").addEventListener("keydown", e => { const tr = e.target.closest("[data-id]"); if (tr && e.key === "Enter") open(tr.dataset.id); });
    $("#nova") && ($("#nova").onclick = () => form(null));
  }

  /* cadastro / edição */
  function form(orig) {
    const d = orig ? JSON.parse(JSON.stringify(orig)) : { nome: "", cnpj: "", segmento: M.SEGMENTOS[0], cidade: "", modulo: "1", status: "implantacao", responsavel: "", contrato: { precoKg: 0.95, inicio: TODAY, cobranca: "balanca" }, metaG: null, implantacao: { etapa: 0, inicio: TODAY, treinamentos: 0 } };
    M.ui.modal({ title: orig ? `Editar ${orig.nome}` : "Nova empresa", desc: orig ? "" : "Depois de salvar, cadastre unidades, refeitórios e lixeiras na aba Estrutura.", wide: true,
      body: `<form id="fe" class="form-grid" novalidate>
        <div class="field full"><label for="eNome">Razão social ou nome</label><input class="input" id="eNome" value="${esc(d.nome)}" maxlength="80" autocomplete="organization"></div>
        <div class="field"><label for="eCnpj">CNPJ</label><input class="input mono" id="eCnpj" value="${esc(d.cnpj)}" placeholder="00.000.000/0000-00" inputmode="numeric" maxlength="18"></div>
        <div class="field"><label for="eCid">Cidade – UF</label><input class="input" id="eCid" value="${esc(d.cidade)}" placeholder="Belo Horizonte – MG"></div>
        <div class="field"><label for="eSegF">Segmento</label><select class="select" id="eSegF">${M.SEGMENTOS.map(s => `<option${d.segmento === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
        <div class="field"><label for="eResp">Responsável no cliente</label><input class="input" id="eResp" value="${esc(d.responsavel)}"></div>
        <div class="field"><label for="eMod">Módulo contratado</label><select class="select" id="eMod" ${M.auth.can("contrato.editar") ? "" : "disabled"}>${Object.values(M.MODULOS).map(m => `<option value="${m.id}"${d.modulo === m.id ? " selected" : ""}>${m.nome} · ${m.titulo}</option>`).join("")}</select><span class="hint" id="eModHint">${esc(M.MODULOS[d.modulo].desc)}</span></div>
        <div class="field"><label for="eStF">Situação</label><select class="select" id="eStF">${Object.entries(STATUS).map(([v, [, l]]) => `<option value="${v}"${d.status === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label for="ePreco">Preço por kg (R$)</label><input class="input num" id="ePreco" type="text" inputmode="decimal" autocomplete="off" value="${M.nf2.format(d.contrato.precoKg)}" ${M.auth.can("contrato.editar") ? "" : "disabled"}></div>
        <div class="field"><label for="eCob">Base da cobrança</label><select class="select" id="eCob" ${M.auth.can("contrato.editar") ? "" : "disabled"}><option value="balanca"${d.contrato.cobranca === "balanca" ? " selected" : ""}>Peso das lixeiras com balança</option><option value="coleta"${d.contrato.cobranca === "coleta" ? " selected" : ""}>Peso coletado (bombonas)</option></select></div>
        <div class="field"><label for="eMeta">Meta de desperdício (g por refeição)</label><input class="input num" id="eMeta" type="number" min="1" step="1" value="${d.metaG ?? ""}" placeholder="opcional"></div></form>`,
      foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="eSave">${orig ? "Salvar" : "Cadastrar empresa"}</button>`,
      onOpen: (dlg, close) => {
        $("#eMod", dlg).onchange = e => { $("#eModHint", dlg).textContent = M.MODULOS[e.target.value].desc; };
        $("#eCnpj", dlg).oninput = e => { const v = e.target.value.replace(/\D/g, "").slice(0, 14); e.target.value = v.replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2"); };
        $("#eSave", dlg).onclick = () => {
          const f = $("#fe", dlg);
          const dupCnpj = v => M.db.empresas.some(e => e.id !== orig?.id && e.cnpj === v);
          if (!M.ui.validate(f, { "#eNome": v => v.trim().length < 3 ? "Informe o nome da empresa." : "", "#eCnpj": v => v.replace(/\D/g, "").length !== 14 ? "CNPJ com 14 dígitos." : dupCnpj(v) ? "Já existe uma empresa com este CNPJ." : "", "#eCid": v => !v.trim() ? "Informe a cidade." : "", "#ePreco": v => !(M.parseNum(v) > 0) ? "Informe o preço por kg." : M.parseNum(v) > 100 ? "Preço acima do esperado (máx. R$ 100/kg)." : "", "#eMeta": v => v && !(+v > 0) ? "Use um número positivo." : "" })) return;
          const modAntes = orig?.modulo;
          const data = { ...d, nome: $("#eNome", dlg).value.trim(), cnpj: $("#eCnpj", dlg).value, cidade: $("#eCid", dlg).value.trim(), segmento: $("#eSegF", dlg).value, responsavel: $("#eResp", dlg).value.trim(), modulo: $("#eMod", dlg).value, status: $("#eStF", dlg).value, metaG: $("#eMeta", dlg).value ? +$("#eMeta", dlg).value : null, contrato: { ...d.contrato, precoKg: +M.parseNum($("#ePreco", dlg).value).toFixed(2), cobranca: $("#eCob", dlg).value } };
          let id = orig?.id;
          M.store.commit(db => { if (orig) Object.assign(db.empresas.find(e => e.id === orig.id), data); else { id = M.uid("emp"); db.empresas.push({ ...data, id }); } },
            { acao: orig ? "Editou empresa" : "Cadastrou empresa", entidade: "Empresa", detalhe: data.nome + (modAntes && modAntes !== data.modulo ? ` · módulo ${modAntes} → ${data.modulo}` : ""), empresaId: id });
          close();
          if (orig) { M.app.rerender(); M.ui.toast(modAntes !== data.modulo ? `Empresa salva. Módulo alterado para ${M.MODULOS[data.modulo].nome}; revise as lixeiras.` : "Empresa salva.", modAntes !== data.modulo ? "warning" : "success", 5000); }
          else { location.hash = "#/empresas/" + id; st.aba = "estrutura"; M.ui.toast("Empresa cadastrada. Agora cadastre as unidades e refeitórios."); }
        };
      } });
  }

  /* detalhe */
  function detalhe(el, id, { query }) {
    const e = M.store.q.empresa(id);
    if (!e || !M.auth.empresasVisiveis().some(x => x.id === id)) { el.innerHTML = `<div class="card card-pad">${M.ui.empty({ ic: "predio", title: "Empresa não encontrada", text: "Ela pode ter sido removida ou você não tem acesso.", action: '<a class="btn btn-primary" href="#/empresas">Voltar para empresas</a>' })}</div>`; return; }
    if (query.aba) st.aba = query.aba;
    const unis = M.store.q.unidadesDe(id), refs = M.store.q.refeitoriosDe(id), lixs = M.store.q.lixeirasDe(refs.map(r => r.id));
    const users = M.db.usuarios.filter(u => u.empresaId === id);
    const pode = M.auth.can("empresa.editar");
    const ativa = M.app.ctx.empresaId === id;
    const ABAS = [["visao", "Visão geral"], ["estrutura", "Estrutura"], ["contrato", "Contrato e módulo"], ["implantacao", "Implantação MGR®"], ["usuarios", `Usuários (${users.length})`]];
    el.innerHTML = `${head({ crumbs: [["Empresas", "#/empresas"], [e.nome]], title: e.nome, lead: `${esc(e.segmento)} · ${esc(e.cidade)} · <span class="mono">${esc(e.cnpj)}</span> · <span class="badge ${STATUS[e.status][0]}">${STATUS[e.status][1]}</span> <span class="badge brand">${esc(M.MODULOS[e.modulo].nome)}</span>`,
      actions: `${ativa ? '<span class="badge success" style="align-self:center">Empresa ativa no contexto</span>' : `<button class="btn" id="ativar">${icon("trocar")}Usar como contexto</button>`}${pode ? `<button class="btn btn-primary" id="editar">${icon("editar")}Editar</button>` : ""}` })}
      <div class="tabs" role="tablist" aria-label="Seções da empresa">${ABAS.map(([k, l]) => `<button role="tab" id="tab-${k}" aria-selected="${st.aba === k}" aria-controls="painel-aba" data-aba="${k}" tabindex="${st.aba === k ? 0 : -1}">${l}</button>`).join("")}</div>
      <div id="painel-aba" role="tabpanel" aria-labelledby="tab-${st.aba}"></div>`;
    $$("[data-aba]", el).forEach(b => b.onclick = () => { st.aba = b.dataset.aba; detalhe(el, id, { query: {} }); $(`[data-aba="${st.aba}"]`, el).focus(); });
    $(".tabs", el).addEventListener("keydown", ev => { const t = $$("[data-aba]", el); const i = t.findIndex(x => x.dataset.aba === st.aba); if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); const n = t[(i + (ev.key === "ArrowRight" ? 1 : -1) + t.length) % t.length]; n.click(); } });
    $("#ativar") && ($("#ativar").onclick = () => { M.app.setCtx(id); M.ui.toast(`Contexto alterado para ${esc(e.nome)}.`, "info"); });
    $("#editar") && ($("#editar").onclick = () => form(e));
    const p = $("#painel-aba");

    if (st.aba === "visao") {
      const de = addDays(TODAY, -29); const a = M.agg(refs.map(r => r.id), de, TODAY);
      const fat = M.model.faturasEmp(id)[0]; const al = M.model.alertas([id]);
      p.innerHTML = `<div class="stack"><div class="grid g-4">${M.ui.kpi({ label: "Peso 30 dias", value: kg(a.kg), unit: "kg", def: "peso" })}${M.ui.kpi({ label: "g por refeição", value: a.pessoas ? nf0.format(a.gpp) : "—", unit: "g", def: "perCapita", foot: e.metaG ? `meta ${e.metaG} g` : "sem meta" })}${M.ui.kpi({ label: "Fatura atual", value: fat ? brl(fat.valor) : "—", def: "fatura", foot: fat ? M.mesLabel(fat.mes) : "" })}${M.ui.kpi({ label: "Alertas", value: nf0.format(al.length), foot: al.length ? `<span class="badge attention">${esc(al[0].titulo)}</span>` : '<span class="badge success">nenhum</span>' })}</div>
        <section class="card card-pad"><h2>Dados cadastrais</h2><dl class="def-list" style="margin-top:12px"><dt>Responsável</dt><dd>${esc(e.responsavel || "—")}</dd><dt>Estrutura</dt><dd>${unis.length} unidade(s), ${refs.length} refeitório(s), ${lixs.length} lixeira(s)</dd><dt>Contrato desde</dt><dd>${M.fmtBR(e.contrato.inicio)}</dd><dt>Usuários</dt><dd>${users.filter(u => u.status === "ativo").length} ativo(s)</dd></dl>
        <div class="row" style="margin-top:16px"><a class="btn" href="#/painel" id="vPainel">${icon("painel")}Abrir painel desta empresa</a></div></section></div>`;
      $("#vPainel").onclick = ev => { ev.preventDefault(); M.app.setCtx(id); location.hash = "#/painel"; };
    }
    if (st.aba === "estrutura") {
      p.innerHTML = `<div class="stack">${pode ? `<div class="row"><button class="btn" id="nUni">${icon("mais")}Nova unidade</button>${unis.length ? `<button class="btn" id="nRef">${icon("mais")}Novo refeitório</button>` : ""}</div>` : ""}
        ${unis.length ? unis.map(u => { const rs = refs.filter(r => r.unidadeId === u.id); return `<section class="card"><div class="card-head"><div><h2>${esc(u.nome)}</h2><div class="sub">${esc(u.cidade || "")} · ${rs.length} refeitório(s)</div></div>${pode ? `<div class="row"><button class="btn btn-sm" data-eu="${u.id}">${icon("editar")}Editar</button>${rs.length ? "" : `<button class="btn btn-sm btn-danger" data-du="${u.id}">Remover</button>`}</div>` : ""}</div>
          <div class="card-body">${rs.length ? `<ul class="task-list">${rs.map(r => { const ls = lixs.filter(l => l.refeitorioId === r.id); return `<li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("cardapio")}</span><div class="t-body"><b>${esc(r.nome)}</b><span>${r.turnos.map(t => `${esc(t.nome)} ${t.inicio}–${t.fim}`).join(" · ")}</span><div style="margin-top:6px">${ls.map(l => `<span class="badge mono" style="margin:2px">${esc(l.numero)} ${esc(l.nome)}</span>`).join("") || '<span class="badge attention">sem lixeiras</span>'}</div></div>${pode ? `<button class="btn btn-sm" data-er="${r.id}">${icon("editar")}Editar</button>` : ""}</li>`; }).join("")}</ul>` : M.ui.empty({ ic: "cardapio", title: "Nenhum refeitório nesta unidade" })}</div></section>`; }).join("")
        : `<div class="card">${M.ui.empty({ ic: "predio", title: "Nenhuma unidade cadastrada", text: "Comece pela unidade (planta, filial ou contrato) e depois cadastre os refeitórios." })}</div>`}
        ${lixs.length ? `<p class="small muted">As lixeiras são gerenciadas em <a href="#/lixeiras" id="goLx">Lixeiras</a>, com a empresa ativa no contexto.</p>` : ""}</div>`;
      $("#goLx") && ($("#goLx").onclick = ev => { ev.preventDefault(); M.app.setCtx(id); location.hash = "#/lixeiras"; });
      $("#nUni") && ($("#nUni").onclick = () => formUni(e, null));
      $("#nRef") && ($("#nRef").onclick = () => formRef(e, null));
      $$("[data-eu]", p).forEach(b => b.onclick = () => formUni(e, M.store.q.unidade(b.dataset.eu)));
      $$("[data-er]", p).forEach(b => b.onclick = () => formRef(e, M.store.q.refeitorio(b.dataset.er)));
      $$("[data-du]", p).forEach(b => b.onclick = async () => { const u = M.store.q.unidade(b.dataset.du); if (!(await M.ui.confirm({ title: `Remover a unidade ${esc(u.nome)}?`, text: "A unidade não tem refeitórios. A remoção fica registrada na auditoria.", ok: "Remover", danger: true }))) return; M.store.commit(db => { db.unidades = db.unidades.filter(x => x.id !== u.id); }, { acao: "Removeu unidade", entidade: "Unidade", detalhe: u.nome, empresaId: id }); M.app.rerender(); M.ui.toast("Unidade removida."); });
    }
    if (st.aba === "contrato") {
      p.innerHTML = `<div class="grid g-2"><section class="card card-pad"><h2>Contrato</h2><dl class="def-list" style="margin-top:12px"><dt>Preço por kg</dt><dd>${brl(e.contrato.precoKg)}</dd><dt>Base da cobrança</dt><dd>${e.contrato.cobranca === "coleta" ? "Peso coletado (bombonas)" : "Peso das lixeiras com balança"}</dd><dt>Início</dt><dd>${M.fmtBR(e.contrato.inicio)}</dd><dt>Meta</dt><dd>${e.metaG ? e.metaG + " g por refeição" : "não definida"}</dd></dl></section>
        <section class="card card-pad"><h2>Módulo contratado</h2><div class="stack-sm" style="margin-top:12px">${Object.values(M.MODULOS).map(m => `<div class="card card-pad" style="${m.id === e.modulo ? "border-color:var(--text-primary);background:var(--surface-accent-soft)" : ""}"><div class="row-between"><b>${m.nome} · ${m.titulo}</b>${m.id === e.modulo ? '<span class="badge success">contratado</span>' : ""}</div><p class="small muted" style="margin-top:4px">${m.desc}</p><div class="row" style="margin-top:6px">${m.cats.map(c => M.vh.catTag(c.id)).join(" ")}</div></div>`).join("")}</div>
        <p class="xs muted" style="margin-top:10px">Nomes, preços e regras de upgrade dos módulos estão a validar com a Massalas (H-04, P-12).</p></section></div>`;
    }
    if (st.aba === "implantacao") {
      const etapa = e.implantacao?.etapa ?? 0;
      p.innerHTML = `<section class="card card-pad"><div class="row-between"><div><h2>Etapas MGR®</h2><p class="small muted">Metodologia descrita no site: da cozinha à compostagem. Acompanhamento demonstrativo (H-05).</p></div>${pode && etapa < M.ETAPAS_MGR.length - 1 ? `<button class="btn btn-primary" id="avancar">${icon("check")}Concluir “${M.ETAPAS_MGR[etapa]}”</button>` : ""}</div>
        <ol class="task-list" style="margin-top:12px">${M.ETAPAS_MGR.map((n, i) => `<li><span class="t-icon" style="background:${i < etapa ? "var(--status-success-bg)" : i === etapa ? "var(--status-attention-bg)" : "var(--surface-sunken)"};color:${i < etapa ? "var(--status-success)" : i === etapa ? "var(--status-attention)" : "var(--text-secondary)"}">${i < etapa ? icon("check") : `<b>${i + 1}</b>`}</span><div class="t-body"><b>${n}</b><span>${i < etapa ? "concluída" : i === etapa ? "em andamento" : "pendente"}${i === 1 ? ` · ${e.implantacao?.treinamentos || 0} treinamento(s) de equipe` : ""}</span></div></li>`).join("")}</ol>
        <div class="progress" style="margin-top:12px" role="progressbar" aria-valuemin="0" aria-valuemax="${M.ETAPAS_MGR.length}" aria-valuenow="${etapa + 1}" aria-label="Progresso da implantação"><i style="width:${(etapa + 1) / M.ETAPAS_MGR.length * 100}%"></i></div></section>`;
      $("#avancar") && ($("#avancar").onclick = () => { M.store.commit(db => { const x = db.empresas.find(y => y.id === id); x.implantacao.etapa = Math.min(M.ETAPAS_MGR.length - 1, x.implantacao.etapa + 1); if (x.implantacao.etapa === M.ETAPAS_MGR.length - 1 && x.status === "implantacao") x.status = "ativa"; }, { acao: "Avançou implantação", entidade: "Empresa", detalhe: `${e.nome} · ${M.ETAPAS_MGR[etapa]} concluída`, empresaId: id }); M.app.rerender(); M.ui.toast(`Etapa “${M.ETAPAS_MGR[etapa]}” concluída.`); });
    }
    if (st.aba === "usuarios") {
      p.innerHTML = `<section class="card"><div class="card-head"><div><h2>Usuários da empresa</h2></div>${M.auth.canRoute("usuarios") ? `<a class="btn btn-sm" href="#/usuarios" id="goU">${icon("usuarios")}Gerenciar usuários</a>` : ""}</div><div id="tbU"></div></section>`;
      M.ui.table($("#tbU"), { caption: "Usuários", rows: users, empty: M.ui.empty({ ic: "usuarios", title: "Nenhum usuário nesta empresa" }), cols: [{ key: "nome", label: "Nome", html: u => `<b>${esc(u.nome)}</b><span class="sub">${esc(u.email)}</span>` }, { key: "perfil", label: "Perfil", val: u => M.auth.PERFIS[u.perfil].nome }, { key: "status", label: "Situação", html: u => `<span class="badge ${{ ativo: "success", convite: "info", inativo: "" }[u.status]}">${{ ativo: "Ativo", convite: "Convite enviado", inativo: "Inativo" }[u.status]}</span>` }] });
      $("#goU") && ($("#goU").onclick = () => { if (M.auth.isMassalas()) { M.app.ctx.empresaId = id; } });
    }
  }

  function formUni(e, u) {
    M.ui.modal({ title: u ? "Editar unidade" : "Nova unidade", desc: esc(e.nome), body: `<form id="fu" class="form-grid" novalidate><div class="field full"><label for="uNome">Nome da unidade</label><input class="input" id="uNome" value="${esc(u?.nome || "")}" placeholder="Planta, filial ou contrato"></div><div class="field full"><label for="uCid">Cidade – UF</label><input class="input" id="uCid" value="${esc(u?.cidade || "")}"></div></form>`,
      foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="uOk">Salvar</button>`,
      onOpen: (dlg, close) => { $("#uOk", dlg).onclick = () => { if (!M.ui.validate($("#fu", dlg), { "#uNome": v => !v.trim() ? "Informe o nome." : "" })) return; const data = { nome: $("#uNome", dlg).value.trim(), cidade: $("#uCid", dlg).value.trim() };
        M.store.commit(db => { if (u) Object.assign(db.unidades.find(x => x.id === u.id), data); else db.unidades.push({ id: M.uid("uni"), empresaId: e.id, ...data }); }, { acao: u ? "Editou unidade" : "Cadastrou unidade", entidade: "Unidade", detalhe: data.nome, empresaId: e.id }); close(); M.app.rerender(); M.ui.toast("Unidade salva."); }; } });
  }
  function formRef(e, r) {
    const unis = M.store.q.unidadesDe(e.id);
    let turnos = (r?.turnos || [{ id: "cafe", nome: "Café da manhã", inicio: "05:30", fim: "08:30" }, { id: "almoco", nome: "Almoço", inicio: "11:00", fim: "14:00" }, { id: "jantar", nome: "Jantar", inicio: "18:00", fim: "21:00" }]).map(t => ({ ...t }));
    M.ui.modal({ title: r ? "Editar refeitório" : "Novo refeitório", desc: esc(e.nome), wide: true,
      body: `<form id="fr" class="form-grid" novalidate><div class="field"><label for="rUni">Unidade</label><select class="select" id="rUni">${unis.map(u => `<option value="${u.id}"${r?.unidadeId === u.id ? " selected" : ""}>${esc(u.nome)}</option>`).join("")}</select></div>
        <div class="field"><label for="rNome">Nome do refeitório</label><input class="input" id="rNome" value="${esc(r?.nome || "")}"></div>
        <div class="full"><span class="field-label">Turnos</span><div id="tl" class="stack-sm" style="margin-top:6px"></div><button type="button" class="btn btn-sm" id="addT" style="margin-top:8px">${icon("mais")}Adicionar turno</button></div></form>`,
      foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="rOk">Salvar</button>`,
      onOpen: (dlg, close) => {
        const draw = () => { $("#tl", dlg).innerHTML = turnos.map((t, i) => `<div class="row" style="flex-wrap:nowrap"><input class="input" aria-label="Nome do turno" value="${esc(t.nome)}" data-i="${i}" data-k="nome"><input class="input" type="time" aria-label="Início" value="${t.inicio}" data-i="${i}" data-k="inicio" style="width:110px"><input class="input" type="time" aria-label="Fim" value="${t.fim}" data-i="${i}" data-k="fim" style="width:110px"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rm="${i}" aria-label="Remover turno" ${turnos.length < 2 ? "disabled" : ""}>${icon("x")}</button></div>`).join("");
          $$("[data-k]", dlg).forEach(x => x.oninput = () => { turnos[x.dataset.i][x.dataset.k] = x.value; }); $$("[data-rm]", dlg).forEach(b => b.onclick = () => { turnos.splice(+b.dataset.rm, 1); draw(); }); };
        draw(); $("#addT", dlg).onclick = () => { turnos.push({ id: "", nome: "Ceia", inicio: "22:00", fim: "23:30" }); draw(); };
        $("#rOk", dlg).onclick = () => {
          if (!M.ui.validate($("#fr", dlg), { "#rNome": v => !v.trim() ? "Informe o nome." : "" })) return;
          const ts = turnos.filter(t => t.nome.trim()).map(t => ({ id: t.id || M.slug(t.nome), nome: t.nome.trim(), inicio: t.inicio, fim: t.fim }));
          if (!ts.length || ts.some(t => !t.inicio || !t.fim)) { M.ui.toast("Informe ao menos um turno com início e fim.", "danger"); return; }
          if (new Set(ts.map(t => t.id)).size !== ts.length) { M.ui.toast("Há turnos com o mesmo nome.", "danger"); return; }
          const data = { unidadeId: $("#rUni", dlg).value, nome: $("#rNome", dlg).value.trim(), turnos: ts };
          M.store.commit(db => { if (r) Object.assign(db.refeitorios.find(x => x.id === r.id), data); else db.refeitorios.push({ id: M.uid("ref"), base: {}, fechaDom: false, semDemo: true, ...data }); }, { acao: r ? "Editou refeitório" : "Cadastrou refeitório", entidade: "Refeitório", detalhe: data.nome, empresaId: e.id });
          close(); M.app.rerender(); M.ui.toast(r ? "Refeitório salvo." : "Refeitório cadastrado. Cadastre as lixeiras em Lixeiras.");
        };
      } });
  }
  M.views.empresas = { title: "Empresas", render };
})(window.M);

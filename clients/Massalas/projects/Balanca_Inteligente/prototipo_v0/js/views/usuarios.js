/* Usuários e perfis: convite, edição, ativação e matriz de permissões. */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;
  const { head } = M.vh;
  const st = { aba: "lista", busca: "", perfil: "all", status: "all" };
  const STS = { ativo: ["success", "Ativo"], convite: ["info", "Convite enviado"], inativo: ["", "Inativo"] };

  const ROTA_NOMES = { painel: "Painel", desperdicio: "Desperdício", pesagens: "Pesagens", lixeiras: "Lixeiras", coletas: "Coletas", faturas: "Faturas", refeicoes: "Refeições", cardapio: "Cardápio", compras: "Compras", custos: "Custos do descarte", empresas: "Empresas", usuarios: "Usuários", configuracoes: "Configurações", auditoria: "Auditoria", ajuda: "Ajuda" };
  const ACAO_NOMES = { "pesagem.classificar": "Classificar pesagens", "pesagem.registrar": "Lançar pesagem manual", "lixeira.editar": "Cadastrar e editar lixeiras", "coleta.registrar": "Agendar e registrar coletas", "fatura.fechar": "Fechar e enviar faturas", "contrato.editar": "Editar contrato e módulo", "dados.importar": "Informar refeições, cardápio e compras", "custos.editar": "Editar custos do descarte", "empresa.criar": "Cadastrar empresas", "empresa.editar": "Editar empresas e estrutura", "empresa.meta": "Definir meta de desperdício", "usuario.gerenciar": "Gerenciar usuários", "usuario.todos": "Gerenciar usuários de todas as empresas", "config.global": "Parâmetros globais", "auditoria.todas": "Auditoria de todas as empresas", "relatorio.exportar": "Exportar CSV e relatórios" };

  /* perfis que o usuário atual pode atribuir */
  function perfisAtribuiveis() {
    const u = M.auth.user();
    if (M.auth.can("usuario.todos")) return Object.keys(M.auth.PERFIS);
    return ["gestor_esg", "gestor_ref", "consulta"].filter(p => p !== "gestor_esg" || u.perfil === "gestor_esg");
  }

  function render(el) {
    const me = M.auth.user(); const todos = M.auth.can("usuario.todos"); const pode = M.auth.can("usuario.gerenciar");
    const base = M.db.usuarios.filter(u => todos || u.empresaId === me.empresaId);
    const q = M.slug(st.busca);
    const list = base.filter(u => (!q || M.slug(u.nome + " " + u.email).includes(q)) && (st.perfil === "all" || u.perfil === st.perfil) && (st.status === "all" || u.status === st.status));
    el.innerHTML = `${head({ eyebrow: "Administração", title: "Usuários e perfis", lead: todos ? "Usuários da Massalas e de todos os clientes." : `Usuários de ${esc(M.store.q.empresa(me.empresaId)?.nome || "")}.`, actions: pode ? `<button class="btn btn-primary" id="convidar">${icon("mais")}Convidar usuário</button>` : "" })}
      <div class="tabs" role="tablist"><button role="tab" data-aba="lista" aria-selected="${st.aba === "lista"}">Usuários (${base.length})</button><button role="tab" data-aba="matriz" aria-selected="${st.aba === "matriz"}">Perfis e permissões</button></div>
      <div id="aba"></div>`;
    $$("[data-aba]", el).forEach(b => b.onclick = () => { st.aba = b.dataset.aba; render(el); });
    $("#convidar") && ($("#convidar").onclick = () => form(null));
    const box = $("#aba");
    if (st.aba === "matriz") return matriz(box);
    box.innerHTML = `<div class="stack"><div class="filters" role="search">
        <div class="field grow"><label for="uBusca">Buscar</label><input class="input" id="uBusca" value="${esc(st.busca)}" placeholder="Nome ou e-mail"></div>
        <div class="field"><label for="uPerf">Perfil</label><select class="select" id="uPerf"><option value="all">Todos</option>${Object.entries(M.auth.PERFIS).map(([k, p]) => `<option value="${k}"${st.perfil === k ? " selected" : ""}>${esc(p.nome)}</option>`).join("")}</select></div>
        <div class="field"><label for="uSt">Situação</label><select class="select" id="uSt">${[["all", "Todas"], ["ativo", "Ativos"], ["convite", "Convite enviado"], ["inativo", "Inativos"]].map(([v, l]) => `<option value="${v}"${st.status === v ? " selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <section class="card"><div id="tb"></div></section></div>`;
    $("#uBusca").oninput = M.debounce(e => { st.busca = e.target.value; render(el); const i = $("#uBusca"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250);
    $("#uPerf").onchange = e => { st.perfil = e.target.value; render(el); };
    $("#uSt").onchange = e => { st.status = e.target.value; render(el); };
    M.ui.table($("#tb"), { caption: "Usuários", rows: list, pageSize: 20, sort: { key: "nome", dir: "asc" }, empty: M.ui.empty({ ic: "usuarios", title: "Nenhum usuário encontrado" }),
      cols: [{ key: "nome", label: "Usuário", sortVal: u => u.nome, html: u => `<div class="row" style="flex-wrap:nowrap"><span class="avatar">${esc(u.nome.split(" ").slice(0, 2).map(s => s[0]).join(""))}</span><span><b>${esc(u.nome)}</b>${u.id === me.id ? ' <span class="badge brand">você</span>' : ""}<span class="sub">${esc(u.email)}</span></span></div>` },
        { key: "perfil", label: "Perfil", sortVal: u => u.perfil, html: u => `${esc(M.auth.PERFIS[u.perfil].nome)}${u.perfil === "gestor_ref" && u.refeitorios?.length ? `<span class="sub">${u.refeitorios.map(r => esc(M.store.q.refeitorio(r)?.nome || "")).join(", ")}</span>` : ""}` },
        { key: "emp", label: "Empresa", sortVal: u => u.empresaId || "", val: u => u.empresaId ? M.store.q.empresa(u.empresaId)?.nome || "—" : "Massalas" },
        { key: "acesso", label: "Último acesso", sortVal: u => u.ultimoAcesso || "", val: u => u.ultimoAcesso ? M.relTime(u.ultimoAcesso) : "—" },
        { key: "status", label: "Situação", sortVal: u => u.status, html: u => `<span class="badge ${STS[u.status][0]}"><span class="dot"></span>${STS[u.status][1]}</span>` },
        { key: "ac", label: "Ações", sortable: false, html: u => pode && (todos || u.perfil !== "admin") ? `<button class="btn btn-sm btn-ghost btn-icon" data-menu="${u.id}" aria-label="Ações para ${esc(u.nome)}">⋯</button>` : "" }] });
    const wire = () => $$("[data-menu]", el).forEach(b => b.onclick = ev => {
      const u = M.store.q.usuario(b.dataset.menu); const self = u.id === me.id;
      M.ui.menu(ev.currentTarget, `<button data-a="editar">${icon("editar")}Editar</button>${u.status === "convite" ? `<button data-a="reenviar">${icon("email")}Reenviar convite</button>` : `<button data-a="senha">${icon("cadeado")}Enviar redefinição de senha</button>`}<hr>${self ? '<div class="menu-head">Você não pode desativar o próprio acesso.</div>' : u.status === "inativo" ? `<button data-a="ativar">${icon("ok")}Reativar</button>` : `<button data-a="desativar" style="color:var(--status-danger)">${icon("erro")}Desativar</button>`}`,
        (m, close) => $$("[data-a]", m).forEach(x => x.onclick = async () => {
          close(); const a = x.dataset.a;
          if (a === "editar") return form(u);
          if (a === "reenviar" || a === "senha") { M.store.commit(() => { }, { acao: a === "reenviar" ? "Reenviou convite" : "Enviou redefinição de senha", entidade: "Usuário", detalhe: u.email, empresaId: u.empresaId }); return M.ui.toast(`${a === "reenviar" ? "Convite reenviado" : "Link de redefinição enviado"} para ${esc(u.email)} (simulado).`, "info"); }
          if (a === "desativar" && !(await M.ui.confirm({ title: `Desativar ${esc(u.nome)}?`, text: "A pessoa perde o acesso imediatamente. O histórico e a auditoria são mantidos. É possível reativar depois.", ok: "Desativar", danger: true }))) return;
          M.store.commit(db => { db.usuarios.find(y => y.id === u.id).status = a === "ativar" ? "ativo" : "inativo"; }, { acao: a === "ativar" ? "Reativou usuário" : "Desativou usuário", entidade: "Usuário", detalhe: u.email, empresaId: u.empresaId });
          render(el); M.ui.toast(a === "ativar" ? "Usuário reativado." : "Usuário desativado.");
        }));
    });
    wire(); $("#tb").addEventListener("table:draw", wire);

    function form(orig) {
      const perfis = perfisAtribuiveis(); const emps = todos ? M.db.empresas : M.db.empresas.filter(e => e.id === me.empresaId);
      const d = orig ? { ...orig, refeitorios: [...(orig.refeitorios || [])] } : { nome: "", email: "", perfil: perfis.includes("gestor_ref") ? "gestor_ref" : perfis[0], empresaId: me.empresaId || emps[0]?.id, refeitorios: [] };
      M.ui.modal({ title: orig ? `Editar ${orig.nome}` : "Convidar usuário", desc: orig ? "" : "A pessoa recebe um convite por e-mail para definir a senha (envio simulado).",
        body: `<form id="fu" class="form-grid" novalidate>
          <div class="field full"><label for="nNome">Nome completo</label><input class="input" id="nNome" value="${esc(d.nome)}" autocomplete="name"></div>
          <div class="field full"><label for="nEmail">E-mail corporativo</label><input class="input" id="nEmail" type="email" value="${esc(d.email)}" autocomplete="email" ${orig ? "disabled" : ""}>${orig ? '<span class="hint">O e-mail é o identificador de acesso e não pode ser alterado.</span>' : ""}</div>
          <div class="field"><label for="nPerf">Perfil</label><select class="select" id="nPerf" ${orig?.id === me.id ? "disabled" : ""}>${Object.entries(M.auth.PERFIS).filter(([k]) => perfis.includes(k) || k === d.perfil).map(([k, p]) => `<option value="${k}"${d.perfil === k ? " selected" : ""}>${esc(p.nome)}</option>`).join("")}</select><span class="hint" id="perfHint"></span></div>
          <div class="field" id="boxEmp"><label for="nEmp">Empresa</label><select class="select" id="nEmp" ${todos ? "" : "disabled"}>${emps.map(e => `<option value="${e.id}"${d.empresaId === e.id ? " selected" : ""}>${esc(e.nome)}</option>`).join("")}</select></div>
          <div class="field full" id="boxRefs"><span class="field-label">Refeitórios sob responsabilidade</span><div id="refsList" class="chips" style="margin-top:6px"></div><span class="hint">O gestor de refeitório vê só os refeitórios marcados.</span></div></form>`,
        foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="nOk">${orig ? "Salvar" : "Enviar convite"}</button>`,
        onOpen: (dlg, close) => {
          const sync = () => {
            const p = $("#nPerf", dlg).value; const massalas = M.auth.PERFIS[p].escopo === "massalas";
            $("#perfHint", dlg).textContent = M.auth.PERFIS[p].desc;
            $("#boxEmp", dlg).hidden = massalas; $("#boxRefs", dlg).hidden = p !== "gestor_ref";
            const refs = M.store.q.refeitoriosDe($("#nEmp", dlg).value); d.refeitorios = d.refeitorios.filter(r => refs.some(x => x.id === r));
            $("#refsList", dlg).innerHTML = refs.map(r => `<button type="button" class="chip" data-r="${r.id}" aria-pressed="${d.refeitorios.includes(r.id)}">${esc(M.store.q.refLabel(r.id))}</button>`).join("") || '<span class="small muted">Esta empresa ainda não tem refeitórios.</span>';
            $$("[data-r]", dlg).forEach(b => b.onclick = () => { const id = b.dataset.r; d.refeitorios = d.refeitorios.includes(id) ? d.refeitorios.filter(x => x !== id) : [...d.refeitorios, id]; sync(); });
          };
          $("#nPerf", dlg).onchange = sync; $("#nEmp", dlg).onchange = sync; sync();
          $("#nOk", dlg).onclick = () => {
            const em = $("#nEmail", dlg).value.trim().toLowerCase();
            if (!M.ui.validate($("#fu", dlg), { "#nNome": v => v.trim().split(/\s+/).length < 2 ? "Informe nome e sobrenome." : "", "#nEmail": v => orig ? "" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "Informe um e-mail válido." : M.db.usuarios.some(u => u.email.toLowerCase() === em) ? "Já existe um usuário com este e-mail." : "" })) return;
            const p = $("#nPerf", dlg).value; const massalas = M.auth.PERFIS[p].escopo === "massalas";
            if (p === "gestor_ref" && !d.refeitorios.length) { M.ui.toast("Marque ao menos um refeitório para o gestor.", "danger"); return; }
            const data = { nome: $("#nNome", dlg).value.trim(), perfil: p, empresaId: massalas ? null : $("#nEmp", dlg).value, refeitorios: p === "gestor_ref" ? d.refeitorios : [] };
            M.store.commit(db => { if (orig) Object.assign(db.usuarios.find(u => u.id === orig.id), data); else db.usuarios.push({ id: M.uid("u"), email: em, status: "convite", ...data }); },
              { acao: orig ? "Editou usuário" : "Convidou usuário", entidade: "Usuário", detalhe: `${orig ? orig.email : em} · ${M.auth.PERFIS[p].nome}`, empresaId: data.empresaId });
            close(); render(el); M.ui.toast(orig ? "Usuário atualizado." : `Convite enviado para ${esc(em)} (simulado). Senha inicial de demonstração: ${M.auth.SENHA_DEMO}`, "success", 6000);
          };
        } });
    }
  }

  function matriz(box) {
    const perfis = Object.keys(M.auth.PERFIS);
    const cell = ok => ok ? `<span class="badge success" aria-label="permitido">${icon("check", 'width="12" height="12"')}</span>` : '<span class="muted" aria-label="não permitido">—</span>';
    box.innerHTML = `<div class="stack"><div class="alert info">${icon("info")}<div class="alert-body"><b>Matriz derivada das regras da plataforma.</b><p>Perfis inferidos a partir do site e da conversa; papéis e hierarquia ainda precisam ser validados com a Massalas (P-01, P-13).</p></div></div>
      <section class="card"><div class="card-head"><h2>Perfis</h2></div><div class="card-body grid g-3">${perfis.map(p => `<div class="card card-pad"><b>${esc(M.auth.PERFIS[p].nome)}</b><span class="badge ${M.auth.PERFIS[p].escopo === "massalas" ? "brand" : "info"}" style="margin-left:6px">${M.auth.PERFIS[p].escopo === "massalas" ? "Massalas" : "Cliente"}</span><p class="small muted" style="margin-top:6px">${esc(M.auth.PERFIS[p].desc)}</p></div>`).join("")}</div></section>
      <section class="card"><div class="card-head"><h2>Telas</h2></div><div class="table-wrap"><table class="table"><thead><tr><th>Tela</th>${perfis.map(p => `<th class="num">${esc(M.auth.PERFIS[p].curto)}</th>`).join("")}</tr></thead><tbody>${Object.keys(ROTA_NOMES).map(r => `<tr><td>${ROTA_NOMES[r]}</td>${perfis.map(p => `<td class="num">${cell(M.auth.ROTAS[p].has(r))}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>
      <section class="card"><div class="card-head"><h2>Ações</h2></div><div class="table-wrap"><table class="table"><thead><tr><th>Ação</th>${perfis.map(p => `<th class="num">${esc(M.auth.PERFIS[p].curto)}</th>`).join("")}</tr></thead><tbody>${Object.keys(ACAO_NOMES).map(a => `<tr><td>${ACAO_NOMES[a]}</td>${perfis.map(p => `<td class="num">${cell(M.auth.ACOES[p].has(a))}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section></div>`;
  }
  M.views.usuarios = { title: "Usuários e perfis", render, ROTA_NOMES, ACAO_NOMES };
})(window.M);

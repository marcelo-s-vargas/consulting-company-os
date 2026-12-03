/* Shell: sessão, tema, contexto (cliente/refeitório), navegação, roteamento e notificações. */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;
  M.views = M.views || {};

  /* ---------- tema ---------- */
  const theme = {
    get: () => M.db?.prefs?.[M.auth.user()?.id]?.tema || localStorage.getItem("massalas.tema") || "auto",
    apply(v) { if (v === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", v); },
    set(v) {
      try { localStorage.setItem("massalas.tema", v); } catch (e) { /* ok */ }
      const u = M.auth.user(); if (u) M.store.commit(db => { (db.prefs[u.id] ??= {}).tema = v; }, null);
      theme.apply(v); M.app?.rerender?.();
    },
  };
  M.theme = theme;

  /* ---------- navegação ---------- */
  const NAV = [
    { grupo: "Visão geral" },
    { r: "desperdicio", label: "Desperdício", ic: "desperdicio" },
    { r: "painel", label: "Painel", ic: "painel" },
    { grupo: "Operação" },
    { r: "pesagens", label: "Pesagens", ic: "balanca", badge: "nc" },
    { r: "lixeiras", label: "Lixeiras", ic: "lixeira", badge: "lx" },
    { r: "coletas", label: "Coletas", ic: "caminhao" },
    { r: "faturas", label: "Faturas", ic: "fatura" },
    { grupo: "Dados do refeitório" },
    { r: "refeicoes", label: "Refeições servidas", ic: "pessoas" },
    { r: "cardapio", label: "Cardápio", ic: "cardapio" },
    { r: "compras", label: "Compras", ic: "carrinho" },
    { r: "custos", label: "Custos do descarte", ic: "moeda" },
    { grupo: "Administração" },
    { r: "empresas", label: "Empresas", ic: "predio" },
    { r: "usuarios", label: "Usuários e perfis", ic: "usuarios" },
    { r: "auditoria", label: "Auditoria", ic: "historico" },
    { r: "configuracoes", label: "Configurações", ic: "config" },
    { r: "ajuda", label: "Ajuda e glossário", ic: "ajuda" },
  ];
  /* rotas que exigem um cliente selecionado */
  const PRECISA_EMPRESA = new Set(["desperdicio", "pesagens", "lixeiras", "refeicoes", "cardapio", "compras", "custos"]);

  /* ---------- accordions do menu (melhoria de UX/UI) ---------- */
  const GRUPO_PADRAO_ABERTO = "Visão geral";
  const slugGrupo = nome => "nav-grupo-" + nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  function grupoDaRota(rota) {
    let atual = null;
    for (const it of NAV) { if (it.grupo) { atual = it.grupo; continue; } if (it.r === rota) return atual; }
    return null;
  }
  function grupoAberto(nome) {
    const u = M.auth.user(); const prefs = (M.db.prefs[u.id] || {}).sidebarGrupos || {};
    return prefs[nome] ?? (nome === GRUPO_PADRAO_ABERTO || nome === grupoDaRota(current.route));
  }
  function toggleGrupo(nome) {
    const u = M.auth.user();
    M.store.commit(db => {
      const p = (db.prefs[u.id] ??= {});
      const atuais = { ...(p.sidebarGrupos || {}) };
      atuais[nome] = !grupoAberto(nome);
      p.sidebarGrupos = atuais;
    }, null);
  }

  /* ---------- contexto ---------- */
  const ctx = { empresaId: null, refId: "all" };
  function loadCtx() {
    const u = M.auth.user(); const p = M.db.prefs[u.id] || {};
    const emps = M.auth.empresasVisiveis();
    ctx.empresaId = M.auth.isMassalas() ? (p.empresaId && (p.empresaId === "all" || emps.some(e => e.id === p.empresaId)) ? p.empresaId : "all") : u.empresaId;
    const refs = ctx.empresaId === "all" ? [] : M.auth.refeitoriosVisiveis(ctx.empresaId);
    ctx.refId = p.refId && refs.some(r => r.id === p.refId) ? p.refId : (u.perfil === "gestor_ref" && refs.length === 1 ? refs[0].id : "all");
  }
  /* Home: Desperdício é a página inicial (Evolução 8.0), exceto para quem está no escopo
     "todos os clientes" (equipe Massalas sem empresa escolhida) — Desperdício exige uma
     empresa (PRECISA_EMPRESA) e não tem uma visão agregada de carteira; Painel tem. */
  function homeRoute() { return M.auth.canRoute("desperdicio") && ctx.empresaId !== "all" ? "desperdicio" : "painel"; }
  function setCtx(empresaId, refId = "all") {
    ctx.empresaId = empresaId; ctx.refId = refId;
    const u = M.auth.user(); M.store.commit(db => { Object.assign(db.prefs[u.id] ??= {}, { empresaId, refId }); }, null);
    renderShell(); route();
  }
  /* escopo de dados derivado do contexto */
  function scope() {
    const emps = M.auth.empresasVisiveis();
    const empIds = ctx.empresaId === "all" ? emps.map(e => e.id) : [ctx.empresaId];
    const emp = ctx.empresaId === "all" ? null : M.store.q.empresa(ctx.empresaId);
    const refsAll = empIds.flatMap(id => M.auth.refeitoriosVisiveis(id));
    const refIds = ctx.refId !== "all" && refsAll.some(r => r.id === ctx.refId) ? [ctx.refId] : refsAll.map(r => r.id);
    return { empIds, emp, refIds, refs: refsAll, modulo: emp?.modulo || null, todos: ctx.empresaId === "all" };
  }

  /* ---------- shell ---------- */
  function counts() {
    const s = scope(); const sete = M.addDays(M.TODAY, -7);
    const nc = M.auth.canRoute("pesagens") && !s.todos ? M.model.eventos(s.refIds, sete, M.TODAY).filter(e => !e.cat).length : 0;
    const lx = M.auth.canRoute("lixeiras") ? M.store.q.lixeirasDe(s.refIds).filter(l => l.status === "offline").length : 0;
    return { nc, lx };
  }
  function renderShell() {
    const u = M.auth.user(); const p = M.auth.PERFIS[u.perfil]; const c = counts();
    const grupos = []; let atual = null;
    for (const it of NAV) {
      if (it.grupo) { atual = { nome: it.grupo, aberto: grupoAberto(it.grupo), itens: [] }; grupos.push(atual); continue; }
      if (!M.auth.canRoute(it.r) || !atual) continue;
      const n = it.badge ? c[it.badge] : 0;
      atual.itens.push(`<a href="#/${it.r}" data-r="${it.r}"${atual.aberto ? "" : ' tabindex="-1"'}>${icon(it.ic)}<span>${it.label}</span>${n ? `<span class="count" aria-label="${n} pendentes">${n}</span>` : ""}</a>`);
    }
    const navHtml = grupos.filter(g => g.itens.length).map(g => {
      const id = slugGrupo(g.nome);
      return `<div class="nav-section"><button type="button" class="nav-group" data-grupo="${esc(g.nome)}" aria-expanded="${g.aberto}" aria-controls="${id}"><span>${esc(g.nome)}</span>${icon("seta", `class="chev${g.aberto ? " aberto" : ""}"`)}</button>
        <div class="nav-section-body${g.aberto ? " aberto" : ""}" id="${id}"${g.aberto ? "" : ' aria-hidden="true"'}><div class="nav-section-inner">${g.itens.join("")}</div></div></div>`;
    }).join("");
    $("#sidebar").innerHTML = `<div class="sidebar-brand"><img src="assets/logo-massalas-branco.svg" alt="Massalas — gestão de resíduos orgânicos" width="160" height="34"><span class="env">Demo</span></div>
      <nav class="nav" aria-label="Menu principal" data-tour="menu">${navHtml}</nav>
      <div class="sidebar-foot">Dados fictícios para demonstração.<br><button id="resetDemo">Reiniciar demonstração</button></div>`;
    $$("[data-grupo]").forEach(b => b.onclick = () => toggleGrupo(b.dataset.grupo));
    $("#resetDemo").onclick = async () => { if (await M.ui.confirm({ title: "Reiniciar a demonstração?", text: "Todas as alterações feitas neste navegador serão apagadas e os dados de exemplo voltarão ao estado inicial. Você continuará conectado.", ok: "Reiniciar", danger: true })) { const uid = u.id; M.store.reset(); if (!M.db.usuarios.some(x => x.id === uid)) { M.auth.logout(); location.replace("index.html"); return; } loadCtx(); renderShell(); route(); M.ui.toast("Demonstração reiniciada."); } };

    // contexto
    const emps = M.auth.empresasVisiveis();
    const emp = ctx.empresaId === "all" ? null : M.store.q.empresa(ctx.empresaId);
    const refs = emp ? M.auth.refeitoriosVisiveis(emp.id) : [];
    const ref = ctx.refId !== "all" ? M.store.q.refeitorio(ctx.refId) : null;
    const nAlert = M.model.alertas(scope().empIds, alertRefs()).filter(a => (M.auth.isMassalas() || !a.massalas) && !M.db.notifLidas.includes(a.id)).length;
    $("#topbar").innerHTML = `
      <button class="btn btn-ghost btn-icon menu-toggle" id="navToggle" aria-label="Abrir menu" aria-expanded="false">${icon("menu")}</button>
      <div class="context" role="group" aria-label="Contexto de dados" data-tour="contexto">
        ${M.auth.isMassalas() || emps.length > 1 ? `<button class="ctx-btn" id="ctxEmp" aria-haspopup="menu">${icon("predio")}<span class="t"><small>Cliente</small>${esc(emp ? emp.nome : "Todos os clientes")}</span>${icon("seta")}</button>`
          : `<span class="ctx-btn" style="cursor:default">${icon("predio")}<span class="t"><small>Empresa</small>${esc(emp?.nome || "")}</span></span>`}
        ${emp ? `<span class="ctx-sep" aria-hidden="true">/</span><button class="ctx-btn ctx-ref" id="ctxRef" aria-haspopup="menu">${icon("cardapio")}<span class="t"><small>Refeitório</small>${esc(ref ? M.store.q.refLabel(ref.id) : refs.length === 1 ? M.store.q.refLabel(refs[0].id) : "Todos os refeitórios")}</span>${refs.length > 1 ? icon("seta") : ""}</button>` : ""}
      </div>
      <div class="topbar-actions">
        <button class="btn btn-ghost btn-icon" id="helpBtn" aria-label="Ajuda e tour guiado" aria-haspopup="menu">${icon("ajuda")}</button>
        <button class="btn btn-ghost btn-icon notif" id="notifBtn" aria-label="Notificações${nAlert ? `: ${nAlert} novas` : ""}">${icon("sino")}${nAlert ? `<span class="dotc">${nAlert > 9 ? "9+" : nAlert}</span>` : ""}</button>
        <button class="btn btn-ghost btn-icon" id="themeBtn" aria-label="Tema: ${{ light: "claro", dark: "escuro", auto: "automático" }[theme.get()]}">${icon({ light: "sol", dark: "lua", auto: "auto" }[theme.get()])}</button>
        <button class="user-btn" id="userBtn" aria-haspopup="menu"><span class="avatar">${esc(initials(u.nome))}</span><span class="u-txt"><b>${esc(u.nome)}</b><small>${esc(p.curto)}</small></span></button>
      </div>`;
    $("#navToggle").onclick = () => { const o = $("#app").classList.toggle("nav-open"); $("#navToggle").setAttribute("aria-expanded", o); if (o) $("#sidebar a")?.focus(); };
    $("#ctxEmp") && ($("#ctxEmp").onclick = e => M.ui.menu(e.currentTarget,
      (M.auth.isMassalas() ? `<button data-e="all">${icon("painel")}Todos os clientes</button><hr>` : "") + emps.map(x => `<button data-e="${x.id}">${icon("predio")}<span>${esc(x.nome)}<br><small class="muted">${esc(M.MODULOS[x.modulo].nome)} · ${x.status === "implantacao" ? "em implantação" : "ativa"}</small></span></button>`).join(""),
      (m, close) => $$("[data-e]", m).forEach(b => b.onclick = () => { close(); setCtx(b.dataset.e); M.ui.toast(`Contexto: ${b.dataset.e === "all" ? "todos os clientes" : esc(M.store.q.empresa(b.dataset.e).nome)}.`, "info", 2200); })));
    $("#ctxRef") && refs.length > 1 && ($("#ctxRef").onclick = e => M.ui.menu(e.currentTarget,
      `<button data-r="all">${icon("predio")}Todos os refeitórios</button><hr>` + refs.map(r => `<button data-r="${r.id}">${icon("cardapio")}${esc(M.store.q.refLabel(r.id))}</button>`).join(""),
      (m, close) => $$("[data-r]", m).forEach(b => b.onclick = () => { close(); setCtx(ctx.empresaId, b.dataset.r); })));
    $("#themeBtn").onclick = e => M.ui.menu(e.currentTarget, [["light", "sol", "Claro"], ["dark", "lua", "Escuro"], ["auto", "auto", "Automático (sistema)"]].map(([v, ic, l]) => `<button data-t="${v}" aria-checked="${theme.get() === v}" role="menuitemradio">${icon(ic)}${l}${theme.get() === v ? " ✓" : ""}</button>`).join(""),
      (m, close) => $$("[data-t]", m).forEach(b => b.onclick = () => { close(); theme.set(b.dataset.t); renderShell(); M.ui.toast("Tema atualizado.", "info", 1800); }));
    $("#notifBtn").onclick = openNotifs;
    $("#helpBtn").onclick = e => M.tour?.helpMenu(e.currentTarget);
    $("#userBtn").onclick = e => M.ui.menu(e.currentTarget, `<div class="menu-head"><b>${esc(u.nome)}</b><br>${esc(u.email)}<br>${esc(p.nome)}${u.empresaId ? " · " + esc(M.store.q.empresa(u.empresaId)?.nome || "") : ""}</div><hr>
      <a href="#/configuracoes">${icon("usuarios")}Meu perfil e preferências</a><a href="#/ajuda">${icon("ajuda")}Ajuda e glossário</a><hr>
      <button data-act="trocar">${icon("trocar")}Entrar com outro perfil (demo)</button><button data-act="sair">${icon("sair")}Sair</button>`,
      (m, close) => { $$("a", m).forEach(a => a.onclick = close); $$("[data-act]", m).forEach(b => b.onclick = () => { close(); sair(b.dataset.act === "trocar" ? "Escolha outro perfil de demonstração." : "Você saiu da plataforma."); }); });
    markNav();
  }
  /* clientes veem alertas só dos refeitórios do seu escopo */
  const alertRefs = () => M.auth.isMassalas() ? null : scope().refs.map(r => r.id);
  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join("").toUpperCase();
  function markNav() { const r = current.route; $$("#sidebar .nav a").forEach(a => a.dataset.r === r ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); }
  function sair(msg) { M.auth.logout(); try { sessionStorage.setItem("massalas.msg", msg); } catch (e) { /* ok */ } location.replace("index.html"); }

  function openNotifs() {
    const list = M.model.alertas(scope().empIds, alertRefs()).filter(a => M.auth.isMassalas() || !a.massalas);
    const lidas = new Set(M.db.notifLidas);
    const body = list.length ? `<ul class="task-list">${list.map(a => `<li><span class="t-icon" style="background:var(--status-${a.nivel}-bg);color:var(--status-${a.nivel})">${icon(a.icone)}</span><div class="t-body"><b>${esc(a.titulo)}${lidas.has(a.id) ? "" : ' <span class="badge attention">nova</span>'}</b><span>${esc(a.texto)}</span><div class="row" style="margin-top:6px"><a class="btn btn-sm" href="${a.rota}" data-go="${a.empresaId}">Ver</a>${lidas.has(a.id) ? "" : `<button class="btn btn-sm btn-ghost" data-lida="${a.id}">Marcar como lida</button>`}</div></div></li>`).join("")}</ul>`
      : M.ui.empty({ ic: "ok", title: "Tudo em dia", text: "Nenhum alerta no contexto atual." });
    const d = M.ui.modal({ title: "Notificações", desc: `${list.length} alerta(s) no contexto atual`, drawer: true, body,
      foot: list.length ? `<button class="btn" data-all>Marcar todas como lidas</button>` : "",
      onOpen: (dlg, close) => {
        $$("[data-lida]", dlg).forEach(b => b.onclick = () => { M.store.commit(db => { db.notifLidas.push(b.dataset.lida); }, null); close(); renderShell(); openNotifs(); });
        $("[data-all]", dlg) && ($("[data-all]", dlg).onclick = () => { M.store.commit(db => { db.notifLidas = [...new Set([...db.notifLidas, ...list.map(a => a.id)])]; }, null); close(); renderShell(); M.ui.toast("Notificações marcadas como lidas."); });
        $$("[data-go]", dlg).forEach(a => a.onclick = () => { close(); if (M.auth.isMassalas() && ctx.empresaId !== a.dataset.go) { ctx.empresaId = a.dataset.go; ctx.refId = "all"; const u = M.auth.user(); M.store.commit(db => { Object.assign(db.prefs[u.id] ??= {}, { empresaId: a.dataset.go, refId: "all" }); }, null); renderShell(); } });
      } });
    return d;
  }

  /* ---------- roteamento ---------- */
  const current = { route: "painel", params: [], query: {} };
  function parseHash() {
    // M.app.testHash: usado só pelo QA, para não esbarrar no limite de navegações do navegador
    const h = (M.app.testHash || location.hash || "#/" + homeRoute()).replace(/^#\/?/, "");
    const [path, qs] = h.split("?"); const parts = path.split("/").filter(Boolean);
    return { route: parts[0] || homeRoute(), params: parts.slice(1), query: Object.fromEntries(new URLSearchParams(qs || "")) };
  }
  let renderToken = 0;
  function route(opts = {}) {
    Object.assign(current, parseHash());
    M.charts.hideTip(); M.ui.closeMenu();
    $("#app").classList.remove("nav-open");
    markNav();
    const el = $("#content");
    const v = M.views[current.route];
    if (!v) { el.innerHTML = notFound(); document.title = "Página não encontrada · Massalas"; return; }
    if (!M.auth.canRoute(current.route)) { el.innerHTML = forbidden(); document.title = "Acesso restrito · Massalas"; return; }
    document.title = v.title + " · Massalas";
    if (PRECISA_EMPRESA.has(current.route) && ctx.empresaId === "all") { el.innerHTML = escolherCliente(v.title); wireEscolher(el); document.dispatchEvent(new CustomEvent("m:rendered", { detail: { route: "escolher-cliente", params: [] } })); return; }
    const token = ++renderToken;
    const go = () => {
      if (token !== renderToken) return;
      try { v.render(el, { ...current, scope: scope(), ctx }); }
      catch (err) { console.error(err); el.innerHTML = `<div class="alert danger" role="alert">${icon("erro")}<div class="alert-body"><b>Não foi possível exibir esta página.</b><p>${esc(err.message)}</p></div></div>`; M.app.lastError = err; }
      if (!opts.keepScroll) window.scrollTo(0, 0);
      if (opts.focus !== false) $("#content h1")?.focus?.();
      document.dispatchEvent(new CustomEvent("m:rendered", { detail: { route: current.route, params: current.params, rerender: !!opts.keepScroll } }));
    };
    if (opts.instant || M.app.qa) go(); else { el.innerHTML = M.ui.skeleton(); setTimeout(go, 160); }
  }
  const notFound = () => `<div class="card card-pad forbidden">${M.ui.empty({ ic: "busca", title: "Página não encontrada", text: "O endereço não corresponde a nenhuma tela da plataforma.", action: `<a class="btn btn-primary" href="#/${homeRoute()}">Ir para o início</a>` })}</div>`;
  const forbidden = () => `<div class="card card-pad forbidden">${M.ui.empty({ ic: "cadeado", title: "Acesso restrito", text: `O perfil “${esc(M.auth.PERFIS[M.auth.user().perfil].nome)}” não tem acesso a esta área. Se precisar, peça ao administrador da sua empresa.`, action: `<a class="btn btn-primary" href="#/${homeRoute()}">Voltar ao início</a>` })}</div>`;
  function escolherCliente(titulo) {
    return `<div class="page-head"><div><div class="label-caps eyebrow">${esc(titulo)}</div><h1 tabindex="-1">Escolha um cliente</h1><p class="lead">Esta tela mostra dados de um cliente por vez. Escolha abaixo ou use o seletor “Cliente” no topo.</p></div></div>
      <div class="grid g-3">${M.auth.empresasVisiveis().map(e => `<button class="card card-pad" data-pick="${e.id}" style="text-align:left;cursor:pointer;border-color:var(--border-subtle)"><div class="row-between"><b>${esc(e.nome)}</b><span class="badge brand">${esc(M.MODULOS[e.modulo].nome)}</span></div><p class="small muted" style="margin-top:6px">${esc(e.segmento)} · ${esc(e.cidade)}</p></button>`).join("")}</div>`;
  }
  function wireEscolher(el) { $$("[data-pick]", el).forEach(b => b.onclick = () => setCtx(b.dataset.pick)); }

  /* ---------- inicialização ---------- */
  function init() {
    M.store.load();
    theme.apply(theme.get());
    if (!M.auth.user()) { location.replace("index.html"); return; }
    theme.apply(theme.get());
    loadCtx(); renderShell();
    window.addEventListener("hashchange", () => route());
    M.store.on("change", e => { if (!e.detail?.silencioso) renderShell(); });
    if (!M.app.timer) M.app.timer = setInterval(() => { if (!M.app.qa && !M.auth.user()) sair("Sua sessão expirou. Entre novamente."); }, 60000);
    matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (theme.get() === "auto") rerender(); });
    if (!location.hash) location.replace("#/" + homeRoute());
    route({ instant: true });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#app").classList.contains("nav-open")) { $("#app").classList.remove("nav-open"); $("#navToggle")?.focus(); } });
    $("#app").addEventListener("click", e => { if ($("#app").classList.contains("nav-open") && !e.target.closest("#sidebar") && !e.target.closest("#navToggle")) $("#app").classList.remove("nav-open"); });
  }
  const rerender = () => route({ instant: true, keepScroll: true, focus: false });

  M.app = { init, route, rerender, scope, ctx, setCtx, renderShell, current, sair, NAV, PRECISA_EMPRESA, qa: false, lastError: null };
})(window.M);

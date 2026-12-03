/* Motor do onboarding: estado, persistência, navegação entre rotas, destaque e balão.
   Conteúdo em tour-steps.js. Estados: off · running · paused (convite é um evento, não um estado). */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;
  const T = () => M.TOUR;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- persistência (por usuário, local; futuro: conta no backend) ---------- */
  const DEF = () => ({ v: T().VERSION, convite: "pendente", estado: "off", modo: null, pagina: null, passo: 0, filtro: null, concluidas: {}, shellVisto: false });
  function st() {
    const u = M.auth.user(); if (!u) return DEF();
    const p = (M.db.prefs[u.id] ??= {});
    let t = p.tour;
    if (!t) t = p.tour = DEF();
    if (t.v !== T().VERSION) { // conteúdo novo: progresso zerado; quem pediu "não mostrar" continua sem convite
      Object.assign(t, { v: T().VERSION, concluidas: {}, shellVisto: false, estado: "off", pagina: null, passo: 0, convite: t.convite === "nunca" ? "nunca" : "pendente" });
    }
    return t;
  }
  const save = () => M.store.save();

  /* ---------- contexto e seleção de etapas ---------- */
  const diag = [];
  function ctx() {
    const s = M.app.scope(); const u = M.auth.user();
    return { perfil: u.perfil, massalas: M.auth.isMassalas(), todos: s.todos, modulo: s.modulo, emp: s.emp, can: a => M.auth.can(a), canRoute: r => M.auth.canRoute(r) };
  }
  const val = (v, c) => typeof v === "function" ? v(c) : v;
  function pageIdOf(detail) {
    if (!detail) return null;
    if (detail.route === "painel") return M.app.scope().todos ? "painel-carteira" : "painel";
    if (detail.route === "empresas" && detail.params?.[0]) return "empresas-detalhe";
    return T().PAGES[detail.route] ? detail.route : null;
  }
  /* etapas permitidas pelo perfil, permissão e condição (sem olhar o DOM) */
  function allowed(page, c = ctx()) {
    return T().STEPS.filter(s => s.page === page && (!s.roles || s.roles.includes(c.perfil)) && (!s.perm || c.can(s.perm)) && (!s.when || s.when(c))).sort((a, b) => a.order - b.order);
  }
  function visivel(el) {
    if (!el || el.closest("[hidden]")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(el).visibility !== "hidden";
  }
  function alvo(step) {
    for (const sel of [].concat(step.target)) { const el = document.querySelector(sel); if (visivel(el)) return el; }
    return null;
  }
  /* etapas que podem ser exibidas agora; as ausentes vão para o diagnóstico */
  function disponiveis(page, tipos) {
    const out = [];
    for (const s of allowed(page)) {
      if (tipos && !tipos.includes(s.tipo)) continue;
      if (alvo(s)) out.push(s);
      else { diag.push({ quando: new Date().toISOString(), pagina: page, etapa: s.id, motivo: "elemento ausente ou oculto", alvo: [].concat(s.target).join(" | ") }); console.debug("[tour] etapa pulada:", s.id); }
    }
    return out;
  }
  /* páginas do tour que este perfil pode abrir (para sugestões e progresso) */
  function paginasDoPerfil() {
    const c = ctx();
    return Object.keys(T().PAGES).filter(p => !["shell", "escolher-cliente", "empresas-detalhe"].includes(p))
      .filter(p => { const r = T().ROUTE_OF[p] ?? p; if (p === "painel-carteira" && !c.massalas) return false; if (p === "painel" && c.massalas && c.todos) return false; return r && c.canRoute(r) && allowed(p, c).length; });
  }

  /* ---------- camada visual ---------- */
  let layer, spot, tip, live, pill, cur = null, lastFocus = null, raf = 0;
  function ensureLayer() {
    if (layer) return;
    layer = document.createElement("div"); layer.className = "tour-layer"; layer.setAttribute("data-tour-ui", "");
    layer.innerHTML = `<div class="tour-spot" aria-hidden="true"><span class="tour-spot-tag"></span></div><div class="tour-live sr-only" aria-live="polite"></div>`;
    document.body.appendChild(layer);
    spot = $(".tour-spot", layer); live = $(".tour-live", layer);
    addEventListener("resize", schedule); addEventListener("scroll", schedule, true);
  }
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(posicionar); };
  function limparUI() { tip?.remove(); tip = null; if (spot) spot.style.display = "none"; cur = null; }

  function posicionar() {
    if (!tip) return;
    const mobile = innerWidth < 640;
    tip.classList.toggle("is-sheet", mobile);
    const el = cur?.el && document.contains(cur.el) ? cur.el : null;
    if (!el) { spot.style.display = "none"; if (!mobile) { tip.style.left = Math.max(16, innerWidth - tip.offsetWidth - 24) + "px"; tip.style.top = Math.max(80, innerHeight - tip.offsetHeight - 24) + "px"; } return; }
    const r = el.getBoundingClientRect(); const pad = 6;
    Object.assign(spot.style, { display: "block", left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: Math.min(r.height + pad * 2, innerHeight * 2) + "px" });
    if (mobile) return;
    const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14;
    let top, left;
    if (r.bottom + gap + th < innerHeight) { top = r.bottom + gap; left = r.left; }
    else if (r.top - gap - th > 0) { top = r.top - gap - th; left = r.left; }
    else if (r.right + gap + tw < innerWidth) { left = r.right + gap; top = Math.max(16, Math.min(innerHeight - th - 16, r.top)); }
    else if (r.left - gap - tw > 0) { left = r.left - gap - tw; top = Math.max(16, Math.min(innerHeight - th - 16, r.top)); }
    else { top = innerHeight - th - 16; left = innerWidth - tw - 16; }
    tip.style.left = Math.max(16, Math.min(innerWidth - tw - 16, left)) + "px"; tip.style.top = Math.max(16, Math.min(innerHeight - th - 16, top)) + "px";
  }

  function balao({ titulo, corpo, contador = "", progresso = null, botoes, foco = true }) {
    ensureLayer(); tip?.remove();
    const id = M.uid("tt");
    tip = document.createElement("div"); tip.className = "tour-tip"; tip.setAttribute("role", "dialog"); tip.setAttribute("aria-modal", "false");
    tip.setAttribute("aria-labelledby", id + "-t"); tip.setAttribute("aria-describedby", id + "-b"); tip.setAttribute("data-tour-ui", "");
    tip.innerHTML = `<div class="tour-tip-head"><span class="tour-count">${esc(contador)}</span><button class="btn btn-ghost btn-icon btn-sm" data-t="pausar" aria-label="Pausar o tour">${icon("x")}</button></div>
      <h2 id="${id}-t" tabindex="-1">${esc(titulo)}</h2><div id="${id}-b" class="tour-body">${corpo}</div>
      ${progresso !== null ? `<div class="tour-progress" role="progressbar" aria-label="Progresso nesta tela" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progresso * 100)}"><i style="width:${progresso * 100}%"></i></div>` : ""}
      <div class="tour-actions">${botoes}</div>`;
    layer.appendChild(tip);
    tip.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); pausar(); }
      else if (e.key === "ArrowRight" && !/INPUT|SELECT/.test(e.target.tagName)) { $("[data-t=proximo]", tip)?.click(); }
      else if (e.key === "ArrowLeft" && !/INPUT|SELECT/.test(e.target.tagName)) { $("[data-t=anterior]", tip)?.click(); }
    });
    $$("[data-t]", tip).forEach(b => b.addEventListener("click", () => acao(b.dataset.t, b)));
    posicionar();
    if (foco) $("h2", tip).focus({ preventScroll: true });
    live.textContent = `${contador ? contador + ". " : ""}${titulo}`;
  }

  /* ---------- exibição de uma etapa ---------- */
  function mostrar(foco = true) {
    const t = st(); const c = ctx();
    const steps = cur?.lista || [];
    if (!steps.length) return paginaConcluida(foco);
    const i = Math.max(0, Math.min(t.passo, steps.length - 1)); t.passo = i; save();
    const s = steps[i]; const el = alvo(s);
    if (!el) { diag.push({ quando: new Date().toISOString(), pagina: s.page, etapa: s.id, motivo: "elemento sumiu durante o tour" }); steps.splice(i, 1); return mostrar(foco); }
    cur.el = el;
    const beh = reduced() ? "auto" : "smooth";
    if (innerWidth < 640) { const r0 = el.getBoundingClientRect(); window.scrollBy({ top: r0.top - 76, behavior: beh }); } // celular: elemento acima do painel inferior
    else { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) el.scrollIntoView({ block: r.height > innerHeight * .6 ? "start" : "center", behavior: beh }); }
    ensureLayer(); $(".tour-spot-tag", spot).textContent = `Etapa ${i + 1}`;
    const how = val(s.how, c), note = val(s.note, c), tr = val(s.try, c);
    const corpo = `<p>${esc(val(s.text, c))}</p>${how ? `<p><b>Como usar:</b> ${esc(how)}</p>` : ""}${tr ? `<p class="tour-try">${icon("direita")}<span><b>Experimente:</b> ${esc(tr)}</span></p>` : ""}${note ? `<p class="tour-note">${icon("alerta")}<span>${esc(note)}</span></p>` : ""}`;
    const ultimo = i === steps.length - 1;
    balao({ titulo: val(s.title, c), corpo, contador: `${s.page === "shell" ? "Navegação geral" : T().PAGES[s.page]} · ${i + 1} de ${steps.length}`, progresso: (i + 1) / steps.length, foco,
      botoes: `<button class="btn btn-ghost btn-sm" data-t="pular">Pular esta tela</button><span class="spacer"></span>${i > 0 ? `<button class="btn btn-sm" data-t="anterior">${icon("esquerda")}Anterior</button>` : ""}<button class="btn btn-primary btn-sm" data-t="proximo">${ultimo ? "Concluir tela" : "Próximo"}${ultimo ? "" : icon("direita")}</button>` });
    schedule(); setTimeout(posicionar, reduced() ? 0 : 350);
  }

  function paginaConcluida(foco = true) {
    const t = st();
    if (cur?.pagina && cur.pagina !== "shell") t.concluidas[cur.pagina] = T().VERSION;
    if (cur?.pagina === "shell") { t.shellVisto = true; save(); return entrarPagina(cur.proxima, { foco }); }
    save();
    if (spot) spot.style.display = "none";
    if (t.modo === "pagina") { encerrar({ silencioso: true }); M.ui.toast(`Explicação de “${esc(T().PAGES[cur?.pagina] || "")}” concluída.`, "success"); return; }
    const todas = paginasDoPerfil(); const falta = todas.filter(p => !t.concluidas[p]);
    cur = { ...(cur || {}), el: null, lista: [] };
    if (!falta.length) {
      balao({ titulo: "Tour concluído!", corpo: `<p>Você conheceu as ${todas.length} áreas do seu perfil. Quando precisar, o botão <b>?</b> no topo explica qualquer tela.</p>`, contador: "Tour guiado", foco,
        botoes: `<span class="spacer"></span><button class="btn btn-primary btn-sm" data-t="encerrar">Fechar</button>` });
      return;
    }
    const sug = falta.slice(0, 4).map(p => `<a class="chip" href="#/${T().ROUTE_OF[p] ?? p}" data-t="ir">${esc(T().PAGES[p])}</a>`).join("");
    balao({ titulo: "Tela concluída", contador: `Tour guiado · ${todas.length - falta.length} de ${todas.length} áreas`, progresso: (todas.length - falta.length) / todas.length, foco,
      corpo: `<p>Escolha outra área no menu: o tour continua explicando a próxima tela.</p><div class="chips" style="margin-top:8px" aria-label="Áreas ainda não vistas">${sug}</div>`,
      botoes: `<button class="btn btn-ghost btn-sm" data-t="pausar">Pausar</button><span class="spacer"></span><button class="btn btn-sm" data-t="encerrar">Encerrar tour</button>` });
  }

  /* entrada numa página com o tour ativo */
  function entrarPagina(page, { foco = true, mesmaPagina = false } = {}) {
    const t = st();
    if (!page) { limparUI(); return; }
    if (t.modo === "continuo" && !t.shellVisto && page !== "shell") { cur = { pagina: "shell", proxima: page, lista: disponiveis("shell") }; if (cur.lista.length) { if (!mesmaPagina) t.passo = 0; save(); return mostrar(foco); } t.shellVisto = true; }
    const lista = disponiveis(page, t.filtro);
    if (t.pagina !== page) { t.pagina = page; t.passo = 0; }
    save();
    cur = { pagina: page, lista };
    if (t.modo === "continuo" && t.concluidas[page] && !mesmaPagina) {
      if (spot) spot.style.display = "none"; cur.el = null;
      balao({ titulo: `Você já conhece “${T().PAGES[page]}”`, contador: "Tour guiado", foco,
        corpo: `<p>Quer rever a explicação desta tela ou seguir navegando?</p>`,
        botoes: `<button class="btn btn-ghost btn-sm" data-t="pausar">Pausar</button><span class="spacer"></span><button class="btn btn-sm" data-t="rever">Rever explicação</button><button class="btn btn-primary btn-sm" data-t="seguir">Seguir navegando</button>` });
      return;
    }
    if (!lista.length) { diag.push({ quando: new Date().toISOString(), pagina: page, etapa: "*", motivo: "nenhuma etapa disponível" }); return paginaConcluida(foco); }
    mostrar(foco);
  }

  /* ---------- ações ---------- */
  function acao(a) {
    const t = st();
    if (a === "proximo") { if (t.passo < cur.lista.length - 1) { t.passo++; save(); mostrar(); } else paginaConcluida(); }
    else if (a === "anterior") { t.passo = Math.max(0, t.passo - 1); save(); mostrar(); }
    else if (a === "pular") paginaConcluida();
    else if (a === "pausar") pausar();
    else if (a === "encerrar") encerrar();
    else if (a === "rever") { t.concluidas[cur.pagina] && delete t.concluidas[cur.pagina]; t.passo = 0; save(); entrarPagina(cur.pagina, { mesmaPagina: true }); }
    else if (a === "seguir") { const p = cur?.pagina; limparUI(); cur = { pagina: p, lista: [], el: null }; live.textContent = "Tour ativo. Escolha outra área no menu."; }
    else if (a === "ir") { /* o link segue para a rota; o tour acompanha pelo evento de navegação */ }
  }
  function iniciar(modo = "continuo", { filtro = null, reiniciar = false } = {}) {
    if (fecharConvite) fecharConvite(); // iniciar por outro caminho responde ao convite
    const t = st(); lastFocus = document.activeElement;
    if (reiniciar) Object.assign(t, { concluidas: {}, shellVisto: false });
    Object.assign(t, { estado: "running", modo, filtro, pagina: null, passo: 0 });
    if (t.convite === "pendente") t.convite = "visto";
    save(); hidePill();
    const page = pageIdOf({ route: M.app.current.route, params: M.app.current.params }) || (document.querySelector("[data-pick]") ? "escolher-cliente" : null);
    if (modo === "pagina") { cur = { pagina: page, lista: disponiveis(page, filtro) }; t.pagina = page; save(); if (!cur.lista.length) { encerrar({ silencioso: true }); M.ui.toast("Não há explicações para esta tela no seu perfil.", "info"); return; } return mostrar(); }
    entrarPagina(page);
  }
  function pausar() {
    const t = st(); if (t.estado !== "running") return;
    t.estado = "paused"; save(); limparUI(); showPill();
    live.textContent = "Tour pausado. Use Continuar para retomar.";
    devolverFoco();
  }
  function continuar() {
    const t = st(); if (t.estado !== "paused") return;
    t.estado = "running"; save(); hidePill(); lastFocus = document.activeElement;
    const page = pageIdOf({ route: M.app.current.route, params: M.app.current.params }) || (document.querySelector("[data-pick]") ? "escolher-cliente" : null);
    if (t.modo === "pagina" && page !== t.pagina) { t.modo = "continuo"; save(); }
    entrarPagina(page, { mesmaPagina: page === t.pagina });
  }
  function encerrar({ silencioso = false } = {}) {
    const t = st(); Object.assign(t, { estado: "off", modo: null, filtro: null, pagina: null, passo: 0 }); save();
    limparUI(); hidePill();
    if (!silencioso) M.ui.toast("Tour encerrado. Para voltar, use o botão ? no topo.", "info", 5000);
    devolverFoco();
  }
  function naoMostrar() { const t = st(); t.convite = "nunca"; save(); }
  function reativar() { const t = st(); t.convite = "pendente"; save(); }
  function reiniciar() { iniciar("continuo", { reiniciar: true }); }
  function devolverFoco() { const f = lastFocus && document.contains(lastFocus) ? lastFocus : $("#content h1"); f?.focus?.({ preventScroll: true }); lastFocus = null; }

  /* ---------- indicador de pausa ---------- */
  function showPill() {
    ensureLayer(); hidePill();
    pill = document.createElement("div"); pill.className = "tour-pill"; pill.setAttribute("role", "region"); pill.setAttribute("aria-label", "Tour pausado"); pill.setAttribute("data-tour-ui", "");
    pill.innerHTML = `${icon("ajuda")}<span>Tour pausado</span><button class="btn btn-primary btn-sm" data-p="continuar">Continuar</button><button class="btn btn-ghost btn-sm" data-p="encerrar">Encerrar</button>`;
    layer.appendChild(pill);
    $("[data-p=continuar]", pill).onclick = continuar; $("[data-p=encerrar]", pill).onclick = () => encerrar();
  }
  function hidePill() { pill?.remove(); pill = null; }

  /* ---------- convite inicial ---------- */
  let convidou = false, fecharConvite = null;
  function convite() {
    const t = st(); if (convidou || t.convite !== "pendente" || t.estado !== "off") return; convidou = true;
    const u = M.auth.user(); const p = M.auth.PERFIS[u.perfil];
    let escolheu = false;
    M.ui.modal({ title: "Bem-vindo à Massalas!",
      body: `<div class="stack-sm"><p>Vamos conhecer sua área de trabalho? Preparamos uma apresentação rápida para mostrar como navegar e usar os principais recursos do seu perfil, <b>${esc(p.nome)}</b>.</p>
        <p class="small muted">Você pode navegar livremente durante o tour: ele acompanha cada tela que você abrir. Dá para pausar, encerrar ou retomar quando quiser pelo botão <b>?</b> no topo.</p></div>`,
      foot: `<button class="btn btn-ghost" data-c="nunca">Não mostrar novamente</button><button class="btn" data-c="explorar">Explorar por conta própria</button><button class="btn btn-primary" data-c="iniciar">Iniciar apresentação</button>`,
      onOpen: (dlg, close) => {
        fecharConvite = () => { escolheu = true; close(); };
        dlg.classList.add("tour-invite");
        $$("[data-c]", dlg).forEach(b => b.onclick = () => { escolheu = true; const c = b.dataset.c; close();
          if (c === "iniciar") iniciar("continuo");
          else if (c === "nunca") { naoMostrar(); M.ui.toast("Combinado: o convite não aparecerá mais. Para fazer o tour, use o botão ? no topo.", "info", 6000); }
          else { const tt = st(); tt.convite = "visto"; save(); M.ui.toast("Quando quiser, o botão ? no topo explica cada tela.", "info", 5000); } });
        setTimeout(() => $("[data-c=iniciar]", dlg).focus(), 40);
      },
      onClose: () => { fecharConvite = null; if (!escolheu) { const tt = st(); tt.convite = "visto"; save(); } } });
  }

  /* ---------- menu de ajuda (? no topo) ---------- */
  function helpMenu(anchor) {
    const t = st();
    const page = pageIdOf({ route: M.app.current.route, params: M.app.current.params }) || (document.querySelector("[data-pick]") ? "escolher-cliente" : null);
    const temPagina = page && allowed(page).length;
    const temKpi = page && allowed(page).some(s => s.tipo === "kpi" || s.tipo === "grafico");
    M.ui.menu(anchor, `<div class="menu-head"><b>Ajuda</b>${page ? " · " + esc(T().PAGES[page]) : ""}</div>
      ${temPagina ? `<button data-h="pagina">${icon("info")}Como funciona esta página?</button>` : ""}
      ${temKpi ? `<button data-h="kpi">${icon("desperdicio")}Explicar indicadores e gráficos</button>` : ""}
      <hr>${t.estado === "running" ? `<button data-h="pausar">${icon("relogio")}Pausar tour guiado</button>` : t.estado === "paused" ? `<button data-h="continuar">${icon("direita")}Continuar tour guiado</button>` : `<button data-h="iniciar">${icon("direita")}Iniciar tour guiado</button>`}
      <button data-h="reiniciar">${icon("reset")}Reiniciar apresentação do início</button>
      <a href="#/ajuda" data-h="central">${icon("ajuda")}Central de ajuda</a>`,
      (m, close) => $$("[data-h]", m).forEach(b => b.addEventListener("click", () => { close(); const h = b.dataset.h;
        if (h === "pagina") iniciar("pagina"); else if (h === "kpi") iniciar("pagina", { filtro: ["kpi", "grafico"] });
        else if (h === "pausar") pausar(); else if (h === "continuar") continuar(); else if (h === "iniciar") iniciar("continuo"); else if (h === "reiniciar") reiniciar(); })));
  }

  /* explica uma página específica: navega até ela e abre a explicação ao chegar */
  let pend = null;
  function explicarPagina(page) {
    const atual = pageIdOf({ route: M.app.current.route, params: M.app.current.params });
    if (atual === page) return iniciar("pagina");
    if (st().estado !== "off") encerrar({ silencioso: true });
    pend = page; location.hash = "#/" + (T().ROUTE_OF[page] ?? page);
  }

  /* ---------- integração com a navegação ---------- */
  function onRendered(e) {
    const t = st(); const d = e.detail;
    const page = d.route === "escolher-cliente" ? "escolher-cliente" : pageIdOf(d);
    if (pend && page === pend) { pend = null; setTimeout(() => iniciar("pagina"), 30); return; }
    if (t.estado === "running") {
      if (cur?.pagina === "shell") { cur.proxima = page; return mostrar(false); }
      if (t.modo === "pagina" && page !== t.pagina) { encerrar({ silencioso: true }); M.ui.toast("Explicação da página anterior encerrada. Use ? para explicar esta tela.", "info", 4000); return; }
      if (page === t.pagina && cur) {
        // mesma tela redesenhada (filtro, ordenação, troca de empresa): atualiza textos e posição, sem reiniciar
        if (tip) { if (cur.lista.length) { cur.lista = disponiveis(page, t.filtro); mostrar(false); } else schedule(); }
        return; // sem balão aberto (o usuário escolheu seguir navegando): não reabre sozinho
      }
      if (page === t.pagina && !cur) { setTimeout(() => entrarPagina(page, { mesmaPagina: !t.concluidas[page], foco: false }), 30); return; } // recarga com tour ativo: retoma
      setTimeout(() => entrarPagina(page), 30);
    } else if (t.estado === "paused") { showPill(); }
    else if (!M.app.qa || M.tour.qaConvite) setTimeout(convite, 400);
  }

  function init() {
    if (M.tour._init) return; M.tour._init = true;
    document.addEventListener("m:rendered", onRendered);
    // um clique em outro menu durante o tour não deve perder o foco do balão: nada a fazer, a rota dispara onRendered
  }

  M.tour = { init, iniciar, pausar, continuar, encerrar, naoMostrar, reativar, reiniciar, helpMenu, explicarPagina, estado: () => st(), allowed, disponiveis, paginasDoPerfil, pageIdOf, diag, _reset: () => { convidou = false; limparUI(); hidePill(); }, qaConvite: false };
})(window.M);

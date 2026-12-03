/* Configurações: perfil, preferências, empresa e parâmetros globais. */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;
  const { head } = M.vh;
  let aba = "perfil";

  function render(el, { query }) {
    const u = M.auth.user();
    if (query.aba) aba = query.aba;
    const ABAS = [["perfil", "Meu perfil"], ["preferencias", "Preferências"]];
    if (!M.auth.isMassalas() && M.auth.can("empresa.meta")) ABAS.push(["empresa", "Empresa"]);
    if (M.auth.can("config.global")) ABAS.push(["parametros", "Parâmetros globais"]);
    if (!ABAS.some(a => a[0] === aba)) aba = "perfil";
    el.innerHTML = `${head({ eyebrow: "Configurações", title: "Configurações" })}
      <div class="tabs" role="tablist">${ABAS.map(([k, l]) => `<button role="tab" data-aba="${k}" aria-selected="${aba === k}">${l}</button>`).join("")}</div><div id="aba" style="max-width:820px"></div>`;
    $$("[data-aba]", el).forEach(b => b.onclick = () => { aba = b.dataset.aba; render(el, { query: {} }); });
    const box = $("#aba");

    if (aba === "perfil") {
      box.innerHTML = `<div class="stack">
        <section class="card"><div class="card-head"><div><h2>Dados pessoais</h2></div></div><form class="card-body form-grid" id="fp" novalidate>
          <div class="field full"><label for="pNome">Nome</label><input class="input" id="pNome" value="${esc(u.nome)}" autocomplete="name"></div>
          <div class="field"><label for="pEmail">E-mail</label><input class="input" id="pEmail" value="${esc(u.email)}" disabled><span class="hint">Para alterar, fale com o administrador.</span></div>
          <div class="field"><label for="pPerf">Perfil</label><input class="input" id="pPerf" value="${esc(M.auth.PERFIS[u.perfil].nome)}" disabled></div>
          <div class="form-actions full"><button class="btn btn-primary" type="submit">Salvar</button></div></form></section>
        <section class="card"><div class="card-head"><div><h2>Alterar senha</h2><div class="sub">Demonstração: não use uma senha real.</div></div></div><form class="card-body form-grid" id="fs" novalidate autocomplete="off">
          <div class="field full"><label for="sAtual">Senha atual</label><input class="input" id="sAtual" type="password" autocomplete="current-password"></div>
          <div class="field"><label for="sNova">Nova senha</label><input class="input" id="sNova" type="password" autocomplete="new-password"><span class="hint">Mínimo de 8 caracteres, com letras e números.</span></div>
          <div class="field"><label for="sConf">Confirmar nova senha</label><input class="input" id="sConf" type="password" autocomplete="new-password"></div>
          <div class="form-actions full"><button class="btn btn-primary" type="submit">Alterar senha</button></div></form></section></div>`;
      $("#fp").onsubmit = e => { e.preventDefault(); if (!M.ui.validate($("#fp"), { "#pNome": v => v.trim().split(/\s+/).length < 2 ? "Informe nome e sobrenome." : "" })) return;
        M.store.commit(db => { db.usuarios.find(x => x.id === u.id).nome = $("#pNome").value.trim(); }, { acao: "Atualizou o próprio perfil", entidade: "Usuário", detalhe: u.email, empresaId: u.empresaId }); M.ui.toast("Perfil atualizado."); };
      $("#fs").onsubmit = e => { e.preventDefault();
        if (!M.ui.validate($("#fs"), { "#sAtual": v => v !== (u.senha || M.auth.SENHA_DEMO) ? "Senha atual incorreta." : "", "#sNova": v => M.auth.validarSenha(v) || (v === $("#sAtual").value ? "A nova senha deve ser diferente da atual." : ""), "#sConf": v => v !== $("#sNova").value ? "As senhas não conferem." : "" })) return;
        M.store.commit(db => { db.usuarios.find(x => x.id === u.id).senha = $("#sNova").value; }, { acao: "Alterou a senha", entidade: "Usuário", detalhe: u.email, empresaId: u.empresaId }); $("#fs").reset(); M.ui.toast("Senha alterada. Use a nova senha no próximo acesso."); };
    }
    if (aba === "preferencias") {
      const t = M.theme.get();
      box.innerHTML = `<section class="card"><div class="card-head"><div><h2>Aparência</h2><div class="sub">aplicada a todas as telas deste usuário</div></div></div><div class="card-body"><fieldset style="border:0;padding:0;margin:0"><legend class="field-label" style="margin-bottom:8px">Tema</legend><div class="grid g-3">
        ${[["light", "sol", "Claro", "Superfícies claras"], ["dark", "lua", "Escuro", "Superfícies em petróleo escuro"], ["auto", "auto", "Automático", "Segue o sistema operacional"]].map(([v, ic, l, s]) => `<label class="card card-pad" style="cursor:pointer;display:flex;gap:10px;align-items:flex-start;${t === v ? "border-color:var(--text-primary);background:var(--surface-accent-soft)" : ""}"><input type="radio" name="tema" value="${v}"${t === v ? " checked" : ""} style="margin-top:3px"><span>${icon(ic, 'width="18" height="18"')}<b>${l}</b><br><span class="xs muted">${s}</span></span></label>`).join("")}</div></fieldset></div></section>`;
      $$("input[name=tema]", box).forEach(r => r.onchange = () => { M.theme.set(r.value); M.ui.toast("Tema atualizado.", "info", 1800); });
      if (M.tour) { const tt = M.tour.estado(); box.insertAdjacentHTML("beforeend", `<section class="card" style="margin-top:16px" data-tour="pref-tour"><div class="card-head"><div><h2>Tour guiado</h2><div class="sub">orientação contextual enquanto você navega</div></div></div><div class="card-body stack"><label class="switch"><input type="checkbox" id="pfConvite" ${tt.convite === "nunca" ? "" : "checked"}> Mostrar o convite do tour ao entrar</label><div class="row"><button class="btn" id="pfReiniciar">${icon("reset")}Reiniciar tour</button><a class="btn btn-ghost" href="#/ajuda">Central de ajuda</a></div></div></section>`);
        $("#pfConvite").onchange = e => { e.target.checked ? M.tour.reativar() : M.tour.naoMostrar(); M.ui.toast(e.target.checked ? "Convite reativado." : "Convite desativado.", "info"); };
        $("#pfReiniciar").onclick = () => M.tour.reiniciar(); }
    }
    if (aba === "empresa") {
      const e = M.store.q.empresa(u.empresaId);
      box.innerHTML = `<section class="card"><div class="card-head"><div><h2>${esc(e.nome)}</h2><div class="sub">dados que a empresa pode ajustar</div></div></div><form class="card-body form-grid" id="fe" novalidate>
        <div class="field"><label for="eMeta">Meta de desperdício (g por refeição)</label><input class="input num" id="eMeta" type="number" min="1" max="2000" step="1" value="${e.metaG ?? ""}" placeholder="ex.: 150"><span class="hint">Aparece nos painéis como referência. Deixe em branco para não usar meta.</span></div>
        <div class="field"><label for="eResp">Responsável</label><input class="input" id="eResp" value="${esc(e.responsavel || "")}"></div>
        <div class="field full"><span class="field-label">Contrato e módulo</span><p class="small muted">${esc(M.MODULOS[e.modulo].nome)} · ${M.brl(e.contrato.precoKg)}/kg. Alterações de contrato são feitas pela Massalas.</p></div>
        <div class="form-actions full"><button class="btn btn-primary" type="submit">Salvar</button></div></form></section>`;
      $("#fe").onsubmit = ev => { ev.preventDefault(); if (!M.ui.validate($("#fe"), { "#eMeta": v => v && !(+v > 0 && +v <= 2000) ? "Use um valor entre 1 e 2000 g." : "" })) return;
        M.store.commit(db => { const x = db.empresas.find(y => y.id === e.id); x.metaG = $("#eMeta").value ? +$("#eMeta").value : null; x.responsavel = $("#eResp").value.trim(); }, { acao: "Alterou meta e responsável", entidade: "Empresa", detalhe: `meta ${$("#eMeta").value || "—"} g`, empresaId: e.id }); M.ui.toast("Dados da empresa salvos."); };
    }
    if (aba === "parametros") {
      const c = M.db.config;
      const f = (id, label, val, hint) => `<div class="field"><label for="${id}">${label}</label><input class="input num" id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${String(val).replace(".", ",")}"><span class="hint">${hint}</span></div>`;
      const n = id => M.parseNum($("#" + id).value);
      box.innerHTML = `<form id="fg" class="stack" novalidate>
        <section class="card"><div class="card-head"><div><h2>Custo do descarte (padrões)</h2><div class="sub">usados quando a empresa não define os seus</div></div></div><div class="card-body form-grid">
          ${f("gCusto", "Custo padrão por kg (R$)", c.custoPadraoKg, "Usado quando o refeitório não tem compras importadas.")}
          ${f("gPos", "Acréscimo do pós-preparo (%) · Módulo 2", c.pct2.pos, "Conversa de 22/10: 25%.", 'step="1" min="0" max="300"')}
          ${f("gLimpa", "Sobra limpa (%) · Módulo N", c.pctN.limpa, "Conversa: 30%.", 'step="1" min="0" max="300"')}
          ${f("gSuja", "Sobra suja (%) · Módulo N", c.pctN.suja, "Conversa: 40%.", 'step="1" min="0" max="300"')}
          ${f("gResto", "Resto-ingesta (%) · Módulo N", c.pctN.resto, "Conversa: 50%.", 'step="1" min="0" max="300"')}</div></section>
        <section class="card"><div class="card-head"><div><h2>Compostagem</h2><div class="sub">valor demonstrativo até validar a metodologia</div></div><span class="badge demo">a validar</span></div><div class="card-body form-grid">
          ${f("gRend", "Rendimento da compostagem (0 a 1)", c.rendimentoComposto, "Fração do orgânico que vira composto (H-09).", 'step="0.01" min="0" max="1"')}</div></section>
        <section class="card"><div class="card-head"><div><h2>Operação e segurança</h2></div></div><div class="card-body form-grid">
          ${f("gTol", "Tolerância coleta × balança (%)", c.toleranciaColeta, "Acima disso, a coleta gera alerta.", 'step="1" min="0" max="50"')}
          ${f("gSess", "Duração da sessão (horas)", c.sessaoHoras, "Após esse tempo, é preciso entrar de novo.", 'step="1" min="1" max="24"')}</div>
          <div class="card-foot row-between"><span>As alterações valem para todos os clientes e ficam na auditoria.</span><button class="btn btn-primary" type="submit">Salvar parâmetros</button></div></section></form>`;
      $("#fg").onsubmit = ev => { ev.preventDefault();
        const rng = (a, b) => v => { const x = M.parseNum(v); const br = y => String(y).replace(".", ","); return v === "" || isNaN(x) || x < a || x > b ? `Use um valor entre ${br(a)} e ${br(b)}.` : ""; };
        if (!M.ui.validate($("#fg"), { "#gCusto": rng(0.01, 500), "#gPos": rng(0, 300), "#gLimpa": rng(0, 300), "#gSuja": rng(0, 300), "#gResto": rng(0, 300), "#gRend": rng(0, 1), "#gTol": rng(0, 50), "#gSess": rng(1, 24) })) return;
        M.store.commit(db => { const g = db.config; g.custoPadraoKg = n("gCusto"); g.pct2.pos = n("gPos"); Object.assign(g.pctN, { limpa: n("gLimpa"), suja: n("gSuja"), resto: n("gResto") }); g.rendimentoComposto = n("gRend"); g.toleranciaColeta = n("gTol"); g.sessaoHoras = Math.round(n("gSess")); }, { acao: "Alterou parâmetros globais", entidade: "Configuração", detalhe: `compostagem ${$("#gRend").value} · tolerância ${$("#gTol").value}%` });
        M.ui.toast("Parâmetros salvos. Painéis recalculados."); };
    }
  }
  M.views.configuracoes = { title: "Configurações", render };
})(window.M);

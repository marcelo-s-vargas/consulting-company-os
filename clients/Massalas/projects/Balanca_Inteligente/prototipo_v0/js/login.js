/* Tela de acesso: login, recuperação de senha simulada e perfis de demonstração. */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;
  M.store.load();
  const temaSalvo = (() => { try { return localStorage.getItem("massalas.tema") || "auto"; } catch (e) { return "auto"; } })();
  if (temaSalvo !== "auto") document.documentElement.setAttribute("data-theme", temaSalvo);
  /* Home: Desperdício é a página inicial (Evolução 8.0), exceto para quem está no escopo
     "todos os clientes" (equipe Massalas sem empresa escolhida) — espelha app.js homeRoute(). */
  function homeHash() {
    const u = M.auth.user();
    let todos = false;
    if (M.auth.isMassalas()) {
      const p = M.db.prefs[u.id] || {};
      const emps = M.auth.empresasVisiveis();
      todos = (p.empresaId && (p.empresaId === "all" || emps.some(e => e.id === p.empresaId)) ? p.empresaId : "all") === "all";
    }
    return M.auth.canRoute("desperdicio") && !todos ? "desperdicio" : "painel";
  }
  if (M.auth.user()) { location.replace("app.html#/" + homeHash()); return; }

  const card = $("#authCard");
  const DEMO = ["u-ana", "u-bruno", "u-carla", "u-rafael", "u-fernanda"];
  let msg = null; try { msg = sessionStorage.getItem("massalas.msg"); sessionStorage.removeItem("massalas.msg"); } catch (e) { /* ok */ }

  function telaLogin(email = "") {
    card.innerHTML = `<div><h2>Entrar na plataforma</h2><p class="lead">Acompanhe o desperdício, as coletas e os indicadores de sustentabilidade.</p></div>
      ${msg ? `<div class="alert info" role="status">${icon("info")}<div class="alert-body"><b>${esc(msg)}</b></div></div>` : ""}
      <div id="loginErr" aria-live="assertive"></div>
      <form id="fLogin" class="stack" novalidate>
        <div class="field"><label for="email">E-mail</label><input class="input" id="email" type="email" autocomplete="username" value="${esc(email)}" placeholder="nome@empresa.com.br" required></div>
        <div class="field"><div class="row-between"><label for="senha">Senha</label><button type="button" class="btn btn-ghost btn-sm" id="esqueci" style="min-height:24px;padding:0 4px;color:var(--text-accent)">Esqueci minha senha</button></div>
          <div class="input-group"><input class="input" id="senha" type="password" autocomplete="current-password" required><button type="button" class="btn btn-ghost btn-icon" id="verSenha" aria-label="Mostrar senha" aria-pressed="false">${icon("olho")}</button></div>
          <span class="hint" id="capsHint" hidden>Caps Lock está ativado.</span></div>
        <label class="check"><input type="checkbox" id="lembrar"> Manter conectado neste dispositivo</label>
        <button class="btn btn-primary" type="submit" id="entrar" style="width:100%;min-height:44px">Entrar</button>
      </form>
      <div class="stack-sm"><div class="row-between"><span class="label-caps">Perfis de demonstração</span><span class="xs muted">senha <code>${M.auth.SENHA_DEMO}</code></span></div>
        <div class="demo-users">${DEMO.map(id => { const u = M.store.q.usuario(id); if (!u) return ""; const e = u.empresaId ? M.store.q.empresa(u.empresaId)?.nome : "Massalas"; return `<button type="button" class="demo-user" data-email="${esc(u.email)}"><span class="avatar">${esc(u.nome.split(" ").map(s => s[0]).slice(0, 2).join(""))}</span><span><b>${esc(M.auth.PERFIS[u.perfil].nome)}</b><small>${esc(u.nome)} · ${esc(e)}</small></span></button>`; }).join("")}</div></div>
      <p class="auth-foot">Protótipo com dados fictícios. Não use senhas reais: tudo fica neste navegador.</p>`;
    msg = null;
    const senha = $("#senha");
    $("#verSenha").onclick = () => { const v = senha.type === "password"; senha.type = v ? "text" : "password"; $("#verSenha").innerHTML = icon(v ? "olhoOff" : "olho"); $("#verSenha").setAttribute("aria-label", v ? "Ocultar senha" : "Mostrar senha"); $("#verSenha").setAttribute("aria-pressed", v); senha.focus(); };
    senha.addEventListener("keyup", e => { $("#capsHint").hidden = !e.getModifierState?.("CapsLock"); });
    $("#esqueci").onclick = () => telaRecuperar($("#email").value);
    $$(".demo-user").forEach(b => b.onclick = () => { $("#email").value = b.dataset.email; senha.value = M.auth.SENHA_DEMO; M.ui.setError($("#email"), ""); M.ui.setError(senha, ""); $("#entrar").focus(); });
    $("#fLogin").onsubmit = e => {
      e.preventDefault(); $("#loginErr").innerHTML = "";
      if (!M.ui.validate($("#fLogin"), { "#email": v => !v.trim() ? "Informe seu e-mail." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "E-mail em formato inválido." : "", "#senha": v => !v ? "Informe sua senha." : "" })) return;
      const btn = $("#entrar"); btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true");
      setTimeout(() => {
        const r = M.auth.login($("#email").value, senha.value, $("#lembrar").checked);
        btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy");
        if (r.ok) { location.replace("app.html#/" + homeHash()); return; }
        $("#loginErr").innerHTML = `<div class="alert danger" role="alert">${icon("erro")}<div class="alert-body"><b>${esc(r.erro)}</b>${r.restantes && r.restantes < 5 ? `<p>${r.restantes} tentativa(s) antes do bloqueio temporário.</p>` : ""}</div></div>`;
        senha.value = ""; senha.focus();
      }, 450);
    };
    ($("#email").value ? senha : $("#email")).focus();
  }

  function telaRecuperar(email = "") {
    card.innerHTML = `<div><button type="button" class="btn btn-ghost btn-sm" id="voltar">${icon("esquerda")}Voltar</button><h2 style="margin-top:8px">Recuperar acesso</h2><p class="lead">Informe seu e-mail. Enviaremos um código para criar uma nova senha.</p></div>
      <form id="fRec" class="stack" novalidate><div class="field"><label for="rEmail">E-mail</label><input class="input" id="rEmail" type="email" autocomplete="username" value="${esc(email)}"></div>
      <button class="btn btn-primary" type="submit" style="width:100%;min-height:44px">Enviar código</button></form>`;
    $("#voltar").onclick = () => telaLogin(email);
    $("#fRec").onsubmit = e => { e.preventDefault();
      if (!M.ui.validate($("#fRec"), { "#rEmail": v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "Informe um e-mail válido." : "" })) return;
      const em = $("#rEmail").value.trim(); const r = M.auth.solicitarCodigo(em); telaCodigo(em, r.codigo); };
    $("#rEmail").focus();
  }

  function telaCodigo(email, codigo) {
    card.innerHTML = `<div><h2>Criar nova senha</h2><p class="lead">Se ${esc(email)} estiver cadastrado, você receberá um código de 6 dígitos válido por 10 minutos.</p></div>
      <div class="alert attention" role="note">${icon("info")}<div class="alert-body"><b>Demonstração: não há envio de e-mail.</b><p>${codigo ? `Código gerado: <code style="font-size:1.1em;font-weight:700">${codigo}</code>` : "Este e-mail não está cadastrado; nenhum código foi gerado. Em produção, a mensagem seria a mesma, para não revelar quais e-mails existem."}</p></div></div>
      <div id="recErr" aria-live="assertive"></div>
      <form id="fCod" class="stack" novalidate>
        <div class="field"><label for="cod">Código</label><input class="input mono" id="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>
        <div class="field"><label for="nova">Nova senha</label><input class="input" id="nova" type="password" autocomplete="new-password"><span class="hint">Mínimo de 8 caracteres, com letras e números.</span></div>
        <div class="field"><label for="conf">Confirmar nova senha</label><input class="input" id="conf" type="password" autocomplete="new-password"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;min-height:44px">Salvar nova senha</button>
        <button type="button" class="btn btn-ghost" id="cancelar">Cancelar</button></form>`;
    $("#cancelar").onclick = () => telaLogin(email);
    $("#fCod").onsubmit = e => { e.preventDefault(); $("#recErr").innerHTML = "";
      if (!M.ui.validate($("#fCod"), { "#cod": v => !/^\d{6}$/.test(v.trim()) ? "Digite os 6 números do código." : "", "#nova": v => M.auth.validarSenha(v), "#conf": v => v !== $("#nova").value ? "As senhas não conferem." : "" })) return;
      const r = M.auth.redefinir(email, $("#cod").value, $("#nova").value);
      if (r.erro) { if (r.campo === "codigo") M.ui.setError($("#cod"), r.erro); else M.ui.setError($("#nova"), r.erro); return; }
      msg = "Senha alterada. Entre com a nova senha."; telaLogin(email); };
    $("#cod").focus();
  }

  $("#themeLogin").onclick = e => M.ui.menu(e.currentTarget, [["light", "sol", "Claro"], ["dark", "lua", "Escuro"], ["auto", "auto", "Automático"]].map(([v, ic, l]) => `<button data-t="${v}">${icon(ic)}${l}</button>`).join(""),
    (m, close) => $$("[data-t]", m).forEach(b => b.onclick = () => { close(); try { localStorage.setItem("massalas.tema", b.dataset.t); } catch (er) { /* ok */ } if (b.dataset.t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", b.dataset.t); }));
  telaLogin();
})(window.M);

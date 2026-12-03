/* Autenticação DEMONSTRATIVA: perfis, permissões e sessão.
   Não há servidor; senhas de demonstração ficam no navegador e não devem ser senhas reais. */
"use strict";
(function (M) {
  const SENHA_DEMO = "massalas2026";
  const SESS_KEY = "massalas.sessao";
  const TENT_KEY = "massalas.tentativas";

  const PERFIS = {
    admin: { nome: "Administrador Massalas", curto: "Admin Massalas", escopo: "massalas", desc: "Gerencia todos os clientes, usuários, contratos, dispositivos e parâmetros." },
    operacao: { nome: "Operação Massalas", curto: "Operação", escopo: "massalas", desc: "Acompanha coletas, lixeiras, pesagens e faturamento de todos os clientes." },
    gestor_esg: { nome: "Gestor ESG / Diretoria", curto: "Gestor ESG", escopo: "cliente", desc: "Acompanha indicadores consolidados da empresa, relatórios ESG e usuários da empresa." },
    gestor_ref: { nome: "Gestor de refeitório", curto: "Gestor de refeitório", escopo: "cliente", desc: "Acompanha o desperdício diário, classifica pesagens e informa refeições, cardápio e compras." },
    consulta: { nome: "Consulta", curto: "Consulta", escopo: "cliente", desc: "Consulta painéis, coletas e faturas, sem editar dados." },
  };

  /* rotas e ações por perfil */
  const ROTAS = {
    admin: "painel desperdicio pesagens lixeiras coletas faturas refeicoes cardapio compras custos empresas usuarios configuracoes auditoria ajuda",
    operacao: "painel desperdicio pesagens lixeiras coletas faturas empresas configuracoes ajuda",
    gestor_esg: "painel desperdicio pesagens lixeiras coletas faturas refeicoes cardapio compras custos usuarios configuracoes auditoria ajuda",
    gestor_ref: "painel desperdicio pesagens lixeiras refeicoes cardapio compras custos configuracoes ajuda",
    consulta: "painel desperdicio coletas faturas configuracoes ajuda",
  };
  const ACOES = {
    admin: "pesagem.classificar pesagem.registrar lixeira.editar coleta.registrar fatura.fechar contrato.editar dados.importar custos.editar empresa.criar empresa.editar empresa.meta usuario.gerenciar usuario.todos config.global auditoria.todas relatorio.exportar",
    operacao: "pesagem.classificar pesagem.registrar lixeira.editar coleta.registrar fatura.fechar empresa.editar relatorio.exportar",
    gestor_esg: "pesagem.classificar dados.importar custos.editar empresa.meta usuario.gerenciar relatorio.exportar",
    gestor_ref: "pesagem.classificar dados.importar relatorio.exportar",
    consulta: "relatorio.exportar",
  };
  const split = s => new Set(s.split(/\s+/));
  const R = Object.fromEntries(Object.entries(ROTAS).map(([k, v]) => [k, split(v)]));
  const A = Object.fromEntries(Object.entries(ACOES).map(([k, v]) => [k, split(v)]));

  /* sessão */
  function readSess() {
    for (const st of [sessionStorage, localStorage]) {
      try { const raw = st.getItem(SESS_KEY); if (raw) { const s = JSON.parse(raw); if (s.expira > Date.now()) return s; st.removeItem(SESS_KEY); } } catch (e) { /* sem armazenamento */ }
    }
    return null;
  }
  let sess = null;
  const user = () => { if (!sess) sess = readSess(); return sess ? M.db?.usuarios.find(u => u.id === sess.uid) || null : null; };
  const isMassalas = u => PERFIS[(u || user())?.perfil]?.escopo === "massalas";
  const canRoute = r => { const u = user(); return !!u && R[u.perfil]?.has(r); };
  const can = a => { const u = user(); return !!u && A[u.perfil]?.has(a); };

  function tentativas() { try { return JSON.parse(localStorage.getItem(TENT_KEY) || "{}"); } catch (e) { return {}; } }
  function setTent(t) { try { localStorage.setItem(TENT_KEY, JSON.stringify(t)); } catch (e) { /* sem armazenamento */ } }

  /* login: retorna {ok} ou {erro, campo} */
  function login(email, senha, lembrar) {
    const em = String(email || "").trim().toLowerCase();
    const t = tentativas(); const reg = t[em] || { n: 0, ate: 0 };
    if (reg.ate > Date.now()) return { erro: `Acesso bloqueado por segurança. Tente de novo em ${Math.ceil((reg.ate - Date.now()) / 1000)} s.`, bloqueado: true };
    const u = M.db.usuarios.find(x => x.email.toLowerCase() === em);
    const senhaOk = u && senha === (u.senha || SENHA_DEMO);
    if (!u || !senhaOk) {
      reg.n += 1; if (reg.n >= 5) { reg.ate = Date.now() + 30000; reg.n = 0; }
      t[em] = reg; setTent(t);
      return { erro: reg.ate > Date.now() ? "Muitas tentativas. Acesso bloqueado por 30 segundos." : "E-mail ou senha incorretos.", restantes: reg.ate > Date.now() ? 0 : 5 - reg.n };
    }
    if (u.status === "inativo") return { erro: "Este usuário está inativo. Fale com o administrador da sua empresa." };
    delete t[em]; setTent(t);
    if (u.status === "convite") M.store.commit(db => { db.usuarios.find(x => x.id === u.id).status = "ativo"; }, null);
    const horas = M.db.config.sessaoHoras || 8;
    sess = { uid: u.id, inicio: Date.now(), expira: Date.now() + horas * 3600e3, lembrar: !!lembrar };
    try { (lembrar ? localStorage : sessionStorage).setItem(SESS_KEY, JSON.stringify(sess)); } catch (e) { /* sessão só em memória */ }
    M.store.commit(db => { db.usuarios.find(x => x.id === u.id).ultimoAcesso = new Date().toISOString(); }, { acao: "Login", entidade: "Sessão", detalhe: u.email, empresaId: u.empresaId });
    return { ok: true, user: u };
  }
  function logout() {
    const u = user();
    if (u) M.store.commit(() => { }, { acao: "Logout", entidade: "Sessão", detalhe: u.email, empresaId: u.empresaId });
    sess = null;
    for (const st of [sessionStorage, localStorage]) { try { st.removeItem(SESS_KEY); } catch (e) { /* ok */ } }
  }

  /* recuperação simulada: gera código exibido na tela (não há envio de e-mail) */
  const codigos = {};
  function solicitarCodigo(email) {
    const em = String(email || "").trim().toLowerCase();
    const u = M.db.usuarios.find(x => x.email.toLowerCase() === em);
    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    if (u) codigos[em] = { codigo, expira: Date.now() + 10 * 60e3 };
    return { codigo: u ? codigo : null }; // a interface mostra a mesma mensagem nos dois casos
  }
  function redefinir(email, codigo, nova) {
    const em = String(email || "").trim().toLowerCase(); const c = codigos[em];
    if (!c || c.codigo !== String(codigo).trim()) return { erro: "Código inválido.", campo: "codigo" };
    if (c.expira < Date.now()) return { erro: "Código expirado. Peça um novo.", campo: "codigo" };
    const v = validarSenha(nova); if (v) return { erro: v, campo: "nova" };
    delete codigos[em];
    const u = M.db.usuarios.find(x => x.email.toLowerCase() === em);
    M.store.commit(db => { db.usuarios.find(x => x.id === u.id).senha = nova; }, { acao: "Redefiniu a senha", entidade: "Usuário", detalhe: u.email, empresaId: u.empresaId });
    return { ok: true };
  }
  function validarSenha(s) {
    if (!s || s.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
    if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return "Use letras e números.";
    return "";
  }

  /* escopo de dados do usuário */
  function empresasVisiveis() { const u = user(); if (!u) return []; return isMassalas(u) ? M.db.empresas : M.db.empresas.filter(e => e.id === u.empresaId); }
  function refeitoriosVisiveis(empId) {
    const u = user(); if (!u) return [];
    let refs = M.store.q.refeitoriosDe(empId);
    if (u.perfil === "gestor_ref" && u.refeitorios?.length) refs = refs.filter(r => u.refeitorios.includes(r.id));
    return refs;
  }

  M.auth = { SENHA_DEMO, PERFIS, ROTAS: R, ACOES: A, user, isMassalas, can, canRoute, login, logout, solicitarCodigo, redefinir, validarSenha, empresasVisiveis, refeitoriosVisiveis };
})(window.M);

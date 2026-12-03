/* Estado da demonstração: grava no navegador (localStorage) com fallback em memória.
   Toda alteração passa por store.commit(), que registra a auditoria e avisa a interface. */
"use strict";
(function (M) {
  const KEY = "massalas.prototipo.v3";
  const bus = new EventTarget();
  let persistente = true;

  function load() {
    let db = null;
    try { const raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); }
    catch (e) { persistente = false; }
    if (!db || db.versao !== 3) db = M.seed();
    M.db = db;
    return db;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(M.db)); persistente = true; }
    catch (e) { persistente = false; }
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* sem armazenamento */ }
    M.db = M.seed(); save(); M.model?.invalidate();
    bus.dispatchEvent(new CustomEvent("change", { detail: { reset: true } }));
  }
  /* aplica uma alteração, grava, audita e notifica */
  function commit(fn, audit) {
    const r = fn(M.db);
    if (audit) log(audit);
    save();
    M.model?.invalidate(audit?.invalida);
    bus.dispatchEvent(new CustomEvent("change", { detail: audit || {} }));
    return r;
  }
  function log({ acao, entidade, detalhe, empresaId }) {
    const u = M.auth?.user();
    M.db.auditoria.unshift({ id: M.uid("aud"), em: new Date().toISOString(), usuario: u?.nome || "Sistema", usuarioId: u?.id || null, perfil: u?.perfil || null, acao, entidade, detalhe: detalhe || "", empresaId: empresaId ?? null });
    if (M.db.auditoria.length > 500) M.db.auditoria.length = 500;
  }
  const on = (ev, fn) => bus.addEventListener(ev, fn);

  /* consultas de cadastro */
  const q = {
    empresa: id => M.db.empresas.find(e => e.id === id),
    unidade: id => M.db.unidades.find(u => u.id === id),
    refeitorio: id => M.db.refeitorios.find(r => r.id === id),
    lixeira: id => M.db.lixeiras.find(l => l.id === id),
    usuario: id => M.db.usuarios.find(u => u.id === id),
    unidadesDe: empId => M.db.unidades.filter(u => u.empresaId === empId),
    refeitoriosDe: empId => { const us = new Set(M.db.unidades.filter(u => u.empresaId === empId).map(u => u.id)); return M.db.refeitorios.filter(r => us.has(r.unidadeId)); },
    lixeirasDe: refIds => { const s = new Set(refIds); return M.db.lixeiras.filter(l => s.has(l.refeitorioId)); },
    empresaDoRef: refId => { const r = M.db.refeitorios.find(x => x.id === refId); const u = r && M.db.unidades.find(x => x.id === r.unidadeId); return u ? M.db.empresas.find(e => e.id === u.empresaId) : null; },
    refLabel: refId => { const r = M.db.refeitorios.find(x => x.id === refId); const u = r && M.db.unidades.find(x => x.id === r.unidadeId); return r ? (u ? u.nome + " · " : "") + r.nome : "—"; },
    turnoNome: (refId, tid) => (M.db.refeitorios.find(r => r.id === refId)?.turnos || []).find(t => t.id === tid)?.nome || tid || "—",
    custosEmp: empId => {
      const c = M.db.custos[empId] || {}; const g = M.db.config;
      return { basico: c.basico || {}, pct2: { ...g.pct2, ...(c.pct2 || {}) }, pctN: { ...g.pctN, ...(c.pctN || {}) } };
    },
  };

  M.store = { load, save, reset, commit, log, on, q, get persistente() { return persistente; } };
})(window.M);

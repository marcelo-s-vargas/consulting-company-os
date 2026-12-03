/* Modelo de cálculo: classificação, custos, refeições, coletas, faturas, ESG e alertas.
   Regras de classificação e custo portadas do protótipo original (Massala/index.html). */
"use strict";
(function (M) {
  const { TODAY, addDays, toMin, inWindow, sum, MODULOS, N2, CAT, TIPOS, rng, parseISO, pad } = M;
  let cache = {};
  const invalidate = () => { cache = {}; };
  const memo = (k, fn) => (k in cache ? cache[k] : (cache[k] = fn()));

  const raw = refId => memo("raw:" + refId, () => M.gerarRefeitorio(M.db, M.store.q.refeitorio(refId)));
  const moduloDoRef = refId => M.store.q.empresaDoRef(refId)?.modulo || "1";
  const catsDoModulo = mod => MODULOS[mod].cats;

  function turnoAt(ref, m) {
    const ts = ref?.turnos || []; if (!ts.length) return null;
    for (const t of ts) if (inWindow(m, t.inicio, t.fim)) return t.id;
    let best = null, bd = 1e9;
    for (const t of ts) { const d = Math.min(Math.abs(m - toMin(t.inicio)), Math.abs(m - toMin(t.fim))); if (d < bd) { bd = d; best = t.id; } }
    return best;
  }
  /* lixeira + horário + módulo → categoria. origem: "lixeira" | "horario" | "" (a classificar) */
  function classificar(lx, ref, t, mod) {
    const m = toMin(t); const turno = turnoAt(ref, m);
    if (mod === "1") return { cat: "geral", turno, origem: "lixeira" };
    if (mod === "2") {
      const c = lx?.m2 || (lx?.n ? deN2(lx.n) : null);
      if (!c) return { cat: null, turno, origem: "" };
      if (c.modo === "pre" || c.modo === "pos") return { cat: c.modo, turno, origem: "lixeira" };
      for (const r of c.regras || []) if (inWindow(m, r.inicio, r.fim)) return { cat: r.cat, turno, origem: "horario" };
      return { cat: null, turno, origem: "" };
    }
    const n = lx?.n;
    if (!n) return { cat: null, turno, origem: "" };
    if (n.modo === "unico" && n.padrao) return { cat: n.padrao, turno, origem: "lixeira" };
    for (const r of n.regras || []) if (inWindow(m, r.inicio, r.fim)) return { cat: r.tipo, turno, origem: "horario" };
    return { cat: null, turno, origem: "" };
  }
  const deN2 = n => n.modo === "unico" ? { modo: N2[n.padrao] || "pre", regras: [] } : { modo: "mista", regras: (n.regras || []).map(r => ({ inicio: r.inicio, fim: r.fim, cat: N2[r.tipo] })) };

  /* custo por kg de cada categoria, por refeitório */
  function compraLotes(refId) {
    const ref = M.store.q.refeitorio(refId);
    const auto = memo("cmp:" + refId, () => M.gerarCompras(ref));
    return [auto, ...M.db.comprasLotes.filter(l => l.refeitorioId === refId)];
  }
  function custo(refId) {
    return memo("custo:" + refId, () => {
      const emp = M.store.q.empresaDoRef(refId);
      const c = M.store.q.custosEmp(emp?.id);
      let kgT = 0, vT = 0;
      for (const l of compraLotes(refId)) for (const r of l.linhas) { kgT += +r.kg || 0; vT += +r.valor || 0; }
      const calc = kgT ? vT / kgT : M.db.config.custoPadraoKg;
      const manual = +c.basico[refId] > 0 ? +c.basico[refId] : null;
      const basico = manual ?? calc;
      const cat = { geral: basico, pre: basico, pos: basico * (1 + (+c.pct2.pos || 0) / 100) };
      for (const t of TIPOS) cat[t.id] = basico * (1 + (+c.pctN[t.id] || 0) / 100);
      return { kgComprado: kgT, valorComprado: vT, calc, manual, basico, cat, fonte: manual ? "manual" : kgT ? "compras" : "padrão" };
    });
  }

  /* eventos classificados de um refeitório (período completo, filtrado depois) */
  function eventosRef(refId) {
    return memo("ev:" + refId, () => {
      const ref = M.store.q.refeitorio(refId); if (!ref) return [];
      const mod = moduloDoRef(refId);
      const lixs = Object.fromEntries(M.db.lixeiras.filter(l => l.refeitorioId === refId).map(l => [l.id, l]));
      const ck = custo(refId).cat;
      const base = raw(refId).eventos.concat(M.db.pesagensManuais.filter(p => p.ref === refId).map(p => ({ ...p, manualReg: true })));
      return base.map(e => {
        const a = classificar(lixs[e.lx], ref, e.t, mod);
        const aj = M.db.ajustes[e.key];
        const ajCat = aj && catsDoModulo(mod).some(c => c.id === aj.cat) ? aj.cat : null;
        const cat = ajCat || a.cat;
        return { key: e.key, lx: e.lx, ref: refId, d: e.d, t: e.t, m: toMin(e.t), kg: e.kg, cat, catAuto: a.cat, ajustado: !!ajCat, ajuste: aj || null, origem: a.origem, turno: a.turno, manualReg: !!e.manualReg, autor: e.autor || null, brl: cat ? e.kg * (ck[cat] ?? 0) : 0 };
      });
    });
  }
  function eventos(refIds, de, ate) {
    const out = [];
    for (const id of refIds) for (const e of eventosRef(id)) if (e.d >= de && e.d <= ate) out.push(e);
    return out;
  }

  /* refeições servidas (geradas + edições) */
  function refeicoesRef(refId) {
    return memo("rf:" + refId, () => {
      const map = {};
      for (const r of raw(refId).refeicoes) map[r.data + "|" + r.turno] = r.pessoas;
      for (const [k, v] of Object.entries(M.db.refeicoesEdit)) { const [rid, d, t] = k.split("|"); if (rid === refId) { if (v === null) delete map[d + "|" + t]; else map[d + "|" + t] = v; } }
      return map;
    });
  }
  function pessoas(refIds, de, ate, turnos) {
    let s = 0;
    for (const id of refIds) for (const [k, v] of Object.entries(refeicoesRef(id))) { const [d, t] = k.split("|"); if (d >= de && d <= ate && (!turnos || turnos.has(t))) s += v; }
    return s;
  }
  /* cardápio: lotes importados substituem o gerado no mesmo dia e turno */
  function cardapioRef(refId) {
    return memo("cd:" + refId, () => {
      const map = {};
      for (const r of raw(refId).cardapio) (map[r.data + "|" + r.turno] ??= []).push(r.prato);
      const subst = new Set();
      for (const l of M.db.cardapioLotes.filter(l => l.refeitorioId === refId)) for (const r of l.linhas) {
        const k = r.data + "|" + r.turno; if (!subst.has(k)) { map[k] = []; subst.add(k); } map[k].push(r.prato);
      }
      return map;
    });
  }

  /* coletas por unidade: segundas e quintas; peso = balança desde a última coleta × fator */
  function coletasEmp(empId) {
    return memo("col:" + empId, () => {
      const emp = M.store.q.empresa(empId); const out = [];
      for (const u of M.store.q.unidadesDe(empId)) {
        const refIds = M.db.refeitorios.filter(r => r.unidadeId === u.id).map(r => r.id);
        if (!refIds.length || refIds.every(id => M.store.q.refeitorio(id).semDemo)) continue;
        const R = rng(u.id.length * 131 + 7);
        const inicio = refIds.map(id => M.store.q.refeitorio(id).inicioDados).filter(Boolean)[0] || addDays(TODAY, -M.DIAS_HIST);
        let ult = addDays(inicio, -1);
        for (let d = inicio; d <= addDays(TODAY, 14); d = addDays(d, 1)) {
          const wd = parseISO(d).getDay(); if (wd !== 1 && wd !== 4) continue;
          const id = `col-${u.id}-${d}`;
          const bal = sum(eventos(refIds, addDays(ult, 1), d), "kg");
          const fator = 1.01 + R() * .06;
          const base = { id, empresaId: empId, unidadeId: u.id, data: d, janela: "07:00–09:00", veiculo: "Frota Massalas · " + ["RTX-2A41", "QNP-7C10", "HJK-4F22"][Math.floor(R() * 3)],
            status: d < TODAY ? "realizada" : d === TODAY ? "em_rota" : "agendada", pesoBalanca: +bal.toFixed(1), pesoColetado: d < TODAY ? Math.round(bal * fator) : null,
            bombonas: d < TODAY ? Math.max(1, Math.round(bal * fator / 48)) : null, certificado: d < TODAY ? "CDF-" + d.replace(/-/g, "") + "-" + u.id.slice(-3).toUpperCase() : null, destino: "Unidade de compostagem (exemplo)" };
          if (d <= TODAY) ult = d;
          out.push({ ...base, ...(M.db.coletasEdit[id] || {}) });
        }
      }
      for (const c of M.db.coletasNovas.filter(c => c.empresaId === empId)) out.push({ ...c, ...(M.db.coletasEdit[c.id] || {}) });
      return out.filter(c => c.status !== "excluida").sort((a, b) => b.data.localeCompare(a.data));
    });
  }

  /* faturas mensais da Massalas para o cliente */
  function faturasEmp(empId) {
    return memo("fat:" + empId, () => {
      const emp = M.store.q.empresa(empId); if (!emp) return [];
      const refIds = M.store.q.refeitoriosDe(empId).map(r => r.id);
      const evs = eventos(refIds, "0000-00-00", TODAY);
      const porMes = {}; for (const e of evs) porMes[e.d.slice(0, 7)] = (porMes[e.d.slice(0, 7)] || 0) + e.kg;
      const colMes = {}; for (const c of coletasEmp(empId)) if (c.pesoColetado) colMes[c.data.slice(0, 7)] = (colMes[c.data.slice(0, 7)] || 0) + c.pesoColetado;
      const atual = TODAY.slice(0, 7); const ant = M.addMes(atual, -1);
      const meses = Object.keys(porMes).sort();
      return meses.map(m => {
        const kgB = porMes[m] || 0, kgC = colMes[m] || 0;
        const base = emp.contrato.cobranca === "coleta" && kgC ? kgC : kgB;
        const padrao = m === atual ? "aberta" : m === ant ? "a_fechar" : "enviada";
        const st = M.db.faturasStatus[empId + "_" + m] || {};
        const refeicoes = pessoas(refIds, m + "-01", m + "-31");
        return { id: empId + "_" + m, empresaId: empId, mes: m, kgBalanca: kgB, kgColeta: kgC, kgCobrado: base, precoKg: emp.contrato.precoKg, valor: base * emp.contrato.precoKg, status: st.status || padrao, fechadaEm: st.em || null, refeicoes, diferenca: kgB ? (kgC - kgB) / kgB * 100 : null };
      }).reverse();
    });
  }

  /* indicadores de sustentabilidade (fatores DEMONSTRATIVOS, ver H-03 e H-09) */
  function esg(refIds, de, ate) {
    const kgT = sum(eventos(refIds, de, ate), "kg");
    const f = M.db.config.fatorEmissao, r = M.db.config.rendimentoComposto;
    return { kg: kgT, co2e: kgT * f, composto: kgT * r, fator: f, rendimento: r };
  }

  /* alertas acionáveis no escopo */
  /* refIds limita os alertas aos refeitórios do escopo do usuário (ex.: gestor de refeitório) */
  function alertas(empIds, refIds = null) {
    const out = []; const sete = addDays(TODAY, -7);
    for (const empId of empIds) {
      const emp = M.store.q.empresa(empId); if (!emp) continue;
      const refs = M.store.q.refeitoriosDe(empId).filter(r => !refIds || refIds.includes(r.id));
      for (const l of M.db.lixeiras.filter(l => refs.some(r => r.id === l.refeitorioId))) {
        if (l.status === "offline") out.push({ id: "off-" + l.id, nivel: "danger", icone: "wifiOff", titulo: `Lixeira ${l.numero} sem comunicação`, texto: `${emp.nome} · ${M.store.q.refLabel(l.refeitorioId)} · desde ${M.fmtBR(l.offlineDesde || TODAY)}`, rota: "#/lixeiras", empresaId: empId });
        else if (l.bateria < 20 && l.status === "online") out.push({ id: "bat-" + l.id, nivel: "warning", icone: "bateria", titulo: `Bateria baixa na lixeira ${l.numero}`, texto: `${emp.nome} · ${l.bateria}% · ${l.nome}`, rota: "#/lixeiras", empresaId: empId });
      }
      const nc = eventos(refs.map(r => r.id), sete, TODAY).filter(e => !e.cat);
      if (nc.length) out.push({ id: "nc-" + empId, nivel: "attention", icone: "balanca", titulo: `${nc.length} pesagens a classificar`, texto: `${emp.nome} · últimos 7 dias · ${M.kg(sum(nc, "kg"))} kg fora do painel`, rota: "#/pesagens?sit=nc", empresaId: empId });
      const f = faturasEmp(empId).find(x => x.status === "a_fechar");
      if (f) out.push({ id: "fat-" + f.id, nivel: "info", icone: "fatura", titulo: `Fatura de ${M.mesLabel(f.mes)} aguardando fechamento`, texto: `${emp.nome} · ${M.brl(f.valor)}`, rota: "#/faturas", empresaId: empId, massalas: true });
      const tol = M.db.config.toleranciaColeta;
      const div = coletasEmp(empId).filter(c => c.status === "realizada" && c.data >= sete && c.pesoBalanca > 5 && Math.abs(c.pesoColetado - c.pesoBalanca) / c.pesoBalanca * 100 > tol);
      if (div.length) out.push({ id: "div-" + empId, nivel: "warning", icone: "caminhao", titulo: `${div.length} coleta(s) com diferença acima de ${tol}%`, texto: `${emp.nome} · peso coletado × balança`, rota: "#/coletas", empresaId: empId, massalas: true });
      if (emp.status === "implantacao") out.push({ id: "imp-" + empId, nivel: "info", icone: "planta", titulo: `Implantação MGR® em andamento`, texto: `${emp.nome} · etapa ${emp.implantacao.etapa + 1} de ${M.ETAPAS_MGR.length}: ${M.ETAPAS_MGR[emp.implantacao.etapa]}`, rota: "#/empresas/" + empId, empresaId: empId, massalas: true });
      const meta = emp.metaG;
      if (meta) {
        const ids = refs.map(r => r.id); const p = pessoas(ids, sete, TODAY);
        const g = p ? sum(eventos(ids, sete, TODAY).filter(e => e.cat), "kg") * 1000 / p : 0;
        if (g > meta) out.push({ id: "meta-" + empId, nivel: "attention", icone: "alerta", titulo: `Desperdício acima da meta`, texto: `${emp.nome} · ${M.nf0.format(g)} g por refeição nos últimos 7 dias (meta ${meta} g)`, rota: "#/desperdicio", empresaId: empId });
      }
    }
    const ordem = { danger: 0, warning: 1, attention: 2, info: 3 };
    return out.sort((a, b) => ordem[a.nivel] - ordem[b.nivel]);
  }

  M.model = { invalidate, classificar, turnoAt, custo, compraLotes, eventos, eventosRef, pessoas, refeicoesRef, cardapioRef, coletasEmp, faturasEmp, esg, alertas, moduloDoRef, catsDoModulo };
})(window.M);

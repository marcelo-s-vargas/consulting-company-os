/* Painel por persona: carteira (Massalas, todos os clientes) ou cliente. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays, sum, kg, nf0, nf1, brl, brl0 } = M;
  const { head, ctxLabel, modChip, catTag } = M.vh;

  function agg(refIds, de, ate) {
    const ev = M.model.eventos(refIds, de, ate); const cls = ev.filter(e => e.cat);
    const p = M.model.pessoas(refIds, de, ate);
    const k = sum(cls, "kg"), b = sum(cls, "brl");
    return { ev, cls, kg: k, brl: b, pessoas: p, gpp: p ? k * 1000 / p : 0, rpp: p ? b / p : 0, nc: ev.filter(e => !e.cat) };
  }
  M.agg = agg;

  function alertList(list, max = 6) {
    if (!list.length) return M.ui.empty({ ic: "ok", title: "Nada exige atenção agora", text: "Dispositivos, pesagens, coletas e faturas estão em dia no contexto selecionado." });
    return `<ul class="task-list">${list.slice(0, max).map(a => `<li><span class="t-icon" style="background:var(--status-${a.nivel}-bg);color:var(--status-${a.nivel})">${icon(a.icone)}</span><div class="t-body"><b>${esc(a.titulo)}</b><span>${esc(a.texto)}</span></div><a class="btn btn-sm" href="${a.rota}" data-ctx="${a.empresaId}">Resolver</a></li>`).join("")}</ul>${list.length > max ? `<p class="xs muted" style="padding-top:8px">+ ${list.length - max} alerta(s) no sino de notificações.</p>` : ""}`;
  }
  function wireCtxLinks(el) {
    $$("[data-ctx]", el).forEach(a => a.addEventListener("click", () => { if (M.auth.isMassalas() && M.app.ctx.empresaId !== a.dataset.ctx) { M.app.ctx.empresaId = a.dataset.ctx; M.app.ctx.refId = "all"; const u = M.auth.user(); M.store.commit(db => { Object.assign(db.prefs[u.id] ??= {}, { empresaId: a.dataset.ctx, refId: "all" }); }, null); } }));
  }

  /* ---------------- carteira Massalas ---------------- */
  function carteira(el, scope) {
    const de = addDays(TODAY, -29), pDe = addDays(TODAY, -59), pAte = addDays(TODAY, -30);
    const emps = M.auth.empresasVisiveis();
    const rows = emps.map(e => {
      const refIds = M.store.q.refeitoriosDe(e.id).map(r => r.id);
      const a = agg(refIds, de, TODAY), ap = agg(refIds, pDe, pAte);
      const col = M.model.coletasEmp(e.id).filter(c => c.status === "realizada" && c.data >= de);
      const fat = M.model.faturasEmp(e.id).find(f => f.mes === TODAY.slice(0, 7));
      const al = M.model.alertas([e.id]);
      return { e, a, ap, col: sum(col, "pesoColetado"), fat, al };
    });
    const ativos = emps.filter(e => e.status === "ativa").length, impl = emps.filter(e => e.status === "implantacao").length;
    const colT = sum(rows, "col");
    const colP = sum(emps.flatMap(e => M.model.coletasEmp(e.id).filter(c => c.status === "realizada" && c.data >= pDe && c.data <= pAte)), "pesoColetado");
    const fatMes = sum(rows.map(r => r.fat?.valor || 0), x => x);
    const diaMes = +TODAY.slice(8), diasMes = new Date(+TODAY.slice(0, 4), +TODAY.slice(5, 7), 0).getDate();
    const lixs = M.db.lixeiras.filter(l => l.status !== "instalacao"); const on = lixs.filter(l => l.status === "online").length;
    const alerts = M.model.alertas(emps.map(e => e.id));

    el.innerHTML = `${head({ eyebrow: "Painel · Massalas", title: "Carteira de clientes", lead: `Últimos 30 dias, de ${M.fmtBR(de)} a ${M.fmtBR(TODAY)}, comparados aos 30 dias anteriores.` })}
      <div class="grid g-4">
        ${M.ui.kpi({ hero: true, label: "Peso coletado", value: M.kgOrT(colT).replace(/ (kg|t)$/, ""), unit: colT >= 10000 ? "t" : "kg", def: "coletado", foot: `${M.ui.delta(colT, colP, { goodUp: true })} vs. 30 dias anteriores` })}
        ${M.ui.kpi({ label: "Clientes ativos", value: nf0.format(ativos), def: "clientesAtivos", foot: impl ? `<span class="badge info">${impl} em implantação</span>` : "" })}
        ${M.ui.kpi({ label: "Faturamento do mês (parcial)", value: brl0(fatMes), def: "fatura", foot: `projeção: ${brl0(fatMes / Math.max(1, diaMes) * diasMes)} até o fim do mês` })}
        ${M.ui.kpi({ label: "Lixeiras em operação", value: `${on}<small>/ ${lixs.length}</small>`, def: "lixeirasOnline", foot: on < lixs.length ? `<span class="badge danger">${lixs.length - on} sem comunicação</span>` : '<span class="badge success">todas online</span>' })}
      </div>
      <div class="grid g-21">
        <section class="card"><div class="card-head"><div><h2>Resíduo pesado por cliente</h2><div class="sub">kg por dia nas lixeiras com balança</div></div></div>
          <div class="card-body"><div class="legend" id="lgCli"></div><div id="chCli" style="margin-top:10px"></div></div></section>
        <section class="card" data-tour="atencao"><div class="card-head"><div><h2>O que exige atenção</h2><div class="sub">${alerts.length} alerta(s) em todos os clientes</div></div></div><div class="card-body" style="padding-top:4px">${alertList(alerts)}</div></section>
      </div>
      <section class="card"><div class="card-head"><div><h2>Clientes</h2><div class="sub">clique em um cliente para abrir o painel dele</div></div><a class="btn btn-sm" href="#/empresas">${icon("predio")}Gerenciar empresas</a></div><div id="tbCli"></div></section>`;

    const days = []; for (let d = de; d <= TODAY; d = addDays(d, 1)) days.push(d);
    const cores = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];
    const series = rows.map((r, i) => { const by = {}; for (const e of r.a.ev) by[e.d] = (by[e.d] || 0) + e.kg; return { name: r.e.nome, color: cores[i % 5], data: days.map(d => by[d] || 0) }; });
    $("#lgCli").innerHTML = series.map(s => `<span><i style="background:var(${s.color})"></i>${esc(s.name)}</span>`).join("");
    M.charts.bars($("#chCli"), { labels: days.map(d => M.fmtDM(d)), series, yFmt: v => nf0.format(v) + " kg", tipFmt: v => kg(v) + " kg", label: "Resíduo pesado por dia e por cliente, últimos 30 dias" });
    M.ui.table($("#tbCli"), { caption: "Clientes", rows, sort: { key: "kg", dir: "desc" }, rowAttrs: r => `class="is-clickable" data-emp="${r.e.id}" tabindex="0"`,
      cols: [
        { key: "nome", label: "Cliente", sortVal: r => r.e.nome, html: r => `<b>${esc(r.e.nome)}</b><span class="sub">${esc(r.e.segmento)}</span>` },
        { key: "mod", label: "Módulo", sortVal: r => r.e.modulo, html: r => `<span class="badge brand">${esc(M.MODULOS[r.e.modulo].nome)}</span>${r.e.status === "implantacao" ? ' <span class="badge info">implantação</span>' : ""}` },
        { key: "kg", label: "Peso 30 dias", num: true, sortVal: r => r.a.kg, html: r => `${kg(r.a.kg)} kg ${M.ui.delta(r.a.kg, r.ap.kg)}` },
        { key: "gpp", label: "g / refeição", num: true, sortVal: r => r.a.gpp, html: r => r.a.pessoas ? `${nf0.format(r.a.gpp)} g${r.e.metaG ? ` <span class="badge ${r.a.gpp <= r.e.metaG ? "success" : "attention"}">meta ${r.e.metaG}</span>` : ""}` : "—" },
        { key: "fat", label: "Fatura do mês", num: true, sortVal: r => r.fat?.valor || 0, html: r => r.fat ? brl(r.fat.valor) : "—" },
        { key: "al", label: "Alertas", num: true, sortVal: r => r.al.length, html: r => r.al.length ? `<span class="badge ${r.al.some(a => a.nivel === "danger") ? "danger" : "attention"}">${r.al.length}</span>` : '<span class="badge success">0</span>' },
      ] });
    const open = id => M.app.setCtx(id);
    $("#tbCli").addEventListener("click", e => { const tr = e.target.closest("[data-emp]"); if (tr) open(tr.dataset.emp); });
    $("#tbCli").addEventListener("keydown", e => { const tr = e.target.closest("[data-emp]"); if (tr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(tr.dataset.emp); } });
    wireCtxLinks(el);
  }

  /* ---------------- painel do cliente ---------------- */
  function cliente(el, scope) {
    const u = M.auth.user(); const emp = scope.emp; const mod = emp.modulo; const cats = M.MODULOS[mod].cats;
    const de = addDays(TODAY, -29), pDe = addDays(TODAY, -59), pAte = addDays(TODAY, -30);
    const a = agg(scope.refIds, de, TODAY), ap = agg(scope.refIds, pDe, pAte);
    const meta = emp.metaG;
    const alerts = M.model.alertas([emp.id], M.auth.isMassalas() ? null : scope.refs.map(r => r.id)).filter(x => M.auth.isMassalas() || !x.massalas);

    // destaques: turno e refeitório com mais desperdício por refeição
    const turnos = {}; for (const e of a.cls) (turnos[e.turno] ??= { kg: 0 }).kg += e.kg;
    const destaques = [];
    const tStats = Object.entries(turnos).map(([t, v]) => { const p = M.model.pessoas(scope.refIds, de, TODAY, new Set([t])); return { t, g: p ? v.kg * 1000 / p : 0 }; }).filter(x => x.g);
    if (tStats.length > 1) { tStats.sort((x, y) => y.g - x.g); const media = a.gpp; const top = tStats[0]; const nome = M.store.q.turnoNome(scope.refIds[0], top.t); if (top.g > media * 1.05) destaques.push({ ic: "relogio", t: `${nome}: ${nf0.format(top.g)} g por refeição`, s: `${nf0.format((top.g / media - 1) * 100)}% acima da média do período. Revise a produção desse turno.` }); }
    if (mod !== "1") { const pos = cats.filter(c => c.id !== "pre" && c.id !== "preparo"); const bc = pos.map(c => ({ c, brl: sum(a.cls.filter(e => e.cat === c.id), "brl") })).sort((x, y) => y.brl - x.brl)[0]; if (bc?.brl) destaques.push({ ic: "moeda", t: `${bc.c.nome} é o maior custo de pós-preparo`, s: `${brl0(bc.brl)} em 30 dias. ${bc.c.id === "resto" ? "Pode indicar baixa aceitação do cardápio." : bc.c.id === "limpa" ? "Pode indicar produção acima da demanda." : "Pode indicar exposição excessiva no balcão."}` }); }
    if (meta && a.pessoas) destaques.push(a.gpp <= meta ? { ic: "ok", t: `Dentro da meta de ${meta} g por refeição`, s: `Média de ${nf0.format(a.gpp)} g nos últimos 30 dias.` } : { ic: "alerta", t: `${nf0.format(a.gpp - meta)} g acima da meta por refeição`, s: `Meta de ${meta} g; média de ${nf0.format(a.gpp)} g. Para atingir, reduza ${nf0.format((1 - meta / a.gpp) * 100)}% do desperdício.` });
    if (a.nc.length) destaques.push({ ic: "balanca", t: `${a.nc.length} pesagens fora do painel`, s: `${kg(sum(a.nc, "kg"))} kg aguardam classificação e não entram nos números acima.` });

    const proxColeta = M.model.coletasEmp(emp.id).filter(c => c.data >= TODAY && c.status !== "cancelada").sort((x, y) => x.data.localeCompare(y.data))[0];
    const fat = M.model.faturasEmp(emp.id).find(f => f.mes === TODAY.slice(0, 7));
    const verFat = M.auth.canRoute("faturas");

    el.innerHTML = `${head({ eyebrow: `Painel · ${esc(M.auth.PERFIS[u.perfil].nome)}`, title: ctxLabel(scope), lead: `Últimos 30 dias (${M.fmtBR(de)} a ${M.fmtBR(TODAY)}), comparados aos 30 dias anteriores. ${modChip(scope)}`,
      actions: `<a class="btn" href="#/desperdicio">${icon("desperdicio")}Análise completa</a>` })}
      ${emp.status === "implantacao" ? `<div class="alert info">${icon("planta")}<div class="alert-body"><b>Implantação MGR® em andamento: etapa ${emp.implantacao.etapa + 1} de ${M.ETAPAS_MGR.length} (${M.ETAPAS_MGR[emp.implantacao.etapa]}).</b><p>Os dados começaram em ${M.fmtBR(M.store.q.refeitoriosDe(emp.id)[0]?.inicioDados || TODAY)}; comparações com períodos anteriores ainda não são possíveis.</p></div></div>` : ""}
      <div class="grid g-4" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">
        ${M.ui.kpi({ hero: true, label: "Valor do alimento desperdiçado", value: brl0(a.brl), def: "valorDesperdicio", foot: `${M.ui.delta(a.brl, ap.brl)} vs. 30 dias anteriores` })}
        ${M.ui.kpi({ label: "Peso descartado", value: kg(a.kg), unit: "kg", def: "peso", foot: `${M.ui.delta(a.kg, ap.kg)} ${nf0.format(a.cls.length)} pesagens` })}
        ${M.ui.kpi({ label: "Desperdício por refeição", value: a.pessoas ? nf0.format(a.gpp) : "—", unit: "g", def: "perCapita", foot: `${meta ? `<span class="badge ${a.gpp <= meta ? "success" : "attention"}">${a.gpp <= meta ? "dentro da meta" : "acima da meta"}</span> meta ${meta} g` : "sem meta definida"} ${M.ui.delta(a.gpp, ap.gpp)}` })}
        ${M.ui.kpi({ label: "Custo do desperdício por refeição", value: a.pessoas ? brl(a.rpp) : "—", def: "custoRefeicao", foot: `${nf0.format(a.pessoas)} refeições servidas ${M.ui.delta(a.rpp, ap.rpp)}` })}
      </div>
      <div class="grid g-3">
        <section class="card" data-tour="atencao"><div class="card-head"><div><h2>O que exige atenção</h2><div class="sub">${alerts.length} alerta(s)</div></div></div><div class="card-body" style="padding-top:4px">${alertList(alerts, 4)}</div></section>
        <section class="card" data-tour="destaques"><div class="card-head"><div><h2>Destaques para decisão</h2><div class="sub">calculados sobre os últimos 30 dias</div></div></div><div class="card-body" style="padding-top:4px">
          ${destaques.length ? `<ul class="task-list">${destaques.map(d => `<li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon(d.ic)}</span><div class="t-body"><b>${esc(d.t)}</b><span>${esc(d.s)}</span></div></li>`).join("")}</ul>` : M.ui.empty({ title: "Sem destaques", text: "Ainda não há dados suficientes." })}</div></section>
        <section class="card" data-tour="proximos"><div class="card-head"><div><h2>Próximos passos</h2><div class="sub">coleta, fatura e cadastros</div></div></div><div class="card-body" style="padding-top:4px"><ul class="task-list">
          <li><span class="t-icon" style="background:var(--status-info-bg);color:var(--status-info)">${icon("caminhao")}</span><div class="t-body"><b>${proxColeta ? `Próxima coleta: ${M.DIAS[M.parseISO(proxColeta.data).getDay()]} ${M.fmtBR(proxColeta.data)}` : "Nenhuma coleta agendada"}</b><span>${proxColeta ? `${esc(M.store.q.unidade(proxColeta.unidadeId)?.nome || "")} · janela ${proxColeta.janela}` : "Fale com a operação Massalas."}</span></div>${M.auth.canRoute("coletas") ? `<a class="btn btn-sm" href="#/coletas">Ver</a>` : ""}</li>
          ${verFat && fat ? `<li><span class="t-icon" style="background:var(--status-info-bg);color:var(--status-info)">${icon("fatura")}</span><div class="t-body"><b>Fatura de ${M.mesLabel(fat.mes)}: ${brl(fat.valor)} até agora</b><span>${kg(fat.kgCobrado)} kg × ${brl(fat.precoKg)}/kg · fecha no fim do mês</span></div><a class="btn btn-sm" href="#/faturas">Ver</a></li>` : ""}
          ${M.auth.canRoute("refeicoes") ? `<li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("pessoas")}</span><div class="t-body"><b>Refeições de hoje</b><span>${nf0.format(M.model.pessoas(scope.refIds, TODAY, TODAY))} informadas até agora. Confira antes do fim do dia.</span></div><a class="btn btn-sm" href="#/refeicoes">Informar</a></li>` : ""}
          ${M.auth.canRoute("cardapio") ? `<li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("cardapio")}</span><div class="t-body"><b>Cardápio da próxima semana</b><span>Mantém o cruzamento entre pratos e desperdício.</span></div><a class="btn btn-sm" href="#/cardapio">Abrir</a></li>` : ""}
        </ul></div></section>
      </div>
      <div class="grid g-21">
        <section class="card"><div class="card-head"><div><h2>Desperdício por dia</h2><div class="sub">R$ por dia${mod !== "1" ? ", por tipo de descarte" : ""}</div></div></div><div class="card-body">${mod !== "1" ? `<div class="legend">${cats.map(c => `<span><i style="background:var(${c.cor})"></i>${esc(c.nome)}</span>`).join("")}</div>` : ""}<div id="chDia" style="margin-top:10px"></div></div></section>
        <section class="card"><div class="card-head"><div><h2>${scope.refIds.length > 1 ? "Por refeitório" : mod === "1" ? "Por local" : "Por tipo de descarte"}</h2><div class="sub">valor, peso e g por refeição</div></div></div><div class="card-body"><div class="bar-list" id="blTipo"></div></div></section>
      </div>`;

    const days = []; for (let d = de; d <= TODAY; d = addDays(d, 1)) days.push(d);
    const idx = Object.fromEntries(days.map((d, i) => [d, i]));
    const series = cats.map(c => { const arr = days.map(() => 0); for (const e of a.cls) if (e.cat === c.id) arr[idx[e.d]] += e.brl; return { name: c.nome, color: c.cor, data: arr }; });
    M.charts.bars($("#chDia"), { labels: days.map(d => M.DIAS[M.parseISO(d).getDay()] + " " + M.fmtDM(d)), series, yFmt: v => "R$ " + nf0.format(v), tipFmt: v => brl(v), label: "Valor desperdiçado por dia" });

    let groups;
    if (scope.refIds.length > 1) groups = scope.refIds.map((id, i) => { const ev = a.cls.filter(e => e.ref === id); const p = M.model.pessoas([id], de, TODAY); return { nome: M.store.q.refLabel(id), cor: ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"][i % 5], brl: sum(ev, "brl"), kg: sum(ev, "kg"), p }; });
    else if (mod === "1") { const lx = Object.fromEntries(M.db.lixeiras.map(l => [l.id, l])); const by = M.groupBy(a.cls, e => lx[e.lx]?.local || "Sem local"); groups = Object.entries(by).map(([n, ev]) => ({ nome: n, cor: "--chart-1", brl: sum(ev, "brl"), kg: sum(ev, "kg"), p: a.pessoas })); }
    else groups = cats.map(c => { const ev = a.cls.filter(e => e.cat === c.id); return { nome: c.nome, cor: c.cor, brl: sum(ev, "brl"), kg: sum(ev, "kg"), p: a.pessoas }; });
    groups.sort((x, y) => y.brl - x.brl);
    const tot = sum(groups, "brl") || 1;
    $("#blTipo").innerHTML = groups.map(gr => `<div class="bar-item"><div class="bar-top"><span>${esc(gr.nome)}</span><b>${brl0(gr.brl)}</b></div><div class="bar-track"><i style="width:${gr.brl / tot * 100}%;background:var(${gr.cor})"></i></div><div class="bar-meta">${nf1.format(gr.brl / tot * 100)}% · ${kg(gr.kg)} kg · ${gr.p ? nf0.format(gr.kg * 1000 / gr.p) : "—"} g/refeição</div></div>`).join("") || M.ui.empty({ title: "Sem pesagens no período" });
    wireCtxLinks(el);
  }

  M.views.painel = { title: "Painel", render(el, { scope }) { if (scope.todos) carteira(el, scope); else cliente(el, scope); } };
})(window.M);

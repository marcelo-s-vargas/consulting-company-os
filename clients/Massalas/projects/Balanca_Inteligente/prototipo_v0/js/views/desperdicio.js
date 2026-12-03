/* Análise de desperdício (cliente). Porta e amplia o painel do protótipo original. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, addDays, sum, kg, nf0, nf1, brl, brl0, parseISO } = M;
  const { head, ctxLabel, modChip, periodo, periodoFields, wirePeriodo, anterior } = M.vh;
  const st = { turnos: null, cats: null, mod: null, unid: "brl", key: "" };

  function render(el, { scope }) {
    const emp = scope.emp, mod = emp.modulo, cats = M.MODULOS[mod].cats;
    const refs = scope.refIds.map(id => M.store.q.refeitorio(id));
    const turnoList = []; const seen = new Set();
    for (const r of refs) for (const t of r.turnos) if (!seen.has(t.id)) { seen.add(t.id); turnoList.push(t); }
    const key = scope.refIds.join(",") + mod;
    if (st.key !== key) { st.turnos = new Set(turnoList.map(t => t.id)); st.cats = new Set(cats.map(c => c.id)); st.key = key; }
    const allCats = cats.every(c => st.cats.has(c.id));
    const pass = e => e.cat && st.cats.has(e.cat) && st.turnos.has(e.turno);
    const ant = anterior();
    const cur = M.model.eventos(scope.refIds, periodo.de, periodo.ate).filter(pass);
    const prev = M.model.eventos(scope.refIds, ant.de, ant.ate).filter(pass);
    const nc = M.model.eventos(scope.refIds, periodo.de, periodo.ate).filter(e => !e.cat);
    const pes = M.model.pessoas(scope.refIds, periodo.de, periodo.ate, st.turnos), pesP = M.model.pessoas(scope.refIds, ant.de, ant.ate, st.turnos);
    const kC = sum(cur, "kg"), kP = sum(prev, "kg"), bC = sum(cur, "brl"), bP = sum(prev, "brl");
    const gpp = pes ? kC * 1000 / pes : 0, gppP = pesP ? kP * 1000 / pesP : 0;
    const meta = emp.metaG;
    let compra = 0; for (const id of scope.refIds) for (const l of M.model.compraLotes(id)) for (const r of l.linhas) if (r.data >= periodo.de && r.data <= periodo.ate) compra += +r.valor || 0;
    const len = ant.len;

    el.innerHTML = `${head({ eyebrow: "Desperdício", title: ctxLabel(scope), lead: `${M.fmtBR(periodo.de)} a ${M.fmtBR(periodo.ate)} · ${len} dias · comparado aos ${len} dias anteriores. ${modChip(scope)}`,
        actions: M.auth.can("relatorio.exportar") ? `<button class="btn" id="exp">${icon("download")}Exportar CSV</button>` : "" })}
      <div class="filters" role="group" aria-label="Filtros">
        ${periodoFields()}
        <div class="field"><span class="field-label" id="lblT">Turnos</span><div class="chips" role="group" aria-labelledby="lblT" id="fTurnos">${turnoList.map(t => `<button type="button" class="chip" data-v="${t.id}" aria-pressed="${st.turnos.has(t.id)}">${esc(t.nome)}</button>`).join("")}</div></div>
        ${mod === "1" ? "" : `<div class="field"><span class="field-label" id="lblC">Tipos de descarte</span><div class="chips" role="group" aria-labelledby="lblC" id="fCats">${cats.map(c => `<button type="button" class="chip" data-v="${c.id}" aria-pressed="${st.cats.has(c.id)}"><span class="dot" style="background:var(${c.cor})"></span>${esc(c.nome)}</button>`).join("")}</div></div>`}
      </div>
      ${nc.length ? `<div class="alert attention">${icon("balanca")}<div class="alert-body"><b>${nc.length} pesagens a classificar no período (${kg(sum(nc, "kg"))} kg) não entram nos números.</b><p>${M.auth.can("pesagem.classificar") ? `<a href="#/pesagens?sit=nc">Classificar agora</a> ou ` : ""}ajuste os horários das lixeiras mistas.</p></div></div>` : ""}
      <div class="grid g-4" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">
        ${M.ui.kpi({ hero: true, label: "Valor do alimento desperdiçado", value: brl0(bC), def: "valorDesperdicio", foot: `${M.ui.delta(bC, bP)} ${compra ? `${nf1.format(bC / compra * 100)}% do valor comprado` : ""}` })}
        ${M.ui.kpi({ label: "Peso descartado", value: kg(kC), unit: "kg", def: "peso", foot: `${M.ui.delta(kC, kP)} ${nf0.format(cur.length)} pesagens` })}
        ${M.ui.kpi({ label: "Desperdício por refeição", value: pes ? nf0.format(gpp) : "—", unit: "g", def: "perCapita", foot: `${meta && allCats ? `<span class="badge ${gpp <= meta ? "success" : "attention"}">${gpp <= meta ? "dentro da meta" : "acima da meta"}</span>` : meta ? '<span class="badge">filtro de tipo ativo</span>' : ""} ${M.ui.delta(gpp, gppP)}` })}
        ${M.ui.kpi({ label: "Custo por refeição", value: pes ? brl(bC / pes) : "—", def: "custoRefeicao", foot: `${nf0.format(pes)} refeições ${M.ui.delta(pes ? bC / pes : 0, pesP ? bP / pesP : 0)}` })}
        ${M.ui.kpi({ label: "Média por dia", value: kg(kC / len), unit: "kg", def: "peso", foot: `${brl0(bC / len)} por dia` })}
      </div>
      <div class="grid g-21">
        <section class="card"><div class="card-head"><div><h2>Desperdício por dia</h2><div class="sub">${mod === "1" ? "total do refeitório" : "empilhado por tipo"}</div></div>
          <div class="segmented" role="group" aria-label="Unidade" id="fUnid"><button type="button" data-v="brl" aria-pressed="${st.unid === "brl"}">R$</button><button type="button" data-v="kg" aria-pressed="${st.unid === "kg"}">kg</button></div></div>
          <div class="card-body">${mod === "1" ? "" : `<div class="legend">${cats.filter(c => st.cats.has(c.id)).map(c => `<span><i style="background:var(${c.cor})"></i>${esc(c.nome)}</span>`).join("")}</div>`}<div id="chDaily" style="margin-top:10px"></div></div></section>
        <section class="card"><div class="card-head"><div><h2>${mod === "1" ? "Por local" : "Por tipo de descarte"}</h2><div class="sub">custo · peso · por refeição</div></div></div>
          <div class="card-body"><div class="bar-list" id="blTipo"></div>
          <details style="margin-top:16px" class="small"><summary style="cursor:pointer;font-weight:600">Como o valor é calculado</summary><p class="muted" style="margin-top:8px">Cada quilo é multiplicado pelo custo do descarte ${mod === "1" ? "do refeitório" : "do seu tipo"}: custo básico (média das compras ou valor manual)${mod === "1" ? "" : " mais o acréscimo % do tipo"}.</p>
          <ul class="xs muted" style="padding-left:18px">${scope.refIds.map(id => { const c = M.model.custo(id); return `<li>${esc(M.store.q.refLabel(id))}: ${cats.map(ct => `${mod === "1" ? "" : esc(ct.nome) + " "}${brl(c.cat[ct.id])}/kg`).join(" · ")} (básico ${c.fonte})</li>`; }).join("")}</ul>
          ${M.auth.canRoute("custos") ? `<a href="#/custos" class="small">Ajustar custos do descarte</a>` : ""}</details></div></section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-head"><div><h2>Por turno</h2><div class="sub">refeições informadas em Refeições servidas</div></div></div><div id="tbTurno"></div></section>
        <section class="card"><div class="card-head"><div><h2>Tendência por refeição</h2><div class="sub">g por refeição, média semanal por turno${meta ? " · tracejado = meta" : ""}</div></div></div><div class="card-body"><div class="legend" id="lgTrend"></div><div id="chTrend" style="margin-top:10px"></div></div></section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-head"><div><h2>Quando o descarte acontece</h2><div class="sub">kg por dia da semana e hora</div></div></div><div class="card-body"><div id="heat"></div></div></section>
        <section class="card"><div class="card-head"><div><h2>Pratos nos dias de mais desperdício</h2><div class="sub">associação entre cardápio e ${mod === "1" ? "desperdício total" : mod === "N" ? "sobras e resto-ingesta" : "pós-preparo"}</div></div></div>
          <div class="card-body" style="padding-bottom:0"><div class="alert info">${icon("info")}<div class="alert-body"><b>Não é o desperdício de cada prato.</b><p>A balança pesa o serviço inteiro. O quadro compara a média dos serviços em que o prato estava no cardápio com a média do turno. Use como pista para investigar.</p></div></div></div>
          <div id="tbMenu"></div></section>
      </div>`;

    const rr = () => M.app.rerender();
    wirePeriodo(el, rr);
    const toggle = (set, v) => { set.has(v) ? set.delete(v) : set.add(v); if (!set.size) set.add(v); };
    $$("#fTurnos .chip", el).forEach(b => b.onclick = () => { toggle(st.turnos, b.dataset.v); rr(); });
    $$("#fCats .chip", el).forEach(b => b.onclick = () => { toggle(st.cats, b.dataset.v); rr(); });
    $$("#fUnid button", el).forEach(b => b.onclick = () => { st.unid = b.dataset.v; rr(); });

    // gráfico diário
    const days = []; for (let d = periodo.de; d <= periodo.ate; d = addDays(d, 1)) days.push(d);
    const idx = Object.fromEntries(days.map((d, i) => [d, i]));
    const vis = cats.filter(c => st.cats.has(c.id));
    const val = e => st.unid === "brl" ? e.brl : e.kg;
    const series = vis.map(c => { const arr = days.map(() => 0); for (const e of cur) if (e.cat === c.id) arr[idx[e.d]] += val(e); return { name: c.nome, color: c.cor, data: arr }; });
    M.charts.bars($("#chDaily"), { labels: days.map(d => M.DIAS[parseISO(d).getDay()] + " " + M.fmtDM(d)), series, yFmt: v => st.unid === "brl" ? "R$ " + nf0.format(v) : nf0.format(v) + " kg", tipFmt: v => st.unid === "brl" ? brl(v) : kg(v) + " kg", label: "Desperdício diário" });

    // por tipo
    const lx = Object.fromEntries(M.db.lixeiras.map(l => [l.id, l]));
    const groups = mod === "1" ? Object.entries(M.groupBy(cur, e => lx[e.lx]?.local || "Sem local")).map(([n, ev]) => ({ nome: n, desc: "", cor: "--chart-1", ev })) : vis.map(c => ({ nome: c.nome, desc: c.desc, cor: c.cor, ev: cur.filter(e => e.cat === c.id) }));
    const totU = st.unid === "brl" ? bC : kC;
    $("#blTipo").innerHTML = groups.map(g => { const b = sum(g.ev, "brl"), k = sum(g.ev, "kg"), v = st.unid === "brl" ? b : k; return `<div class="bar-item"><div class="bar-top"><span>${esc(g.nome)}</span><b>${brl0(b)}</b></div><div class="bar-track"><i style="width:${totU ? v / totU * 100 : 0}%;background:var(${g.cor})"></i></div><div class="bar-meta">${g.desc ? esc(g.desc) + " · " : ""}${totU ? nf1.format(v / totU * 100) : 0}% · ${kg(k)} kg · ${pes ? nf0.format(k * 1000 / pes) : 0} g/refeição</div></div>`; }).join("") || M.ui.empty({ title: "Nenhuma pesagem no período" });

    // por turno
    const tl = turnoList.filter(t => st.turnos.has(t.id));
    M.ui.table($("#tbTurno"), { caption: "Desperdício por turno", rows: tl.map(t => { const ev = cur.filter(e => e.turno === t.id); const p = M.model.pessoas(scope.refIds, periodo.de, periodo.ate, new Set([t.id])); return { t, p, k: sum(ev, "kg"), b: sum(ev, "brl") }; }), pageSize: 10,
      cols: [{ key: "t", label: "Turno", sortVal: r => r.t.nome, html: r => `${esc(r.t.nome)}<span class="sub mono">${r.t.inicio}–${r.t.fim}</span>` },
        { key: "p", label: "Refeições", num: true, val: r => nf0.format(r.p), sortVal: r => r.p },
        { key: "k", label: "kg", num: true, val: r => kg(r.k), sortVal: r => r.k },
        { key: "g", label: "g / refeição", num: true, sortVal: r => r.p ? r.k / r.p : 0, html: r => r.p ? `${nf0.format(r.k * 1000 / r.p)}${meta && allCats ? ` <span class="badge ${r.k * 1000 / r.p <= meta ? "success" : "attention"}">${r.k * 1000 / r.p <= meta ? "✓" : "!"}</span>` : ""}` : "—" },
        { key: "b", label: "Valor", num: true, val: r => brl0(r.b), sortVal: r => r.b },
        { key: "rp", label: "R$ / refeição", num: true, val: r => r.p ? brl(r.b / r.p) : "—", sortVal: r => r.p ? r.b / r.p : 0 }] });

    // tendência semanal
    const weeks = []; for (let d = periodo.de; d <= periodo.ate; d = addDays(d, 7)) weeks.push(d);
    const tc = ["--chart-1", "--chart-2", "--chart-3", "--chart-5"];
    const tser = tl.map((t, i) => ({ name: t.nome, color: tc[i % 4], data: weeks.map(w => { const we = addDays(w, 6) > periodo.ate ? periodo.ate : addDays(w, 6); const k = sum(cur.filter(e => e.turno === t.id && e.d >= w && e.d <= we), "kg"); const p = M.model.pessoas(scope.refIds, w, we, new Set([t.id])); return p ? +(k * 1000 / p).toFixed(1) : null; }) }));
    $("#lgTrend").innerHTML = tser.map(s => `<span><i style="background:var(${s.color})"></i>${esc(s.name)}</span>`).join("") + (meta && allCats ? `<span><i class="line"></i>Meta ${meta} g</span>` : "");
    M.charts.lines($("#chTrend"), { labels: weeks.map(w => "sem. " + M.fmtDM(w)), series: tser, refLine: meta && allCats ? meta : null, yFmt: v => nf0.format(v) + " g", tipFmt: v => nf0.format(v) + " g/refeição", label: "Tendência semanal de desperdício por refeição" });

    // mapa de calor
    const H0 = 4, H1 = 23; const grid = Array.from({ length: 7 }, () => Array(H1 - H0 + 1).fill(0));
    for (const e of cur) { const h = Math.floor(e.m / 60); if (h < H0 || h > H1) continue; grid[parseISO(e.d).getDay()][h - H0] += e.kg; }
    M.charts.heat($("#heat"), grid, { h0: H0, fmt: v => kg(v) + " kg", label: "Mapa de calor do descarte por dia da semana e hora" });

    // cardápio × desperdício
    const HORTI = new Set(["preparo", "pre"]); const svc = {};
    for (const e of cur) { if (HORTI.has(e.cat)) continue; const k = `${e.ref}|${e.d}|${e.turno}`; svc[k] = (svc[k] || 0) + e.kg; }
    const per = {}, tAvg = {}, list = [];
    for (const [k, kgv] of Object.entries(svc)) { const [rid, d, t] = k.split("|"); const p = M.model.refeicoesRef(rid)[d + "|" + t]; const pr = M.model.cardapioRef(rid)[d + "|" + t]; if (!p || !pr) continue; const g = kgv * 1000 / p; list.push({ g, t, pr }); const a = tAvg[t] ??= { s: 0, n: 0 }; a.s += g; a.n++; }
    for (const x of list) { const base = tAvg[x.t].s / tAvg[x.t].n; for (const n of new Set(x.pr)) { const o = per[n] ??= { s: 0, r: 0, n: 0 }; o.s += x.g; o.r += x.g / base; o.n++; } }
    const rows = Object.entries(per).filter(([n, o]) => o.n >= 3 && !/^Arroz branco$|^Feijão carioca$/.test(n)).map(([n, o]) => ({ n, c: o.n, g: o.s / o.n, d: (o.r / o.n - 1) * 100 }));
    M.ui.table($("#tbMenu"), { caption: "Pratos e desperdício", rows, pageSize: 8, sort: { key: "d", dir: "desc" }, empty: M.ui.empty({ ic: "cardapio", title: "Sem cardápio no período", text: "Cadastre o cardápio e as refeições servidas para cruzar pratos com desperdício." }),
      cols: [{ key: "n", label: "Prato", val: r => r.n }, { key: "c", label: "Serviços", num: true, sortVal: r => r.c, html: r => `${r.c}${r.c < 8 ? ' <span class="badge" title="Menos de 8 serviços: média pouco confiável">poucos dados</span>' : ""}` },
        { key: "g", label: "g / refeição", num: true, sortVal: r => r.g, val: r => nf0.format(r.g) + " g" },
        { key: "d", label: "vs. média do turno", num: true, sortVal: r => r.d, html: r => `<span class="delta ${r.d > 0 ? "up" : "down"}">${r.d > 0 ? "+" : ""}${nf0.format(r.d)}%</span>` }] });

    $("#exp") && ($("#exp").onclick = () => {
      const csv = M.toCSV(cur, [{ label: "data", get: e => M.fmtBR(e.d) }, { label: "hora", get: e => e.t }, { label: "refeitorio", get: e => M.store.q.refLabel(e.ref) }, { label: "lixeira", get: e => lx[e.lx]?.numero || "" }, { label: "turno", get: e => M.store.q.turnoNome(e.ref, e.turno) }, { label: "tipo", get: e => M.CAT[e.cat]?.nome || "" }, { label: "kg", get: e => e.kg }, { label: "valor_r$", get: e => +e.brl.toFixed(2) }]);
      M.download(`desperdicio_${M.slug(emp.nome)}_${periodo.de}_${periodo.ate}.csv`, csv);
      M.store.commit(() => { }, { acao: "Exportou CSV", entidade: "Desperdício", detalhe: `${cur.length} pesagens`, empresaId: emp.id });
      M.ui.toast(`CSV com ${nf0.format(cur.length)} pesagens exportado.`);
    });
  }
  M.views.desperdicio = { title: "Desperdício", render };
})(window.M);

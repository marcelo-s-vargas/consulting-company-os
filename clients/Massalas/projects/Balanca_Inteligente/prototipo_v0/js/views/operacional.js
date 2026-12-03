/* Dados do refeitório: refeições servidas, cardápio, compras e custos do descarte. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays, sum, kg, nf0, brl, brl0, parseISO } = M;
  const { head, ctxLabel, modChip } = M.vh;
  const ui = () => M.ui;
  const pickRef = (scope, cur) => cur && scope.refIds.includes(cur) ? cur : scope.refIds[0];
  const refSelect = (scope, sel, id = "selRef") => `<div class="field"><label for="${id}">Refeitório</label><select class="select" id="${id}">${scope.refs.filter(r => scope.refIds.includes(r.id)).map(r => `<option value="${r.id}"${sel === r.id ? " selected" : ""}>${esc(M.store.q.refLabel(r.id))}</option>`).join("")}</select></div>`;
  const matchTurno = (ref, v) => { const s = M.slug(v); return (ref.turnos.find(t => t.id === s || M.slug(t.nome) === s || M.slug(t.nome).startsWith(s.slice(0, 4))) || {}).id; };

  /* prévia de importação reutilizável */
  function preview(box, { arquivo, linhas, cols, onConfirm, label }) {
    const ok = linhas.filter(l => !l.erro), bad = linhas.filter(l => l.erro);
    box.innerHTML = `<div class="card" style="margin-top:12px"><div class="card-head"><div><h2>${esc(arquivo)}</h2><div class="sub">${ok.length} linha(s) válida(s)${bad.length ? ` · <span style="color:var(--status-danger)">${bad.length} com erro serão ignoradas</span>` : ""}</div></div></div>
      <div class="table-wrap" style="max-height:280px;overflow:auto"><table class="table"><thead><tr>${cols.map(c => `<th>${esc(c[0])}</th>`).join("")}<th>Situação</th></tr></thead><tbody>${linhas.slice(0, 200).map(l => `<tr>${cols.map(c => `<td>${esc(c[1](l))}</td>`).join("")}<td>${l.erro ? `<span class="badge danger">${esc(l.erro)}</span>` : '<span class="badge success">ok</span>'}</td></tr>`).join("")}</tbody></table></div>
      <div class="card-foot row"><button class="btn btn-primary" id="impOk" ${ok.length ? "" : "disabled"}>${esc(label)} ${ok.length} linha(s)</button><button class="btn btn-ghost" id="impCancel">Descartar</button></div></div>`;
    $("#impCancel", box).onclick = () => { box.innerHTML = ""; };
    $("#impOk", box).onclick = () => { onConfirm(ok); box.innerHTML = ""; };
  }

  /* ================= REFEIÇÕES ================= */
  const RF = { ref: null, dia: TODAY };
  M.views.refeicoes = { title: "Refeições servidas", render(el, { scope }) {
    RF.ref = pickRef(scope, RF.ref); const ref = M.store.q.refeitorio(RF.ref); const pode = M.auth.can("dados.importar");
    const map = M.model.refeicoesRef(ref.id); const days = Array.from({ length: 14 }, (_, i) => addDays(TODAY, -i));
    el.innerHTML = `${head({ eyebrow: "Dados do refeitório", title: "Refeições servidas", lead: "O número de refeições por turno é a base do desperdício por refeição (gramas e reais por refeição)." })}
      <div class="grid g-21">
        <section class="card"><div class="card-head"><div><h2>Últimos 14 dias</h2><div class="sub">${esc(M.store.q.refLabel(ref.id))} · clique num dia para editar</div></div>${refSelect(scope, ref.id)}</div><div id="tb"></div></section>
        <div class="stack">
          <section class="card" data-tour="form-refeicoes"><div class="card-head"><div><h2>Informar refeições do dia</h2></div></div><form class="card-body form-grid" id="fr" novalidate>
            <div class="field full"><label for="rDia">Dia</label><input class="input" type="date" id="rDia" value="${RF.dia}" max="${TODAY}"></div>
            ${ref.turnos.map(t => `<div class="field"><label for="rt_${t.id}">${esc(t.nome)}</label><input class="input" type="number" min="0" max="20000" step="1" inputmode="numeric" id="rt_${t.id}" value="${map[RF.dia + "|" + t.id] ?? ""}" placeholder="pessoas" ${pode ? "" : "disabled"}></div>`).join("")}
            <div class="form-actions full">${pode ? `<button class="btn btn-primary" type="submit">Salvar</button>` : '<span class="small muted">Seu perfil só consulta estes dados.</span>'}</div></form></section>
          ${pode ? `<section class="card"><div class="card-head"><div><h2>Importar várias datas</h2><div class="sub">colunas: data; turno; pessoas</div></div></div><div class="card-body">${ui().dropzone("dzR")}<div id="pvR"></div></div></section>` : ""}
        </div></div>`;
    $("#selRef").onchange = e => { RF.ref = e.target.value; M.app.rerender(); };
    ui().table($("#tb"), { caption: "Refeições por dia", rows: days, pageSize: 14, rowAttrs: d => `class="is-clickable" data-d="${d}" tabindex="0"`,
      cols: [{ key: "d", label: "Dia", sortVal: d => d, html: d => `${M.DIAS[parseISO(d).getDay()]} ${M.fmtDM(d)}${d === RF.dia ? ' <span class="badge brand">editando</span>' : ""}` },
        ...ref.turnos.map(t => ({ key: t.id, label: t.nome, num: true, sortVal: d => map[d + "|" + t.id] || 0, html: d => map[d + "|" + t.id] != null ? nf0.format(map[d + "|" + t.id]) : '<span class="badge attention">falta</span>' })),
        { key: "tot", label: "Total", num: true, sortable: false, html: d => `<b>${nf0.format(ref.turnos.reduce((s, t) => s + (map[d + "|" + t.id] || 0), 0))}</b>` },
        { key: "g", label: "g / refeição", num: true, sortable: false, val: d => { const p = ref.turnos.reduce((s, t) => s + (map[d + "|" + t.id] || 0), 0); const k = sum(M.model.eventos([ref.id], d, d).filter(e => e.cat), "kg"); return p ? nf0.format(k * 1000 / p) : "—"; } }] });
    const pickDay = d => { RF.dia = d; M.app.rerender(); };
    $("#tb").addEventListener("click", e => { const tr = e.target.closest("[data-d]"); if (tr) pickDay(tr.dataset.d); });
    $("#tb").addEventListener("keydown", e => { const tr = e.target.closest("[data-d]"); if (tr && e.key === "Enter") pickDay(tr.dataset.d); });
    $("#rDia").onchange = e => { if (e.target.value) pickDay(e.target.value); };
    $("#fr").onsubmit = e => { e.preventDefault(); if (!pode) return;
      const rules = { "#rDia": v => !v ? "Escolha o dia." : v > TODAY ? "Não é possível informar dias futuros." : "" };
      ref.turnos.forEach(t => rules["#rt_" + t.id] = v => v !== "" && (!(+v >= 0) || +v > 20000 || !Number.isInteger(+v)) ? "Use um número inteiro entre 0 e 20.000." : "");
      if (!ui().validate($("#fr"), rules)) return;
      const d = $("#rDia").value; let n = 0;
      M.store.commit(db => { for (const t of ref.turnos) { const v = $("#rt_" + t.id).value; if (v === "") continue; db.refeicoesEdit[`${ref.id}|${d}|${t.id}`] = +v; n++; } }, { acao: "Informou refeições", entidade: "Refeições", detalhe: `${M.store.q.refLabel(ref.id)} · ${M.fmtBR(d)}`, empresaId: scope.emp.id });
      M.app.rerender(); ui().toast(n ? `Refeições de ${M.fmtBR(d)} salvas.` : "Nada a salvar: preencha ao menos um turno.", n ? "success" : "warning"); };
    if (pode) ui().wireDrop($("#dzR"), (rows, nome) => {
      const linhas = rows.map(r => { const d = ui().parseDate(ui().pick(r, ["data", "dia"])); const tv = ui().pick(r, ["turno", "refeicao"]); const t = matchTurno(ref, tv); const p = M.parseNum(ui().pick(r, ["pessoas", "refeicoes", "quantidade", "qtd"])); return { d, t, tv, p, erro: !d ? "data inválida" : d > TODAY ? "data futura" : !t ? `turno “${tv}” não existe` : !(p >= 0) ? "sem número de pessoas" : "" }; });
      preview($("#pvR"), { arquivo: nome, linhas, label: "Importar", cols: [["Data", l => l.d ? M.fmtBR(l.d) : "—"], ["Turno", l => l.t ? M.store.q.turnoNome(ref.id, l.t) : l.tv], ["Pessoas", l => isNaN(l.p) ? "—" : nf0.format(l.p)]],
        onConfirm: ok => { M.store.commit(db => { for (const l of ok) db.refeicoesEdit[`${ref.id}|${l.d}|${l.t}`] = Math.round(l.p); }, { acao: "Importou refeições", entidade: "Refeições", detalhe: `${nome} · ${ok.length} linhas`, empresaId: scope.emp.id }); M.app.rerender(); ui().toast(`${ok.length} registro(s) importado(s).`); } });
    });
  } };

  /* ================= CARDÁPIO ================= */
  const CD = { ref: null, semana: addDays(TODAY, -((parseISO(TODAY).getDay() + 6) % 7)) };
  M.views.cardapio = { title: "Cardápio", render(el, { scope }) {
    CD.ref = pickRef(scope, CD.ref); const ref = M.store.q.refeitorio(CD.ref); const pode = M.auth.can("dados.importar");
    const map = M.model.cardapioRef(ref.id); const pes = M.model.refeicoesRef(ref.id);
    const days = Array.from({ length: 7 }, (_, i) => addDays(CD.semana, i));
    const lotes = M.db.cardapioLotes.filter(l => l.refeitorioId === ref.id);
    el.innerHTML = `${head({ eyebrow: "Dados do refeitório", title: "Cardápio por dia e turno", lead: "Com o cardápio, a análise de desperdício mostra quais pratos aparecem nos dias de mais sobra e resto." })}
      <section class="card" data-tour="semana"><div class="card-head" style="align-items:flex-end">${refSelect(scope, ref.id)}<div class="row"><button class="btn btn-icon" id="wPrev" aria-label="Semana anterior">${icon("esquerda")}</button><b class="num">${M.fmtDM(days[0])} – ${M.fmtDM(days[6])}</b><button class="btn btn-icon" id="wNext" aria-label="Próxima semana">${icon("direita")}</button><button class="btn btn-sm btn-ghost" id="wHoje">Esta semana</button></div></div>
        <div class="table-wrap"><table class="table"><caption class="sr-only">Cardápio da semana</caption><thead><tr><th>Turno</th>${days.map(d => `<th${d === TODAY ? ' style="color:var(--text-accent)"' : ""}>${M.DIAS[parseISO(d).getDay()]} ${M.fmtDM(d)}</th>`).join("")}</tr></thead><tbody>
        ${ref.turnos.map(t => `<tr><th scope="row" style="position:static;text-transform:none;letter-spacing:0;font-size:var(--text-sm)">${esc(t.nome)}</th>${days.map(d => { const p = map[d + "|" + t.id]; const n = pes[d + "|" + t.id]; return `<td class="small" style="min-width:130px;vertical-align:top">${p ? p.map(esc).join("<br>") : '<span class="muted">—</span>'}${n ? `<span class="sub mono">${nf0.format(n)} refeições</span>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></section>
      ${pode ? `<div class="grid g-2">
        <section class="card"><div class="card-head"><div><h2>Lançar um dia</h2></div></div><form class="card-body form-grid" id="fc" novalidate>
          <div class="field"><label for="cDia">Dia</label><input class="input" type="date" id="cDia" value="${addDays(TODAY, 1)}"></div>
          <div class="field"><label for="cTurno">Turno</label><select class="select" id="cTurno">${ref.turnos.map(t => `<option value="${t.id}">${esc(t.nome)}</option>`).join("")}</select></div>
          <div class="field full"><label for="cPratos">Pratos (um por linha)</label><textarea class="textarea" id="cPratos" rows="5" placeholder="Arroz branco&#10;Feijão carioca&#10;Frango grelhado"></textarea></div>
          <div class="form-actions full"><button class="btn btn-primary" type="submit">Salvar cardápio do dia</button></div></form></section>
        <section class="card"><div class="card-head"><div><h2>Importar cardápio</h2><div class="sub">colunas: data; turno; prato</div></div><button class="btn btn-sm btn-ghost" id="modelo">${icon("download")}Modelo CSV</button></div><div class="card-body">${ui().dropzone("dzC")}<div id="pvC"></div>
          ${lotes.length ? `<h3 style="margin-top:16px">Importados</h3><ul class="task-list">${lotes.map(l => `<li><div class="t-body"><b>${esc(l.nome)}</b><span>${l.linhas.length} pratos · ${M.fmtDateTime(l.criadoEm)}</span></div><button class="btn btn-sm btn-danger" data-del="${l.id}">Excluir</button></li>`).join("")}</ul>` : ""}</div></section></div>` : ""}`;
    const rr = () => M.app.rerender();
    $("#selRef").onchange = e => { CD.ref = e.target.value; rr(); };
    $("#wPrev").onclick = () => { CD.semana = addDays(CD.semana, -7); rr(); };
    $("#wNext").onclick = () => { CD.semana = addDays(CD.semana, 7); rr(); };
    $("#wHoje").onclick = () => { CD.semana = addDays(TODAY, -((parseISO(TODAY).getDay() + 6) % 7)); rr(); };
    if (!pode) return;
    $("#fc").onsubmit = e => { e.preventDefault();
      if (!ui().validate($("#fc"), { "#cDia": v => !v ? "Escolha o dia." : "", "#cPratos": v => !v.trim() ? "Informe ao menos um prato." : "" })) return;
      const d = $("#cDia").value, t = $("#cTurno").value; const pr = $("#cPratos").value.split("\n").map(s => s.trim()).filter(Boolean);
      M.store.commit(db => { db.cardapioLotes.push({ id: M.uid("card"), refeitorioId: ref.id, nome: `Lançamento manual ${M.fmtBR(d)} · ${M.store.q.turnoNome(ref.id, t)}`, criadoEm: new Date().toISOString(), linhas: pr.map(p => ({ data: d, turno: t, prato: p })) }); }, { acao: "Lançou cardápio", entidade: "Cardápio", detalhe: `${M.fmtBR(d)} · ${pr.length} pratos`, empresaId: scope.emp.id });
      if (d < CD.semana || d > addDays(CD.semana, 6)) CD.semana = addDays(d, -((parseISO(d).getDay() + 6) % 7));
      rr(); ui().toast("Cardápio salvo."); };
    $("#modelo").onclick = () => M.download("modelo_cardapio.csv", "data;turno;prato\n" + `${M.fmtBR(addDays(TODAY, 1))};Almoço;Arroz branco\n${M.fmtBR(addDays(TODAY, 1))};Almoço;Frango grelhado`);
    $$("[data-del]", el).forEach(b => b.onclick = async () => { const l = lotes.find(x => x.id === b.dataset.del); if (!(await ui().confirm({ title: "Excluir importação?", text: `“${esc(l.nome)}” (${l.linhas.length} pratos). Os dias voltam ao cardápio anterior.`, ok: "Excluir", danger: true }))) return; M.store.commit(db => { db.cardapioLotes = db.cardapioLotes.filter(x => x.id !== l.id); }, { acao: "Excluiu cardápio importado", entidade: "Cardápio", detalhe: l.nome, empresaId: scope.emp.id }); rr(); ui().toast("Importação excluída."); });
    ui().wireDrop($("#dzC"), (rows, nome) => {
      const linhas = rows.map(r => { const d = ui().parseDate(ui().pick(r, ["data", "dia"])); const tv = ui().pick(r, ["turno", "refeicao", "servico"]); const t = matchTurno(ref, tv); const p = String(ui().pick(r, ["prato", "item", "preparacao"])).trim(); return { d, t, tv, p, erro: !d ? "data inválida" : !t ? `turno “${tv}” não existe` : !p ? "sem prato" : "" }; });
      preview($("#pvC"), { arquivo: nome, linhas, label: "Importar", cols: [["Data", l => l.d ? M.fmtBR(l.d) : "—"], ["Turno", l => l.t ? M.store.q.turnoNome(ref.id, l.t) : l.tv], ["Prato", l => l.p]],
        onConfirm: ok => { M.store.commit(db => { db.cardapioLotes.push({ id: M.uid("card"), refeitorioId: ref.id, nome, criadoEm: new Date().toISOString(), linhas: ok.map(l => ({ data: l.d, turno: l.t, prato: l.p })) }); }, { acao: "Importou cardápio", entidade: "Cardápio", detalhe: `${nome} · ${ok.length} pratos`, empresaId: scope.emp.id }); rr(); ui().toast(`${ok.length} prato(s) importado(s).`); } });
    });
  } };

  /* ================= COMPRAS ================= */
  const CP = { ref: null };
  const CATS = ["Hortifruti", "Proteína", "Grãos e massas", "Laticínios", "Padaria", "Outros"];
  M.views.compras = { title: "Compras", render(el, { scope }) {
    CP.ref = pickRef(scope, CP.ref); const ref = M.store.q.refeitorio(CP.ref); const pode = M.auth.can("dados.importar");
    const lotes = M.model.compraLotes(ref.id); const c = M.model.custo(ref.id);
    el.innerHTML = `${head({ eyebrow: "Dados do refeitório", title: "Compras e valores", lead: "O custo médio por quilo das compras transforma quilos descartados em reais no painel." })}
      <div class="grid g-4">
        ${ui().kpi({ label: "Comprado (histórico)", value: kg(c.kgComprado), unit: "kg", def: "valorDesperdicio" })}
        ${ui().kpi({ label: "Valor comprado", value: brl0(c.valorComprado), def: "valorDesperdicio" })}
        ${ui().kpi({ hero: true, label: "Custo médio por kg", value: brl(c.calc), def: "valorDesperdicio", foot: c.manual ? `substituído por valor manual de ${brl(c.manual)}` : "usado como custo básico" })}
        ${ui().kpi({ label: "Arquivos", value: nf0.format(lotes.length), foot: "inclui a integração de exemplo" })}
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-head" style="align-items:flex-end"><div><h2>Arquivos de compras</h2><div class="sub">${esc(M.store.q.refLabel(ref.id))}</div></div>${refSelect(scope, ref.id)}</div><div id="tb"></div></section>
        ${pode ? `<section class="card"><div class="card-head"><div><h2>Importar planilha de compras</h2><div class="sub">colunas: data; item; categoria; peso_kg; valor_total</div></div><button class="btn btn-sm btn-ghost" id="modelo">${icon("download")}Modelo CSV</button></div><div class="card-body">${ui().dropzone("dzP")}<p class="xs muted" style="margin-top:8px">Categorias: ${CATS.join(", ")}. Valores aceitam 1.234,56 ou 1234.56.</p><div id="pvP"></div></div></section>` : ""}
      </div>`;
    const rr = () => M.app.rerender();
    $("#selRef").onchange = e => { CP.ref = e.target.value; rr(); };
    ui().table($("#tb"), { caption: "Arquivos de compras", rows: lotes, pageSize: 10,
      cols: [{ key: "nome", label: "Arquivo", html: l => `<b>${esc(l.nome)}</b>${l.auto ? ' <span class="badge demo">exemplo</span>' : ""}<span class="sub">${l.auto ? "desde " + M.fmtBR(l.criadoEm) : M.fmtDateTime(l.criadoEm)}</span>` },
        { key: "n", label: "Linhas", num: true, sortVal: l => l.linhas.length, val: l => nf0.format(l.linhas.length) },
        { key: "kg", label: "Peso", num: true, sortVal: l => sum(l.linhas, "kg"), val: l => kg(sum(l.linhas, "kg")) + " kg" },
        { key: "v", label: "Valor", num: true, sortVal: l => sum(l.linhas, "valor"), val: l => brl0(sum(l.linhas, "valor")) },
        { key: "r", label: "R$/kg", num: true, sortable: false, val: l => { const k = sum(l.linhas, "kg"); return k ? brl(sum(l.linhas, "valor") / k) : "—"; } },
        { key: "ac", label: "Ações", sortable: false, html: l => !l.auto && pode ? `<button class="btn btn-sm btn-danger" data-del="${l.id}">Excluir</button>` : "" }] });
    $$("[data-del]", el).forEach(b => b.onclick = async () => { const l = lotes.find(x => x.id === b.dataset.del); if (!(await ui().confirm({ title: "Excluir arquivo de compras?", text: `“${esc(l.nome)}”. O custo médio por kg será recalculado.`, ok: "Excluir", danger: true }))) return; M.store.commit(db => { db.comprasLotes = db.comprasLotes.filter(x => x.id !== l.id); }, { acao: "Excluiu compras", entidade: "Compras", detalhe: l.nome, empresaId: scope.emp.id }); rr(); ui().toast("Arquivo excluído. Custos recalculados."); });
    if (!pode) return;
    $("#modelo").onclick = () => M.download("modelo_compras.csv", `data;item;categoria;peso_kg;valor_total\n${M.fmtBR(TODAY)};Arroz agulhinha;Grãos e massas;50;289,90\n${M.fmtBR(TODAY)};Peito de frango;Proteína;120;2148,00`);
    ui().wireDrop($("#dzP"), (rows, nome) => {
      const linhas = rows.map(r => { const data = ui().parseDate(ui().pick(r, ["data", "dt", "data_compra"])); const item = String(ui().pick(r, ["item", "produto", "descricao"])).trim(); const c0 = String(ui().pick(r, ["categoria", "grupo"])).trim(); const categoria = CATS.find(c => M.slug(c) === M.slug(c0)) || "Outros"; const kgv = M.parseNum(ui().pick(r, ["peso_kg", "peso", "kg"])); const valor = M.parseNum(ui().pick(r, ["valor_total", "valor", "total"])); return { data, item, categoria, kg: kgv, valor, erro: !data ? "data inválida" : !item ? "sem item" : !(kgv > 0) ? "sem peso em kg" : !(valor >= 0) ? "sem valor" : "" }; });
      preview($("#pvP"), { arquivo: nome, linhas, label: "Importar", cols: [["Data", l => l.data ? M.fmtBR(l.data) : "—"], ["Item", l => l.item], ["Categoria", l => l.categoria], ["kg", l => isNaN(l.kg) ? "—" : kg(l.kg)], ["Valor", l => isNaN(l.valor) ? "—" : brl(l.valor)]],
        onConfirm: ok => { M.store.commit(db => { db.comprasLotes.push({ id: M.uid("cmp"), refeitorioId: ref.id, nome, criadoEm: new Date().toISOString(), linhas: ok.map(({ erro, ...l }) => l) }); }, { acao: "Importou compras", entidade: "Compras", detalhe: `${nome} · ${ok.length} linhas`, empresaId: scope.emp.id }); rr(); ui().toast(`${ok.length} linha(s) importada(s). Custos recalculados.`); } });
    });
  } };

  /* ================= CUSTOS DO DESCARTE ================= */
  const HINT = { pos: "energia, gás, mão de obra e lavagem do preparo", preparo: "normalmente 0%: insumo cru", limpa: "preparado e não servido", suja: "preparado, exposto e descartado", resto: "preparado, servido e não consumido" };
  M.views.custos = { title: "Custos do descarte", render(el, { scope }) {
    const emp = scope.emp, mod = emp.modulo, pode = M.auth.can("custos.editar");
    const c = M.store.q.custosEmp(emp.id); const draft = { basico: { ...c.basico }, pct2: { ...c.pct2 }, pctN: { ...c.pctN } };
    const refs = M.store.q.refeitoriosDe(emp.id); const cats = M.MODULOS[mod].cats;
    const pctCats = mod === "1" ? [] : mod === "2" ? [M.CAT.pos] : M.TIPOS;
    const getP = id => mod === "2" ? draft.pct2[id] : draft.pctN[id];
    el.innerHTML = `${head({ eyebrow: "Dados do refeitório", title: "Quanto vale cada quilo descartado", lead: `Estes valores transformam quilos em reais no painel. O custo do painel é informativo e não altera a fatura da Massalas. ${modChip(scope)}` })}
      <div class="grid g-2">
        <section class="card card-pad stack" data-tour="formula"><h2>Como o custo é formado</h2>
          <div class="alert info">${icon("info")}<div class="alert-body"><b>Custo básico = valor das compras ÷ kg comprados</b><p>ou um valor manual por refeitório. Sem compras, usa o padrão global de ${brl(M.db.config.custoPadraoKg)}/kg.</p></div></div>
          ${mod === "1" ? '<p class="small muted">No Módulo 1 todo quilo vale o custo básico, pois o resíduo não é separado por tipo.</p>' : `<p class="small">${mod === "2" ? "Pós-preparo = custo básico + acréscimo %. Pré-preparo usa o custo básico." : "Cada tipo = custo básico + acréscimo % do tipo."}</p>`}
          <p class="xs muted">Referência da conversa de 22/10/2026: pós-preparo +25%; sobra limpa +30%, sobra suja +40%, resto-ingesta +50%, editáveis pelo cliente.</p></section>
        <section class="card card-pad stack" data-tour="percentuais"><h2>Acréscimo sobre o custo básico</h2>
          ${pctCats.length ? pctCats.map(ct => `<div class="row-between"><label for="pct_${ct.id}"><b class="small">${esc(ct.nome)}</b><br><span class="xs muted">${HINT[ct.id] || ""}</span></label><div class="row" style="flex-wrap:nowrap"><span class="muted">+</span><input class="input num" style="width:90px" type="number" min="0" max="300" step="1" id="pct_${ct.id}" data-pct="${ct.id}" value="${getP(ct.id) ?? 0}" ${pode ? "" : "disabled"}><span class="muted">%</span></div></div>`).join("") : '<p class="small muted">Não se aplica ao Módulo 1.</p>'}</section>
      </div>
      <section class="card" data-tour="custo-ref"><div class="card-head"><div><h2>Custo por refeitório</h2><div class="sub">R$ por kg descartado</div></div></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Refeitório</th><th class="num">Média das compras</th><th>Custo básico manual</th>${cats.map(ct => `<th class="num">${esc(ct.nome)}</th>`).join("")}</tr></thead><tbody>
        ${refs.map(r => { const k = M.model.custo(r.id); return `<tr><td><b>${esc(r.nome)}</b><span class="sub">${esc(M.store.q.unidade(r.unidadeId)?.nome || "")}</span></td><td class="num">${brl(k.calc)}<span class="sub">${k.kgComprado ? "das compras" : "padrão"}</span></td><td><div class="row" style="flex-wrap:nowrap"><span class="muted">R$</span><input class="input num" style="width:100px" type="text" inputmode="decimal" autocomplete="off" data-bas="${r.id}" value="${draft.basico[r.id] != null ? M.nf2.format(draft.basico[r.id]) : ""}" placeholder="${M.nf2.format(k.calc)}" aria-label="Custo básico manual de ${esc(r.nome)}" ${pode ? "" : "disabled"}></div></td>${cats.map(ct => `<td class="num mono" id="res_${r.id}_${ct.id}"></td>`).join("")}</tr>`; }).join("")}
        </tbody></table></div>
        <div class="card-foot row-between"><span>Deixe o custo manual em branco para usar a média das compras.</span>${pode ? `<div class="row"><button class="btn btn-ghost" id="desc">Descartar alterações</button><button class="btn btn-primary" id="salvar">Salvar custos</button></div>` : "<span>Seu perfil só consulta estes valores.</span>"}</div></section>`;
    const recalc = () => { for (const r of refs) { const k = M.model.custo(r.id); const b = +draft.basico[r.id] > 0 ? +draft.basico[r.id] : k.calc; const o = { geral: b, pre: b, pos: b * (1 + (+draft.pct2.pos || 0) / 100) }; for (const t of M.TIPOS) o[t.id] = b * (1 + (+draft.pctN[t.id] || 0) / 100); for (const ct of cats) { const cell = $(`#res_${r.id}_${ct.id}`); if (cell) cell.textContent = brl(o[ct.id]); } } };
    recalc();
    $$("[data-pct]", el).forEach(i => i.oninput = () => { const v = i.value === "" ? 0 : Math.max(0, Math.min(300, +i.value)); if (mod === "2") draft.pct2[i.dataset.pct] = v; else draft.pctN[i.dataset.pct] = v; recalc(); });
    $$("[data-bas]", el).forEach(i => i.oninput = () => { const v = M.parseNum(i.value); if (i.value === "" || !(v > 0)) delete draft.basico[i.dataset.bas]; else draft.basico[i.dataset.bas] = Math.min(v, 500); recalc(); });
    $("#desc") && ($("#desc").onclick = () => { M.app.rerender(); ui().toast("Alterações descartadas.", "info"); });
    $("#salvar") && ($("#salvar").onclick = () => {
      M.store.commit(db => { db.custos[emp.id] = { basico: draft.basico, pct2: draft.pct2, pctN: draft.pctN }; }, { acao: "Alterou custos do descarte", entidade: "Custos", detalhe: mod === "2" ? `pós +${draft.pct2.pos}%` : mod === "N" ? `limpa +${draft.pctN.limpa}%, suja +${draft.pctN.suja}%, resto +${draft.pctN.resto}%` : "custo básico", empresaId: emp.id });
      M.app.rerender(); ui().toast("Custos salvos. O painel já usa os novos valores.");
    });
  } };
})(window.M);

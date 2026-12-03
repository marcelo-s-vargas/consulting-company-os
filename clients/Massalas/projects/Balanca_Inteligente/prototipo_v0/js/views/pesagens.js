/* Pesagens: registro das balanças, classificação (individual e em lote) e lançamento manual. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, addDays, sum, kg, nf0, brl } = M;
  const { head, ctxLabel, modChip, catTag } = M.vh;
  const st = { de: addDays(TODAY, -1), ate: TODAY, ref: "all", lx: "all", sit: "all", busca: "", sel: new Set(), key: "" };

  function render(el, { scope, query }) {
    const emp = scope.emp, mod = emp.modulo, cats = M.MODULOS[mod].cats;
    if (query.sit && st.key !== "q" + query.sit) { st.sit = query.sit; st.de = addDays(TODAY, -6); st.ate = TODAY; st.key = "q" + query.sit; }
    if (st.ref !== "all" && !scope.refIds.includes(st.ref)) st.ref = "all";
    const refIds = st.ref === "all" ? scope.refIds : [st.ref];
    const lixs = M.store.q.lixeirasDe(refIds); const lxMap = Object.fromEntries(M.db.lixeiras.map(l => [l.id, l]));
    if (st.lx !== "all" && !lixs.some(l => l.id === st.lx)) st.lx = "all";
    const podeCls = M.auth.can("pesagem.classificar") && mod !== "1";
    const all = M.model.eventos(refIds, st.de, st.ate);
    const list = all.filter(e => (st.lx === "all" || e.lx === st.lx) && (st.sit === "all" || (st.sit === "nc" && !e.cat) || (st.sit === "ajustada" && e.ajustado) || (st.sit === "manual" && e.manualReg)))
      .sort((a, b) => b.d.localeCompare(a.d) || b.t.localeCompare(a.t));
    const nNc = all.filter(e => !e.cat).length;
    st.sel = new Set([...st.sel].filter(k => list.some(e => e.key === k && !e.cat)));

    el.innerHTML = `${head({ eyebrow: "Pesagens", title: "Registro das balanças", lead: `${ctxLabel(scope)}. Cada descarte numa lixeira com balança chega aqui com horário, lixeira e peso. ${mod === "1" ? "No Módulo 1 todo o resíduo entra como resíduo geral." : "A classificação vem do cadastro da lixeira; pesagens de lixeiras mistas fora dos horários ficam “a classificar”."} ${modChip(scope)}`,
      actions: `${M.auth.can("pesagem.registrar") ? `<button class="btn" id="novo">${icon("mais")}Registrar pesagem manual</button>` : ""}${M.auth.can("relatorio.exportar") ? `<button class="btn" id="exp">${icon("download")}CSV</button>` : ""}` })}
      <div class="filters" role="group" aria-label="Filtros de pesagens">
        <div class="field"><label for="fRef">Refeitório</label><select class="select" id="fRef">${M.vh.refOptions(scope, st.ref)}</select></div>
        <div class="field"><label for="fLx">Lixeira</label><select class="select" id="fLx"><option value="all">Todas</option>${lixs.map(l => `<option value="${l.id}"${st.lx === l.id ? " selected" : ""}>${esc(l.numero)} · ${esc(l.nome)}</option>`).join("")}</select></div>
        <div class="field"><label for="fDe">De</label><input class="input" type="date" id="fDe" value="${st.de}" max="${TODAY}"></div>
        <div class="field"><label for="fAte">Até</label><input class="input" type="date" id="fAte" value="${st.ate}" max="${TODAY}"></div>
        <div class="field"><label for="fSit">Situação</label><select class="select" id="fSit">${[["all", "Todas"], ["nc", `A classificar (${nNc})`], ["ajustada", "Ajustadas manualmente"], ["manual", "Lançadas manualmente"]].map(([v, l]) => `<option value="${v}"${st.sit === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <button class="btn btn-ghost" id="limpar">${icon("reset")}Limpar filtros</button>
      </div>
      <div class="grid g-4">
        ${M.ui.kpi({ label: "Pesagens", value: nf0.format(list.length), def: "peso", foot: nNc ? `<span class="badge attention">${nNc} a classificar</span>` : '<span class="badge success">todas classificadas</span>' })}
        ${M.ui.kpi({ label: "Peso total", value: kg(sum(list, "kg")), unit: "kg", def: "peso", foot: `média ${list.length ? M.nf2.format(sum(list, "kg") / list.length) : "0"} kg por pesagem` })}
        ${M.ui.kpi({ label: "Custo estimado", value: brl(sum(list, "brl")), def: "valorDesperdicio", foot: "pesagens a classificar não entram" })}
        ${M.ui.kpi({ label: "Ajustes manuais", value: nf0.format(list.filter(e => e.ajustado).length), def: "aClassificar", foot: "com autor e data registrados" })}
      </div>
      ${podeCls && st.sel.size ? `<div class="alert info" role="region" aria-label="Ação em lote">${icon("check")}<div class="alert-body"><b>${st.sel.size} pesagem(ns) selecionada(s)</b><div class="row" style="margin-top:8px"><label for="lote" class="small">Classificar como</label><select class="select" id="lote" style="width:auto">${cats.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join("")}</select><button class="btn btn-primary btn-sm" id="aplicarLote">Aplicar</button><button class="btn btn-ghost btn-sm" id="limparSel">Limpar seleção</button></div></div></div>` : ""}
      <section class="card"><div id="tb"></div></section>`;

    const rr = () => M.app.rerender();
    $("#fRef").onchange = e => { st.ref = e.target.value; st.lx = "all"; rr(); };
    $("#fLx").onchange = e => { st.lx = e.target.value; rr(); };
    $("#fDe").onchange = e => { if (e.target.value) { st.de = e.target.value; if (st.de > st.ate) st.ate = st.de; rr(); } };
    $("#fAte").onchange = e => { if (e.target.value) { st.ate = e.target.value; if (st.ate < st.de) st.de = st.ate; rr(); } };
    $("#fSit").onchange = e => { st.sit = e.target.value; rr(); };
    $("#limpar").onclick = () => { Object.assign(st, { de: addDays(TODAY, -1), ate: TODAY, ref: "all", lx: "all", sit: "all" }); st.sel.clear(); if (location.hash.includes("?")) location.hash = "#/pesagens"; else rr(); };

    const cols = [];
    if (podeCls) cols.push({ key: "sel", label: "Selecionar", sortable: false, html: e => e.cat ? "" : `<input type="checkbox" class="sel" data-k="${esc(e.key)}" ${st.sel.has(e.key) ? "checked" : ""} aria-label="Selecionar pesagem das ${e.t} de ${M.fmtDM(e.d)}">` });
    cols.push(
      { key: "d", label: "Data e hora", sortVal: e => e.d + e.t, html: e => `<span class="mono nowrap">${M.fmtDM(e.d)} <b>${e.t}</b></span>` },
      { key: "lx", label: "Lixeira", sortVal: e => lxMap[e.lx]?.numero, html: e => `<b class="mono">${esc(lxMap[e.lx]?.numero || "—")}</b> ${esc(lxMap[e.lx]?.nome || "")}<span class="sub">${esc(lxMap[e.lx]?.local || "")}${scope.refIds.length > 1 ? " · " + esc(M.store.q.refeitorio(e.ref)?.nome || "") : ""}</span>` },
      { key: "cat", label: "Tipo de descarte", sortVal: e => e.cat || "", html: e => podeCls ? `<select class="select cls" data-k="${esc(e.key)}" aria-label="Tipo da pesagem das ${e.t}" style="min-width:160px">${e.cat ? "" : '<option value="" selected>A classificar</option>'}${cats.map(c => `<option value="${c.id}"${e.cat === c.id ? " selected" : ""}>${esc(c.nome)}</option>`).join("")}${e.ajustado ? '<option value="__auto">↺ Voltar ao automático</option>' : ""}</select><span class="sub">${origem(e)}</span>` : `${catTag(e.cat)}<span class="sub">${origem(e)}</span>` },
      { key: "turno", label: "Turno", val: e => M.store.q.turnoNome(e.ref, e.turno) },
      { key: "kg", label: "Peso", num: true, sortVal: e => e.kg, html: e => `<b class="mono">${M.nf2.format(e.kg)}</b> kg` },
      { key: "brl", label: "Custo", num: true, sortVal: e => e.brl, val: e => e.cat ? brl(e.brl) : "—" });
    const tbl = M.ui.table($("#tb"), { caption: "Pesagens", rows: list, cols, pageSize: 30, empty: M.ui.empty({ ic: "balanca", title: "Nenhuma pesagem com esses filtros", text: "Amplie o período ou limpe os filtros." }) });
    const wireRows = () => {
      $$("select.cls", el).forEach(s => s.onchange = () => setCat(s.dataset.k, s.value === "__auto" ? null : s.value, list.find(e => e.key === s.dataset.k)));
      $$("input.sel", el).forEach(c => c.onchange = () => { c.checked ? st.sel.add(c.dataset.k) : st.sel.delete(c.dataset.k); rr(); });
    };
    wireRows(); $("#tb").addEventListener("table:draw", wireRows);
    $("#aplicarLote") && ($("#aplicarLote").onclick = () => {
      const cat = $("#lote").value; const n = st.sel.size; const u = M.auth.user();
      M.store.commit(db => { for (const k of st.sel) db.ajustes[k] = { cat, por: u.nome, em: new Date().toISOString() }; }, { acao: "Classificou pesagens em lote", entidade: "Pesagem", detalhe: `${n} → ${M.CAT[cat].nome}`, empresaId: emp.id });
      st.sel.clear(); rr(); M.ui.toast(`${n} pesagem(ns) classificada(s) como ${esc(M.CAT[cat].nome)}.`);
    });
    $("#limparSel") && ($("#limparSel").onclick = () => { st.sel.clear(); rr(); });

    function setCat(key, cat, e) {
      const u = M.auth.user();
      M.store.commit(db => { if (cat) db.ajustes[key] = { cat, por: u.nome, em: new Date().toISOString() }; else delete db.ajustes[key]; },
        { acao: cat ? "Classificou pesagem" : "Desfez ajuste de pesagem", entidade: "Pesagem", detalhe: `${M.fmtDM(e.d)} ${e.t} · ${lxMap[e.lx]?.numero} · ${cat ? M.CAT[cat].nome : "automático"}`, empresaId: emp.id });
      rr(); M.ui.toast(cat ? `Pesagem das ${e.t} classificada como ${esc(M.CAT[cat].nome)}.` : `Pesagem das ${e.t} voltou à classificação automática.`);
    }
    function origem(e) {
      if (e.ajustado) return `ajustado por ${esc(e.ajuste.por)} em ${M.fmtDateTime(e.ajuste.em)} · automático: ${e.catAuto ? esc(M.CAT[e.catAuto].nome) : "sem tipo"}`;
      if (e.manualReg) return `lançada manualmente${e.autor ? " por " + esc(e.autor) : ""}`;
      if (!e.cat) return "fora das regras de horário";
      return mod === "1" ? "balança" : e.origem === "horario" ? "regra de horário" : "tipo da lixeira";
    }

    $("#exp") && ($("#exp").onclick = () => { M.download(`pesagens_${M.slug(emp.nome)}_${st.de}_${st.ate}.csv`, M.toCSV(list, [{ label: "data", get: e => M.fmtBR(e.d) }, { label: "hora", get: e => e.t }, { label: "lixeira", get: e => lxMap[e.lx]?.numero }, { label: "dispositivo", get: e => lxMap[e.lx]?.dispositivo }, { label: "refeitorio", get: e => M.store.q.refLabel(e.ref) }, { label: "tipo", get: e => M.CAT[e.cat]?.nome || "A classificar" }, { label: "kg", get: e => e.kg }, { label: "custo_r$", get: e => +e.brl.toFixed(2) }, { label: "ajustado_por", get: e => e.ajuste?.por || "" }])); M.ui.toast(`CSV com ${nf0.format(list.length)} pesagens exportado.`); });

    $("#novo") && ($("#novo").onclick = () => {
      const now = new Date(); const hora = M.pad(now.getHours()) + ":" + M.pad(now.getMinutes());
      M.ui.modal({ title: "Registrar pesagem manual", desc: "Na operação a balança envia as pesagens sozinha. Use para contingência (balança sem comunicação) ou teste de cadastro.",
        body: `<form id="fp" class="form-grid" novalidate>
          <div class="field full"><label for="pLx">Lixeira</label><select class="select" id="pLx">${M.store.q.lixeirasDe(scope.refIds).map(l => `<option value="${l.id}">${esc(l.numero)} · ${esc(l.nome)} (${esc(M.store.q.refeitorio(l.refeitorioId).nome)})</option>`).join("")}</select></div>
          <div class="field"><label for="pDia">Dia</label><input class="input" type="date" id="pDia" value="${TODAY}" max="${TODAY}"></div>
          <div class="field"><label for="pHora">Hora</label><input class="input" type="time" id="pHora" value="${hora}"></div>
          <div class="field"><label for="pKg">Peso (kg)</label><input class="input num" type="text" id="pKg" inputmode="decimal" autocomplete="off" placeholder="ex.: 4,5"><span class="hint">Entre 0,01 e 200 kg.</span></div>
          <div class="field"><span class="field-label">Será registrada como</span><div id="pPrev" class="small" style="min-height:40px;display:flex;align-items:center"></div></div></form>`,
        foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="pSalvar">Registrar</button>`,
        onOpen: (dlg, close) => {
          const prev = () => { const l = M.store.q.lixeira($("#pLx", dlg).value); const c = M.model.classificar(l, M.store.q.refeitorio(l.refeitorioId), $("#pHora", dlg).value || "12:00", mod); $("#pPrev", dlg).innerHTML = catTag(c.cat) + ` <span class="muted">· ${esc(M.store.q.turnoNome(l.refeitorioId, c.turno))}</span>`; };
          ["pLx", "pHora"].forEach(i => $("#" + i, dlg).addEventListener("input", prev)); prev();
          $("#pSalvar", dlg).onclick = () => {
            const f = $("#fp", dlg);
            if (!M.ui.validate(f, { "#pDia": v => !v ? "Informe o dia." : v > TODAY ? "Não é possível registrar no futuro." : "", "#pHora": v => !v ? "Informe a hora." : "", "#pKg": v => { const n = M.parseNum(v); return !v ? "Informe o peso." : !(n > 0) ? "O peso precisa ser maior que zero." : n > 200 ? "Peso acima do limite da balança (200 kg)." : ""; } })) return;
            const l = M.store.q.lixeira($("#pLx", dlg).value); const u = M.auth.user();
            const p = { key: M.uid("man"), lx: l.id, ref: l.refeitorioId, d: $("#pDia", dlg).value, t: $("#pHora", dlg).value, kg: +M.parseNum($("#pKg", dlg).value).toFixed(2), autor: u.nome };
            M.store.commit(db => { db.pesagensManuais.push(p); }, { acao: "Registrou pesagem manual", entidade: "Pesagem", detalhe: `${l.numero} · ${M.fmtBR(p.d)} ${p.t} · ${M.nf2.format(p.kg)} kg`, empresaId: emp.id });
            close(); if (p.d < st.de) st.de = p.d; rr(); M.ui.toast("Pesagem registrada.");
          };
        } });
    });
  }
  M.views.pesagens = { title: "Pesagens", render };
})(window.M);

/* Lixeiras: dispositivos, estado e regras de classificação por módulo. */
"use strict";
(function (M) {
  const { $, $$, esc, icon, TODAY, nf0 } = M;
  const { head, ctxLabel, modChip, catTag, statusLx } = M.vh;

  function resumo(l, mod) {
    if (mod === "1") return catTag("geral");
    if (mod === "2") { const c = l.m2; if (!c) return '<span class="badge attention">defina o uso</span>'; if (c.modo !== "mista") return catTag(c.modo) + ' <span class="xs muted">exclusiva</span>'; return `<span class="badge">Mista</span> ${(c.regras || []).map(r => `<span class="badge brand mono">${r.inicio}–${r.fim} ${esc(M.CAT[r.cat]?.nome || "")}</span>`).join(" ")}`; }
    const n = l.n; if (!n) return '<span class="badge attention">defina o tipo</span>';
    if (n.modo === "unico") return catTag(n.padrao) + ' <span class="xs muted">exclusiva</span>';
    return (n.tipos || []).map(catTag).join(" ") + `<div style="margin-top:4px">${(n.regras || []).map(r => `<span class="badge brand mono">${r.inicio}–${r.fim} ${esc(M.CAT[r.tipo]?.nome || "")}</span>`).join(" ")}</div>`;
  }
  function ultima(l) { const ev = M.model.eventosRef(l.refeitorioId).filter(e => e.lx === l.id); const e = ev[ev.length - 1]; return e ? { d: e.d, t: e.t, kg: e.kg } : null; }

  function render(el, { scope }) {
    const emp = scope.emp, mod = emp.modulo; const pode = M.auth.can("lixeira.editar");
    const lixs = M.store.q.lixeirasDe(scope.refIds);
    const on = lixs.filter(l => l.status === "online").length, off = lixs.filter(l => l.status === "offline").length, bat = lixs.filter(l => l.bateria < 20).length;
    el.innerHTML = `${head({ eyebrow: "Lixeiras", title: "Lixeiras com balança", lead: `${ctxLabel(scope)}. ${{ "1": "No Módulo 1 a lixeira só pesa: todo o resíduo entra como resíduo geral.", "2": "No Módulo 2 cada lixeira é de pré-preparo, de pós-preparo ou mista, com horários por categoria.", "N": "No Módulo N cada lixeira recebe um tipo de descarte ou vários, com horários por tipo." }[mod]} ${modChip(scope)}`,
      actions: pode ? `<button class="btn btn-primary" id="nova">${icon("mais")}Nova lixeira</button>` : "" })}
      <div class="alert info">${icon("info")}<div class="alert-body"><b>Integração com a balança em definição.</b><p>O protocolo de comunicação da lixeira Massalas ainda não foi especificado (P-11). Estado, bateria e leituras são simulados.</p></div></div>
      <div class="grid g-4">
        ${M.ui.kpi({ label: "Lixeiras", value: nf0.format(lixs.length), def: "lixeirasOnline" })}
        ${M.ui.kpi({ label: "Online", value: nf0.format(on), def: "lixeirasOnline", foot: '<span class="badge success">comunicando</span>' })}
        ${M.ui.kpi({ label: "Sem comunicação", value: nf0.format(off), def: "lixeirasOnline", foot: off ? '<span class="badge danger">verificar</span>' : "" })}
        ${M.ui.kpi({ label: "Bateria abaixo de 20%", value: nf0.format(bat), def: "lixeirasOnline" })}
      </div>
      <div class="grid g-21">
        <section class="card"><div id="tb"></div></section>
        ${mod === "1" ? "" : `<section class="card" style="align-self:start" data-tour="teste"><div class="card-head"><div><h2>Testar classificação</h2><div class="sub">simula uma pesagem num horário</div></div></div><div class="card-body stack">
          <div class="field"><label for="tLx">Lixeira</label><select class="select" id="tLx">${lixs.map(l => `<option value="${l.id}">${esc(l.numero)} · ${esc(l.nome)}</option>`).join("")}</select></div>
          <div class="field"><label for="tHora">Horário</label><input class="input" type="time" id="tHora" value="12:30"></div>
          <div id="tOut" class="small" aria-live="polite"></div></div></section>`}
      </div>`;
    M.ui.table($("#tb"), { caption: "Lixeiras", rows: lixs, pageSize: 20, sort: { key: "num", dir: "asc" },
      cols: [{ key: "num", label: "Nº", sortVal: l => l.numero, html: l => `<b class="mono">${esc(l.numero)}</b>` },
        { key: "nome", label: "Lixeira", sortVal: l => l.nome, html: l => `<b>${esc(l.nome)}</b><span class="sub mono">${esc(l.dispositivo || "sem balança")} · ${esc(l.local || "")}</span>${scope.refIds.length > 1 ? `<span class="sub">${esc(M.store.q.refeitorio(l.refeitorioId).nome)}</span>` : ""}` },
        { key: "st", label: "Estado", sortVal: l => l.status, html: l => statusLx(l) + `<span class="sub">${icon("bateria", 'width="12" height="12" style="display:inline"')} ${l.bateria}%</span>` },
        { key: "ult", label: "Última leitura", sortVal: l => { const u = ultima(l); return u ? u.d + u.t : ""; }, html: l => { const u = ultima(l); return u ? `<span class="mono">${M.fmtDM(u.d)} ${u.t}</span><span class="sub">${M.nf2.format(u.kg)} kg</span>` : '<span class="muted">—</span>'; } },
        { key: "cls", label: "Classificação", sortable: false, html: l => resumo(l, mod) },
        { key: "ac", label: "Ações", sortable: false, html: l => pode ? `<button class="btn btn-sm" data-edit="${l.id}">${icon("editar")}Editar</button>` : "" }] });
    const wire = () => $$("[data-edit]", el).forEach(b => b.onclick = () => editar(M.store.q.lixeira(b.dataset.edit), scope));
    wire(); $("#tb").addEventListener("table:draw", wire);
    $("#nova") && ($("#nova").onclick = () => editar(null, scope));
    if ($("#tLx")) { const tst = () => { const l = M.store.q.lixeira($("#tLx").value); if (!l) { $("#tOut").innerHTML = M.ui.empty({ title: "Cadastre uma lixeira" }); return; } const c = M.model.classificar(l, M.store.q.refeitorio(l.refeitorioId), $("#tHora").value || "12:00", mod); $("#tOut").innerHTML = `<div class="stack-sm"><div>${M.vh.catTag(c.cat)}</div><div class="muted">Turno: <b>${esc(M.store.q.turnoNome(l.refeitorioId, c.turno))}</b> · ${c.cat ? (c.origem === "horario" ? "pela regra de horário" : "lixeira exclusiva") : "nenhuma regra cobre esse horário; ficará a classificar"}</div></div>`; }; $("#tLx").onchange = tst; $("#tHora").oninput = tst; tst(); }
  }

  function editar(orig, scope) {
    const mod = scope.emp.modulo;
    const d = orig ? JSON.parse(JSON.stringify(orig)) : { refeitorioId: scope.refIds[0], numero: "L" + M.pad(M.db.lixeiras.length + 1), nome: "", local: "", dispositivo: "", status: "instalacao", bateria: 100 };
    d.m2 ??= { modo: "pre", regras: [] }; d.n ??= { modo: "unico", padrao: "preparo", tipos: ["preparo"], regras: [] }; d.n.tipos ??= d.n.padrao ? [d.n.padrao] : [];
    const turnos = () => M.store.q.refeitorio(d.refeitorioId)?.turnos || [];
    const rulesEditor = (list, opts, key) => `<div class="stack-sm">${list.map((r, i) => `<div class="row" style="flex-wrap:nowrap"><input class="input" type="time" aria-label="Início" value="${r.inicio}" data-ri="${i}" data-rk="inicio" style="width:110px"><span class="muted">a</span><input class="input" type="time" aria-label="Fim" value="${r.fim}" data-ri="${i}" data-rk="fim" style="width:110px"><select class="select" aria-label="Tipo" data-ri="${i}" data-rk="${key}">${opts.map(c => `<option value="${c.id}"${r[key] === c.id ? " selected" : ""}>${esc(c.nome)}</option>`).join("")}</select><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rm="${i}" aria-label="Remover horário">${icon("x")}</button></div>`).join("") || '<p class="small muted">Nenhum horário: todas as pesagens desta lixeira ficarão a classificar.</p>'}<button type="button" class="btn btn-sm" id="addR" style="align-self:flex-start">${icon("mais")}Adicionar horário</button></div>`;
    const opt = (name, v, cur, t, s) => `<label class="card" style="display:flex;gap:10px;padding:12px;cursor:pointer;align-items:flex-start"><input type="radio" name="${name}" value="${v}"${cur === v ? " checked" : ""} style="margin-top:3px"><span><b>${t}</b><br><span class="xs muted">${s}</span></span></label>`;
    function modBox() {
      if (mod === "1") return `<div class="alert info">${icon("info")}<div class="alert-body"><b>Módulo 1</b><p>Todo o resíduo desta lixeira entra como resíduo geral. Para separar tipos, o cliente precisa do Módulo 2 ou N.</p></div></div>`;
      if (mod === "2") return `<span class="field-label">Uso da lixeira</span><div class="grid g-3" style="margin-top:6px">${opt("m2", "pre", d.m2.modo, "Pré-preparo", "Tudo que cair é pré-preparo")}${opt("m2", "pos", d.m2.modo, "Pós-preparo", "Tudo que cair é pós-preparo")}${opt("m2", "mista", d.m2.modo, "Mista", "Recebe os dois tipos")}</div>${d.m2.modo === "mista" ? `<div style="margin-top:12px"><span class="field-label">Horários de cada categoria</span><p class="xs muted" style="margin:2px 0 8px">Fora desses horários, a pesagem fica a classificar.</p>${rulesEditor(d.m2.regras, M.MODULOS["2"].cats, "cat")}</div>` : ""}`;
      const multi = d.n.modo === "multi"; const tOpts = M.TIPOS.filter(t => d.n.tipos.includes(t.id));
      return `<span class="field-label">Tipo de descarte</span><div class="grid g-2" style="margin-top:6px">${opt("mn", "unico", d.n.modo, "Um tipo só", "A lixeira recebe um único tipo")}${opt("mn", "multi", d.n.modo, "Mais de um tipo", "O tipo depende do horário")}</div>
        ${!multi ? `<div class="chips" style="margin-top:10px" role="radiogroup" aria-label="Tipo">${M.TIPOS.map(t => `<button type="button" class="chip" role="radio" data-un="${t.id}" aria-checked="${d.n.padrao === t.id}" aria-pressed="${d.n.padrao === t.id}"><span class="dot" style="background:var(${t.cor})"></span>${t.nome}</button>`).join("")}</div>`
          : `<div style="margin-top:10px"><span class="field-label">Tipos que recebe</span><div class="chips" style="margin-top:6px">${M.TIPOS.map(t => `<button type="button" class="chip" data-mt="${t.id}" aria-pressed="${d.n.tipos.includes(t.id)}"><span class="dot" style="background:var(${t.cor})"></span>${t.nome}</button>`).join("")}</div></div><div style="margin-top:12px"><span class="field-label">Horários de cada tipo</span><p class="xs muted" style="margin:2px 0 8px">Fora desses horários, a pesagem fica a classificar.</p>${tOpts.length ? rulesEditor(d.n.regras, tOpts, "tipo") : '<p class="small muted">Escolha os tipos acima.</p>'}</div>`}`;
    }
    M.ui.modal({ title: orig ? `Editar lixeira ${orig.numero}` : "Nova lixeira", desc: `${esc(scope.emp.nome)} · ${esc(M.MODULOS[mod].nome)}`, wide: true,
      body: `<form id="fl" class="form-grid" novalidate>
        <div class="field full"><label for="lRef">Refeitório</label><select class="select" id="lRef">${M.vh.refOptions(scope, d.refeitorioId, false)}</select></div>
        <div class="field"><label for="lNum">Número</label><input class="input" id="lNum" value="${esc(d.numero)}" maxlength="8"></div>
        <div class="field"><label for="lNome">Nome</label><input class="input" id="lNome" value="${esc(d.nome)}" placeholder="Bancada de pré-preparo" maxlength="60"></div>
        <div class="field"><label for="lLocal">Local</label><input class="input" id="lLocal" value="${esc(d.local)}" placeholder="Cozinha" maxlength="60"></div>
        <div class="field"><label for="lDisp">ID do dispositivo</label><input class="input mono" id="lDisp" value="${esc(d.dispositivo)}" placeholder="MSL-XXX-01" maxlength="24"><span class="hint">Identificador gravado na balança.</span></div>
        <div class="field"><label for="lSt">Estado</label><select class="select" id="lSt">${[["online", "Online"], ["offline", "Sem comunicação"], ["instalacao", "Em instalação"], ["manutencao", "Manutenção"]].map(([v, t]) => `<option value="${v}"${d.status === v ? " selected" : ""}>${t}</option>`).join("")}</select></div>
        <div class="full" id="lMod"></div></form>`,
      foot: `${orig ? `<button class="btn btn-danger" id="lDel" style="margin-right:auto">${icon("lixo")}Remover</button>` : ""}<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="lSave">${orig ? "Salvar" : "Adicionar"}</button>`,
      onOpen: (dlg, close) => {
        const draw = () => {
          const box = $("#lMod", dlg); box.innerHTML = modBox();
          $$("input[name=m2]", box).forEach(r => r.onchange = () => { d.m2.modo = r.value; draw(); });
          $$("input[name=mn]", box).forEach(r => r.onchange = () => { d.n.modo = r.value; if (r.value === "multi" && d.n.tipos.length < 2) d.n.tipos = [...new Set([d.n.padrao || "preparo", "limpa"])]; draw(); });
          $$("[data-un]", box).forEach(b => b.onclick = () => { d.n.padrao = b.dataset.un; draw(); });
          $$("[data-mt]", box).forEach(b => b.onclick = () => { const v = b.dataset.mt; d.n.tipos = d.n.tipos.includes(v) ? d.n.tipos.filter(x => x !== v) : [...d.n.tipos, v]; d.n.regras.forEach(r => { if (!d.n.tipos.includes(r.tipo)) r.tipo = d.n.tipos[0]; }); draw(); });
          const list = mod === "2" ? d.m2.regras : d.n.regras;
          $$("[data-rk]", box).forEach(i => i.oninput = i.onchange = () => { list[i.dataset.ri][i.dataset.rk] = i.value; });
          $$("[data-rm]", box).forEach(b => b.onclick = () => { list.splice(+b.dataset.rm, 1); draw(); });
          $("#addR", box) && ($("#addR", box).onclick = () => { list.push(mod === "2" ? { inicio: "07:00", fim: "10:00", cat: "pre" } : { inicio: "07:00", fim: "10:00", tipo: d.n.tipos[0] }); draw(); $$("[data-rk=inicio]", box).pop()?.focus(); });
        };
        draw();
        $("#lRef", dlg).onchange = e => { d.refeitorioId = e.target.value; };
        $("#lSave", dlg).onclick = () => {
          const f = $("#fl", dlg);
          const dup = v => M.db.lixeiras.some(l => l.id !== orig?.id && l.dispositivo && l.dispositivo.toLowerCase() === v.trim().toLowerCase());
          if (!M.ui.validate(f, { "#lNum": v => !v.trim() ? "Informe o número." : "", "#lNome": v => !v.trim() ? "Dê um nome para a lixeira." : "", "#lDisp": v => v.trim() && dup(v) ? "Este dispositivo já está vinculado a outra lixeira." : "" })) return;
          const regras = mod === "2" ? d.m2.regras : d.n.regras;
          const bad = regras.find(r => !r.inicio || !r.fim || r.inicio === r.fim);
          if (bad) { M.ui.toast("Há horário sem início ou fim, ou com início igual ao fim.", "danger"); return; }
          if (mod === "N" && d.n.modo === "multi" && d.n.tipos.length < 2) { M.ui.toast("Escolha pelo menos dois tipos, ou marque “Um tipo só”.", "danger"); return; }
          const data = { ...d, refeitorioId: d.refeitorioId, numero: $("#lNum", dlg).value.trim(), nome: $("#lNome", dlg).value.trim(), local: $("#lLocal", dlg).value.trim(), dispositivo: $("#lDisp", dlg).value.trim(), status: $("#lSt", dlg).value };
          if (mod === "N") data.n = d.n.modo === "unico" ? { modo: "unico", padrao: d.n.padrao, tipos: [d.n.padrao], regras: [] } : { modo: "multi", tipos: d.n.tipos, regras: d.n.regras.filter(r => d.n.tipos.includes(r.tipo)) };
          if (mod === "2") data.m2 = { modo: d.m2.modo, regras: d.m2.modo === "mista" ? d.m2.regras : [] };
          M.store.commit(db => { if (orig) Object.assign(db.lixeiras.find(l => l.id === orig.id), data); else db.lixeiras.push({ ...data, id: M.uid("lx") }); },
            { acao: orig ? "Editou lixeira" : "Cadastrou lixeira", entidade: "Lixeira", detalhe: `${data.numero} · ${data.nome}`, empresaId: scope.emp.id });
          close(); M.app.rerender(); M.ui.toast(orig ? "Lixeira salva. A classificação das pesagens foi recalculada." : "Lixeira adicionada.");
        };
        $("#lDel", dlg) && ($("#lDel", dlg).onclick = async () => {
          close();
          if (!(await M.ui.confirm({ title: `Remover a lixeira ${orig.numero}?`, text: "As pesagens já recebidas continuam no histórico, mas deixam de ser classificadas por esta lixeira. Esta ação fica registrada na auditoria.", ok: "Remover lixeira", danger: true }))) return;
          M.store.commit(db => { db.lixeiras = db.lixeiras.filter(l => l.id !== orig.id); }, { acao: "Removeu lixeira", entidade: "Lixeira", detalhe: `${orig.numero} · ${orig.nome}`, empresaId: scope.emp.id });
          M.app.rerender(); M.ui.toast("Lixeira removida.");
        });
      } });
  }
  M.views.lixeiras = { title: "Lixeiras", render };
})(window.M);

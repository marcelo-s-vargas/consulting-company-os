/* Componentes de interface: toast, modal, confirmação, drawer, popover, menu, tabela, KPI, importação. */
"use strict";
(function (M) {
  const { $, $$, esc, icon } = M;

  /* ---------- catálogo de indicadores: finalidade, definição e origem ---------- */
  const DEFS = {
    valorDesperdicio: { t: "Valor do alimento desperdiçado", f: "Mostrar quanto dinheiro em comida foi para o lixo no período.", d: "Σ (kg de cada pesagem × custo por kg da categoria). Custo = custo básico do refeitório + acréscimo % da categoria.", o: "Pesagens das lixeiras com balança; custo básico das compras importadas ou valor manual (Custos do descarte)." },
    peso: { t: "Peso descartado", f: "Volume de resíduo orgânico gerado.", d: "Soma do peso de todas as pesagens classificadas no período e nos filtros.", o: "Lixeiras com balança (dispositivo Massalas) e pesagens lançadas manualmente." },
    perCapita: { t: "Desperdício por refeição", f: "Comparar refeitórios e períodos de tamanhos diferentes.", d: "kg classificados × 1000 ÷ refeições servidas no período e turnos filtrados.", o: "Pesagens + Refeições servidas informadas pelo cliente." },
    custoRefeicao: { t: "Custo do desperdício por refeição", f: "Traduzir o desperdício em custo unitário da refeição.", d: "Valor do alimento desperdiçado ÷ refeições servidas.", o: "Mesmas fontes do valor do desperdício e das refeições." },
    posPreparo: { t: "Pós-preparo por refeição", f: "Foco de redução: o pós-preparo já recebeu energia, gás e mão de obra.", d: "kg de sobras e restos (pós-preparo) × 1000 ÷ refeições.", o: "Pesagens classificadas como pós-preparo ou seus subtipos." },
    restoIngesta: { t: "Resto-ingesta por comensal", f: "Indicar aceitação do cardápio.", d: "kg de resto-ingesta × 1000 ÷ refeições servidas.", o: "Lixeiras de devolução de bandejas (Módulo N)." },
    aClassificar: { t: "Pesagens a classificar", f: "Mostrar dados fora do painel por falta de regra.", d: "Pesagens de lixeiras mistas fora das janelas de horário cadastradas.", o: "Cadastro de lixeiras (regras por horário) × horário da pesagem." },
    co2e: { t: "Emissões evitadas (estimativa)", f: "Apoiar relatórios ESG.", d: "kg desviados do aterro × fator de emissão configurado. O fator atual é DEMONSTRATIVO; a metodologia GHG Protocol da Massalas precisa ser validada (H-03).", o: "Pesagens + parâmetro global “fator de emissão”." },
    pesagensPeriodo: { t: "Pesagens no período", f: "Mostrar o volume de registros quando o módulo contratado não separa por categoria (Módulo 1).", d: "Quantidade de pesagens classificadas no período e nos filtros, somando todas as categorias.", o: "Lixeiras com balança (dispositivo Massalas) e pesagens lançadas manualmente." },
    desviado: { t: "Resíduo desviado do aterro", f: "Medir o avanço rumo ao Aterro Zero.", d: "Peso do resíduo orgânico enviado à compostagem no período.", o: "Pesagens das lixeiras; nas faturas por coleta, peso coletado." },
    composto: { t: "Composto gerado (estimativa)", f: "Mostrar a reinserção na economia circular.", d: "kg desviados × rendimento de compostagem configurado (DEMONSTRATIVO, H-09).", o: "Parâmetro global “rendimento de compostagem”." },
    fatura: { t: "Fatura Massalas", f: "Valor cobrado pela coleta e destinação.", d: "Peso do mês × preço por kg do contrato. Base do peso: balança ou coleta, conforme o contrato.", o: "Pesagens ou coletas lançadas pela operação; contrato do cliente." },
    clientesAtivos: { t: "Clientes ativos", f: "Tamanho da carteira.", d: "Empresas com status ativo ou em implantação.", o: "Cadastro de empresas." },
    lixeirasOnline: { t: "Lixeiras em operação", f: "Saúde da rede de dispositivos.", d: "Lixeiras online ÷ lixeiras instaladas.", o: "Último sinal recebido de cada dispositivo (simulado)." },
    coletado: { t: "Peso coletado", f: "Volume operado pela Massalas.", d: "Soma do peso registrado nas coletas realizadas.", o: "Coletas registradas pela operação (aplicativo de rotas: integração a validar, H-02)." },
  };

  /* ---------- toast ---------- */
  function toast(msg, tipo = "success", ms = 3800) {
    let box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const ic = { success: "ok", danger: "erro", warning: "alerta", info: "info" }[tipo] || "info";
    const t = document.createElement("div"); t.className = "toast " + tipo; t.setAttribute("role", tipo === "danger" ? "alert" : "status");
    t.innerHTML = `${icon(ic)}<span>${msg}</span><button class="toast-close" aria-label="Fechar aviso">${icon("x")}</button>`;
    box.appendChild(t);
    const close = () => t.remove(); $(".toast-close", t).onclick = close; setTimeout(close, ms);
  }

  /* ---------- modal / drawer com foco preso ---------- */
  const FOCUS = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function modal({ title, desc = "", body = "", foot = "", wide = false, drawer = false, onOpen, onClose }) {
    const prev = document.activeElement;
    const ov = document.createElement("div"); ov.className = "overlay" + (drawer ? " drawer-overlay" : "");
    const id = M.uid("dlg");
    ov.innerHTML = `<div class="${drawer ? "drawer" : "modal" + (wide ? " wide" : "")}" role="dialog" aria-modal="true" aria-labelledby="${id}">
      <div class="modal-head"><div><h2 id="${id}">${esc(title)}</h2>${desc ? `<p>${desc}</p>` : ""}</div><button class="btn btn-ghost btn-icon btn-sm" data-close aria-label="Fechar">${icon("x")}</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}</div>`;
    document.body.appendChild(ov);
    const dlg = ov.firstElementChild;
    const close = (v) => { ov.remove(); document.removeEventListener("keydown", key); prev?.focus?.(); onClose?.(v); };
    const key = e => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") { const f = $$(FOCUS, dlg).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener("keydown", key);
    ov.addEventListener("mousedown", e => { if (e.target === ov) close(); });
    $$("[data-close]", ov).forEach(b => b.onclick = () => close());
    onOpen?.(dlg, close);
    setTimeout(() => ($(".modal-body " + FOCUS.split(",").join(", .modal-body "), dlg) || $(FOCUS, dlg))?.focus(), 30);
    return { el: dlg, close };
  }
  function confirm({ title, text, ok = "Confirmar", danger = false }) {
    return new Promise(res => {
      let done = false;
      modal({ title, body: `<p>${text}</p>`, foot: `<button class="btn" data-close>Cancelar</button><button class="btn ${danger ? "btn-danger solid" : "btn-primary"}" data-ok>${esc(ok)}</button>`,
        onOpen: (dlg, close) => { $("[data-ok]", dlg).onclick = () => { done = true; close(true); res(true); }; setTimeout(() => $("[data-ok]", dlg).focus(), 40); },
        onClose: () => { if (!done) res(false); } });
    });
  }

  /* ---------- popover de definição ---------- */
  let pop;
  function closePop() { pop?.remove(); pop = null; }
  function infoBtn(defKey) { return `<button class="info-btn" data-def="${defKey}" aria-label="Como este indicador é calculado">${icon("info")}</button>`; }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-def]");
    if (!b) { if (pop && !e.target.closest(".popover")) closePop(); return; }
    e.stopPropagation(); if (pop?.dataset.k === b.dataset.def) return closePop();
    closePop(); const d = DEFS[b.dataset.def]; if (!d) return;
    pop = document.createElement("div"); pop.className = "popover"; pop.dataset.k = b.dataset.def; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", d.t);
    pop.innerHTML = `<b>${esc(d.t)}</b><dl style="margin-top:10px"><div><dt>Finalidade</dt><dd>${esc(d.f)}</dd></div><div><dt>Definição</dt><dd>${esc(d.d)}</dd></div><div><dt>Origem dos dados</dt><dd>${esc(d.o)}</dd></div></dl>`;
    document.body.appendChild(pop); const r = b.getBoundingClientRect(); const pr = pop.getBoundingClientRect();
    pop.style.left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, r.left - pr.width / 2)) + "px";
    pop.style.top = (r.bottom + pr.height + 8 > window.innerHeight ? r.top - pr.height - 8 : r.bottom + 8) + "px";
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closePop(); closeMenu(); } });

  /* ---------- menu suspenso ---------- */
  let menuEl;
  function closeMenu() { menuEl?.remove(); menuEl = null; }
  function menu(anchor, html, onWire) {
    closeMenu(); menuEl = document.createElement("div"); menuEl.className = "menu"; menuEl.setAttribute("role", "menu"); menuEl.innerHTML = html;
    document.body.appendChild(menuEl);
    const r = anchor.getBoundingClientRect(), mr = menuEl.getBoundingClientRect();
    menuEl.style.top = Math.min(window.innerHeight - mr.height - 8, r.bottom + 6) + "px";
    menuEl.style.left = Math.max(8, Math.min(window.innerWidth - mr.width - 8, r.right - mr.width)) + "px";
    onWire?.(menuEl, closeMenu);
    $$("button,a", menuEl)[0]?.focus();
    menuEl.addEventListener("keydown", e => {
      const items = $$("button,a", menuEl); const i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === "Escape" || e.key === "Tab") { closeMenu(); anchor.focus(); }
    });
    setTimeout(() => document.addEventListener("click", function h(ev) { if (!menuEl?.contains(ev.target)) { closeMenu(); document.removeEventListener("click", h); } }), 0);
  }

  /* ---------- KPI ---------- */
  function kpi({ label, value, unit = "", foot = "", def, hero = false, extra = "" }) {
    return `<div class="card kpi${hero ? " kpi-hero" : ""}"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span>${def ? infoBtn(def) : ""}</div>
      <div class="kpi-value">${value}${unit ? `<small>${unit}</small>` : ""}</div><div class="kpi-foot">${foot}</div>${extra}</div>`;
  }
  function delta(a, b, { goodUp = false, label = "vs. período anterior" } = {}) {
    const p = M.pct(a, b); if (p === null || !isFinite(p)) return "";
    const cls = p > .5 ? "up" : p < -.5 ? "down" : "";
    return `<span class="delta ${cls}${goodUp ? " good-up" : ""}" title="${esc(label)}">${p > 0 ? "▲" : p < 0 ? "▼" : "■"} ${M.nf1.format(Math.abs(p))}%</span>`;
  }

  /* ---------- estados ---------- */
  const empty = ({ ic = "info", title, text = "", action = "" }) => `<div class="empty"><div class="empty-icon">${icon(ic)}</div><h3>${esc(title)}</h3>${text ? `<p>${text}</p>` : ""}${action}</div>`;
  const skeleton = () => `<div class="stack" aria-busy="true" aria-label="Carregando"><div class="skeleton" style="height:56px;width:40%"></div><div class="grid g-4">${'<div class="skeleton" style="height:118px"></div>'.repeat(4)}</div><div class="grid g-21"><div class="skeleton" style="height:300px"></div><div class="skeleton" style="height:300px"></div></div></div>`;

  /* ---------- tabela com ordenação e paginação ---------- */
  function table(el, { cols, rows, pageSize = 25, empty: emp, rowAttrs, sort: sortInit, caption = "" }) {
    const st = { page: 0, sort: sortInit || null };
    function draw() {
      let data = rows.slice();
      if (st.sort) { const c = cols.find(c => c.key === st.sort.key); const f = c.sortVal || c.val || (r => r[c.key]); data.sort((a, b) => { const x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * (st.sort.dir === "asc" ? 1 : -1); }); }
      const pages = Math.max(1, Math.ceil(data.length / pageSize)); st.page = Math.min(st.page, pages - 1);
      const slice = data.slice(st.page * pageSize, st.page * pageSize + pageSize);
      const th = cols.map(c => { const s = st.sort?.key === c.key ? st.sort.dir : null; const aria = s ? ` aria-sort="${s === "asc" ? "ascending" : "descending"}"` : ""; return `<th class="${c.num ? "num" : ""}" scope="col"${aria}>${c.sortable === false ? esc(c.label) : `<button class="sort" data-sort="${c.key}">${esc(c.label)}${s ? (s === "asc" ? " ↑" : " ↓") : ""}</button>`}</th>`; }).join("");
      const tb = slice.map(r => `<tr ${rowAttrs ? rowAttrs(r) : ""}>${cols.map(c => `<td class="${c.num ? "num" : ""}${c.cls ? " " + c.cls : ""}">${c.html ? c.html(r) : esc(c.val ? c.val(r) : r[c.key])}</td>`).join("")}</tr>`).join("");
      el.innerHTML = data.length ? `<div class="table-wrap"><table class="table">${caption ? `<caption class="sr-only">${esc(caption)}</caption>` : ""}<thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>
        ${pages > 1 ? `<div class="pagination"><span>${M.nf0.format(st.page * pageSize + 1)}–${M.nf0.format(Math.min(data.length, (st.page + 1) * pageSize))} de ${M.nf0.format(data.length)}</span><div class="row"><button class="btn btn-sm" data-pg="-1" ${st.page === 0 ? "disabled" : ""} aria-label="Página anterior">${icon("esquerda")}</button><span>Página ${st.page + 1} de ${pages}</span><button class="btn btn-sm" data-pg="1" ${st.page >= pages - 1 ? "disabled" : ""} aria-label="Próxima página">${icon("direita")}</button></div></div>` : ""}`
        : (emp || empty({ title: "Nada encontrado", text: "Ajuste os filtros para ver resultados." }));
      $$("[data-sort]", el).forEach(b => b.onclick = () => { const k = b.dataset.sort; st.sort = st.sort?.key === k ? { key: k, dir: st.sort.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "desc" }; draw(); $(`[data-sort="${k}"]`, el)?.focus(); });
      $$("[data-pg]", el).forEach(b => b.onclick = () => { st.page += +b.dataset.pg; draw(); });
      el.dispatchEvent(new CustomEvent("table:draw"));
    }
    draw();
    return { redraw: draw };
  }

  /* ---------- validação de formulários ---------- */
  function setError(field, msg) {
    const f = typeof field === "string" ? $(field) : field; const wrap = f?.closest(".field"); if (!wrap) return;
    let em = $(".error-msg", wrap); if (!em) { em = document.createElement("span"); em.className = "error-msg"; em.id = (f.id || M.uid("f")) + "-err"; wrap.appendChild(em); }
    if (msg) { wrap.classList.add("has-error"); em.innerHTML = icon("erro", 'width="14" height="14"') + esc(msg); f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", em.id); }
    else { wrap.classList.remove("has-error"); em.textContent = ""; f.removeAttribute("aria-invalid"); }
  }
  function validate(form, rules) {
    let first = null;
    for (const [sel, fn] of Object.entries(rules)) { const el = $(sel, form); const msg = fn(el?.value ?? "", el); setError(el, msg); if (msg && !first) first = el; }
    first?.focus(); return !first;
  }

  /* ---------- importação de planilhas (CSV/TSV nativo; XLSX via SheetJS sob demanda) ---------- */
  const norm = s => M.slug(s).replace(/-/g, "_");
  function parseDelimited(text) {
    const lines = text.replace(/\r/g, "").split("\n").filter(l => l.trim());
    if (!lines.length) return [];
    const sep = lines[0].includes("\t") ? "\t" : (lines[0].split(";").length >= lines[0].split(",").length ? ";" : ",");
    const splitLine = l => { const out = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map(s => s.trim()); };
    const head = splitLine(lines[0]).map(norm);
    return lines.slice(1).map(l => { const v = splitLine(l); return Object.fromEntries(head.map((h, i) => [h, v[i] ?? ""])); });
  }
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"; s.onload = () => res(window.XLSX); s.onerror = () => rej(new Error("xlsx")); document.head.appendChild(s); });
  }
  async function readFile(file) {
    if (/\.xlsx?$/i.test(file.name)) {
      const X = await loadXLSX(); const wb = X.read(new Uint8Array(await file.arrayBuffer()), { type: "array", cellDates: true });
      return X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "", raw: true }).map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [norm(k), v instanceof Date ? M.iso(v) : v])));
    }
    return parseDelimited(await file.text());
  }
  function parseDate(v) {
    if (typeof v === "number") { const d = new Date(Math.round((v - 25569) * 864e5)); return M.iso(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); }
    const s = String(v ?? "").trim(); let m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + "-" + M.pad(m[2]) + "-" + M.pad(m[3]);
    if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) return (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + M.pad(m[2]) + "-" + M.pad(m[1]);
    return null;
  }
  const pick = (r, names) => { for (const n of names) if (r[n] !== undefined && r[n] !== "") return r[n]; return ""; };
  function dropzone(id) { return `<label class="dropzone" id="${id}">${icon("upload")}<b>Arraste a planilha ou clique para escolher</b><span class="xs muted">CSV ou Excel (.xlsx) · primeira linha com os nomes das colunas</span><input type="file" accept=".csv,.txt,.tsv,.xlsx,.xls" class="sr-only"></label>`; }
  function wireDrop(el, onRows) {
    const inp = $("input", el);
    const go = async f => { if (!f) return; try { onRows(await readFile(f), f.name); } catch (e) { toast(e.message === "xlsx" ? "Não foi possível carregar o leitor de Excel (sem internet?). Salve a planilha como CSV e tente de novo." : "Não consegui ler esse arquivo. Confira se é CSV ou Excel.", "danger", 6000); } };
    inp.onchange = () => go(inp.files[0]);
    el.ondragover = e => { e.preventDefault(); el.classList.add("over"); }; el.ondragleave = () => el.classList.remove("over");
    el.ondrop = e => { e.preventDefault(); el.classList.remove("over"); go(e.dataTransfer.files[0]); };
  }

  M.ui = { DEFS, toast, modal, confirm, menu, closeMenu, infoBtn, kpi, delta, empty, skeleton, table, setError, validate, parseDelimited, readFile, parseDate, pick, dropzone, wireDrop };
})(window.M);

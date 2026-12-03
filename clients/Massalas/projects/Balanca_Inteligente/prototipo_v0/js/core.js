/* Núcleo: namespace, utilitários, formatação, datas e ícones. */
"use strict";
window.M = window.M || {};
(function (M) {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const uid = p => p + "-" + Math.random().toString(36).slice(2, 9);
  const pad = n => String(n).padStart(2, "0");

  /* datas em ISO local (AAAA-MM-DD) */
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseISO = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
  const dayDiff = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
  const TODAY = iso(new Date());
  const toMin = hm => { const [h, m] = String(hm || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const fromMin = m => pad(Math.floor(m / 60) % 24) + ":" + pad(m % 60);
  const inWindow = (m, ini, fim) => { const a = toMin(ini), b = toMin(fim); return a <= b ? (m >= a && m < b) : (m >= a || m < b); };
  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const mesLabel = m => { const [y, mm] = m.split("-"); return MESES[+mm - 1] + " de " + y; };
  const mesCurto = m => { const [y, mm] = m.split("-"); return MESES[+mm - 1].slice(0, 3) + "/" + y.slice(2); };
  const addMes = (m, n) => { const [y, mm] = m.split("-").map(Number); const d = new Date(y, mm - 1 + n, 1); return d.getFullYear() + "-" + pad(d.getMonth() + 1); };
  const fmtBR = s => { if (!s) return "—"; const [y, m, d] = s.slice(0, 10).split("-"); return d + "/" + m + "/" + y; };
  const fmtDM = s => { const [, m, d] = s.split("-"); return d + "/" + m; };
  const fmtDateTime = isoStr => { const d = new Date(isoStr); return iso(d).split("-").reverse().join("/") + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  const relTime = isoStr => {
    const s = (Date.now() - new Date(isoStr)) / 1000;
    if (s < 60) return "agora"; if (s < 3600) return Math.floor(s / 60) + " min atrás";
    if (s < 86400) return Math.floor(s / 3600) + " h atrás"; return Math.floor(s / 86400) + " d atrás";
  };

  /* números */
  const nf0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const brl = v => "R$ " + nf2.format(v || 0);
  const brl0 = v => "R$ " + nf0.format(v || 0);
  const kg = v => (Math.abs(v) >= 100 ? nf0.format(v) : nf1.format(v || 0));
  const kgOrT = v => Math.abs(v) >= 10000 ? nf1.format(v / 1000) + " t" : kg(v) + " kg";
  const pct = (a, b) => b ? (a - b) / b * 100 : null;
  const sum = (arr, f) => arr.reduce((s, x) => s + (typeof f === "function" ? f(x) : x[f]), 0);
  const groupBy = (arr, f) => arr.reduce((o, x) => { const k = f(x); (o[k] ??= []).push(x); return o; }, {});
  const parseNum = v => { if (typeof v === "number") return v; let s = String(v ?? "").trim().replace(/[R$\s]/g, ""); if (!s) return NaN; if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "").replace(",", "."); else if (s.includes(",")) s = s.replace(",", "."); return parseFloat(s); };

  /* gerador determinístico */
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ícones (traço 2px, 24x24) */
  const P = {
    painel: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 9h8V3h-8z"/>',
    desperdicio: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    folha: '<path d="M11 20A7 7 0 0 1 4 13c0-6 7-9 16-9 0 9-3 16-9 16zM4 21c3-5 6-8 10-10"/>',
    balanca: '<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6zM8 21h8"/>',
    lixeira: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    caminhao: '<path d="M1 6h13v10H1zM14 10h4l3 3v3h-7zM5.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
    fatura: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
    pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3 3 0 0 1 0 5.6M18 14.5c1.8.8 3 2.8 3 5.5"/>',
    cardapio: '<path d="M6 3v18M6 8c2 0 3-2 3-5M6 8c-2 0-3-2-3-5M16 3c-2 2-2 7 0 9v9M16 12c2-2 2-7 0-9"/>',
    carrinho: '<path d="M4 5h2l2 11h11l2-8H7M10 20h.01M17 20h.01"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.6-.9-1.7-1.4-3-1.4-1.7 0-3 .9-3 2.1 0 2.9 6 1.4 6 4.3 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.1-1.6M12 6v1.8M12 16.3V18"/>',
    predio: '<path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6M3 21h18"/>',
    usuarios: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    historico: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    alerta: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    erro: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    seta: '<path d="M6 9l6 6 6-6"/>',
    direita: '<path d="M9 6l6 6-6 6"/>',
    esquerda: '<path d="M15 6l-6 6 6 6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    sino: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    olho: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    olhoOff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M1 1l22 22"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    lua: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    editar: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    impressora: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
    wifi: '<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16.1a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 20 0M12 20h.01"/>',
    wifiOff: '<path d="M1 1l22 22M16.7 11.1A10 10 0 0 1 19 12.6M5 12.6a10 10 0 0 1 5.2-2.8M10.7 5.1A15 15 0 0 1 22 8.8M2 8.8a15 15 0 0 1 4.2-2.6M8.5 16.1a5 5 0 0 1 7 0M12 20h.01"/>',
    bateria: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    filtro: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    planta: '<path d="M7 20h10M12 20v-8M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2-5-5-5 0 3 2 5 5 5z"/>',
    co2: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 1 0 6 16.8"/><path d="M8 19h.01M12 21h.01M16 19h.01"/>',
    reciclar: '<path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L7.2 9.6M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.2-2.1M14 16l-3 3 3 3M8.3 13.6L7.2 9.6l-3.9 1.1M9.3 5.3l1.1-1.9a1.8 1.8 0 0 1 3.1 0l3.9 6.8M13.4 9.3l3.9 1.1 1.1-4"/>',
    cadeado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    mapa: '<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4zM8 2v16M16 6v16"/>',
    trocar: '<path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>'
  };
  const icon = (name, attrs = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${attrs}>${P[name] || P.info}</svg>`;

  const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const download = (name, text, type = "text/csv;charset=utf-8") => {
    const blob = new Blob(["﻿" + text], { type }); const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  const toCSV = (rows, cols) => [cols.map(c => c.label).join(";"), ...rows.map(r => cols.map(c => { const v = c.get(r); return typeof v === "number" ? String(v).replace(".", ",") : '"' + String(v ?? "").replace(/"/g, '""') + '"'; }).join(";"))].join("\n");

  Object.assign(M, { $, $$, esc, slug, uid, pad, iso, parseISO, addDays, dayDiff, TODAY, toMin, fromMin, inWindow, DIAS, MESES, mesLabel, mesCurto, addMes, fmtBR, fmtDM, fmtDateTime, relTime, nf0, nf1, nf2, brl, brl0, kg, kgOrT, pct, sum, groupBy, parseNum, rng, icon, debounce, cssv, download, toCSV });
})(window.M);

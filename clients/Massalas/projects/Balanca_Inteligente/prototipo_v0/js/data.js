/* Dados de demonstração — TODOS FICTÍCIOS.
   Cadastros (seed) ficam no armazenamento local e podem ser editados.
   Pesagens, refeições, cardápio, compras, coletas e faturas passadas são gerados
   de forma determinística a partir dos cadastros; só as alterações do usuário são gravadas. */
"use strict";
(function (M) {
  const { rng, addDays, parseISO, TODAY, toMin, fromMin, pad, iso } = M;

  /* ---------- domínio ---------- */
  const TIPOS = [
    { id: "preparo", nome: "Pré-preparo", desc: "cascas, aparas e limpeza de insumos", cor: "--chart-1" },
    { id: "limpa", nome: "Sobra limpa", desc: "ficou na panela, não foi servida", cor: "--chart-2" },
    { id: "suja", nome: "Sobra suja", desc: "foi ao balcão e não foi consumida", cor: "--chart-3" },
    { id: "resto", nome: "Resto-ingesta", desc: "restos dos pratos", cor: "--chart-4" },
  ];
  const MODULOS = {
    "1": { id: "1", nome: "Módulo 1", titulo: "Resíduo geral", desc: "Pesa todo o resíduo junto, sem separar tipos.",
      cats: [{ id: "geral", nome: "Resíduo geral", desc: "todo o resíduo orgânico", cor: "--chart-1" }] },
    "2": { id: "2", nome: "Módulo 2", titulo: "Pré × pós-preparo", desc: "Separa o que sai antes do preparo do que sobra depois dele.",
      cats: [{ id: "pre", nome: "Pré-preparo", desc: "cascas, aparas e limpeza de insumos", cor: "--chart-1" },
             { id: "pos", nome: "Pós-preparo", desc: "sobras de panela, balcão e pratos", cor: "--chart-2" }] },
    "N": { id: "N", nome: "Módulo N", titulo: "Por etapa", desc: "Separa pré-preparo, sobra limpa, sobra suja e resto-ingesta.", cats: TIPOS },
  };
  const CAT = Object.fromEntries(Object.values(MODULOS).flatMap(m => m.cats).map(c => [c.id, c]));
  const N2 = { preparo: "pre", limpa: "pos", suja: "pos", resto: "pos" };
  const SEGMENTOS = ["Cozinhas e refeitórios industriais", "Hospitais, escolas, presídios e universidades", "Empresas de alimentação corporativa e facilities", "Shoppings, polos gastronômicos e food services", "Indústrias alimentícias"];
  const ETAPAS_MGR = ["Diagnóstico", "Implantação", "Coleta", "Destinação", "Tratamento", "Relatórios"];

  const T_STD = [
    { id: "cafe", nome: "Café da manhã", inicio: "05:30", fim: "08:30" },
    { id: "almoco", nome: "Almoço", inicio: "10:45", fim: "14:00" },
    { id: "jantar", nome: "Jantar", inicio: "17:30", fim: "20:30" },
  ];
  const T_HOSP = [...T_STD, { id: "ceia", nome: "Ceia", inicio: "22:00", fim: "23:30" }];
  const T_SHOP = [{ id: "almoco", nome: "Almoço", inicio: "11:00", fim: "15:30" }, { id: "jantar", nome: "Jantar", inicio: "18:00", fim: "22:00" }];

  /* ---------- cadastros iniciais ---------- */
  function seed() {
    const empresas = [
      { id: "emp-horizonte", nome: "Metalúrgica Horizonte", cnpj: "11.111.111/0001-11", segmento: SEGMENTOS[0], cidade: "Betim – MG", modulo: "N", status: "ativa", responsavel: "Carla Menezes",
        contrato: { precoKg: 0.95, inicio: addDays(TODAY, -400), cobranca: "balanca" }, metaG: 140, implantacao: { etapa: 5, inicio: addDays(TODAY, -420), treinamentos: 6 } },
      { id: "emp-valeverde", nome: "Hospital Vale Verde", cnpj: "22.222.222/0001-22", segmento: SEGMENTOS[1], cidade: "Belo Horizonte – MG", modulo: "2", status: "ativa", responsavel: "Marcos Prado",
        contrato: { precoKg: 1.05, inicio: addDays(TODAY, -300), cobranca: "coleta" }, metaG: 160, implantacao: { etapa: 5, inicio: addDays(TODAY, -320), treinamentos: 4 } },
      { id: "emp-sabor", nome: "Sabor Coletivo Alimentação", cnpj: "33.333.333/0001-33", segmento: SEGMENTOS[2], cidade: "Contagem – MG", modulo: "2", status: "ativa", responsavel: "Juliana Castro",
        contrato: { precoKg: 0.9, inicio: addDays(TODAY, -200), cobranca: "balanca" }, metaG: 150, implantacao: { etapa: 5, inicio: addDays(TODAY, -215), treinamentos: 3 } },
      { id: "emp-serra", nome: "Shopping Serra Azul", cnpj: "44.444.444/0001-44", segmento: SEGMENTOS[3], cidade: "Nova Lima – MG", modulo: "1", status: "ativa", responsavel: "Paulo Antunes",
        contrato: { precoKg: 1.1, inicio: addDays(TODAY, -150), cobranca: "coleta" }, metaG: null, implantacao: { etapa: 5, inicio: addDays(TODAY, -160), treinamentos: 2 } },
      { id: "emp-mantiqueira", nome: "Laticínios Mantiqueira", cnpj: "55.555.555/0001-55", segmento: SEGMENTOS[4], cidade: "Santos Dumont – MG", modulo: "1", status: "implantacao", responsavel: "Renata Duarte",
        contrato: { precoKg: 0.98, inicio: addDays(TODAY, -20), cobranca: "balanca" }, metaG: null, implantacao: { etapa: 1, inicio: addDays(TODAY, -20), treinamentos: 1 } },
    ];
    const unidades = [
      { id: "uni-betim", empresaId: "emp-horizonte", nome: "Planta Betim", cidade: "Betim – MG" },
      { id: "uni-contagem", empresaId: "emp-horizonte", nome: "Planta Contagem", cidade: "Contagem – MG" },
      { id: "uni-vv", empresaId: "emp-valeverde", nome: "Sede Funcionários", cidade: "Belo Horizonte – MG" },
      { id: "uni-sab-a", empresaId: "emp-sabor", nome: "Contrato Cliente Alfa", cidade: "Contagem – MG" },
      { id: "uni-sab-b", empresaId: "emp-sabor", nome: "Contrato Cliente Beta", cidade: "Sete Lagoas – MG" },
      { id: "uni-serra", empresaId: "emp-serra", nome: "Shopping Serra Azul", cidade: "Nova Lima – MG" },
      { id: "uni-mant", empresaId: "emp-mantiqueira", nome: "Fábrica Santos Dumont", cidade: "Santos Dumont – MG" },
    ];
    const refeitorios = [
      { id: "ref-betim-central", unidadeId: "uni-betim", nome: "Refeitório Central", turnos: T_STD, base: { cafe: 210, almoco: 690, jantar: 280 }, fechaDom: false },
      { id: "ref-betim-f2", unidadeId: "uni-betim", nome: "Refeitório Fábrica 2", turnos: T_STD, base: { cafe: 90, almoco: 360, jantar: 140 }, fechaDom: true },
      { id: "ref-contagem", unidadeId: "uni-contagem", nome: "Refeitório Contagem", turnos: T_STD, base: { cafe: 120, almoco: 420, jantar: 160 }, fechaDom: true },
      { id: "ref-vv-colab", unidadeId: "uni-vv", nome: "Refeitório Colaboradores", turnos: T_HOSP, base: { cafe: 160, almoco: 420, jantar: 220, ceia: 70 }, fechaDom: false },
      { id: "ref-sab-a", unidadeId: "uni-sab-a", nome: "Restaurante Alfa", turnos: T_STD, base: { cafe: 80, almoco: 520, jantar: 120 }, fechaDom: true },
      { id: "ref-sab-b", unidadeId: "uni-sab-b", nome: "Restaurante Beta", turnos: T_STD, base: { cafe: 60, almoco: 310, jantar: 90 }, fechaDom: true },
      { id: "ref-serra", unidadeId: "uni-serra", nome: "Praça de Alimentação", turnos: T_SHOP, base: { almoco: 1400, jantar: 900 }, fechaDom: false },
      { id: "ref-mant", unidadeId: "uni-mant", nome: "Refeitório Fábrica", turnos: T_STD, base: { cafe: 70, almoco: 240, jantar: 60 }, fechaDom: true, inicioDados: addDays(TODAY, -6) },
    ];
    const lixeiras = [];
    let n = 0;
    const num = () => "L" + pad(++n);
    const mod = r => empresas.find(e => e.id === unidades.find(u => u.id === r.unidadeId).empresaId).modulo;
    for (const r of refeitorios) {
      const k = r.id.replace("ref-", "").toUpperCase();
      const m = mod(r);
      const base = (sfx, nome, local, extra) => ({ id: `lx-${r.id}-${sfx}`, refeitorioId: r.id, numero: num(), nome, local, dispositivo: `MSL-${k}-${pad(lixeiras.filter(l => l.refeitorioId === r.id).length + 1)}`, status: "online", bateria: 60 + Math.round((n * 37) % 40), ...extra });
      if (m === "1") {
        lixeiras.push(base("coz", "Cozinha", "Cozinha", { m2: { modo: "mista", regras: [] }, n: { modo: "unico", padrao: "preparo", regras: [] } }));
        lixeiras.push(base("sal", "Devolução de bandejas", "Salão – saída", { m2: { modo: "pos", regras: [] }, n: { modo: "unico", padrao: "resto", regras: [] } }));
      } else if (m === "2") {
        lixeiras.push(base("prep", "Bancada de pré-preparo", "Cozinha", { m2: { modo: "pre", regras: [] } }));
        lixeiras.push(base("mista", "Cozinha – cocção", "Cozinha", { m2: { modo: "mista", regras: [
          { inicio: "04:00", fim: "06:00", cat: "pre" }, { inicio: "08:30", fim: "10:00", cat: "pos" },
          { inicio: "14:00", fim: "16:30", cat: "pos" }, { inicio: "20:30", fim: "23:00", cat: "pos" }] } }));
        lixeiras.push(base("sal", "Devolução de bandejas", "Salão – saída", { m2: { modo: "pos", regras: [] } }));
      } else {
        lixeiras.push(base("prep", "Bancada de pré-preparo", "Cozinha", { n: { modo: "unico", padrao: "preparo", regras: [] } }));
        lixeiras.push(base("pan", "Retorno de panelas", "Cozinha – cocção", { n: { modo: "multi", tipos: ["limpa", "preparo"], regras: [
          { inicio: "08:30", fim: "10:00", tipo: "limpa" }, { inicio: "14:00", fim: "16:00", tipo: "limpa" }, { inicio: "20:30", fim: "22:30", tipo: "limpa" },
          { inicio: "16:00", fim: "17:30", tipo: "preparo" }] } }));
        lixeiras.push(base("bal", "Balcão de distribuição", "Salão – rampa", { n: { modo: "unico", padrao: "suja", regras: [] } }));
        lixeiras.push(base("dev", "Devolução de bandejas", "Salão – saída", { n: { modo: "unico", padrao: "resto", regras: [] } }));
      }
    }
    // estados de dispositivo para demonstrar alertas
    const lxOff = lixeiras.find(l => l.id === "lx-ref-betim-f2-bal"); if (lxOff) { lxOff.status = "offline"; lxOff.offlineDesde = addDays(TODAY, -2); }
    const lxBat = lixeiras.find(l => l.id === "lx-ref-sab-b-prep"); if (lxBat) lxBat.bateria = 12;
    const lxMan = lixeiras.find(l => l.id === "lx-ref-mant-sal"); if (lxMan) lxMan.status = "instalacao";

    const usuarios = [
      { id: "u-ana", nome: "Ana Ribeiro", email: "ana.ribeiro@massalas.exemplo", perfil: "admin", empresaId: null, status: "ativo", demo: true },
      { id: "u-bruno", nome: "Bruno Teixeira", email: "bruno.teixeira@massalas.exemplo", perfil: "operacao", empresaId: null, status: "ativo", demo: true },
      { id: "u-carla", nome: "Carla Menezes", email: "carla.menezes@horizonte.exemplo", perfil: "gestor_esg", empresaId: "emp-horizonte", status: "ativo", demo: true },
      { id: "u-rafael", nome: "Rafael Souza", email: "rafael.souza@horizonte.exemplo", perfil: "gestor_ref", empresaId: "emp-horizonte", refeitorios: ["ref-betim-central", "ref-betim-f2"], status: "ativo", demo: true },
      { id: "u-fernanda", nome: "Fernanda Lima", email: "fernanda.lima@horizonte.exemplo", perfil: "consulta", empresaId: "emp-horizonte", status: "ativo", demo: true },
      { id: "u-lucas", nome: "Lucas Andrade", email: "lucas.andrade@massalas.exemplo", perfil: "operacao", empresaId: null, status: "ativo" },
      { id: "u-marcos", nome: "Marcos Prado", email: "marcos.prado@valeverde.exemplo", perfil: "gestor_esg", empresaId: "emp-valeverde", status: "ativo" },
      { id: "u-tania", nome: "Tânia Moreira", email: "tania.moreira@valeverde.exemplo", perfil: "gestor_ref", empresaId: "emp-valeverde", refeitorios: ["ref-vv-colab"], status: "ativo" },
      { id: "u-juliana", nome: "Juliana Castro", email: "juliana.castro@sabor.exemplo", perfil: "gestor_esg", empresaId: "emp-sabor", status: "ativo" },
      { id: "u-paulo", nome: "Paulo Antunes", email: "paulo.antunes@serraazul.exemplo", perfil: "gestor_ref", empresaId: "emp-serra", refeitorios: ["ref-serra"], status: "ativo" },
      { id: "u-renata", nome: "Renata Duarte", email: "renata.duarte@mantiqueira.exemplo", perfil: "gestor_esg", empresaId: "emp-mantiqueira", status: "convite" },
      { id: "u-otavio", nome: "Otávio Reis", email: "otavio.reis@horizonte.exemplo", perfil: "consulta", empresaId: "emp-horizonte", status: "inativo" },
    ];
    const config = {
      custoPadraoKg: 12,
      pct2: { pos: 25 },
      pctN: { preparo: 0, limpa: 30, suja: 40, resto: 50 },
      fatorEmissao: 0.5,          // kg CO2e evitado por kg desviado do aterro — VALOR DEMONSTRATIVO (H-03)
      rendimentoComposto: 0.3,    // kg de composto por kg de orgânico — VALOR DEMONSTRATIVO (H-09)
      toleranciaColeta: 5,        // % de diferença aceitável entre balança e coleta
      sessaoHoras: 8,
    };
    const custos = {}; // por empresa: { basico: {refId: valor}, pct2, pctN }
    return { versao: 3, empresas, unidades, refeitorios, lixeiras, usuarios, config, custos,
      ajustes: {}, pesagensManuais: [], refeicoesEdit: {}, cardapioLotes: [], comprasLotes: [],
      coletasEdit: {}, coletasNovas: [], faturasStatus: {}, notifLidas: [], auditoria: [], prefs: {} };
  }

  /* ---------- geradores (derivados, não gravados) ---------- */
  const PROT = [["Frango grelhado", .9], ["Carne de panela", 1], ["Peixe ao molho", 1.45], ["Strogonoff de frango", .85], ["Bife acebolado", .95], ["Linguiça assada", 1.1], ["Omelete de legumes", 1.25], ["Feijoada", 1.2], ["Escondidinho", .9]];
  const GUAR = [["Purê de batata", .9], ["Abobrinha refogada", 1.35], ["Farofa de cenoura", 1], ["Macarrão alho e óleo", .9], ["Couve refogada", 1.3], ["Polenta frita", .85], ["Quiabo refogado", 1.5]];
  const SAL = [["Alface e tomate", 1.1], ["Beterraba ralada", 1.3], ["Repolho roxo", 1.2], ["Grão-de-bico", 1.15], ["Pepino com cebola", 1.05]];
  const SOB = [["Fruta da estação", .9], ["Pudim", .95], ["Gelatina", 1.05], ["Doce de abóbora", 1.2]];
  const CAFE = [["Pão francês com manteiga", 1], ["Café com leite", .9], ["Mamão", 1.2], ["Bolo de fubá", 1], ["Ovos mexidos", 1.1], ["Cuscuz", 1.15], ["Banana", .95]];
  const CEIA = [["Sopa de legumes", 1.1], ["Chá e torradas", .9], ["Canja", 1]];
  const BASE_G = { cafe: { preparo: 22, limpa: 12, suja: 10, resto: 18 }, almoco: { preparo: 68, limpa: 30, suja: 27, resto: 42 }, jantar: { preparo: 52, limpa: 34, suja: 24, resto: 38 }, ceia: { preparo: 10, limpa: 14, suja: 6, resto: 12 } };
  const DIAS_HIST = 120;

  /* janelas de descarte por tipo e turno */
  function janelas(t) {
    const ini = toMin(t.inicio), fim = toMin(t.fim);
    return {
      preparo: [Math.max(0, ini - 150), ini - 10],
      limpa: [fim + 5, fim + 75],
      suja: [ini, fim],
      resto: [ini + 20, fim],
    };
  }
  /* destino físico de cada tipo, conforme o módulo e as lixeiras do refeitório */
  function destino(ref, lixs, modulo, tipo) {
    const by = sfx => lixs.find(l => l.id.endsWith("-" + sfx));
    if (modulo === "1") return tipo === "resto" ? by("sal") : by("coz");
    if (modulo === "2") return tipo === "preparo" ? by("prep") : tipo === "limpa" ? by("mista") : by("sal");
    return { preparo: by("prep"), limpa: by("pan"), suja: by("bal"), resto: by("dev") }[tipo];
  }

  /* gera pesagens, refeições e cardápio de um refeitório */
  function gerarRefeitorio(db, ref) {
    if (!ref || ref.semDemo) return { eventos: [], refeicoes: [], cardapio: [] };
    const uni = db.unidades.find(u => u.id === ref.unidadeId);
    const emp = db.empresas.find(e => e.id === uni?.empresaId);
    const lixs = db.lixeiras.filter(l => l.refeitorioId === ref.id);
    const R = rng(ref.id.split("").reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7));
    const between = (a, b) => a + (b - a) * R();
    const pick = a => a[Math.floor(R() * a.length)];
    const eventos = [], refeicoes = [], cardapio = [];
    const start = ref.inicioDados && ref.inicioDados > addDays(TODAY, -DIAS_HIST) ? ref.inicioDados : addDays(TODAY, -DIAS_HIST);
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const end = addDays(TODAY, 14);
    const base = ref.base || {};
    for (let d = start; d <= end; d = addDays(d, 1)) {
      const wd = parseISO(d).getDay();
      if (ref.fechaDom && wd === 0) continue;
      const wk = wd === 6 ? .5 : wd === 0 ? .3 : 1;
      for (const t of ref.turnos) {
        let itens;
        if (t.id === "cafe") itens = [pick(CAFE), pick(CAFE), pick(CAFE)].filter((v, i, a) => a.indexOf(v) === i);
        else if (t.id === "ceia") itens = [pick(CEIA)];
        else itens = [["Arroz branco", 1], ["Feijão carioca", 1], pick(PROT), pick(GUAR), pick(SAL), pick(SOB)];
        for (const it of itens) cardapio.push({ data: d, turno: t.id, prato: it[0] });
        if (d > TODAY || (d === TODAY && toMin(t.inicio) > nowMin)) continue;
        const pessoas = Math.round((base[t.id] || 100) * wk * between(.9, 1.08));
        refeicoes.push({ data: d, turno: t.id, pessoas });
        const f = itens.reduce((s, i) => s + i[1], 0) / itens.length;
        const age = M.dayDiff(d, TODAY);
        const melhora = age < 40 ? 1 - .15 * (1 - age / 40) : 1;
        const g = BASE_G[t.id] || BASE_G.almoco;
        const kgOf = (gr, mult) => gr * pessoas / 1000 * mult * between(.78, 1.22);
        const qtd = {
          preparo: kgOf(g.preparo, (itens.length > 4 ? (itens[3][1] + itens[4][1]) / 2 : 1)),
          limpa: kgOf(g.limpa, f * f * melhora),
          suja: kgOf(g.suja, f * melhora),
          resto: kgOf(g.resto, f * f * melhora * (wd === 5 ? 1.12 : 1)),
        };
        const jan = janelas(t);
        for (const tipo of Object.keys(qtd)) {
          const lx = destino(ref, lixs, emp?.modulo || "1", tipo); if (!lx) continue;
          let left = qtd[tipo]; const bag = tipo === "resto" ? 8 : 6;
          while (left > .3) {
            const p = Math.min(left, between(bag * .5, bag * 1.3)); left -= p;
            const m = Math.floor(between(jan[tipo][0], jan[tipo][1]));
            if (d === TODAY && m > nowMin) continue;
            eventos.push({ lx: lx.id, ref: ref.id, d, t: fromMin(Math.max(0, m)), kg: +p.toFixed(2) });
          }
        }
        // descarte fora das janelas cadastradas (gera "a classificar" em lixeiras mistas)
        if ((t.id === "almoco" || t.id === "jantar") && R() < .3) {
          const lx = emp?.modulo === "2" ? lixs.find(l => l.id.endsWith("-mista")) : lixs.find(l => l.id.endsWith("-pan"));
          if (lx) { const m = Math.floor(between(toMin(t.inicio) + 30, toMin(t.fim) - 15)); if (!(d === TODAY && m > nowMin)) eventos.push({ lx: lx.id, ref: ref.id, d, t: fromMin(m), kg: +between(1.5, 5).toFixed(2) }); }
        }
      }
    }
    // eventos ficam em ordem cronológica e recebem chave estável
    eventos.sort((a, b) => a.d.localeCompare(b.d) || a.t.localeCompare(b.t));
    eventos.forEach((e, i) => e.key = ref.id + "#" + e.d + "#" + i);
    return { eventos, refeicoes, cardapio };
  }

  /* compras semanais de um refeitório */
  function gerarCompras(ref) {
    if (!ref || ref.semDemo) return { id: "cmp-auto-" + ref?.id, refeitorioId: ref?.id, nome: "Sem compras importadas", criadoEm: TODAY, linhas: [], auto: true };
    const R = rng(ref.id.length * 977 + 13);
    const between = (a, b) => a + (b - a) * R();
    const ITENS = { "Hortifruti": [["Batata", 4.2, 3], ["Cebola", 3.8, 2], ["Tomate", 6.5, 2], ["Alface", 9, 1], ["Cenoura", 4, 1.5], ["Mamão", 6, 1], ["Banana", 5.2, 1.2]],
      "Proteína": [["Peito de frango", 17.9, 3], ["Acém", 36.9, 2], ["Filé de tilápia", 42, .8], ["Linguiça", 22, 1], ["Ovos", 14, 1.2]],
      "Grãos e massas": [["Arroz agulhinha", 5.6, 3], ["Feijão carioca", 8.4, 1.6], ["Macarrão", 7.5, .8]],
      "Laticínios": [["Leite integral", 5.4, 2], ["Manteiga", 48, .15]], "Padaria": [["Pão francês", 14, 1]] };
    const PER = { "Hortifruti": .22, "Proteína": .14, "Grãos e massas": .12, "Laticínios": .04, "Padaria": .05 };
    const meals = Object.values(ref.base || {}).reduce((a, b) => a + b, 0) * (ref.fechaDom ? 5.6 : 5.9);
    const linhas = [];
    const start = ref.inicioDados || addDays(TODAY, -DIAS_HIST);
    for (let d = start; d <= TODAY; d = addDays(d, 7)) {
      for (const [cat, items] of Object.entries(ITENS)) {
        const wsum = items.reduce((s, i) => s + i[2], 0);
        for (const [nome, preco, w] of items) {
          const kg = +(meals * PER[cat] * w / wsum * between(.9, 1.1)).toFixed(1);
          linhas.push({ data: d, item: nome, categoria: cat, kg, valor: +(kg * preco * between(.95, 1.08)).toFixed(2) });
        }
      }
    }
    return { id: "cmp-auto-" + ref.id, refeitorioId: ref.id, nome: "Compras importadas do ERP (exemplo)", criadoEm: start, linhas, auto: true };
  }

  Object.assign(M, { TIPOS, MODULOS, CAT, N2, SEGMENTOS, ETAPAS_MGR, DIAS_HIST, seed, gerarRefeitorio, gerarCompras });
})(window.M);

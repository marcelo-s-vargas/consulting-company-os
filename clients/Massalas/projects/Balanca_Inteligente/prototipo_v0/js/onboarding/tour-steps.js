/* Conteúdo do onboarding — configuração, sem lógica de interface.
   Campos de cada etapa:
     id        identificador único          page   página (ver PAGES)
     target    seletor ou lista de seletores (o primeiro visível vence)
     title     título curto                 text   o que é e para que serve
     how       como interagir (opcional)    note   atenção importante (opcional)
     try       ação recomendada (opcional)  tipo   pagina|navegacao|kpi|grafico|tabela|filtro|acao|formulario
     roles     perfis permitidos (omitido = todos)
     perm      ação exigida (M.auth.can)    when   condição (c) => boolean
     order     ordem na página              versao versão do conteúdo
   Textos podem ser funções (c) => string, para variar por perfil, empresa ou módulo.
   c = { perfil, massalas, todos, modulo, emp, can(acao), canRoute(rota) } */
"use strict";
(function (M) {
  const V = "1.0.0";
  const CLIENTE = ["gestor_esg", "gestor_ref", "consulta"];
  const MASSALAS = ["admin", "operacao"];
  const modNome = c => c.modulo ? M.MODULOS[c.modulo].nome : "";

  const PAGES = {
    shell: "Navegação geral", "painel-carteira": "Painel da carteira", painel: "Painel", "escolher-cliente": "Escolha de cliente",
    desperdicio: "Desperdício", pesagens: "Pesagens", lixeiras: "Lixeiras", coletas: "Coletas",
    faturas: "Faturas", refeicoes: "Refeições servidas", cardapio: "Cardápio", compras: "Compras", custos: "Custos do descarte",
    empresas: "Empresas", "empresas-detalhe": "Detalhe da empresa", usuarios: "Usuários e perfis", auditoria: "Auditoria",
    configuracoes: "Configurações", ajuda: "Ajuda",
  };
  /* rota da plataforma que abre cada página do tour (para links de "próximas áreas") */
  const ROUTE_OF = { "painel-carteira": "painel", "empresas-detalhe": "empresas", "escolher-cliente": null, shell: null };

  const S = [];
  const add = (page, steps) => steps.forEach((s, i) => S.push({ versao: V, order: i + 1, tipo: "pagina", ...s, page }));

  /* ---------- navegação geral (antes do primeiro painel) ---------- */
  add("shell", [
    { id: "shell-menu", target: ["[data-tour='menu']", "#navToggle"], tipo: "navegacao", title: "Menu principal",
      text: c => `As áreas estão agrupadas em Visão geral, Operação${c.canRoute("refeicoes") ? ", Dados do refeitório" : ""}${c.canRoute("empresas") || c.canRoute("usuarios") ? " e Administração" : ""}. Só aparecem as áreas liberadas para o seu perfil.`,
      how: "Clique em um item para abrir a área. No celular, o menu fica no botão ☰. Números em laranja indicam pendências, como pesagens a classificar.",
      note: "Com o tour ativo, você pode trocar de menu quando quiser: a explicação acompanha a nova tela." },
    { id: "shell-contexto", target: "[data-tour='contexto']", tipo: "filtro", title: c => c.massalas ? "Cliente e refeitório ativos" : "Sua empresa e seus refeitórios",
      text: c => c.massalas ? "Define de qual cliente são os dados exibidos. “Todos os clientes” mostra a carteira; ao escolher um cliente, todas as telas passam a mostrar só os dados dele." : `Os dados exibidos são de ${c.emp ? c.emp.nome : "sua empresa"}. Com mais de um refeitório, você pode olhar todos juntos ou um de cada vez.`,
      how: "Clique no seletor e escolha a opção. A escolha fica salva para o próximo acesso.",
      note: c => c.massalas ? "Algumas telas, como Pesagens e Lixeiras, exigem um cliente escolhido." : null },
    { id: "shell-notif", target: "#notifBtn", tipo: "acao", title: "Alertas",
      text: c => `Reúne o que exige atenção: lixeiras sem comunicação ou com bateria baixa, pesagens a classificar e desperdício acima da meta${c.massalas ? ", além de coletas com diferença de peso e faturas a fechar" : ""}.`,
      how: "Abra o sino, use “Ver” para ir direto à tela do problema ou marque como lido." },
    { id: "shell-ajuda", target: "#helpBtn", tipo: "acao", title: "Ajuda a qualquer momento",
      text: "Este botão explica a tela em que você está, mostra os indicadores, retoma ou reinicia este tour e abre a central de ajuda.",
      how: "Use mesmo com o tour desligado. Ele só mostra o que o seu perfil pode usar." },
    { id: "shell-usuario", target: "#userBtn", tipo: "acao", title: "Seu perfil",
      text: "Mostra quem está conectado e com qual perfil. Aqui você acessa preferências, como tema claro ou escuro, e sai da plataforma." },
  ]);

  /* ---------- painel da carteira (Massalas, todos os clientes) ---------- */
  add("painel-carteira", [
    { id: "carteira-visao", target: "#content .page-head", roles: MASSALAS, title: "Carteira de clientes",
      text: "Visão da Massalas sobre todos os clientes nos últimos 30 dias, comparados aos 30 dias anteriores. Serve para saber onde a operação e o faturamento precisam de atenção.",
      how: "Para ver os detalhes de um cliente, escolha-o no seletor “Cliente” ou clique na linha dele na tabela." },
    { id: "carteira-kpis", target: "#content .grid.g-4", tipo: "kpi", roles: MASSALAS, title: "Indicadores da carteira",
      text: "Peso coletado, clientes ativos, faturamento parcial do mês com projeção e lixeiras em operação. A seta compara com os 30 dias anteriores.",
      how: "O ⓘ de cada cartão explica a fórmula e de onde vem o dado." },
    { id: "carteira-grafico", target: "#chCli", tipo: "grafico", roles: MASSALAS, title: "Resíduo por cliente e por dia",
      text: "Cada barra é um dia; as cores separam os clientes. Ajuda a ver queda de volume, dias sem pesagem ou um cliente crescendo.",
      how: "Passe o mouse ou use Tab sobre as barras para ver os valores do dia." },
    { id: "carteira-atencao", target: "[data-tour='atencao']", tipo: "acao", roles: MASSALAS, title: "O que exige atenção",
      text: "Pendências de todos os clientes em ordem de gravidade: dispositivos sem comunicação primeiro, depois coletas divergentes, pesagens a classificar e faturas a fechar.",
      try: "Clique em “Resolver” para abrir a tela certa já no cliente correto." },
    { id: "carteira-tabela", target: "#tbCli", tipo: "tabela", roles: MASSALAS, title: "Clientes",
      text: "Peso de 30 dias, desperdício por refeição em relação à meta, fatura do mês e número de alertas de cada cliente.",
      how: "Clique no cabeçalho para ordenar. Clique na linha, ou use Enter, para abrir o painel do cliente." },
  ]);

  /* ---------- escolha de cliente ---------- */
  add("escolher-cliente", [
    { id: "escolher", target: "#content .grid.g-3", roles: MASSALAS, title: "Esta tela mostra um cliente por vez",
      text: "Pesagens, lixeiras e os dados do refeitório dependem do cadastro de um cliente específico (lixeiras, turnos e módulo contratado).",
      how: "Escolha um cliente nos cartões ou no seletor do topo. A escolha vale para as próximas telas." },
  ]);

  /* ---------- painel do cliente ---------- */
  add("painel", [
    { id: "painel-visao", target: "#content .page-head", title: "Seu painel",
      text: c => `Resumo dos últimos 30 dias${c.emp ? " de " + c.emp.nome : ""}, comparado aos 30 dias anteriores. O selo verde indica o módulo contratado (${modNome(c)}), que define quantos tipos de resíduo são separados.`,
      how: "“Análise completa” abre filtros por período, turno e tipo." },
    { id: "painel-valor", target: "#content .kpi-hero", tipo: "kpi", title: "Valor do alimento desperdiçado",
      text: "Quanto dinheiro em comida foi para o lixo: cada quilo pesado × o custo por quilo do tipo de resíduo.",
      note: "É um custo informativo para decisão. Não altera o valor que a Massalas cobra pela coleta." },
    { id: "painel-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Indicadores do período",
      text: "Valor desperdiçado, peso descartado, desperdício por refeição (comparado à meta, quando existe) e custo por refeição — sempre totais do período, comparáveis entre si. O detalhamento por categoria (resto-ingesta, pós-preparo e as demais) fica em “Análise completa”, sem destacar uma categoria isoladamente aqui.",
      how: "▼ verde significa redução do desperdício; ▲ vermelho, aumento. O ⓘ explica cada cálculo." },
    { id: "painel-atencao", target: "[data-tour='atencao']", tipo: "acao", title: "O que exige atenção",
      text: "Problemas que afetam a confiabilidade dos números: lixeira sem comunicação, pesagens fora do painel, desperdício acima da meta.",
      try: "Use “Resolver” para ir direto à tela do problema." },
    { id: "painel-destaques", target: "[data-tour='destaques']", tipo: "kpi", title: "Destaques para decisão",
      text: "Leituras automáticas dos últimos 30 dias: o turno com mais desperdício por refeição, o tipo de sobra que mais custa e a distância até a meta.",
      note: "São pistas para investigar, não causas comprovadas." },
    { id: "painel-proximos", target: "[data-tour='proximos']", tipo: "acao", title: "Próximos passos",
      text: c => `Próxima coleta agendada${c.canRoute("faturas") ? ", valor parcial da fatura do mês" : ""}${c.canRoute("refeicoes") ? " e lembretes para informar refeições e cardápio, que são a base do cálculo por refeição" : ""}.` },
    { id: "painel-grafico", target: "#chDia", tipo: "grafico", title: "Desperdício por dia",
      text: c => c.modulo === "1" ? "Valor desperdiçado em cada dia dos últimos 30." : "Valor desperdiçado em cada dia, com cores por tipo de descarte. Dias mais baixos costumam ser sábados e domingos.",
      how: "Passe o mouse ou use Tab nas barras para ver os valores." },
    { id: "painel-tipo", target: "#blTipo", tipo: "grafico", title: c => c.todos ? "Distribuição" : "Onde está o custo",
      text: "Divide o valor por refeitório (quando há mais de um) ou por tipo de descarte, com o percentual, o peso e os gramas por refeição." },
  ]);

  /* ---------- desperdício ---------- */
  add("desperdicio", [
    { id: "desp-visao", target: "#content .page-head", title: "Análise de desperdício",
      text: "Aqui você investiga quando, onde e em que tipo de resíduo está o desperdício, com filtros e comparação com o período anterior de mesmo tamanho." },
    { id: "desp-filtros", target: "#content .filters", tipo: "filtro", title: "Filtros da análise",
      text: c => `Período, turnos${c.modulo !== "1" ? " e tipos de descarte" : ""}. Todos os cartões, gráficos e tabelas da página respeitam os filtros.`,
      how: "Use os atalhos (7 dias, 30 dias…) ou as datas. Clique num turno ou tipo para ligar e desligar; pelo menos um fica sempre ligado.",
      note: "Com um filtro de tipo ativo, a comparação com a meta deixa de valer, porque a meta considera o total." },
    { id: "desp-nc", target: "#content .alert.attention", tipo: "acao", title: "Pesagens fora dos números",
      text: "Pesagens de lixeiras mistas fora dos horários cadastrados ficam “a classificar” e não entram nos totais.",
      try: "Use “Classificar agora” para resolver na tela de Pesagens." },
    { id: "desp-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Indicadores filtrados",
      text: "Os mesmos indicadores do painel, agora no período e nos filtros escolhidos. O cartão principal mostra quanto do valor comprado foi desperdiçado." },
    { id: "desp-unidade", target: "#fUnid", tipo: "filtro", title: "R$ ou kg",
      text: "Alterna o gráfico diário entre valor em reais e peso. Use kg para falar com a operação e R$ para falar com a gestão." },
    { id: "desp-diario", target: "#chDaily", tipo: "grafico", title: "Desperdício por dia",
      text: "Barras empilhadas por tipo. Ajuda a encontrar picos e relacioná-los com o cardápio do dia.", how: "Passe o mouse ou use Tab para ver os valores de cada tipo." },
    { id: "desp-tipo", target: "#blTipo", tipo: "grafico", title: "Por tipo de descarte",
      text: "Participação de cada tipo no custo, com peso e gramas por refeição. Em “Como o valor é calculado” você vê o custo por kg usado em cada refeitório." },
    { id: "desp-turno", target: "#tbTurno", tipo: "tabela", title: "Por turno",
      text: "Refeições servidas, peso, gramas por refeição e custo de cada turno. O ✓ ou ! compara com a meta.", how: "Clique nos cabeçalhos para ordenar." },
    { id: "desp-tendencia", target: "#chTrend", tipo: "grafico", title: "Tendência semanal",
      text: "Gramas por refeição, semana a semana, por turno. A linha tracejada é a meta.", note: "Semanas incompletas, no início ou no fim do período, podem distorcer o ponto." },
    { id: "desp-calor", target: "#heat", tipo: "grafico", title: "Quando o descarte acontece",
      text: "Quanto mais escuro, mais quilos descartados naquele dia da semana e hora. Mostra os picos de pré-preparo de manhã e de devolução de bandejas nas refeições." },
    { id: "desp-cardapio", target: "#tbMenu", tipo: "tabela", title: "Pratos nos dias de mais desperdício",
      text: "Compara a média dos serviços em que o prato estava no cardápio com a média do turno. Valores positivos merecem investigação.",
      note: "Não é o desperdício do prato em si: a balança pesa o serviço inteiro. Com menos de 8 serviços, a média é pouco confiável." },
    { id: "desp-exportar", target: "#exp", tipo: "acao", perm: "relatorio.exportar", title: "Exportar",
      text: "Baixa um CSV com todas as pesagens filtradas, para análise em planilha. A exportação fica registrada na auditoria." },
  ]);


  /* ---------- pesagens ---------- */
  add("pesagens", [
    { id: "pes-visao", target: "#content .page-head", title: "Registro das balanças",
      text: c => `Cada vez que alguém joga resíduo numa lixeira com balança, a pesagem chega aqui com data, hora, lixeira e peso.${c.modulo === "1" ? " No Módulo 1 todo o resíduo entra como resíduo geral." : " O tipo vem do cadastro da lixeira e do horário."}` },
    { id: "pes-filtros", target: "#content .filters", tipo: "filtro", title: "Encontrar pesagens",
      text: "Filtre por refeitório, lixeira, período e situação.", how: "Em “Situação”, escolha “A classificar” para ver só o que está fora do painel. “Limpar filtros” volta ao padrão (ontem e hoje)." },
    { id: "pes-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Resumo da seleção",
      text: "Quantidade, peso e custo das pesagens filtradas, e quantos ajustes manuais foram feitos (cada um com autor e data)." },
    { id: "pes-tabela", target: "#tb", tipo: "tabela", title: "Pesagens", text: "Lista em ordem do mais recente. Abaixo do tipo aparece de onde veio a classificação: lixeira exclusiva, regra de horário, ajuste manual ou fora das regras." },
    { id: "pes-classificar", target: "select.cls", tipo: "acao", perm: "pesagem.classificar", when: c => c.modulo !== "1", title: "Classificar ou corrigir",
      text: "Escolha o tipo correto no seletor da linha. A pesagem passa a contar no painel na hora.",
      how: "Para várias pesagens “a classificar” de uma vez, marque as caixas da primeira coluna e use “Aplicar”. Para desfazer, escolha “Voltar ao automático”.",
      note: "Cada ajuste registra quem fez e quando, para manter os dados auditáveis." },
    { id: "pes-manual", target: "#novo", tipo: "acao", perm: "pesagem.registrar", title: "Pesagem manual",
      text: "Para contingência, quando uma balança está sem comunicação. O formulário mostra antes de salvar como a pesagem será classificada." },
    { id: "pes-exportar", target: "#exp", tipo: "acao", perm: "relatorio.exportar", title: "Exportar", text: "Baixa as pesagens filtradas em CSV, incluindo quem ajustou cada uma." },
  ]);

  /* ---------- lixeiras ---------- */
  add("lixeiras", [
    { id: "lix-visao", target: "#content .page-head", title: "Lixeiras com balança",
      text: c => `Cada lixeira é um dispositivo da Massalas com balança. ${c.modulo === "1" ? "No Módulo 1 ela só pesa." : c.modulo === "2" ? "No Módulo 2 ela é de pré-preparo, de pós-preparo ou mista." : "No Módulo N ela recebe um ou mais dos quatro tipos de descarte."}` },
    { id: "lix-aviso", target: "#content .alert.info", title: "Integração em definição",
      text: "O protocolo de comunicação da lixeira ainda está sendo especificado. Nesta versão, estado, bateria e leituras são simulados." },
    { id: "lix-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Saúde dos dispositivos",
      text: "Quantas lixeiras estão online, sem comunicação ou com bateria baixa.", note: "Lixeira sem comunicação significa pesagens perdidas: trate primeiro." },
    { id: "lix-tabela", target: "#tb", tipo: "tabela", title: "Lixeiras e regras",
      text: "Estado, bateria, última leitura e como cada lixeira classifica o resíduo. Faixas de horário mostram as regras das lixeiras mistas." },
    { id: "lix-editar", target: ["[data-edit]", "#nova"], tipo: "acao", perm: "lixeira.editar", title: "Cadastrar e editar",
      text: "Defina número, local, ID do dispositivo e regras. Ao salvar, todas as pesagens daquela lixeira são reclassificadas.",
      note: "Mudar uma regra altera o histórico exibido; a mudança fica na auditoria." },
    { id: "lix-teste", target: "[data-tour='teste']", tipo: "formulario", when: c => c.modulo !== "1", title: "Testar classificação",
      text: "Simula uma pesagem: escolha a lixeira e um horário e veja como ela seria classificada.",
      try: "Teste o horário do almoço numa lixeira mista para ver se cai em “a classificar”." },
  ]);

  /* ---------- coletas ---------- */
  add("coletas", [
    { id: "col-visao", target: "#content .page-head", title: "Coletas e destinação",
      text: "Coletas programadas pela frota da Massalas. O peso coletado é comparado com o peso registrado nas lixeiras." },
    { id: "col-filtros", target: "[data-tour='filtros']", tipo: "filtro", title: "Período e situação",
      text: "O período padrão mostra os últimos 30 dias e as próximas duas semanas. Filtre por situação (agendada, em rota, realizada, cancelada) e por unidade." },
    { id: "col-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Peso e conferência",
      text: "Peso coletado, diferença média entre coleta e balança, próxima coleta e bombonas recolhidas.",
      note: c => `Diferenças acima de ${M.db.config.toleranciaColeta}% podem indicar resíduo fora das lixeiras, água na bombona ou balança descalibrada.` },
    { id: "col-tabela", target: "#tb", tipo: "tabela", title: "Coletas",
      text: "Cada linha mostra o peso da balança no período, o peso coletado, a diferença e o certificado de destinação." },
    { id: "col-acoes", target: ["#agendar", "[data-reg]"], tipo: "acao", perm: "coleta.registrar", title: "Agendar e registrar",
      text: "“Agendar coleta” cria uma coleta futura. Em uma coleta agendada, “Registrar” informa o peso e as bombonas e gera o certificado.",
      note: "A integração com o aplicativo de rotas da frota ainda será avaliada; aqui o registro é manual." },
  ]);

  /* ---------- faturas ---------- */
  add("faturas", [
    { id: "fat-visao", target: "#content .page-head", title: c => c.massalas ? "Faturamento" : "Faturas da Massalas",
      text: "A fatura é o peso do mês × o preço por quilo do contrato. A base do peso (balança ou coleta) está no contrato de cada cliente.",
      note: c => c.massalas ? "Esta versão calcula a fatura; emissão de nota fiscal e cobrança ficam fora." : "Esta tela serve para conferência. Dúvidas sobre valores, com a Massalas." },
    { id: "fat-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Resumo",
      text: "Acumulado do mês em andamento, faturas aguardando fechamento, faturas enviadas e custo de destinação por refeição." },
    { id: "fat-filtro", target: "#fSt", tipo: "filtro", title: "Situação", text: "Em aberto (mês atual), aguardando fechamento (mês anterior) ou enviada." },
    { id: "fat-tabela", target: "#tb", tipo: "tabela", title: "Faturas",
      text: "Mês, peso cobrado, preço, valor e custo por refeição.", how: "Clique na linha, ou use Enter, para abrir o detalhe com o cálculo e a divisão por refeitório." },
    { id: "fat-fechar", target: "#tb", tipo: "acao", perm: "fatura.fechar", title: "Fechar e enviar",
      text: "No detalhe de uma fatura “aguardando fechamento” aparece o botão “Fechar e enviar ao cliente”. Depois de enviada, ela não pode ser editada.",
      note: "O envio é simulado nesta versão." },
  ]);

  /* ---------- dados do refeitório ---------- */
  add("refeicoes", [
    { id: "ref-visao", target: "#content .page-head", title: "Refeições servidas",
      text: "O número de refeições por turno é o divisor de todos os indicadores “por refeição”. Sem ele, o painel não consegue comparar dias e refeitórios." },
    { id: "ref-tabela", target: "#tb", tipo: "tabela", title: "Últimos 14 dias",
      text: "Refeições por turno, total e gramas por refeição de cada dia. O selo “falta” indica turno não informado.", how: "Clique num dia para carregá-lo no formulário ao lado." },
    { id: "ref-form", target: "[data-tour='form-refeicoes']", tipo: "formulario", perm: "dados.importar", title: "Informar o dia",
      text: "Digite as pessoas atendidas em cada turno e salve. Para várias datas, importe uma planilha com as colunas data, turno e pessoas.",
      note: "Datas futuras não são aceitas." },
  ]);
  add("cardapio", [
    { id: "card-visao", target: "#content .page-head", title: "Cardápio",
      text: "Com o cardápio cadastrado, a análise de desperdício mostra quais pratos aparecem nos dias de mais sobra e resto." },
    { id: "card-semana", target: "[data-tour='semana']", tipo: "tabela", title: "Semana por turno", text: "Pratos de cada dia e turno, com o número de refeições servidas.", how: "Use as setas para mudar de semana e “Esta semana” para voltar." },
    { id: "card-lancar", target: "#fc", tipo: "formulario", perm: "dados.importar", title: "Lançar um dia", text: "Escolha dia e turno e escreva um prato por linha. O lançamento substitui o cardápio daquele dia e turno." },
    { id: "card-importar", target: "#dzC", tipo: "acao", perm: "dados.importar", title: "Importar planilha",
      text: "Arraste um CSV ou Excel com data, turno e prato. Uma prévia mostra as linhas com erro antes de importar.", try: "Baixe o “Modelo CSV” para ver o formato." },
  ]);
  add("compras", [
    { id: "cmp-visao", target: "#content .page-head", title: "Compras e valores",
      text: "O valor das compras dividido pelos quilos comprados dá o custo médio por quilo, que transforma o desperdício pesado em reais." },
    { id: "cmp-kpis", target: "#content .grid.g-4", tipo: "kpi", title: "Custo médio", text: "O cartão em destaque mostra o custo por kg usado como custo básico, a menos que um valor manual tenha sido definido." },
    { id: "cmp-tabela", target: "#tb", tipo: "tabela", title: "Arquivos de compras", text: "Cada importação aparece como um arquivo, com peso, valor e custo por kg. Excluir um arquivo recalcula os custos." },
    { id: "cmp-importar", target: "#dzP", tipo: "acao", perm: "dados.importar", title: "Importar compras", text: "Colunas: data, item, categoria, peso_kg, valor_total. Aceita valores com vírgula (1.234,56)." },
  ]);
  add("custos", [
    { id: "cus-visao", target: "#content .page-head", title: "Custos do descarte",
      text: "Quanto vale cada quilo descartado. Estes valores só servem ao cálculo do desperdício no painel.", note: "Não alteram a fatura da Massalas." },
    { id: "cus-formula", target: "[data-tour='formula']", title: "Como o custo é formado",
      text: "Custo básico = média das compras (ou valor manual). Sobre ele, cada tipo de resíduo preparado recebe um acréscimo pelo trabalho, gás e energia já gastos." },
    { id: "cus-pct", target: "[data-tour='percentuais']", tipo: "formulario", when: c => c.modulo !== "1", title: "Acréscimos por tipo",
      text: c => c.modulo === "2" ? "Percentual a mais para o pós-preparo." : "Percentuais para sobra limpa, sobra suja e resto-ingesta.",
      how: c => c.can("custos.editar") ? "Altere o número: a tabela abaixo se recalcula na hora, mas só vale depois de “Salvar custos”." : "Seu perfil só consulta estes valores." },
    { id: "cus-tabela", target: "[data-tour='custo-ref']", tipo: "tabela", title: "Custo por refeitório",
      text: "Custo por kg de cada tipo em cada refeitório.", how: c => c.can("custos.editar") ? "Para substituir a média das compras, preencha o custo manual; em branco, volta a usar as compras." : null },
  ]);

  /* ---------- administração ---------- */
  add("empresas", [
    { id: "emp-visao", target: "#content .page-head", roles: MASSALAS, title: "Empresas",
      text: "Os clientes da Massalas, com a estrutura Empresa → Unidade → Refeitório → Lixeira, o contrato e o módulo contratado." },
    { id: "emp-filtros", target: "#content .filters", tipo: "filtro", roles: MASSALAS, title: "Busca e filtros", text: "Busque por nome, CNPJ ou cidade e filtre por segmento e situação." },
    { id: "emp-tabela", target: "#tb", tipo: "tabela", roles: MASSALAS, title: "Lista de empresas",
      text: "Segmento, módulo, estrutura cadastrada, preço do contrato e situação de cada empresa.", how: "Clique numa linha para abrir o detalhe." },
    { id: "emp-nova", target: "#nova", tipo: "acao", perm: "empresa.criar", title: "Nova empresa",
      text: "Cadastre razão social, CNPJ, segmento, módulo e contrato. Em seguida, a aba Estrutura orienta o cadastro de unidades e refeitórios." },
  ]);
  add("empresas-detalhe", [
    { id: "empd-visao", target: "#content .page-head", roles: MASSALAS, title: "Detalhe da empresa", text: "Tudo sobre um cliente: dados, estrutura, contrato, implantação e usuários." },
    { id: "empd-abas", target: "#content .tabs", tipo: "navegacao", roles: MASSALAS, title: "Abas",
      text: "Visão geral, Estrutura (unidades e refeitórios com turnos), Contrato e módulo, Implantação MGR® e Usuários.", how: "Clique ou use as setas ← → para trocar de aba." },
    { id: "empd-contexto", target: "#ativar", tipo: "acao", roles: MASSALAS, title: "Usar como contexto", text: "Torna esta empresa o cliente ativo em todas as telas, como escolher no seletor do topo." },
    { id: "empd-editar", target: "#editar", tipo: "acao", perm: "empresa.editar", title: "Editar",
      text: c => `Altere dados cadastrais e meta${c.can("contrato.editar") ? ", módulo e contrato" : ""}.`, note: "Trocar o módulo muda a classificação de todas as pesagens; revise as lixeiras depois." },
  ]);
  add("usuarios", [
    { id: "usr-visao", target: "#content .page-head", title: "Usuários e perfis",
      text: c => c.can("usuario.todos") ? "Usuários da Massalas e de todos os clientes." : "Usuários da sua empresa. Você controla quem acessa e com qual perfil." },
    { id: "usr-abas", target: "#content .tabs", tipo: "navegacao", title: "Lista e matriz", text: "A aba “Perfis e permissões” mostra exatamente o que cada perfil pode ver e fazer." },
    { id: "usr-tabela", target: "#tb", tipo: "tabela", title: "Usuários", text: "Perfil, empresa, último acesso e situação (ativo, convite enviado, inativo).",
      how: c => c.can("usuario.gerenciar") ? "O botão ⋯ de cada linha permite editar, reenviar o convite, enviar redefinição de senha e desativar." : null },
    { id: "usr-convidar", target: "#convidar", tipo: "acao", perm: "usuario.gerenciar", title: "Convidar usuário",
      text: "Informe nome, e-mail e perfil. Para gestor de refeitório, marque os refeitórios que ele pode ver.", note: "Ninguém pode desativar o próprio acesso." },
  ]);
  add("auditoria", [
    { id: "aud-visao", target: "#content .page-head", title: "Auditoria", text: "Registro de quem fez o quê e quando: logins, classificações, importações, cadastros, faturas e parâmetros." },
    { id: "aud-filtros", target: "#content .filters", tipo: "filtro", title: "Buscar registros", text: "Filtre por ação e entidade ou busque por usuário e detalhe." },
    { id: "aud-tabela", target: "#tb", tipo: "tabela", title: "Registros", text: "Do mais recente para o mais antigo.", note: "Nesta demonstração o registro fica no navegador. Em produção ficaria no servidor, sem possibilidade de edição." },
  ]);
  add("configuracoes", [
    { id: "cfg-abas", target: "#content .tabs", tipo: "navegacao", title: "Configurações",
      text: c => `Meu perfil (nome e senha), Preferências (tema e tour)${c.can("empresa.meta") && !c.massalas ? ", Empresa (meta de desperdício)" : ""}${c.can("config.global") ? " e Parâmetros globais (custos padrão, fatores ESG, tolerância e sessão)" : ""}.` },
  ]);
  add("ajuda", [
    { id: "ajd-tour", target: "[data-tour='tour-central']", tipo: "acao", title: "Central do tour",
      text: "Retome o tour, reveja a explicação de qualquer tela que você acessa e reative os convites." },
  ]);

  S.forEach(s => { if (!PAGES[s.page]) console.warn("tour: página desconhecida", s.page); });
  M.TOUR = { VERSION: V, PAGES, ROUTE_OF, STEPS: S, CLIENTE, MASSALAS };
})(window.M);

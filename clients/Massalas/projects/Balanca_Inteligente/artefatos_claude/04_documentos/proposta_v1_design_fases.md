# Massalas — proposta v1: design, navegação e fases

> Criado em 29/11/2026. Base: proposta Raro v3 (escopo), briefing do Anderson (alvo R$ 80–100 mil), levantamento do protótipo e identidade visual de massalas.com.br.

- Design System: https://claude.ai/artifact/GSyE266NBeSVUDBadsHeqo
- Canvas da proposta de design (telas, fases, C4): https://claude.ai/artifact/322wecZs1KufxPM2pfE7fg
- Versão para o cliente, sem fases nem horas: https://claude.ai/artifact/ECXd81PqczkBCprW76LkZU (local: artefatos_claude/05_versao_cliente_sem_horas)
- Versão integrada (30/11), sem horas: cabeçalho petróleo único e chave "Visão do cliente | Operação Massalas" no topo de toda tela, levando à tela correspondente do outro lado: https://claude.ai/artifact/ASXyChDbFzh6JW2p3sMVnb (local: artefatos_claude/06_versao_integrada)

## Identidade visual (massalas.com.br)
- Fonte: Sora (Google Fonts), títulos 700 com espaçamento negativo; destaque 300 em lima sobre escuro.
- Cores: petróleo #1F4242 (tinta e seções escuras), lima #BDF567 (acento/CTA), vinho #773F3F (cabeçalho), laranja #FF6F00 (etiquetas, faixa diagonal), laranja texto #C0521A.
- Raio 10px; pílulas 999px. Motivos: corte diagonal com faixa laranja, marcador lima em palavra-chave, cartões de indicador petróleo com número lima.
- Logo oficial não obtido em arquivo: pedir à Massalas.

## Nova navegação (resposta ao "não gostaram da navegação")
- Protótipo atual: 16 telas num menu lateral em 4 grupos técnicos, mesmo menu para todos, tour obrigatório, pendências espalhadas, telas de itens que não estão no escopo.
- Proposta: duas portas, cada uma abre na resposta.
  - **Portal do cliente** (cabeçalho vinho, 4 abas no topo): Resumo (duplo prejuízo + meta + o que lançar hoje) · Desperdício · Coletas e faturas (agenda das próximas coletas, peso coletado × balança, faturas) · Lançamentos (funciona no celular) · tela de pesagens a classificar.
  - **Operação Massalas** (cabeçalho petróleo, 6 abas): Hoje (fila única de pendências com ação) · Clientes (carteira → painel, estrutura e balanças, contrato, usuários) · Coletas (agenda da semana, recorrências, pedidos de coleta extra) · Balanças (status de todas + Pesagens: cada leitura, totais do período, registro manual) · Faturamento (lançar coleta, conferência 5%, fechar fatura) · Cadastros (acréscimos por tipo, parâmetros, equipe).
- Protótipo clicável (29/11): 19 telas no canvas (também em HTML navegável na pasta local, prototipo_html/ABRA-AQUI.html), todos os links e botões com ação no modo apresentação. A tela 00 lista o que está na v1 e o que fica fora; "pedido de coleta extra pelo cliente" leva a etiqueta A CONFIRMAR NA V1.
- Princípios: abre na resposta; pendência vira tarefa; cada lado com sua cor; só o que a v1 entrega aparece.

## Fases e esforço (v1, escopo fechado)
| Fase | Semanas | Horas | Entregas-chave | Aceite |
|---|---|---|---|---|
| 0 · Imersão e definição | 1–2 | 56 | Workshop, regras de cálculo, contrato de mensagem da balança, telas finais, estimativa de nuvem | Especificação assinada; balança de teste enviando para homologação |
| 1 · Fundação e balança | 2–5 | 104 | Nuvem homolog/prod, CI/CD, login e 5 perfis, multi-cliente, cadastros, API de pesagens HTTP/MQTT, deduplicação, alerta offline, simulador | Pesagem real aparece em < 1 min |
| 2 · Indicadores e portal | 5–9 | 152 | Classificação (módulos 1, 2, N) e fila, refeições/cardápio/custo (tela e planilha), motor de indicadores, Resumo, Desperdício, Lançamentos mobile, CSV | Indicadores batem com o exemplo do doc de escopo (450 comensais, 1.300 kg, R$ 3.800) |
| 3 · Operação e faturamento | 8–11 | 112 | Hoje, carteira, **agendamento de coletas** (calendário, recorrência, situação, aviso ao cliente), lançamento e conferência de coleta (5%), fatura mensal calculada e projeção | Fatura de um mês fechado confere com a planilha da Massalas |
| 4 · Piloto e implantação | 10–12 | 64 | Produção com 1 piloto e balança real, correções, treinamento, manual, 2 semanas de operação assistida | Sem defeito crítico aberto; garantia de 90 dias |
| **Total** | **12** | **488** | | |

Referência de preço (decisão comercial do usuário/Anderson): 488 h × R$ 200/h ≈ R$ 97,6 mil, dentro da faixa R$ 80–100 mil, perto do teto. Decisão de 29/11: o agendamento de coletas (+40 h) entrou na v1, separado do app de rotas.

## Fora da v1 (estimativas iniciais)
ESG/CO₂e (GHG) 80–120 h · App de rotas da frota: a dimensionar depois de entender a operação da frota · MTR/CDF/DMR 60–100 h · Leitura automática de cardápio 40–60 h · Integração ERP/compras/catracas 40–80 h cada · Relatório PDF e insights 40–60 h · App nativo 160–240 h.

## Premissas
Balança envia por HTTP/MQTT com documentação até a semana 2 · Massalas contrata a nuvem e indica ponto focal com autonomia · Regras validadas até a semana 2 · Piloto com balança instalada na semana 9 · NF e boleto seguem no financeiro atual.

## Riscos
Crítico: protocolo da balança indefinido/proprietário · Alto: refeições não lançadas esvaziam indicadores per capita · Médio: muitas pesagens a classificar em lixeiras mistas · Médio: conectividade nas cozinhas.

## Perguntas para a reunião
Estágio e comunicação da balança · Quem classifica pesagens e quem lança coleta · Custo/kg é do insumo cru ou da refeição pronta · ESG entra na v1? · Já existe conta de nuvem ou preferência de provedor?

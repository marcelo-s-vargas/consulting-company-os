# Massalas · Balança Inteligente — comparativo de escopo: Raro × nossa proposta

> 29/11/2026. Fontes: proposta Raro v3, nossa proposta v1 (fases e horas) e telas do canvas de design.

Legenda: ✅ entra · ❌ fica de fora · 🔜 próxima fase · ➕ novidade nossa · 💡 sugestão a decidir

**Como ler as estimativas**
- **Nossa estimativa:** nossas horas por funcionalidade × R$ 200/h.
- **Raro (rateio):** a Raro não detalhou horas (squad dedicada, R$ 80 mil/mês × 3). Rateamos os R$ 240 mil pelo mesmo peso de cada item no escopo comum (448 h), o que dá cerca de R$ 536 por hora equivalente. É uma referência para comparar, não um número da Raro.

## Funcionalidades da versão 1

| Funcionalidade | Raro | Nós | Nossa estimativa (h) | Nossa estimativa (R$) | Raro (R$, rateio) | Observação |
|---|---|---|---:|---:|---:|---|
| Imersão: workshop, regras de cálculo, especificação da balança | ✅ | ✅ | 56 | R$ 11,2 mil | R$ 30,0 mil | Fase 0, semanas 1 e 2 |
| Nuvem com homologação e produção, CI/CD, logs e monitoramento | ✅ | ✅ | 24 | R$ 4,8 mil | R$ 12,9 mil |  |
| Login e perfis de acesso | ✅ | ✅ | 16 | R$ 3,2 mil | R$ 8,6 mil | Nós fixamos 5 perfis (2 da Massalas e 3 do cliente) |
| Vários clientes na mesma plataforma | ✅ | ✅ | 8 | R$ 1,6 mil | R$ 4,3 mil |  |
| Integração com a balança (API HTTP/MQTT, duplicidade, alerta de balança offline) | ✅ | ✅ | 32 | R$ 6,4 mil | R$ 17,1 mil | ➕ Inclui simulador de balança para testar antes do hardware |
| Cadastros de clientes, unidades, refeitórios, turnos, módulo contratado, meta e usuários | ✅ | ✅ | 24 | R$ 4,8 mil | R$ 12,9 mil |  |
| Lixeiras exclusivas ou mistas, classificação e fila de correção manual | ✅ | ✅ | 28 | R$ 5,6 mil | R$ 15,0 mil | Módulos 1, 2 e N |
| Lista de pesagens e registro manual de contingência | ✅ | ✅ | 12 | R$ 2,4 mil | R$ 6,4 mil | Tela Pesagens (aba Balanças): leituras, totais do período, registro manual e CSV |
| Custo do alimento (custo/kg ou planilha de compras, acréscimo % por tipo) | ✅ | ✅ | 12 | R$ 2,4 mil | R$ 6,4 mil |  |
| Cardápio e refeições servidas por planilha ou lançamento manual | ✅ | ✅ | 24 | R$ 4,8 mil | R$ 12,9 mil | ➕ Lançamento desenhado para celular |
| Motor de indicadores | ✅ | ✅ | 32 | R$ 6,4 mil | R$ 17,1 mil |  |
| Painel do cliente: valor desperdiçado, peso, meta, por dia, tipo e turno, tendência, horário do descarte, pratos | ✅ | ✅ | 36 | R$ 7,2 mil | R$ 19,3 mil | Abas Resumo e Desperdício; inclui as novidades de navegação e home |
| Exportação em CSV | ✅ | ✅ | 8 | R$ 1,6 mil | R$ 4,3 mil |  |
| Painel da Massalas: carteira, status das balanças, contratos, coletas | ✅ | ✅ | 28 | R$ 5,6 mil | R$ 15,0 mil | ➕ Reorganizado como "Hoje", uma fila única de pendências com ação |
| Fatura mensal e projeção, cobrança pela balança ou pela coleta | ✅ | ✅ | 24 | R$ 4,8 mil | R$ 12,9 mil | Fase 3 |
| Lançamento da coleta com conferência e alerta acima de 5% | ✅ | ✅ | 12 | R$ 2,4 mil | R$ 6,4 mil |  |
| Custo de destinação por refeição e por refeitório | ✅ | ✅ | 8 | R$ 1,6 mil | R$ 4,3 mil |  |
| **Agendamento de coletas**: calendário por cliente, coletas recorrentes, situação (agendada, realizada, cancelada), aviso ao cliente | ❌ | ✅ | 40 | R$ 8,0 mil | não incluso | ➕ Novo na v1. O app de rotas segue fora |
| Piloto com balança real, treinamento, manual e operação assistida | ✅ | ✅ | 64 | R$ 12,8 mil | R$ 34,3 mil | Fase 4; 2 semanas de operação assistida; garantia de 90 dias |
| Portal web que funciona no celular | ✅ | ✅ | incluso | incluso | incluso | Incluso nas telas acima; ➕ telas de celular desenhadas |
| **Total da v1** | | | **488 h** | **R$ 97,6 mil** | **R$ 240,0 mil** | Raro: R$ 240 mil sem o agendamento |

## O que só a nossa proposta tem

| Funcionalidade | Raro | Nós | Nossa estimativa (h) | Nossa estimativa (R$) | Raro (R$, rateio) | Observação |
|---|---|---|---:|---:|---:|---|
| Navegação em duas portas (portal do cliente e operação Massalas) | ❌ | ➕ | incluso | incluso | — | Dentro dos painéis; resposta ao "não gostaram da navegação" |
| Resumo com duplo prejuízo, "onde o alimento se perde" e "onde agir primeiro" | ❌ | ➕ | incluso | incluso | — | Dentro do painel do cliente; regras fixas, não insight automático |
| Simulador "E se a cozinha reduzir..." | ❌ | ➕ | incluso | incluso | — | Dentro do painel do cliente |
| Bloco "Para hoje" com lançamentos e pendências do cliente | ❌ | ➕ | incluso | incluso | — | Dentro do painel do cliente |
| Agendamento de coletas | ❌ | ➕ | 40 | R$ 8,0 mil | — | Já somado na tabela da v1 |
| Faixa de referência de sobra no prato (15 a 45 g por pessoa) | ❌ | 💡 | 4–8 | R$ 0,8–1,6 mil | — | Sugestão da pesquisa de concorrentes, a decidir |
| Consolidado no formato do plano de resíduos da Prefeitura (PGRSE) | ❌ | 💡 | 16–24 | R$ 3,2–4,8 mil | — | Sugestão da pesquisa de concorrentes, a decidir |
| Modo TV do refeitório | ❌ | 💡 | 16–24 | R$ 3,2–4,8 mil | — | Opcional recomendado |
| Retrospectiva MGR® do ano | ❌ | 💡 | 24–32 | R$ 4,8–6,4 mil | — | Opcional recomendado |
| Comparativo com a carteira Massalas | ❌ | 💡 | 16–24 | R$ 3,2–4,8 mil | — | Pacote Engajamento |
| Prioridade vira meta com alerta | ❌ | 💡 | 24–32 | R$ 4,8–6,4 mil | — | Pacote Engajamento |
| Selo "Rumo ao Aterro Zero" com QR | ❌ | 💡 | 16–24 | R$ 3,2–4,8 mil | — | Pacote Engajamento |

## Fora da versão 1

A Raro não orçou nenhum item desta tabela.

| Funcionalidade | Raro | Nós | Nossa estimativa (h) | Nossa estimativa (R$) | Raro (R$) | Observação |
|---|---|---|---:|---:|---:|---|
| Indicadores ESG e CO₂ evitado | ❌ (fica no Power BI atual) | 🔜 | 80–120 | R$ 16–24 mil | não orçado | Metodologia GHG a validar |
| App de rotas da frota | ❌ | 🔜 | a dimensionar | a dimensionar | não orçado | Separado do agendamento. Sem estimativa até um entendimento da operação da frota (ver nota abaixo) |
| Documentos MTR, CDF e DMR na plataforma | ❌ | 🔜 | 60–100 | R$ 12–20 mil | não orçado | |
| Leitura automática do cardápio | 🔜 | 🔜 | 40–60 | R$ 8–12 mil | não orçado | |
| Integração com ERP, compras e catracas | 🔜 / ❌ | 🔜 | 40–80 cada | R$ 8–16 mil cada | não orçado | |
| Relatório em PDF e insights automáticos | 🔜 | 🔜 | 40–60 | R$ 8–12 mil | não orçado | |
| App nativo para Android e iOS | ❌ | 🔜 | 160–240 | R$ 32–48 mil | não orçado | |
| Emissão de nota fiscal, boleto e conciliação | ❌ | ❌ | — | — | — | Seguem no financeiro atual |
| Hardware, firmware e instalação da balança | ❌ | ❌ | — | — | — | Por conta da Massalas |
| Conectividade nas cozinhas e custo da nuvem | ❌ | ❌ | — | — | — | Por conta da Massalas |
| Sustentação depois da garantia | ❌ | ❌ | — | — | — | Contrato à parte |
| Auditoria (quem fez o quê) | ❌ | ❌ | 16–24 | R$ 3,2–4,8 mil | — | Existe no protótipo; perguntar se é obrigatório |
| Câmera com IA no descarte | ❌ | ❌ | — | — | — | Descartada pelo custo de hardware |

**Por que o app de rotas não tem estimativa:** o tamanho muda por ordem de grandeza conforme as respostas. Pode ser só uma lista de paradas gerada pelo agendamento, uma integração com o app que a frota já usa ou um app novo para motorista, com GPS, funcionamento sem internet, assinatura e foto na coleta. Antes de estimar, é preciso entender:
- Que app ou sistema a frota usa hoje, e se ele tem API.
- Quem monta as rotas hoje, e se a ideia é otimizar a rota ou só registrar.
- O que o motorista precisa fazer em cada parada (pesar, fotografar, colher assinatura, emitir MTR).
- Quantos caminhões e motoristas, e como é o sinal de celular nas rotas.

## Prazo e preço

| | Raro | Nós |
|---|---|---|
| Prazo | 3 meses | 12 semanas |
| Esforço | Squad dedicada, sem base de horas | 488 h em 5 fases |
| Investimento | R$ 240.000 | Cerca de R$ 97,6 mil (488 h × R$ 200/h) |

O escopo da versão 1 é praticamente o da Raro, com o agendamento de coletas a mais. O que muda é a navegação e a home, as telas de celular e um preço 59% menor. Com o agendamento, a proposta fica perto do teto de R$ 100 mil.

## Pendências antes de fechar
- Definir se a auditoria entra na v1.
- Confirmar o escopo do agendamento: o cliente só vê a agenda ou também pode pedir coleta extra?
- Marcar uma conversa com quem opera a frota para dimensionar o app de rotas.

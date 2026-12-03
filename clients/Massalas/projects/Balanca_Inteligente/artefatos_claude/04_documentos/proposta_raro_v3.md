# Massalas — Proposta Raro v3 (Balança Inteligente, escopo fechado)

> Origem: `Proposta_RARO_Massalas_Balanca_Inteligente_v3.pdf` (pasta `clients/Massalas/projects/Balanca_Inteligente`). Proposta feita pela Raro, **recusada por preço (R$ 240 mil)**. Serve de referência de escopo para a nova proposta (alvo R$ 80–100 mil — ver `briefing_audio.md`).
> Cliente: Massalas — Rua Paul Bouthilier, 266, Mangabeiras, Belo Horizonte – MG.

## 1. Contexto
- A Massalas quer deixar de ser só a operadora de coleta de resíduo orgânico e virar **gestora do resíduo** dos clientes (cozinhas industriais e hospitalares).
- Produto: **Balança Inteligente** — balança própria da Massalas com módulo IoT, acoplada às lixeiras, + software que transforma pesagens em indicadores de desperdício e custo.
- Dor: cozinhas subestimam o desperdício; após 1 mês de medição descobrem 100–150 g/comensal. Em 15 mil refeições/dia isso é muito dinheiro.
- Narrativa de valor: **"duplo prejuízo"** = valor do alimento desperdiçado + custo de coleta/destinação (fatura Massalas).
- Um único software multi-cliente; cada cliente contrata um **módulo** conforme maturidade da cozinha.
- Existe um **protótipo navegável** (Raro + Massalas) que era a referência funcional.
- Escopo da v1: indicadores ponta a ponta (balança → painel), validados com 1 cliente real.

## 2. Escopo
**Fluxo:** balança pesa (peso, horário, lixeira, via IoT) → sistema classifica (por lixeira exclusiva ou por horário em lixeira mista; fora do horário = fila manual) → software cruza com refeições servidas, cardápio, custo do alimento e fatura → mostra os dois custos.

**Módulos (contratados por cliente, independem do nº de lixeiras):**
| Módulo | Cozinha | Classificação |
|---|---|---|
| 1 — resíduo geral | Sem separação por etapa | Tudo como resíduo geral |
| 2 — pré × pós-preparo | Separa pré e pós | Lixeira pré, pós ou mista com horários |
| N — por etapa | Etapas definidas, equipe treinada | Pré-preparo, sobra limpa, sobra suja, resto-ingesta |

**Entregas incluídas:**
- Definição e desenho do produto (imersão com Massalas + 1 cozinha piloto, validar regras, refinar protótipo, especificar integração com balança)
- Arquitetura e fundação (multi-cliente em nuvem, auth/perfis, homologação + produção, CI/CD, logs, monitoramento)
- Integração com a balança (API de pesagens, vínculo balança↔lixeira↔refeitório↔cliente, deduplicação/fora de ordem, alerta de balança sem comunicação)
- Cadastros (clientes, unidades, refeitórios, turnos, módulo contratado, meta g/comensal, usuários)
- Lixeiras e classificação (exclusiva/mista com horários, teste de classificação, fila e correção manual)
- Pesagens (lista com filtros, registro manual de contingência)
- Custo do alimento (custo/kg por refeitório informado ou via planilha de compras + acréscimo % por tipo)
- Financeiro / fatura Massalas (contrato preço/kg, cobrança por peso da balança ou por coleta, fatura mensal + projeção, lançamento de coleta com conferência e alerta >5%, custo de destinação por refeição/refeitório, histórico)
- Cardápio e refeições servidas (importação por planilha padrão + lançamento manual, visão semanal)
- Motor de indicadores
- Painel do cliente (valor desperdiçado, peso, por refeição, vs. período anterior e meta, por dia/tipo/turno, tendência semanal, mapa de calor dia×hora, pratos nos dias de mais desperdício, filtros, CSV)
- Painel administrativo Massalas (todos os clientes, status das balanças, contratos, coletas, cadastros)
- Testes em produção e implantação (piloto em 1 cliente com balança real, docs, treinamento, operação assistida)

**Indicadores:** per capita de resíduo (g/comensal); per capita por cardápio; resíduo por período (total e picos, kg); % da meta; per capita do custo de destinação (R$/comensal); per capita do custo por cardápio (Mód. 2 e N); custo de destinação por período; valor do alimento desperdiçado (estimativa).

**Próxima fase (fora da v1):** leitura automática do cardápio (PDF/planilha própria), integração com softwares de gestão de cozinha, exportação em PDF, itens do "Backlog de ideias".

**Fora do escopo:** hardware/IoT/firmware/instalação (Massalas); conectividade em campo; custos de nuvem e terceiros (pagos pela Massalas); Power BI atual de coleta e CO₂; app nativo (portal web responsivo); ERP, faturamento, MTR/CDF, catracas; sustentação pós-garantia.

## 3. Regras de cálculo a validar (até fim do mês 1)
- **Custo do alimento:** custo/kg + acréscimo por tipo (ex.: pré +0%, pós +35%; sobra limpa +30%, suja +40%, resto-ingesta +50%). Validar se o custo informado é do insumo cru ou da refeição pronta.
- **Indicadores no Módulo 1:** valor desperdiçado e "pratos nos dias de mais desperdício" aparecem no Mód. 1, mas o doc de indicadores restringe a Mód. 2 e N (pré-preparo do dia seguinte se mistura). Manter com aviso ou esconder?
- **Resíduo por cardápio:** associação (média sem pré-preparo nos serviços em que o prato estava, vs. média do turno), exclui arroz e feijão, <8 serviços = "poucos dados". Confirmar se atende.
- **Turno do descarte:** por janela de horário do refeitório (ex.: almoço 10h45–14h) ou regra da lixeira mista. Confirmar janelas e tratamento do pré-preparo do dia anterior.
- **Custo de destinação por cardápio:** ainda não calculado; confirmar se entra na v1.
- **Fatura pela coleta:** usa peso lançado pela Massalas, balança como referência, alerta >5%. Confirmar tolerância e quem lança.

## 4. Arquitetura proposta
Massalas não tem equipe nem stack. Stack enxuta: ingestão em **Node.js** (HTTP ou MQTT, dedup, dado bruto) → classificação → APIs de negócio em Node.js → motor de indicadores (consolidação dia/semana/mês/turno/hora) → importação de planilhas → front **React** responsivo → **PostgreSQL** com separação lógica por cliente → **AWS** (homolog + prod, CI/CD, backups, monitoramento). Power BI atual só como referência visual.

## 5. Hipóteses do escopo fechado (se diferente = mudança de escopo)
- Balança envia peso/horário/ID por HTTP ou MQTT com documentação (senão: gateway/firmware/protocolo proprietário à parte)
- Maioria das lixeiras exclusivas; mistas são exceção com horários
- Cardápio por planilha padrão ou lançamento no portal
- Refeições servidas informadas no portal/planilha (sem integração com catraca)
- Power BI de coleta e CO₂ continua fora
- Mobile = web responsivo
- Volume: até 30 clientes e 150 balanças no 1º ano, clientes de até 15 mil refeições/dia, 1 registro por descarte
- Refinamentos de layout, textos, filtros, valores configuráveis e respostas às regras da seção 3 não mudam o escopo

## 6. Cronograma (3 meses)
- **Mês 1 — definição, protótipo, arquitetura:** regras validadas, protótipo refinado, especificação da integração, modelos de planilha, estimativa de nuvem; em paralelo ambientes, auth e API de ingestão. Aceite: especificação aprovada e balança de teste enviando para homologação. Escopo congelado ao fim do mês.
- **Mês 2 — desenvolvimento:** todos os módulos funcionais. Aceite: fluxo completo em homologação; indicadores batem com o exemplo do doc de escopo (450 comensais, 1.300 kg, R$ 3.800).
- **Mês 3 — testes em produção:** publicação, piloto com cliente real, correções, docs, treinamento. Aceite: piloto sem defeitos críticos.

## 7. Squad
Squad dedicada com composição variável por etapa (sem base de horas): back-end Node, front React, Tech Lead, PO, Product Designer, QA, DevOps, gestão de projetos. Compromisso com escopo, prazo e valor fixo mensal.

## 8. Governança
Acompanhamento semanal (GP + PO + ponto focal Massalas); review mensal com aceite formal; comitê executivo mensal. Mudança de escopo: solicitação escrita → análise de impacto em até 3 dias úteis → aprovação formal → cotação pela tabela de perfis da Raro.

## 9. Investimento
- **R$ 80.000/mês × 3 meses = R$ 240.000** (escopo fechado)
- Pagamento: a definir · Validade: 30 dias · Garantia: 90 dias após aceite final
- Não inclui hardware, conectividade, nuvem e terceiros

## 10. Premissas e dependências críticas
- 2 balanças de teste com IoT até a semana 3; equipamento final antes do mês 3
- Documentação do módulo IoT + contato técnico até a semana 2
- Conta de nuvem contratada pela Massalas na semana 1
- Ponto focal com autonomia sobre regras de negócio
- Regras da seção 3 validadas até o fim do mês 1
- Aceite em até 3 dias úteis após cada review
- Dados reais (faturas, refeições, cardápios, custos) de pelo menos 1 cliente até a semana 4
- Um cliente da Massalas aceita o piloto no mês 3

## 11. Riscos e mitigação
| Risco | Impacto | Mitigação |
|---|---|---|
| Hardware em desenvolvimento / protocolo indefinido | Crítico (gateway/firmware fora do escopo) | Especificar integração no mês 1 e validar com hardware antes do mês 2 |
| Desenvolvimento concentrado no mês 2 | Alto | Fundação no mês 1, escopo congelado, decisões semanais, aceite em 3 dias |
| Muitas pesagens a classificar (lixeiras mistas) | Alto | Priorizar lixeiras exclusivas, horários por tipo, pendências no painel |
| Descarte na lixeira errada / pesagem errada | Alto | Validações na ingestão, alertas de leitura fora do padrão, treinamento |
| Refeições servidas não informadas | Alto | Lembretes, importação por planilha, aviso de dado faltante |
| Cardápio atrasado ou fora do modelo | Médio | Planilha simples, validação, aviso de cardápio faltante |
| Diferença peso coletado × balança | Médio | Alerta >5%, conferência mensal, calibração |
| Clientes grandes (15 mil refeições/dia) | Médio | Dados consolidados, teste de carga |
| Massalas sem equipe técnica para decidir | Médio | Raro conduz decisões técnicas com propostas prontas |
| Baixa adesão das cozinhas | Médio | Piloto acompanhado de perto, ajustes de usabilidade |

O escopo fechado absorve variações dentro das hipóteses (ex.: ajustes na integração com a balança), mas não cobre firmware/gateway, novas fontes de dado nem mudanças de escopo.

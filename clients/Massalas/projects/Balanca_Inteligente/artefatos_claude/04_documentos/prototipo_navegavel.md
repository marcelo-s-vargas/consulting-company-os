# Massalas — levantamento do protótipo navegável

> Acesso: link temporário enviado pelo Anderson (código de 6 dígitos, válido até 01/12/2026 09h43). Navegado em 29/11/2026 com o perfil demo "Administrador Massalas".
> Protótipo **só de front-end**: sem servidor, dados fictícios no navegador (localStorage). Login, e-mails, faturas, integração com balança e app de rotas são simulados.
> Segundo a tela de Ajuda, foi construído a partir da reunião de **22/10/2026**, do site massalas.com.br e de um protótipo inicial. É a "referência funcional" citada na proposta Raro v3.

## Perfis (5) — "inferidos, a validar (P-01, P-13)"
| Perfil | Lado | Papel |
|---|---|---|
| Administrador Massalas | Massalas | Tudo: clientes, usuários, contratos, dispositivos, parâmetros |
| Operação Massalas | Massalas | Coletas, lixeiras, pesagens e faturamento de todos os clientes |
| Gestor ESG / Diretoria | Cliente | Indicadores consolidados, relatórios ESG, usuários da empresa, metas e custos |
| Gestor de refeitório | Cliente | Desperdício diário, classifica pesagens, informa refeições, cardápio e compras |
| Consulta | Cliente | Só leitura: painéis, coletas e faturas |

### Matriz de ações (protótipo)
| Ação | Admin | Operação | Gestor ESG | Gestor refeitório | Consulta |
|---|---|---|---|---|---|
| Classificar pesagens | ✓ | ✓ | ✓ | ✓ | — |
| Lançar pesagem manual | ✓ | ✓ | — | — | — |
| Cadastrar/editar lixeiras | ✓ | ✓ | — | — | — |
| Agendar e registrar coletas | ✓ | ✓ | — | — | — |
| Fechar e enviar faturas | ✓ | ✓ | — | — | — |
| Editar contrato e módulo | ✓ | — | — | — | — |
| Informar refeições, cardápio e compras | ✓ | — | ✓ | ✓ | — |
| Editar custos do descarte | ✓ | — | ✓ | — | — |
| Cadastrar empresas | ✓ | — | — | — | — |
| Editar empresas e estrutura | ✓ | ✓ | — | — | — |
| Definir meta de desperdício | ✓ | — | ✓ | — | — |
| Gerenciar usuários (da empresa) | ✓ | — | ✓ | — | — |
| Usuários de todas as empresas, parâmetros globais, auditoria global | ✓ | — | — | — | — |
| Exportar CSV e relatórios | ✓ | ✓ | ✓ | ✓ | ✓ |

Telas: Consulta não vê Pesagens, Lixeiras, Refeições, Cardápio, Compras, Custos. Gestor de refeitório não vê Coletas nem Faturas. Operação não vê Refeições, Cardápio, Compras, Custos.

### Conferido entrando com cada perfil (29/11/2026)
| Perfil | Menu que aparece | Observações |
|---|---|---|
| Administrador Massalas | Tudo (16 telas) | Seletor "Cliente" (todos ou um); painel da carteira quando nenhum cliente está selecionado |
| Operação Massalas | Desperdício, Painel, Pesagens, Lixeiras, Coletas, Faturas, Empresas, Configurações, Ajuda | Mesmo painel da carteira do admin; em Empresas, edita mas não cria; Faturas sem cliente selecionado = faturamento de toda a carteira |
| Gestor ESG / Diretoria | Desperdício, Painel, Pesagens, Lixeiras, Coletas, Faturas, Refeições, Cardápio, Compras, Custos, Usuários, Auditoria, Configurações, Ajuda | Escopo: a própria empresa (3 refeitórios). Lixeiras e Coletas só leitura (não cria lixeira nem agenda coleta). Usuários só da própria empresa. **Não existe tela de relatório ESG**, só o mesmo painel de desperdício |
| Gestor de refeitório | Desperdício, Painel, Pesagens, Lixeiras, Refeições, Cardápio, Compras, Custos, Configurações, Ajuda | Escopo: só os refeitórios vinculados (2 de 3). Painel sem fatura nos "Próximos passos". Custos só leitura, mas a tabela mostra também o refeitório não vinculado (vazamento de escopo no protótipo) |
| Consulta | Desperdício, Painel, Coletas, Faturas, Configurações, Ajuda | Só leitura. O painel mostra o botão "Resolver" em "pesagens a classificar", mas a tela de Pesagens retorna "Acesso restrito" |

**Bug do protótipo:** ao trocar de perfil, as telas às vezes abrem como "Página não encontrada". No console aparece `Cannot destructure property 'head' of 'M.vh'`, porque os scripts das telas carregam antes do helper. Recarregar a página (F5) resolve. Vale saber caso o cliente comente que "o protótipo quebrou".

## Telas
Menu: **Visão geral** (Desperdício, Painel) · **Operação** (Pesagens, Lixeiras, Coletas, Faturas) · **Dados do refeitório** (Refeições servidas, Cardápio, Compras, Custos do descarte) · **Administração** (Empresas, Usuários e perfis, Auditoria, Configurações) · Ajuda e glossário. Seletor de **Cliente** e **Refeitório** no topo; sino de notificações; tema claro/escuro; ⓘ em cada indicador; tour guiado por tela.

- **Painel da carteira (Massalas, todos os clientes):** peso coletado, clientes ativos/em implantação, faturamento do mês + projeção, lixeiras em operação/sem comunicação; gráfico de kg/dia por cliente; "O que exige atenção" (lixeira offline, coleta >5%, bateria baixa, pesagens a classificar, desperdício acima da meta); tabela de clientes (módulo, peso 30d, g/refeição vs. meta, fatura do mês, alertas).
- **Painel do cliente:** valor desperdiçado, peso, g/refeição vs. meta, R$/refeição; alertas; **"Destaques para decisão"** (insights automáticos: turno acima da média, maior custo por tipo, quanto reduzir para bater a meta); **"Próximos passos"** (próxima coleta, fatura parcial, refeições do dia, cardápio da semana); desperdício por dia e por refeitório.
- **Desperdício (análise completa):** filtros de período, turno e tipo; aviso de pesagens a classificar fora dos números; KPIs; empilhado por dia (R$/kg); por tipo de descarte; por turno (café 05:30–08:30, almoço 10:45–14:00, jantar 17:30–20:30); tendência semanal vs. meta; mapa de calor dia × hora; "pratos nos dias de mais desperdício" (associação, paginado); exportar CSV.
- **Pesagens:** lista com filtros (refeitório, lixeira, período, situação: a classificar / ajustadas / manuais); origem da classificação ("tipo da lixeira", "regra de horário", "fora das regras"); classificação inline; registro manual; ajustes com autor e data; CSV.
- **Lixeiras:** ID do dispositivo (ex.: MSL-BETIM-CENTRAL-01), local, refeitório, estado online, **bateria %**, última leitura, classificação exclusiva ou mista com janelas por tipo; "Testar classificação"; aviso "integração com a balança em definição (P-11)".
- **Coletas:** agendar coleta, situação (agendada / em rota / realizada / cancelada), frota e placa, peso balança × coletado e diferença (tolerância 5%), **certificado CDF**, destino (unidade de compostagem), bombonas; aviso de integração com **app de rotas da frota a validar (H-02)**.
- **Faturas:** peso × R$/kg; base "balança" ou "coleta" por contrato; ciclo em aberto → aguardando fechamento → enviada; custo de destinação por refeição. "Cálculo, não cobrança": NF, boleto e conciliação fora (P-05, P-19).
- **Refeições servidas:** grade 14 dias por turno, edição por dia, importação CSV/XLSX (data; turno; pessoas).
- **Cardápio:** grade semanal por turno, lançamento por dia (um prato por linha), importação CSV/XLSX (data; turno; prato).
- **Compras:** importação de planilha (data; item; categoria; peso_kg; valor_total) com categorias; exemplo "importado do ERP"; custo médio/kg vira custo básico.
- **Custos do descarte:** custo básico = compras ÷ kg (ou manual por refeitório; padrão global R$ 12/kg); acréscimo % por tipo editável. Referência da reunião de 22/10: **pós-preparo +25%**, sobra limpa +30%, suja +40%, resto-ingesta +50%.
- **Empresas:** estrutura Empresa → Unidade → Refeitório → Lixeira; CNPJ; segmento (5); módulo; contrato R$/kg e base de cobrança; situação (ativa / em implantação / suspensa).
- **Usuários e perfis:** convite, situação, refeitórios vinculados ao gestor de refeitório; matriz de permissões.
- **Auditoria:** quem fez o quê e quando (em produção: no servidor, imutável); CSV.
- **Configurações:** meu perfil, preferências, parâmetros globais.

## Diferenças em relação à proposta Raro v3
- **Coletas mais ricas que o escopo:** agendamento, frota, status de rota e certificado CDF. A proposta previa só o lançamento da coleta e deixava MTR/CDF fora; o app de rotas também ficou fora.
- **Lado do cliente com 3 perfis**, e não um único "gestor".
- **Auditoria, "Destaques para decisão", "Próximos passos", tour e glossário** não aparecem explicitamente na proposta.
- **Pós-preparo +25%** no protótipo × +35% na proposta.
- **ESG:** a tela de login fala em "Aterro Zero" e o perfil Gestor ESG menciona relatórios ESG, mas CO₂e saiu desta versão (H-03) e o fator de compostagem é exemplo.
- **Bateria nas lixeiras:** sugere balança sem fio, o que reforça a pergunta sobre conectividade (Wi-Fi × 4G × outro).

## Pendências citadas no próprio protótipo
P-01 quem é o usuário no cliente · P-04/P-05 como o resíduo é pesado e faturado hoje · P-19 se a plataforma emite cobrança · P-11 protocolo da lixeira com balança · H-02 protocolo do app de rotas · H-03 metodologia GHG/IPCC e fatores de emissão · H-04/P-12 nomes, preços e regras dos módulos · P-13 hierarquia de perfis.
(O protótipo cita uma lista de descoberta e pendências que não temos.)

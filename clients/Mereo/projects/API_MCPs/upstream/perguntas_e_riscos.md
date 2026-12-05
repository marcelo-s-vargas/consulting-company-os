# Mereo · API pública e camada de MCPs — perguntas em aberto e riscos

> Artefato de upstream da proposta, v1 · 03/12/2026. Base: escopo para o fornecedor de 02/12/2026. Acompanha `analise_estimativa_v1.md` (diagramas C4 e de stakeholders, casos de uso e canais).

## Perguntas para a Mereo

### Fundação e acesso (as mais urgentes: mudam o preço da Fase 1)
1. O que são os ambientes **V1 e V6**? Quando a Arquitetura confirma o que Keycloak e Kong já cobrem neles?
2. Como uma requisição chega hoje ao **banco do cliente certo**? Existe roteamento por tenant (por host, header ou claim do token) ou cada cliente tem sua própria instância dos serviços?
3. Dos 261 endpoints REST fora do monólito, só 3 declaram autorização. **Onde a autorização acontece de fato**? No gateway, num middleware comum, no frontend?
4. A versão do Keycloak suporta **token exchange** (agente agindo em nome de pessoa)? Existe política sobre o uso dele?
5. Há requisito de **limite e medição por credencial** já na Fase 1 (cobrança, plano), ou basta registrar o uso?
6. **Quem escreve a norma** de contrato e até quando? Assumimos que a Quartzo escreve e a Arquitetura aprova em até 5 dias úteis.
7. Recebemos o **inventário em CSV** citado no escopo? Ele não veio com o PDF.
8. **Qual edição e versão do Kong** vocês rodam (open source ou Enterprise/Konnect)? A distribuição open source parou na 3.9, que chegou ao fim de vida em janeiro de 2026.

### Servidor MCP
9. A decisão da stack do MCP é da Mereo, mas o escopo pede a nossa recomendação. Há restrição de linguagem ou de hospedagem (Kubernetes, App Service, outra)?
10. **Quais clientes de agente** a Mereo quer suportar primeiro (Claude, Copilot, ChatGPT, agente próprio)? Isso muda o transporte e a autenticação do MCP.
11. MCP de suporte interno: **quais perguntas** o suporte quer responder? Precisamos de uma lista para fechar o número de ferramentas (assumimos até 6, todas de leitura).
12. Onde ficam o schema corporativo e as credenciais de leitura dele? Ele é um banco separado dos bancos de cliente?

### Observabilidade do MCP e das ferramentas
13. Qual é a **stack de observabilidade** da Mereo hoje (Application Insights/Azure Monitor, Elastic, Datadog, Grafana, outra)? Existe coletor OpenTelemetry? O servidor MCP precisa mandar telemetria para essa mesma stack.
14. Os serviços .NET e o Kong já **propagam contexto de rastreio** (W3C `traceparent`) entre si? Sem isso, não dá para seguir uma chamada do agente até o banco do cliente numa única trilha.
15. **O que pode ser registrado** de uma chamada de ferramenta: só nome, cliente, credencial, duração e resultado, ou também argumentos e respostas? Respostas trazem dado pessoal (LGPD), então qual é a retenção permitida?
16. Quem **acompanha e responde aos alertas** do servidor MCP depois da entrada em produção (Mereo, Quartzo, plantão)? Há meta de disponibilidade ou de latência por ferramenta?
17. Os **clientes da Mereo** devem ver o uso das ferramentas pelos agentes deles (painel ou relatório por credencial), ou a telemetria é só interna?

### Onda 1
18. **Recorte de dado pessoal:** quais campos de pessoa podem sair pela API? Quando a decisão de Produto sai?
19. **Equipe de Metas:** o que a extração do monólito (pipeline "main sem MBO") entrega, e quando? Os 5 endpoints do mbo-backend mudam?
20. **core-api ou core-backend** como base de Pessoas e Estrutura? Quem decide?
21. **Operação 23:** "submeter avaliação" envia todas as respostas numa chamada ou encerra uma avaliação já preenchida?
22. Os 8 endpoints **`ai-assistant/*`** de Competências: quem os consome hoje? Podemos usá-los como base do MCP?
23. O serviço **tasks** já expõe a reabertura de atividade?

### Ondas 2 a 6
24. **RV e RV Operacional** são produtos separados? As 21 superfícies precisam ser divididas?
25. Como a **URL pública de painel** (Dashboards) é autorizada hoje?
26. Quais são as **14 entidades** da Carga em lote? O escopo nomeia 6.
27. Existe consumidor concreto para **eventos de saída** (Onda 6)?

### Processo de trabalho
28. Qual o fluxo de desenvolvimento da Mereo: repositório (Azure DevOps?), branches, revisão de código, quem aprova PR, CI/CD, ambientes que podemos usar?
29. A Quartzo terá **contas nominais** em repositório, ambientes e ferramentas?
30. Quem é o ponto de contato técnico do dia a dia, e quem dá o aceite de cada fase?

### MIA e Etapa 1 (proposta fatiada de 04/12)
31. Quais **ferramentas a BIA quer usar** primeiro? Qual **API pronta** e qual **serviço WCF** a Mereo prefere para os dois pacotes?
32. Como a BIA é construída: qual modelo ou provedor, qual framework de agente, e ela já consome **servidor MCP remoto** (HTTP) com autenticação OAuth?
33. **Quem usa a BIA** (colaboradores, gestores, RH, suporte) e em nome de quem ela age? A identidade da pessoa chega até a BIA por qual meio (sessão da plataforma, Keycloak)?
34. A BIA roda **dentro de cada cliente** ou centralizada, atendendo vários clientes? Isso muda o desenho do isolamento.
35. Há ambiente de homologação da BIA que possamos usar, e quem do time da BIA acompanha a integração?

### Nuvem, hospedagem e dados pessoais (reunião de 04/12)
36. **Migração para a OCI:** a reunião citou março de 2027 (créditos da GCP acabam em março). Qual é a data e a ordem da virada? Keycloak, gateway e os serviços .NET vão juntos? Rodarão em Kubernetes (OKE) ou em VMs?
37. Até a migração, a Etapa 1 pode publicar na **GCP** e depois mover, ou a Mereo prefere já subir na OCI? Os artefatos serão em contêiner e independentes de nuvem, de qualquer forma.
38. **Kong:** na reunião foi dito que ele estava em planejamento e que hoje é usado "para outra coisa". Para que ele é usado hoje, e há gateway de API em produção? (o escopo de 02/12 dizia que o Kong já existia)
39. **Single-tenant:** cada cliente tem um ambiente próprio. O servidor de ferramentas deve rodar **um por cliente** ou **um central** que roteia para o ambiente de cada cliente? Isso muda custo de infraestrutura e o desenho de isolamento.
40. **LGPD e dados pessoais:** o time de DevOps confirma se as APIs já mascaram ou criptografam dados pessoais (ex.: CPF) e se esse tratamento vale para consumo externo? Para a MIA, que precisa do dado real para responder bem, e para agentes de clientes, qual é a regra?
41. Quais **cláusulas de LGPD** (operador de dados) a Mereo exige do fornecedor, e o fornecedor terá acesso a dados reais em homologação?

### Comercial
- **C1.** Qual o modelo de contratação esperado: preço fechado por fase, banco de horas ou squad mensal? Há teto de orçamento ou prazo-alvo?
- **C2.** Propriedade do código, confidencialidade e garantia pós-aceite (por quantos dias corrigimos defeitos sem custo)?
- **C3.** Este é o primeiro de vários escopos (CDAT e Notas de Metas já chegaram). Há interesse num **contrato-quadro** com taxa por hora fixa, em vez de negociar cada projeto?

## Riscos

| # | Risco | Impacto | Probabilidade | Como tratar |
|---|---|---|---|---|
| R1 | **Keycloak e Kong cobrem menos do que se supõe**, e o item de acesso dobra (o próprio escopo avisa) | Alto | Média | Imersão e mapa de autorização pontuados à parte (1.0, 1.1). Premissa P1 explícita, com o custo da variação já calculado (+29 pts) |
| R2 | **Single-tenant não documentado**: a credencial cai no banco errado e expõe dados de outro cliente | Muito alto | Baixa | Teste automatizado de isolamento entre dois clientes em todo endpoint. Critério de aceite da Fase 1 |
| R3 | **A norma não sai a tempo** e trava a Onda 1 inteira | Alto | Média | Escrevemos a norma na semana 2 a 4, com prazo de aprovação na proposta (P3) |
| R4 | **Pagar duas vezes por Metas**: a extração do monólito pela outra equipe entrega parte do mesmo trabalho | Médio | Alta | Item 2.6 condicionado à P7. Reunião com a equipe de Metas antes de fechar o preço |
| R5 | **Agente escrevendo em dado com consequência** (apuração, fechamento de etapa) | Alto | Média | Piloto Atividades primeiro. Confirmação explícita na ferramenta, idempotência (T7) e registro de quem agiu |
| R6 | **Código e ambiente que não conhecemos** (33 repositórios, 3 convenções de versionamento, monólito .NET Framework) | Médio | Alta | Imersão de 13 pts. Prazo contado a partir dos acessos (P9) |
| R7 | **Dependência de decisões da Mereo** (V1/V6, norma, stack MCP, recorte de dado pessoal, core-api × core-backend) | Alto | Alta | Lista de dependências com data na proposta. Atraso nelas move o cronograma, não o preço |
| R8 | **Fase 3 é estimativa sobre leitura de código ainda não validada** (Sucessão, 84 telas) | Alto | Alta | Valor só indicativo. Spike de Sucessão com valor e timebox próprios |
| R9 | **Capacidade da Quartzo**: ~385 h/mês por 4 meses só nas fases 1 e 2, com outras propostas abertas (Massalas, LifeLink) | Alto | Média | Definir o time antes de assinar. Se faltar gente, alongar o cronograma, não reduzir pontos |
| R10 | **Escopo muda entre ondas** (a ordem das ondas está "aberta a contestação") | Médio | Média | Preço por fase e por item, como a Mereo pediu. Mudança vira aditivo |
| R11 | **Ferramenta falhando sem ninguém ver**: no MCP, um erro da ferramenta volta como resposta normal (`isError`), e o agente contorna em silêncio. Ou o oposto: telemetria registrando dado pessoal das respostas | Alto | Média | Instrumentar com as convenções OpenTelemetry para MCP (span por `tools/call`, `error.type = tool_error`), alertas por ferramenta e por cliente, e registrar só metadados, sem argumentos nem respostas, salvo decisão da Mereo (pergunta 15) |

## Próximo passo para estimar
Com as respostas de 1 a 8, 13 a 15 e 18 a 21, revisar as Fases 1 e 2 e transformar o valor indicativo da Onda 1 em preço fechado. A Fase 3 fica indicativa até o spike de Sucessão.

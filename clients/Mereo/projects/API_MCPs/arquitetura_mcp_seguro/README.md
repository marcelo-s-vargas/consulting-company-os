# Mereo · Arquitetura da camada segura de tools e MCP

> **v1 · 06/12/2026 · rascunho interno da Quartzo**, feito pelo Arquiteto de Soluções para a Etapa 1 (padrões, ADRs e tools para a MIA). Ainda não foi revisado com a Mereo.
> Base: `../proposta_v1_etapa1.md`, `../upstream/estimativa_fatiada_v3.md`, `../upstream/perguntas_e_riscos.md` e pesquisa feita em 06/12/2026 (fontes no fim).
> Alimenta as ADRs 01 (autenticação), 02 (gateway), 03 (hospedagem e topologia), 04 (esteira de publicação), 08 (observabilidade e auditoria) e 09 (LGPD).

## Diagramas

| Arquivo | Modelo | O que mostra |
|---|---|---|
| `diagramas/01_c4_contexto` (.mmd / .svg) | C4 nível 1 | A camada nova entre a MIA e a API pública, com o Keycloak e a observabilidade |
| `diagramas/02_c4_containers` | C4 nível 2 | MCP Gateway, servidor MCP .NET, catálogo de tools, gateway de API, Pacotes A e B |
| `diagramas/03_uml_sequencia_token` | UML de sequência | Chamada de tool com delegação e troca de token. Tool de escrita com confirmação e idempotência |
| `diagramas/04_uml_atividade_esteira_ci` | UML de atividade | Como uma operação da OpenAPI vira tool no CI, com as verificações obrigatórias |
| `diagramas/05_c4_implantacao` | C4 de implantação | Kubernetes agnóstico de nuvem (GCP hoje, OCI a partir de mar/2027), um servidor MCP por cliente |

Os `.mmd` são a fonte (Mermaid). Os `.svg` foram gerados com `@mermaid-js/mermaid-cli` 11.4.2. Depois de editar um `.mmd`, gere o `.svg` de novo.

## A solução em uma frase

Um **MCP Gateway aberto (agentgateway)** recebe as chamadas de tool, valida o OAuth, autoriza por tool e **troca o token da pessoa no Keycloak** por um token só da API. Atrás dele, um **servidor MCP em .NET** usa o SDK oficial, com **tools geradas no CI a partir da OpenAPI marcada com `x-mcp`**. Tudo é empacotado em **contêiner com Helm**, operado no Kubernetes pelo **ToolHive**.

## Motivação das escolhas

| # | Decisão | Por quê |
|---|---|---|
| D1 | **Troca de token (RFC 8693), nunca repasse.** O token que a MIA envia é emitido para o MCP (`aud=mcp`); o que chega à API é outro (`aud=api-publica`), de validade curta, com `sub` = pessoa e `act` = MIA | A spec de MCP proíbe repassar o token recebido para outro serviço, porque isso permite usar a permissão de um serviço por outro. A claim `act` registra quem agiu em nome de quem, o que já atende à auditoria da ADR-08. O Keycloak implementa a troca padrão |
| D2 | **Seguir a spec de MCP de 2026-07-28** | Revisão vigente. Ela prefere o registro de clientes por documento de metadados (CIMD), deixa o registro dinâmico obsoleto e acaba com a sessão no servidor, o que facilita escalar e rodar sem estado. Importa para os agentes dos clientes (Etapa 2) e para a demo com Claude e ChatGPT (E1.16) |
| D3 | **Autorização em dois níveis.** O gateway confere a permissão grossa por tool (`metas:read`); a API confere papel, cliente e linha | Um agente não pode receber mais do que a pessoa tem. Hoje só 3 de 261 endpoints declaram autorização, então a API precisa de um middleware próprio de autorização e não pode depender só do gateway |
| D4 | **O cliente vem sempre da claim `tenant` do token**, nunca de um argumento da tool | Num modelo single-tenant, a pior falha é a credencial cair no banco errado (R2 da análise). Um argumento pode ser manipulado pelo modelo ou por injeção de instruções; a claim é assinada |
| D5 | **Tool por intenção, só por opt-in (`x-mcp`)**, e não uma tool por endpoint | Menos tools significa menos tokens, menos erro de escolha do modelo e menos superfície de ataque. A própria documentação dos geradores recomenda curar as tools e não converter tudo |
| D6 | **Gerador próprio e pequeno em .NET, sobre o SDK oficial do MCP em C#** | A stack da Mereo é .NET 8. O SDK oficial (v2.0, jul/2026) já segue a spec de 2026-07-28, mas não gera tools a partir da OpenAPI. Os geradores prontos são TypeScript, Python ou pagos, e nenhum sabe da troca de token, da claim de cliente, da confirmação ou da máscara de dados da Mereo |
| D7 | **agentgateway como MCP Gateway** (e candidato a gateway mínimo da API, item E1.6) | É aberto, tem guia oficial com Keycloak como servidor de autorização, regras por tool com CEL e troca de token. O Kong não está em uso na Mereo, e a parte de MCP dele só existe na versão paga |
| D8 | **Escrita com confirmação da pessoa (elicitation do MCP) e `Idempotency-Key`** | Evita que o agente aja sozinho em dado com consequência (R5) e que uma repetição duplique o efeito (norma T7) |
| D9 | **Contêiner + Helm, com ToolHive no Kubernetes e um servidor MCP por cliente** | Agnóstico de nuvem, com o mesmo chart na GCP e na OCI. Um servidor por cliente acompanha o single-tenant e limita o estrago de uma falha. O operador transforma cada servidor num recurso declarativo do cluster |
| D10 | **Telemetria só com metadados** (quem, quem agiu, tool, cliente, resultado, duração), sem argumentos nem respostas | LGPD (pergunta 15). Erro de tool aparece como `isError`, então é preciso métrica e alerta por tool, senão o agente contorna o erro em silêncio (R11) |

## Comparações feitas

### Como gerar tools e MCP a partir da API

| Opção | Tipo | Pontos fortes | Por que não é a escolha principal |
|---|---|---|---|
| **Gerador próprio .NET + SDK oficial** ✅ | Gera código | Na stack da Mereo; a segurança fica em código que a Mereo possui; sem licença | Custo de manter o gerador (risco RS-10) |
| agentgateway, backend OpenAPI | Traduz em tempo de execução | Não gera código; bom para leituras simples | Só traduz: não mascara dado pessoal nem pede confirmação. **Vale um teste no Pacote A** |
| Kong AI MCP Proxy + `deck file openapi2mcp` | Traduz em tempo de execução | O fluxo de CI mais pronto | Só na versão paga; o plugin de OAuth para MCP estava em prévia técnica; o Kong não está em uso |
| IBM ContextForge | Gateway que traduz REST para MCP | Catálogo, Helm, suporte pago da IBM | 1.0 em beta; faltam recursos para vários clientes |
| Speakeasy | Gera código | Servidor TypeScript pronto | TypeScript; uma fonte diz que a licença virou AGPL em set/2026 (confirmar) |
| Stainless | Gera código | "Modo código", que gasta menos tokens | Comercial; vale olhar a ideia do modo código para a ADR-05 |
| openapi-mcp-generator | Gera código | Licença MIT, fácil de pôr no CI | TypeScript; uma tool por endpoint |
| FastMCP `from_openapi` | Gera código | Ótimo para protótipo | Python |
| McpIt / McpEndpointsTools | Gera código .NET | Gera tools dos endpoints ASP.NET | Pacotes da comunidade, imaturos |
| Google API Gateway / AWS AgentCore Gateway | Gerenciado | Mantêm a autenticação e as cotas que a API já tem | Prendem a uma nuvem; conflitam com a migração para a OCI |

### Como lidar com o token

| Opção | Escolha | Motivo |
|---|---|---|
| Repassar o token da pessoa até a API | ❌ | Proibido pela spec de MCP; o token aceito em todo lugar vira chave mestra |
| Credencial fixa do serviço (chave de API) | ❌ | Perde quem é a pessoa; a API não consegue aplicar a permissão dela |
| **Troca de token com `act`** | ✅ | Mantém a pessoa, registra o agente, restringe o público e a validade |

### Onde rodar

| Opção | Escolha | Motivo |
|---|---|---|
| **Kubernetes + ToolHive** | ✅ alvo | Servidores MCP como recursos declarativos; catálogo e gateway virtual; Helm |
| Kubernetes + kmcp (kagent, Solo.io) | alternativa | Mesmo modelo, mas ainda na versão 0.2.x; o kagent está no início da incubação na CNCF |
| Cloud Run (GCP) ou Container Instances (OCI) | ✅ só na Etapa 1, se não houver cluster | Sem estado desde a spec de jul/2026; escala sozinho; o mesmo contêiner vai depois para o Kubernetes |
| Um servidor MCP central para todos os clientes | em aberto (pergunta 39) | Mais barato, mas um erro de roteamento expõe todos os clientes |

## Vantagens

- **Segurança declarada junto do contrato:** permissão, confirmação e dado pessoal ficam no `x-mcp`, revisados no mesmo PR da API.
- **Repetível nas ondas 2 a 6:** cada onda só marca operações e passa pela mesma esteira.
- **Auditoria pronta:** a claim `act` e o rastreio único, do gateway até a API, respondem quem agiu por quem.
- **Sem licença paga e sem prender a uma nuvem:** agentgateway, ToolHive, Keycloak e SDK oficial são abertos; mesmo Helm na GCP e na OCI.
- **Pronto para agentes externos:** a spec de 2026-07-28 com CIMD é o caminho da Etapa 2 (Claude, ChatGPT, Copilot).

## Riscos

| # | Risco | Impacto | Prob. | Tratamento |
|---|---|---|---|---|
| RS-1 | **Keycloak antigo**, sem a troca de token padrão, ou com política que a proíbe | Alto | Média | Perguntar a versão já (pergunta 4). Plano B: o gateway emite o token da API com uma chave própria, registrada no Keycloak |
| RS-2 | **Registro de clientes por metadados (CIMD) experimental no Keycloak** | Médio | Alta | Na Etapa 1, a MIA é cliente pré-registrado e não depende do CIMD. Para agentes externos (Etapa 2), registrar os clientes à mão até o suporte amadurecer |
| RS-3 | **API sem autorização** (só 3 de 261 endpoints declaram) | Alto | Alta | Middleware de autorização no Pacote A e teste negativo gerado para toda tool. Rever as horas do E1.10/E1.11 |
| RS-4 | **Vazamento entre clientes** | Muito alto | Baixa | Claim `tenant` assinada, um servidor por cliente, teste automático entre dois clientes em toda tool |
| RS-5 | **Injeção de instruções ou tool com descrição maliciosa**; o agente lê dado, recebe texto não confiável e consegue enviar para fora | Alto | Média | Descrições revisadas e versionadas no catálogo, varredura no CI, nenhuma tool que envie dado para fora na Etapa 1, respostas mascaradas |
| RS-6 | **Escrita indevida pelo agente** | Alto | Média | No máximo 1 tool de escrita, reversível, com confirmação e `Idempotency-Key` |
| RS-7 | **Peças novas e jovens** (agentgateway, ToolHive; kmcp e ContextForge ainda menos maduros) | Médio | Média | Isolar atrás de padrões (OAuth, Gateway API, OTel) para trocar a peça sem trocar o desenho. ADR-02 com plano de saída |
| RS-8 | **Dado pessoal na telemetria ou no modelo** | Alto | Média | Só metadados por padrão; ADR-09 define o que chega ao modelo (aberto, mascarado ou token reversível) |
| RS-9 | **Spec de MCP mudando** e clientes (a MIA, Claude, ChatGPT) em versões diferentes | Médio | Alta | SDK oficial; o gateway aceita as revisões 2025-11-25 e 2026-07-28; teste de compatibilidade no E1.16 |
| RS-10 | **Manter o gerador próprio** | Médio | Média | Gerador pequeno, só com modelos de código; no fim da Etapa 1, comparar com o modo do gateway que dispensa código (Pacote A) |
| RS-11 | **Custo de um servidor por cliente** | Médio | Média | Servidor sem estado, escala até zero ou réplica mínima; decisão final na ADR-03 (pergunta 39) |
| RS-12 | **Sem Kubernetes na Mereo até a OCI** | Baixo | Média | Etapa 1 em Cloud Run com o mesmo contêiner; o ToolHive entra quando houver cluster |

## Perguntas que esta arquitetura depende de responder

Da lista de `../upstream/perguntas_e_riscos.md`, estas mudam o desenho:
- **4:** versão do Keycloak e política de troca de token.
- **2, 34, 39:** roteamento por cliente, e se o servidor MCP roda um por cliente ou central.
- **13, 14:** stack de observabilidade e propagação de `traceparent`.
- **15, 40:** o que pode ser registrado e o que pode chegar ao modelo.
- **32, 33:** como a MIA autentica a pessoa e se ela já consome MCP remoto com OAuth.
- **36:** data da OCI e se haverá Kubernetes (OKE).

## Fontes (pesquisa de 06/12/2026)

Fontes primárias:
- [Spec de MCP 2026-07-28: autorização](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/index)
- [Keycloak como servidor de autorização para MCP](https://www.keycloak.org/nightly/securing-apps/mcp-authz-server)
- [Red Hat build of Keycloak 26.6: especificações (RFC 8693)](https://docs.redhat.com/en/documentation/red_hat_build_of_keycloak/26.6/html/securing_applications_and_services_guide/specifications-)
- [agentgateway: troca de token para MCP](https://agentgateway.dev/docs/kubernetes/latest/documentation/security/backend-authn/token-exchange/mcp/)
- [Kong AI MCP Proxy](https://developer.konghq.com/plugins/ai-mcp-proxy/)
- [Kong AI MCP OAuth2](https://developer.konghq.com/plugins/ai-mcp-oauth2/)
- [Kong deck openapi2mcp](https://developer.konghq.com/deck/file/openapi2mcp/)
- [SDK de MCP em C# v2.0](https://devblogs.microsoft.com/dotnet/announcing-v20-of-the-official-mcp-csharp-sdk/)
- [ToolHive no Kubernetes](https://docs.stacklok.com/toolhive/guides-k8s/run-mcp-k8s)
- [IBM ContextForge](https://github.com/IBM/mcp-context-forge)
- [kmcp](https://pkg.go.dev/github.com/kagent-dev/kmcp@v0.2.6)

Guias e blogs (fornecedores ou terceiros; confirmar antes de citar à Mereo):
- [Agentgateway + Keycloak expondo OpenAPI como tools (AAIF)](https://aaif.io/blog/exposing-openapi-operations-as-authorized-mcp-tools-with-agentgateway-and-keycloak)
- [Resumo da revisão de julho de 2026 (Descope)](https://www.descope.com/blog/post/july-2026-mcp-revision)
- [Comparativo Composio × Kong](https://composio.dev/blog/composio-vs-kong-ai-gateway-mcp)
- [Geradores de MCP em 2026 (Scalar)](https://scalar.com/library/best-mcp-server-generators-2026)
- [10 geradores comparados (Zuplo)](https://zuplo.com/blog/mcp-server-generators-compared)
- [Speakeasy: gerar tools a partir de OpenAPI, limites e boas práticas](https://www.speakeasy.com/mcp/tool-design/generate-mcp-tools-from-openapi)
- [Cadenya: FastMCP, Stainless, Speakeasy, AgentCore](https://cadenya.com/other-content/openapi-specs-as-agent-tools-and-mcp)
- [Stacklok: plataformas MCP self-hosted em 2026](https://stacklok.com/blog/best-mcp-platforms-for-secure-self-hosted-deployments-2026/)
- [kagent doado à CNCF (The New Stack)](https://thenewstack.io/solo-io-donates-kagent-to-cncf-introduces-mcp-gateway/)
- [Google Cloud API Gateway com MCP](https://developers.googleblog.com/turn-your-rest-apis-into-mcp-tools-with-google-cloud-api-gateway/)

# Proposta · API pública e camada de MCPs da Mereo

## Etapa 1: padrões, ADRs e primeiras ferramentas para a BIA

> **RASCUNHO INTERNO v1 · 04/12/2026 · Quartzo → Mereo.** Antes de enviar: confirmar o R$/h (os valores abaixo usam R$ 200/h como referência), a leitura "EVC = WCF" e o nome do destinatário.

---

## 1. Por que começar por uma etapa menor

O escopo enviado pela Mereo aponta dois pontos que concentram o risco do projeto inteiro:
- **A norma de contrato** é "o único bloqueador real da Onda 1".
- **O acesso de aplicação** é "o item de maior variação do mapa", que pode dobrar se Keycloak e Kong cobrirem menos do que se supõe.

Propomos resolver os dois **antes** de comprometer o investimento das ondas, com um consumidor real: a **BIA**, o agente interno da Mereo. Ao fim da Etapa 1, a Mereo terá:
1. **As decisões de arquitetura escritas e aprovadas (ADRs):** autenticação, gateway (Kong ou alternativa), norma de contrato, stack do servidor MCP, padrão de fachada sobre WCF, e observabilidade e auditoria.
2. **De 5 a 9 ferramentas MCP em produção, usadas pela BIA,** em dois tipos de base:
   - **Pacote A: sobre uma API que já existe** (por exemplo, mbo-backend ou competences-backend). Prova o caminho barato das Ondas 1 e 5.
   - **Pacote B: sobre um serviço WCF do monólito,** por meio de uma fachada REST nova. Prova o caminho das Ondas 3 e 4 sem quebrar a regra de que o MCP só chama a API pública.
3. **Uma estimativa revisada das etapas seguintes,** feita com base no que foi decidido e medido, e não em suposições.

## 2. Visão geral das etapas

| Etapa | O que entrega | Tipo de valor | Horas | Valor (ref. R$ 200/h) |
|---|---|---|---:|---:|
| **1 · Padrões e BIA** | ADRs, fundação mínima, servidor MCP, 5 a 9 ferramentas na BIA | **Fechado** | **806 h** | **R$ 161.200** |
| 2 · Ondas com API pronta | Complemento da Fundação, Onda 1 completa, partes da Onda 5 com API (OKR, Atividades, Dashboards) | Indicativo, revisado ao fim da Etapa 1 | 899 h | R$ 179.800 |
| 3 · Ondas complexas | Sucessão (MVC), Remuneração variável (WCF), Carga em lote (SOAP), Estratégia e QuickMeeting (MVC), Eventos de saída | Indicativo, depois da validação | 1.386 h | R$ 277.200 |

A Mereo contrata a Etapa 1 agora. As Etapas 2 e 3 são cotadas de novo, com preço fechado, quando a Etapa 1 terminar.

## 3. Arquitetura da Etapa 1

```mermaid
flowchart LR
  USR["Colaboradores e gestores<br/>usam a BIA"]
  BIA["BIA<br/>agente interno da Mereo"]

  subgraph Mereo["Plataforma Mereo · um banco por cliente"]
    KC["Keycloak<br/>credencial da BIA + atuação em nome da pessoa"]
    GW["Gateway<br/>Kong ou alternativa (ADR)"]
    MCP["Servidor MCP<br/>5 a 9 ferramentas"]
    A["Pacote A · API pronta<br/>ex.: mbo-backend ou competences-backend"]
    F["Pacote B · fachada REST nova"]
    WCF["Serviço WCF do monólito"]
    DB[("Banco do cliente")]
    OBS["Observabilidade<br/>OpenTelemetry"]
  end

  USR --> BIA
  BIA -->|"MCP + token da pessoa"| MCP
  MCP -->|"só API pública"| GW
  GW -.->|"valida"| KC
  GW --> A
  GW --> F
  F --> WCF
  A --> DB
  WCF --> DB
  MCP -.-> OBS
  GW -.-> OBS
```

### Stakeholders, casos de uso e canais

```mermaid
flowchart LR
  subgraph ST["Stakeholders"]
    PROD["Produto Mereo<br/>escolhe as ferramentas"]
    ARQ["Arquitetura Mereo<br/>aprova as ADRs"]
    BIAT["Time da BIA"]
    USU["Usuários da BIA"]
    QZ["Quartzo"]
  end

  subgraph CAN["Canais"]
    C1["Ferramentas MCP"]
    C2["ADRs e norma de contrato"]
    C3["Painéis de observabilidade"]
  end

  subgraph UC["Casos de uso da Etapa 1"]
    U1["Decidir e registrar os padrões"]
    U2["BIA se autentica e age em nome da pessoa"]
    U3["BIA consulta dados por API pronta"]
    U4["BIA consulta dados por fachada sobre WCF"]
    U5["Acompanhar uso, latência e erros das ferramentas"]
  end

  ARQ --> C2 --> U1
  USU --> BIAT --> C1
  C1 --> U2 & U3 & U4
  ARQ --> C3 --> U5
  PROD -.->|"define a lista"| U3 & U4
  QZ -.->|"constrói"| C1 & C2 & C3
```

## 4. Etapa 1 em detalhe

### 4.1 Itens e valores (API e MCP em linhas separadas)

| # | Item | Linha | Horas | Valor |
|---|---|---|---:|---:|
| **Entendimento e decisões** | | | | |
| E1.1 | Imersão focada: acessos, repositório da API escolhida, serviço WCF escolhido, Keycloak, Kong e BIA | Projeto | 56 | R$ 11.200 |
| E1.2 | Mapa de autorização e roteamento por cliente: onde a autorização acontece e como a requisição chega ao banco certo | Projeto | 35 | R$ 7.000 |
| E1.3 | Seis ADRs: autenticação · gateway (Kong ou alternativa) · norma de contrato T1–T8 · stack e hospedagem do MCP · fachada REST sobre WCF · observabilidade e auditoria | Norma | 119 | R$ 23.800 |
| **Fundação mínima** | | | | |
| E1.4 | Credencial da BIA e atuação em nome da pessoa, respeitando a permissão dela e registrando quem agiu | API | 56 | R$ 11.200 |
| E1.5 | Isolamento por cliente, com teste automatizado entre dois clientes | API | 35 | R$ 7.000 |
| E1.6 | Norma em código: pacote .NET com envelope, erro, versionamento e idempotência | Norma | 35 | R$ 7.000 |
| **Servidor MCP** | | | | |
| E1.7 | Base do servidor MCP: autenticação, em nome de quem, declaração, versionamento e isolamento por cliente | MCP | 56 | R$ 11.200 |
| E1.8 | Infraestrutura e CI/CD (homologação e produção) | MCP | 35 | R$ 7.000 |
| E1.9 | Observabilidade: rastreio por ferramenta, métricas por ferramenta e por cliente, alertas | MCP | 21 | R$ 4.200 |
| **Pacote A · sobre API pronta** | | | | |
| E1.10 | Ajuste das operações escolhidas à norma | API | 35 | R$ 7.000 |
| E1.11 | Até 6 ferramentas MCP (no máximo 1 de escrita, reversível e com confirmação) | MCP | 35 | R$ 7.000 |
| **Pacote B · sobre WCF** | | | | |
| E1.12 | Fachada REST nova sobre 1 serviço WCF, só leitura | API | 56 | R$ 11.200 |
| E1.13 | Até 3 ferramentas MCP | MCP | 21 | R$ 4.200 |
| **Fechamento** | | | | |
| E1.14 | Integração com a BIA, testes e homologação | Projeto | 56 | R$ 11.200 |
| E1.15 | Plano de evolução: Etapas 2 e 3 reestimadas com base nas ADRs | Projeto | 21 | R$ 4.200 |
| | **Subtotal** | | **672** | **R$ 134.400** |
| | Reserva de risco (20%: autenticação e autorização ainda sem documentação) | | 134 | R$ 26.800 |
| | **Total da Etapa 1** | | **806** | **R$ 161.200** |

**Ferramentas além do pacote:**
- Ferramenta de leitura sobre API pronta: 8 h.
- Ferramenta de escrita com confirmação: 17 h.
- Outro serviço WCF: cotado à parte.

### 4.2 Critérios para escolher as ferramentas da BIA

A Mereo envia a lista de ferramentas que a BIA quer usar, e nós a validamos com a Mereo segundo estes critérios:
1. **A maioria é de leitura.** No máximo uma ferramenta de escrita, num ponto onde errar é reversível, como Atividades. Nada que alimente apuração ou feche etapa de ciclo.
2. **O Pacote A usa uma única API pronta** e com bom contrato. Metas (mbo-backend) e Competências (competences-backend) são as melhores candidatas.
3. **O Pacote B usa um único serviço WCF, só leitura,** e que não exija migrar os chamadores internos.
4. **Cada ferramenta corresponde a uma intenção da BIA,** não a um endpoint.

### 4.3 Critérios de aceite
- A BIA se autentica sem usuário e senha, age em nome da pessoa e não enxerga dado fora da permissão dela nem de outro cliente.
- As ferramentas dos dois pacotes respondem em homologação e em produção, seguindo a norma: erro com código estável e classe, versão e, se houver escrita, idempotência.
- Cada chamada de ferramenta aparece num rastreio único, do MCP até a API, com métricas e alertas na stack de observabilidade da Mereo.
- As seis ADRs foram aprovadas pela Arquitetura da Mereo.
- O plano de evolução das Etapas 2 e 3 foi entregue.

### 4.4 Fora da Etapa 1
- Credenciais para sistemas externos dos clientes da Mereo, limite e medição de uso, e publicação de OpenAPI para terceiros. Entram na Etapa 2.
- Mais de uma API pronta ou mais de um serviço WCF.
- Escrita em Metas ou Competências.
- Migração dos chamadores internos do WCF.
- MCP de suporte interno (opcional na Etapa 2).
- Alterações na BIA em si.
- Custos de nuvem e licenças.

## 5. Etapas 2 e 3 (indicativas)

**Etapa 2 · Ondas com API pronta: 899 h, ~R$ 179,8 mil.**
- Complemento da Fundação: credenciais para os clientes, auditoria, limite e medição, OpenAPI publicado.
- Onda 1 completa: Pessoas e estrutura, Metas, Competências e Atividades, com API e MCP.
- Partes da Onda 5 que já têm API: OKR, Atividades e Dashboards.
- O que a Etapa 1 já tiver entregado é abatido.
- Opcional: MCP de suporte interno, 67 h.

**Etapa 3 · Ondas complexas: 1.386 h, ~R$ 277,2 mil.**
- Sucessão, Estratégia e QuickMeeting (hoje só têm telas MVC).
- Remuneração variável e Carga em lote (hoje são WCF e SOAP).
- Eventos de saída (não existem hoje).

A Carga em lote pode subir para a Etapa 2 se o Pacote B validar o padrão de fachada sobre WCF.

## 6. Premissas e dependências da Mereo
1. Acesso aos repositórios, aos ambientes de desenvolvimento e homologação, ao Keycloak, ao Kong e ao ambiente da BIA antes do início. O prazo conta a partir dos acessos.
2. A lista de ferramentas da BIA é entregue até o fim da 1ª semana, já com a API pronta e o serviço WCF escolhidos.
3. A Arquitetura da Mereo aprova cada ADR em até 5 dias úteis.
4. A BIA consegue consumir um servidor MCP remoto (transporte HTTP) com autenticação OAuth.
5. A Mereo indica a stack de observabilidade onde a telemetria deve chegar.
6. Revisão de código pelo time da Mereo em até 2 dias úteis.
7. Hospedagem e custos de nuvem ficam com a Mereo.

## 7. Cronograma e time

**Time:**
- 1 líder técnico e arquiteto .NET, com 50% de dedicação.
- 2 desenvolvedores backend .NET, em tempo integral.
- 1 QA, com 25% de dedicação.

**Duração:** cerca de 9 semanas.

| Semanas | Atividades |
|---|---|
| 1 e 2 | Imersão, mapa de autorização, lista de ferramentas da BIA fechada |
| 2 a 5 | ADRs escritas e aprovadas. Base do servidor MCP e credencial da BIA começam em paralelo |
| 4 a 7 | Pacote A |
| 5 a 8 | Pacote B (fachada sobre WCF) |
| 8 e 9 | Integração com a BIA, homologação, entrada em produção, plano de evolução |

## 8. Próximos passos
1. A Mereo envia a lista de ferramentas que a BIA quer usar.
2. Workshop de 2 horas com Produto e Arquitetura para escolher a API pronta e o serviço WCF, e para alinhar os critérios das ADRs.
3. Proposta final da Etapa 1, com o preço confirmado.

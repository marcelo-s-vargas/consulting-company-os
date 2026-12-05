# Mereo · API pública e camada de MCPs — análise e estimativa v1

> 03/12/2026 · Base: "API pública e camada de MCPs — escopo para o fornecedor" (Produto Mereo, 02/12/2026). Régua `padroes/estimativas.md` v1 (1 ponto = 7 h). Perguntas e riscos em `perguntas_e_riscos.md`.
> Status: **rascunho interno**. Ainda não vai para a Mereo. Revisar a pontuação com o time.

## 1. O que a Mereo está pedindo, em uma página

**O problema.** São 1.030 superfícies HTTP em 33 repositórios, todas feitas para consumo interno. Nenhuma é API pública. Falta autenticação de aplicação (o `/oauth/token` só tem grant de senha), falta contrato publicado (OpenAPI cobre 189 das 1.030) e falta norma de rota, versão, paginação e erro.

**O que entregar.**
1. **Fundação.** Acesso máquina a máquina e de agente em nome de pessoa, a norma de contrato (T1 a T8) e a base do servidor de MCP, com um MCP de suporte interno como prova de conceito.
2. **Onda 1.** 25 operações (21 leituras e 4 escritas) em Pessoas e Estrutura, Metas e Competências, mais 3 MCPs com 10 ferramentas e um piloto de escrita por agente em Atividades (5 operações e 3 ferramentas, em linha própria).
3. **Ondas 2 a 6, com valor indicativo.** Sucessão, Remuneração Variável, Carga em lote, Onda 5 (cinco escopos menores) e Eventos de saída.

**As três regras que mais pesam no desenho.**
- **O MCP é fachada.** O MCP de um módulo só chama a API pública dele, sem acesso a banco, serviço interno ou SOAP. Cada MCP é cotado dentro do seu módulo, em linha separada da API. A única exceção é o MCP de suporte interno, que lê o schema corporativo direto.
- **Uma ferramenta corresponde a uma intenção, não a um endpoint.** O recorte das ferramentas da Onda 1 já veio pronto.
- **Escrita por agente com confirmação e desfazer.** O piloto em Atividades existe para provar isso antes de um agente tocar Metas ou Avaliação.

**O que eles querem de volta.** Orçamento em 3 fases, com valor por fase e por item e API e MCP sempre em linhas separadas. Para cada fase: premissas que mudam o preço, o que fica de fora, cronograma, dependências e time. A Onda 1 recebe **valor indicativo** até a Mereo entregar três coisas: o recorte de dado pessoal, o alinhamento com a equipe de Metas e a situação do acesso por ambiente (V1 e V6).

**Leitura nossa.** O escopo é bem escrito e honesto sobre o que não sabe. O maior risco não é o volume de código. É a **Fundação**: onde a autorização de fato acontece, como uma credencial chega ao banco certo numa plataforma single-tenant e se Keycloak e Kong cobrem o que supomos. O próprio documento diz que esse item pode dobrar. Por isso a Fundação começa com imersão e mapa de autorização pontuados à parte.

## 2. Diagrama C4 (contexto e containers)

```mermaid
flowchart LR
  subgraph Consumidores
    SIS["Sistema do cliente Mereo<br/>ERP, folha, BI"]
    AGT["Agente de IA<br/>age em nome de uma pessoa"]
    SUPU["Time de suporte Mereo"]
  end

  subgraph Mereo["Plataforma Mereo · single-tenant, um banco por cliente"]
    KONG["Kong · gateway<br/>valida token, limite, medição"]
    KC["Keycloak · IDP<br/>client credentials + delegação (novo)"]

    subgraph MCPS["Servidor de ferramentas MCP (novo)"]
      MP["MCP Pessoas · 4 ferramentas"]
      MM["MCP Metas · 3 ferramentas"]
      MC["MCP Competências · 3 ferramentas"]
      MA["MCP Atividades · piloto, 3 ferramentas"]
      MS["MCP Suporte interno"]
    end

    subgraph API["API pública /api/v1 · norma T1–T8 (novo contrato)"]
      CORE["core-api / core-backend<br/>13 operações"]
      MBO["mbo-backend · 5 operações"]
      COMP["competences-backend · 7 operações"]
      TASK["tasks · 5 operações (piloto)"]
    end

    MONO["Monólito MereoGR<br/>MVC, SOAP/WCF · fora da Onda 1"]
    DBC[("Banco do cliente")]
    CORP[("Schema corporativo<br/>chamados, contratos, integrações")]
  end

  SIS -->|"token de aplicação"| KONG
  AGT -->|"protocolo MCP"| MCPS
  SUPU --> MS
  MP & MM & MC & MA -->|"só API pública"| KONG
  KONG -.->|"valida"| KC
  KONG --> CORE & MBO & COMP & TASK
  CORE & MBO & COMP & TASK --> DBC
  MONO --> DBC
  MS -->|"exceção: leitura direta"| CORP
```

## 3. Stakeholders, casos de uso e canais

```mermaid
flowchart LR
  subgraph ST["Stakeholders"]
    PROD["Produto Mereo<br/>dono do escopo e da ordem das ondas"]
    ARQ["Arquitetura Mereo<br/>V1/V6, norma, stack do MCP"]
    EQM["Equipe de Metas<br/>extração do monólito em curso"]
    SUP["Suporte Mereo"]
    TI["TI dos clientes da Mereo<br/>integra sistemas"]
    PES["Colaboradores e gestores<br/>em nome de quem o agente age"]
    QZ["Quartzo · fornecedor"]
  end

  subgraph CAN["Canais"]
    C1["API REST pública + OpenAPI"]
    C2["Ferramentas MCP"]
    C3["Console de credenciais<br/>(emitir, revogar, auditar)"]
  end

  subgraph UC["Casos de uso · Fundação e Onda 1"]
    U1["Emitir e revogar credencial de aplicação"]
    U2["Consultar pessoa, área, cargo e ciclo vigente"]
    U3["Buscar metas e lançar realizado, previsto e projetado"]
    U4["Consultar avaliação, submeter e ver nota apurada"]
    U5["Criar, listar, concluir e reabrir atividade (piloto)"]
    U6["Consultar chamados, bugs e contrato de um cliente"]
  end

  TI --> C1 & C3
  PES --> C2
  SUP --> C2
  C3 --> U1
  C1 --> U2 & U3 & U4
  C2 --> U2 & U3 & U4 & U5 & U6
  PROD -.->|"aprova escopo e aceite"| UC
  ARQ -.->|"decide stack e norma"| C1 & C2
  EQM -.->|"sobreposição"| U3
  QZ -.->|"constrói"| C1 & C2 & C3
```

## 4. Estimativa por fase

Régua v1: **1 ponto = 7 h**. Reserva de risco de **+20%** nas três fases, porque integramos com sistemas de terceiros sem documentação (Keycloak e Kong com estado incerto por ambiente, autorização não documentada, single-tenant não descrito). As horas incluem desenvolvimento, testes, revisão, deploy, reuniões e gestão. Infraestrutura e nuvem ficam de fora.

### Fase 1 · Fundação (valor definitivo, condicionado às premissas P1 a P3)

| # | Item | Linha | Pontos | Âncora / justificativa |
|---|---|---|---:|---|
| 1.0 | Imersão: acessos, ambientes, leitura de mbo-backend, core-api, competences e integracoes-afya, confirmação de V1 e V6 com a Arquitetura | Projeto | 13 | Igual à imersão da Massalas, num código que não é nosso |
| 1.1 | Mapa de autorização real: onde a autorização acontece (3 de 261 endpoints declaram, e os 3 são `AllowAnonymous`) e como a requisição chega ao banco do cliente | Projeto | 5 | Investigação isolada, com saída escrita |
| 1.2 | Acesso de aplicação: grant client credentials no Keycloak e credencial presa a um cliente | API | 8 | Integração com regra forte |
| 1.3 | Isolamento por cliente: da credencial ao banco certo, numa plataforma single-tenant | API | 8 | Integração; **item de maior variação** |
| 1.4 | Agente em nome de pessoa: delegação (token exchange), permissão da pessoa respeitada e registro de quem agiu | API | 8 | Regra de negócio forte |
| 1.5 | Auditoria de emissão, uso e revogação, mais limite e medição no Kong | API | 5 | Infraestrutura padrão |
| 1.6 | Norma de contrato escrita (T1 a T8, aplicabilidade, modelo de erro com classes), extraída de mbo-backend e integracoes-afya | Norma | 5 | Documento com decisão técnica |
| 1.7 | Pacote compartilhado .NET: envelope, paginação, erro consolidado, versionamento e idempotência (T7) com armazenamento de chave | Norma | 8 | Componente reutilizado por todas as ondas |
| 1.8 | OpenAPI por versão e publicação da documentação | Norma | 5 | Infraestrutura padrão |
| 1.9 | Recomendação da stack do servidor MCP (ADR) | MCP | 2 | Tarefa técnica isolada |
| 1.10 | Base do servidor de ferramentas: autenticação, em nome de quem, declaração, versionamento e isolamento por cliente atravessando a chamada | MCP | 8 | Integração com regra forte |
| 1.11 | Infraestrutura e CI/CD do servidor MCP (homologação e produção) | MCP | 5 | Igual a "Nuvem com homologação e produção, CI/CD" |
| 1.12 | MCP de suporte interno: até 6 ferramentas de leitura sobre o schema corporativo | MCP | 8 | Módulo com integração |
| | **Total Fase 1** | | **88** | |

88 pontos × 7 h = **616 h** · reserva de 20% = **123 h** · **total 739 h**

### Fase 2 · Onda 1 (valor indicativo até a Mereo entregar os três insumos)

| # | Item | Linha | Pontos | Âncora / justificativa |
|---|---|---|---:|---|
| **Pessoas e estrutura** | | | | |
| 2.1 | Colaboradores e pessoas (op. 1 a 4): lote por id e por código com não encontrados, listagem com filtro de área e descendentes, separação entre vínculo e dado pessoal | API | 8 | Regra forte (lote parcial, recorte de dado pessoal) |
| 2.2 | Áreas (op. 5 a 7): árvore navegável com profundidade máxima e subordinadas | API | 5 | Lista com regras |
| 2.3 | Cargos, ciclo vigente e localidades (op. 8 a 13) | API | 5 | Seis leituras simples; o ciclo diz se aceita escrita |
| 2.4 | Consolidação core-api × core-backend, resolução por código do cliente (T3) e OpenAPI | API | 8 | Dois serviços com convenções diferentes |
| 2.5 | MCP Pessoas: `find_employee`, `get_area_tree`, `get_job_position`, `get_current_cycle` | MCP | 5 | Fachada com quatro ferramentas, só leitura |
| **Metas** | | | | |
| 2.6 | Metas (op. 14 a 18): publicar o contrato do mbo-backend na norma, com idempotência nas 3 escritas e recusa fora do ciclo | API | 8 | Melhor contrato da casa, mas com 3 escritas idempotentes |
| 2.7 | MCP Metas: `search_goals`, `get_goal_summary`, `update_goal_value` com confirmação explícita | MCP | 5 | Escrita que alimenta apuração |
| **Competências** | | | | |
| 2.8 | Leitura dos 8 endpoints `ai-assistant/*` antes de desenhar o MCP | Projeto | 2 | Investigação isolada |
| 2.9 | Leituras (op. 19, 20, 22, 24 e 25) | API | 3 | Publicação quase direta |
| 2.10 | Referência estável de pergunta e opção entre ciclos (op. 21) | API | 5 | Regra de identidade estável |
| 2.11 | Submissão (op. 23), assumindo "encerrar avaliação já preenchida" (premissa P6) | API | 5 | Escrita idempotente validada contra a etapa |
| 2.12 | MCP Competências: `get_assessment`, `submit_assessment`, `get_assessment_result` | MCP | 5 | Fachada com escrita |
| **Piloto de escrita por agente · Atividades (linha própria)** | | | | |
| 2.13 | API mínima de tasks: 5 operações, incluindo a reabertura se ainda não existir | API | 5 | Contrato já tipado |
| 2.14 | MCP Atividades: `create_task`, `list_tasks`, `complete_task` e demonstração de desfazer | MCP | 5 | Fachada com escrita e reversão |
| **Transversal da onda** | | | | |
| 2.15 | Catálogo de erros da Onda 1, estendendo os 36 códigos de Competências | Norma | 3 | Lista com regras |
| 2.16 | Testes de contrato, prova com agente real e homologação da onda | Projeto | 8 | Fechamento da onda |
| | **Total Fase 2** | | **85** | API 52 · MCP 20 · outros 13 |

85 pontos × 7 h = **595 h** · reserva de 20% = **119 h** · **total 714 h**

Separação pedida pela Mereo:

| Módulo | API (pts) | MCP (pts) |
|---|---:|---:|
| Pessoas e estrutura | 26 | 5 |
| Metas | 8 | 5 |
| Competências | 13 (+2 de investigação) | 5 |
| Piloto Atividades | 5 | 5 |

### Fase 3 · Ondas 2 a 6 (valor indicativo)

| Onda | Item | Linha | Pontos | Observação |
|---|---|---|---:|---|
| 2 · Sucessão | Spike de desenho com timebox (vem antes de qualquer linha) | Projeto | 8 | Valor e prazo próprios, como o escopo pede |
| | 9 capacidades a construir: ciclo e instância 5 · matriz 8 · calibragem 8 · cargo crítico por ciclo 5 · risco de perda 5 · potencial 5 · avaliação de sucessão 8 · resultado 5 · plano de ação 5 | API | 54 | Construção a partir de 84 telas MVC; nenhuma API existe |
| | Regras de visibilidade para credencial de agente (sem cargo nem área) | API | 8 | Regra forte |
| | MCP Sucessão | MCP | ? | A definir com a API, como o próprio escopo diz |
| | **Subtotal Onda 2** | | **70** | |
| 3 · Remuneração variável | Inventário dos chamadores internos de cada operação SOAP | Projeto | 5 | Ninguém contou ainda |
| | Apuração do período e premiação por colaborador | API | 8 | |
| | Regras, faixas do plano e matriz de elegibilidade | API | 8 | |
| | Migração dos chamadores internos | API | 8 | Arqueologia; depende do inventário |
| | MCP: `get_employee_scores`, `get_compensation_result` | MCP | 3 | Só leitura |
| | **Subtotal Onda 3** | | **32** | Supõe que RV e RVO não precisam ser separados |
| 4 · Carga em lote | Camada assíncrona genérica (`batch` + `progress/{id}`) | API | 8 | Padrão Afya |
| | Pessoas, áreas, cargos e localidades | API | 8 | |
| | Metas e resultados | API | 5 | |
| | Demais 8 entidades das 14 | API | 8 | Lista a confirmar |
| | Erro linha a linha e reenvio só do que falhou | API | 5 | |
| | **Subtotal Onda 4** | | **34** | Sem MCP, por decisão do escopo |
| 5 · Cinco escopos | OKR: tipar respostas e publicar OpenAPI | API | 3 | |
| | OKR: 4 ferramentas, incluindo `update_key_result_value` | MCP | 5 | |
| | Atividades: o que ficou fora do piloto | API | 2 | |
| | Dashboards: listar painéis e devolver a URL pública | API | 2 | Antes, revisar a autorização da URL pública |
| | Dashboards: `list_dashboards`, `get_dashboard_url` | MCP | 2 | |
| | Estratégia: API nova a partir de 2 superfícies MVC | API | 5 | Custo de desenho |
| | QuickMeeting: API nova a partir de 1 superfície | API | 3 | |
| | **Subtotal Onda 5** | | **22** | |
| 6 · Eventos de saída | Assinaturas: criar, listar e revogar | API | 5 | |
| | Motor de entrega com retentativa, assinatura e outbox | API | 8 | Molde: `WhatsappWebhooksController` |
| | Primeiro evento: resultado lançado | API | 5 | |
| | Histórico de entregas e reenvio | API | 3 | |
| | **Subtotal Onda 6** | | **21** | Só entra quando houver consumidor |
| | **Total Fase 3** | | **179** | sem o MCP de Sucessão |

| Onda | Pontos | Horas-base | Reserva 20% | Total |
|---|---:|---:|---:|---:|
| 2 · Sucessão | 70 | 490 | 98 | 588 h |
| 3 · Remuneração variável | 32 | 224 | 45 | 269 h |
| 4 · Carga em lote | 34 | 238 | 48 | 286 h |
| 5 · Cinco escopos | 22 | 154 | 31 | 185 h |
| 6 · Eventos de saída | 21 | 147 | 29 | 176 h |
| **Fase 3** | **179** | **1.253** | **251** | **1.504 h** |

Se a Carga em lote subir de posição (ela é pré-requisito das ondas 2 e 3), o valor não muda: ela não depende de outra onda. Muda só o cronograma.

### Resumo

| Fase | Tipo de valor | Pontos | Horas-base | Reserva | Total | Referência a R$ 200/h |
|---|---|---:|---:|---:|---:|---:|
| 1 · Fundação | Definitivo, com premissas | 88 | 616 | 123 | **739 h** | R$ 147,8 mil |
| 2 · Onda 1 | Indicativo | 85 | 595 | 119 | **714 h** | R$ 142,8 mil |
| 3 · Ondas 2 a 6 | Indicativo | 179 | 1.253 | 251 | **1.504 h** | R$ 300,8 mil |
| **Total** | | **352** | **2.464** | **493** | **2.957 h** | **R$ 591,4 mil** |

R$ 200/h é a taxa usada na Massalas, e está aqui só como referência. O preço para a Mereo é decisão comercial ainda aberta (ver pergunta C1).

## 5. Premissas que, se mudarem, mudam o preço

| # | Premissa | Se não valer |
|---|---|---|
| P1 | Keycloak e Kong já sustentam client credentials e validação de token em V1 e V6. Só configuramos e estendemos | Itens 1.2 a 1.5 podem dobrar (+29 pts) |
| P2 | Existe um caminho conhecido da credencial ao banco do cliente (roteamento por tenant), mesmo que não documentado | 1.3 vira "?" até o mapa de autorização (1.1) |
| P3 | Quartzo escreve a norma e a Arquitetura Mereo aprova em até 5 dias úteis | Onda 1 inteira atrasa (a norma é o único bloqueador real) |
| P4 | A Onda 1 roda nos serviços .NET 8 (core-api, core-backend, mbo-backend, competences-backend, tasks), sem tocar o monólito | Repontuar os itens afetados |
| P5 | A Mereo entrega o recorte de dado pessoal antes do início da Onda 1 | 2.1 e 2.5 repontuados |
| P6 | A operação 23 encerra uma avaliação já preenchida | Se enviar todas as respostas numa chamada: +3 pts em 2.11 |
| P7 | A extração de Metas pela outra equipe não muda os 5 endpoints do mbo-backend | Se a extração entregar parte do item 2.6, ele cai. Se mudar o contrato, ele sobe |
| P8 | O MCP de suporte interno tem até 6 ferramentas, todas de leitura | Repontuar 1.12 |
| P9 | A Mereo fornece acesso aos repositórios, ambientes de desenvolvimento e homologação e revisão de código em até 2 dias úteis. O prazo conta a partir dos acessos | Atraso de cronograma, não de pontos |
| P10 | Hospedagem e nuvem do servidor MCP ficam com a Mereo | Fora do preço |

## 6. O que fica de fora de cada fase

- **Fase 1:** API de qualquer módulo, MCP de produto, mudança no monólito, portal de desenvolvedor com cadastro self-service, custos de infraestrutura.
- **Fase 2:** histórico de área e cargo (só existe em SOAP), `metadata-endpoints`, escrita por agente fora do piloto e de Metas e Competências, migração dos chamadores internos para as rotas novas (as rotas atuais continuam disponíveis).
- **Fase 3:** MCP de Sucessão (a definir com a API), escrita em Remuneração variável, MCP de Carga em lote, as 17 operações de conceder e revogar acesso a Dashboards e qualquer evento além do "resultado lançado".
- **Todas as fases:** homologação com clientes da Mereo, suporte em produção depois do aceite e custos de nuvem e licença.

## 7. Cronograma proposto

**Time:** líder técnico e arquiteto .NET (50%), 2 desenvolvedores backend .NET (100%) e QA (25%). São cerca de 2,75 pessoas, ou ~385 h/mês.

| Fase | Duração | Sequência |
|---|---|---|
| 1 · Fundação | ~2 meses | Semanas 1 e 2: imersão e mapa de autorização. Semanas 2 a 4: norma escrita, ADR da stack MCP e MCP de suporte interno em paralelo. Semanas 4 a 8: acesso de aplicação, pacote compartilhado, base do servidor MCP e OpenAPI |
| 2 · Onda 1 | ~2 meses, com 1 mês sobreposto à Fase 1 | Pessoas começa assim que a norma for aprovada (é o multiplicador). Metas e Competências em paralelo. Piloto Atividades antes de qualquer MCP com escrita em Metas ou Competências |
| 3 · Ondas 2 a 6 | ~4 meses no mesmo time. Com um quarto desenvolvedor, ~3 meses | Carga em lote pode correr em paralelo desde a Onda 1. Spike de Sucessão antes da Onda 2. Onda 6 só com consumidor |

**Dependências da Mereo:** acessos e ambientes (antes do dia 1); confirmação de V1 e V6 pela Arquitetura; aprovação da norma; decisão da stack MCP; recorte de dado pessoal; alinhamento com a equipe de Metas; separação RV × RVO (antes da Onda 3); revisão da URL pública de Dashboards (antes da Onda 5).

## 8. Recomendações para levar à Mereo
1. **Stack do servidor MCP:** C# em .NET 8 com o SDK oficial de MCP para C# e transporte HTTP, autenticando no Keycloak. É a mesma stack da casa, o que facilita a manutenção pelo time deles. Validar no ADR (item 1.9).
2. **Fachada fina de verdade:** cada ferramenta MCP chama a API pública com o token da pessoa. Sem atalhos, inclusive nos testes.
3. **Piloto de Atividades antes de Metas:** concordamos com o escopo. É o lugar barato para errar a escrita por agente.
4. **Pagar a Fundação como fase fechada e a Onda 1 por módulo:** cada módulo da Onda 1 vira um marco com aceite próprio (Pessoas, Metas, Competências, Piloto).

## 9. Próximos passos
1. Revisar esta pontuação com o time (Flá) e ajustar.
2. Enviar à Mereo as perguntas de `perguntas_e_riscos.md`. As de Fundação vêm primeiro.
3. Fechar o R$/h e o modelo comercial (preço por fase × banco de horas).
4. Montar a proposta v1 no formato que a Mereo pediu (fase → item → API e MCP em linhas separadas → premissas → fora → cronograma → time).

# Padrão de desenvolvimento com IA: resumo para replicar em outra empresa

> Versão de 06/12/2026. Resumo do que uma consultoria de software montou para que pessoas e agentes de IA trabalhem com o mesmo padrão. Os dados de clientes, os preços e os nomes internos foram retirados. Use como ponto de partida, não como regra pronta.

## Para o agente que vai ler isto
1. Leia o documento inteiro antes de propor qualquer coisa.
2. **Não copie tudo.** Comece pelas perguntas da seção 9 e adapte cada parte ao tamanho do time, às ferramentas e ao tipo de projeto da empresa.
3. Proponha a implantação em fases (seção 8) e um projeto piloto. Não proponha uma mudança geral de uma vez.
4. Antes de citar um número das fontes (seção 10) para pessoas da empresa, confirme na fonte original. Alguns vieram de resumos.

---

## 1. A ideia central
Um **repositório git que funciona como o "sistema operacional" da empresa**. Ele guarda os padrões, as skills dos agentes e o material de cada cliente, e serve igualmente para pessoas e para agentes de IA (Claude Code, Codex, Cursor). Ao abrir o repositório, o agente lê as regras e trabalha do mesmo jeito que o time.

Três convicções guiam o desenho, todas apoiadas nas fontes da seção 10:
- **A IA aumenta o volume, e o gargalo passa para a revisão e a verificação.** O ganho real depende de disciplina guardada no repositório: specs, configuração dos agentes, testes.
- **Regra importante vira checagem automática** (lint, teste, hook, CI). Texto de instrução serve de contexto, não de garantia.
- **Adotar por evidência.** Estrela no GitHub serve para descobrir uma ferramenta, não para adotá-la. Toda prática nova passa por um teste com métrica antes de virar regra.

## 2. Estrutura do repositório
```
AGENTS.md              regras para qualquer agente (curto, < 200 linhas)
CLAUDE.md              só "@AGENTS.md", para o Claude Code ler o mesmo arquivo
standards/             padrões: régua de estimativa, engenharia, marca, radar, plano de implantação
skills/<nome>/SKILL.md passo a passo de tarefas recorrentes (ex.: estimar projeto)
templates/repo-codigo/ kit que vai em cada repositório de código
clients/<Cliente>/projects/<Projeto>/
    README.md          resumo e situação
    meetings/          transcrições
    upstream/          análise, estimativa, perguntas e riscos, comparativos
    proposta_vN.md     proposta enviada
```
**Lição aprendida:** separe o **comercial** (preços, propostas, documentos de clientes) dos **padrões de engenharia**. Se não separar, todo dev passa a ter acesso a preços e documentos de todos os clientes.

## 3. Estimativa: régua de pontos × horas
- Uma tabela de pontos (1, 2, 3, 5, 8, 13), cada valor com **âncoras reais** de projetos passados, e uma conversão fixa (ex.: 1 ponto = 7 h de esforço total do time).
- Cada item é pontuado **por comparação com uma âncora**, nunca em horas direto. Na dúvida entre dois valores, fica o maior.
- Item de 21 pontos ou mais é quebrado. Item que ninguém entende recebe "?", fica fora do total e vira pergunta de discovery.
- **Reserva de risco em linha separada**, com o motivo: +10% quando tudo é conhecido, +20% quando há hardware ou terceiros sem documentação.
- **Nunca baixar pontos para caber no orçamento.** Se não couber, corta-se escopo ou muda-se o preço, e a decisão fica escrita.
- **Calibração:** ao fechar cada projeto, as horas reais por item entram na tabela da régua, que é recalibrada. **Esse é o único caminho para a IA baratear o preço: com horas medidas, nunca com ganho suposto.**
- Formato de proposta que funcionou: uma **Etapa 1 pequena e fechada**, que resolve os maiores riscos e as decisões de arquitetura, seguida de **etapas indicativas**, recotadas ao fim da Etapa 1.

## 4. Fluxo de desenvolvimento em 5 fases
| Fase | Artefatos | Portão de saída |
|---|---|---|
| **Entender** | Transcrições, briefing, perguntas e riscos, diagramas C4 e de stakeholders | Perguntas críticas respondidas |
| **Lapidar** | Estimativa pela régua, proposta, threat model, primeiras ADRs | Proposta aceita e spec aprovada |
| **Construir** | `AGENTS.md` do repositório, specs por módulo, ADRs, PR com template | PR com verificação (ciclo por PR) |
| **Verificar** | CI verde, achados da revisão, relatório de homologação | Homologação aceita |
| **Entregar** | Relatório de entrega, horas reais na régua, retro → mudanças em `AGENTS.md` e skills | — |

Ritos: discovery com o cliente, revisão interna da estimativa, kickoff técnico (instalação do kit e threat model), daily de 15 min, revisão de PR proporcional ao risco, demo semanal, homologação assistida e retro de 30 min por fase.

## 5. Padrão de engenharia
**Adotar já em todo repositório de código:**
1. `AGENTS.md` curto, mantido vivo e revisado a cada fase do projeto.
2. Regra importante vira lint, teste de arquitetura, hook ou CI.
3. Toda tarefa de agente segue o ciclo explorar → planejar → implementar → PR e tem **uma verificação que o próprio agente roda** (teste, build, screenshot).
4. Nenhum segredo e nenhum dado real de cliente no repositório nem no contexto do agente. Usar dados sintéticos e varredura de segredos no pre-commit e no CI.
5. Agente com o mínimo de permissão: sem acesso a produção e com comandos negados.
6. Threat modeling no início do projeto, incluindo riscos de IA quando o produto tiver agente (OWASP Top 10 for Agentic Applications).
7. Mutation testing nos módulos críticos, para saber se os testes gerados por IA pegam bug.
8. Template de PR com o risco (alto ou baixo), como verificar e o link para a spec.

**Testar num projeto piloto antes de virar regra:**
- Spec antes do código, com aprovação entre as fases (GitHub Spec Kit, AWS Kiro ou o método AI-DLC da AWS).
- Um agente avaliador separado do agente que gera o código, testando as telas com Playwright.
- Revisão proporcional ao risco: dois humanos nos caminhos críticos e revisão por IA mais um humano no resto.
- Regras de negócio como tabelas de casos (YAML ou JSON), mais mutation testing.
- Um ambiente efêmero por PR, com as dependências simuladas. A revisão de diff não executa o código e deixa passar contrato quebrado e migração que falha.

**Evitar:**
- Aprovação humana de fachada, que ninguém consegue de fato avaliar.
- Medir produtividade por linhas de código, commits ou % de código gerado por IA.
- Instalar bibliotecas grandes de skills da comunidade sem ler.
- Acumular instruções contraditórias.
- Usar o modelo mais caro em tudo.

## 6. Kit de projeto (vai em cada repositório de código)
`AGENTS.md` (modelo com seções fixas: contexto, comandos, arquitetura, caminhos críticos, dados permitidos) · `CLAUDE.md` → `@AGENTS.md` · `docs/specs/` · `docs/adr/` · template de PR · `CODEOWNERS` para os caminhos críticos · workflow de CI (lint, testes, arquitetura, segredos, mutation) · pre-commit.
Em repositório do cliente, combine antes o que pode entrar: CI, apps do GitHub, CODEOWNERS.

## 7. Radar de inovação (como acompanhar o estado da arte)
- **Fontes e frequência:**
  - Semanal: GitHub Trending, Hacker News, Reddit, X.
  - Mensal: blogs de engenharia (Anthropic, OpenAI, Google, AWS, Microsoft, Atlassian) e alertas do arXiv cs.SE.
  - Semestral: Thoughtworks Technology Radar, DORA, Atlassian State of DevEx, OWASP.
- **Anéis:** Adotar · Testar · Avaliar · Evitar.
- **Nível de evidência:**
  - A: estudo com dados.
  - B: relato de engenharia de big tech.
  - C: comunidade.

  Item com evidência só C não passa de Avaliar sem um teste interno.
- **Cartão de experimento:** hipótese, métrica, escopo, prazo e critério de saída. O resultado volta para o radar.
- **O que medir:** horas reais por ponto, retrabalho, tempo de revisão, reverts, defeitos que escaparam, custo de tokens por item.
- A varredura semanal pode ser feita por um agente agendado, que deixa um rascunho para revisão humana.

## 8. Implantação: duas versões e um rollout
| | Versão A: time grande, uma ferramenta | Versão B: time pequeno, ferramentas mistas |
|---|---|---|
| Perfil | Mais de 15 pessoas, Claude Code com plano Team ou Enterprise | Até 5 pessoas, cada uma com Claude Code, Codex ou Cursor |
| Como o padrão chega | Configuração gerenciada pela organização (permissões, hooks, plugins obrigatórios, telemetria) + marketplace privado de plugins num repositório git | Arquivos abertos no repositório (`AGENTS.md`, `SKILL.md`, que as três ferramentas leem) + script de sincronização |
| Como é garantido | Política central **e** CI. Revisão de PR com Claude Ship (Code Review, PR Steward, Claude Approvals em modo observação) | **Só CI** e revisão humana. Nada depende da ferramenta de cada um |
| Governança | Dono do padrão + guardiões por área + um champion por projeto | Dono do padrão aprova tudo e revisão mensal com o time |
| Custo | Assentos e tokens | Quase zero |

Gatilho para sair da B e ir para a A: mais de 8 pessoas ou mais de 4 projetos de código ao mesmo tempo. O kit e o CI são os mesmos nas duas versões, então a migração só acrescenta peças.

**Rollout:**
1. **Fundação** (1 semana): padrão de engenharia escrito, limpeza de segredos.
2. **Kit e distribuição** (2 semanas).
3. **Piloto** num projeto novo, durante a primeira etapa dele, com os experimentos e as métricas desde o dia 1.
4. **Expansão:** o que passou no piloto vira regra, a régua é recalibrada e o kit vai para os demais projetos.
5. **Contínuo:** varredura semanal e revisão trimestral do radar.

## 9. Perguntas para fazer à empresa antes de adaptar
1. Quantas pessoas desenvolvem e quais ferramentas de agente usam? (decide entre A e B)
2. O código fica na organização da empresa ou na dos clientes? (decide onde instalar kit, CI e apps)
3. Quem é o dono do padrão e aprova as mudanças?
4. Já existe uma forma de estimar? Há projetos fechados com horas reais para servir de âncora?
5. O repositório atual mistura material comercial e técnico? Há segredos versionados?
6. Qual projeto novo pode ser o piloto?
7. Algum cliente lida com dado sensível (saúde, financeiro) que restrinja ferramentas ou retenção de dados?

## 10. Fontes principais
- Thoughtworks Technology Radar vol. 35 (nov/2026): https://www.thoughtworks.com/radar/techniques
- Anthropic, boas práticas do Claude Code: https://www.anthropic.com/engineering/claude-code-best-practices
- Anthropic, Harness design for long-running apps: https://anthropic.com/engineering/harness-design-long-running-apps
- Anthropic, Claude Ship: https://claude.com/resources/articles/introducing-claude-ship · docs: https://code.claude.com/docs/en/claude-ship
- Claude Code, configurações gerenciadas: https://code.claude.com/docs/en/server-managed-settings · marketplaces de plugins: https://code.claude.com/docs/en/plugin-marketplaces
- OpenAI, Harness engineering: https://openai.com/index/harness-engineering/
- AWS, AI-Driven Development Lifecycle: https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle
- DORA, ROI of AI-assisted software development: https://dora.dev/ai/
- Atlassian, State of DevEx 2026: https://www.atlassian.com/teams/software-development/state-of-developer-experience-2026
- RAMP (configuração de IA versionada × qualidade, 441 repositórios), arXiv 2608.25241: https://arxiv.org/abs/2608.25241
- METR, atualização de fev/2026: https://metr.org/blog/2026-02-24-uplift-update/
- The New Stack, verificação como gargalo: https://thenewstack.io/claude-ship-verification-bottleneck/
- OWASP Top 10 for Agentic Applications: https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026

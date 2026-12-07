# Radar Quartzo: como mapeamos e adotamos práticas novas

> v1 · 06/12/2026. Vale para pessoas e agentes. A edição atual do radar fica em `AAAA-MM_radar.md` nesta pasta.

## Por que existe
Ferramentas e processos de desenvolvimento com IA mudam todo mês. A Quartzo quer trabalhar com o estado da arte, mas **adotar por evidência, não por estrela no GitHub**. Este processo decide o que testar, em qual projeto e como medir.

## 1. Fontes e cadência

| Cadência | Fontes | O que procurar |
|---|---|---|
| **Semanal** | GitHub Trending e gittrend.io (mensal), Hacker News, Reddit (r/ClaudeAI, r/ExperiencedDevs, r/LocalLLaMA, r/programming), listas no X de engenheiros das big techs | Ferramentas e skills que explodiram; relatos de uso real |
| **Mensal** | Blogs de engenharia: Anthropic Engineering e docs do Claude Code, OpenAI (Codex), Google (Antigravity, Google Cloud), AWS DevOps Blog (Kiro, AI-DLC), Microsoft Research e GitHub Blog, Atlassian Engineering, Oracle (só se houver cliente Oracle) | Métodos e padrões publicados por quem roda IA em escala |
| **Mensal** | arXiv cs.SE, com alerta para "coding agent", "spec-driven", "agentic software engineering", "harness" | Estudos com dados; preferir os de campo e os com grupo de controle |
| **Semestral** | Thoughtworks Technology Radar (abr e nov), DORA (dora.dev), Atlassian State of DevEx, Stack Overflow Developer Survey, OWASP GenAI | Consenso da indústria e riscos |

## 2. Triagem: anel e nível de evidência
Cada item entra no radar com um **anel** e um **nível de evidência**.

| Anel | Significado |
|---|---|
| **Adotar** | Padrão em todo projeto novo. Entra no `AGENTS.md`, em skill ou em template |
| **Testar** | Experimento num projeto piloto, com métrica e prazo |
| **Avaliar** | Ler, experimentar fora de cliente, sem compromisso |
| **Evitar** | Antipadrão ou risco conhecido |

| Evidência | Exemplo |
|---|---|
| **A · dados** | Estudo de campo ou controlado com muitos repositórios ou desenvolvedores (ex.: RAMP, 441 repos) |
| **B · relato de engenharia** | Post de big tech com números próprios (ex.: Anthropic, OpenAI) ou consenso do Thoughtworks Radar |
| **C · comunidade** | Estrelas, threads, posts de blog. Serve para descobrir, não para adotar |

Regra: item com evidência só **C** não passa de **Avaliar** sem um teste nosso.

## 3. Experimento: o cartão
Todo item em **Testar** ganha um cartão no projeto piloto (`upstream/piloto_estado_da_arte.md` do projeto):

- **Hipótese:** o que deve melhorar.
- **Métrica:** como saberemos (ver seção 4).
- **Escopo:** em qual parte do projeto.
- **Prazo e critério de saída:** quando decidimos e o que faz subir para Adotar ou cair para Evitar.
- **Resultado:** volta para o radar, com data.

## 4. O que medimos (nossos próprios dados)
- **Horas reais por ponto** de cada item da régua, com a prática e sem ela. É isso que recalibra `standards/estimativas.md`.
- Tempo de revisão por PR e retrabalho ("a IA fez, mas não era isso").
- Defeitos que escaparam para homologação e produção.
- Mutation score dos testes (quando a prática for testes gerados por IA).
- Custo de tokens por item entregue.

**Não medir produtividade por linhas, commits ou % de código gerado por IA.** O Thoughtworks Radar vol. 35 coloca isso em "Caution", e o DORA e a Atlassian mostram que o gargalo passou para revisão e verificação.

## 5. Como a adoção chega ao processo
- Prática adotada vira regra no `AGENTS.md`, **de preferência como checagem automática** (hook, linter, teste) e não como texto. Instrução demais acumulada é antipadrão.
- Ferramenta adotada vira skill em `skills/` ou plugin versionado no git, revisado antes de entrar. Não instalar bibliotecas grandes de skills da comunidade sem ler.
- Ganho medido de produtividade entra na régua **só depois de medido**, pela calibração. Até lá, nenhuma estimativa baixa pontos por conta de IA.

## 6. Rotina
- **Varredura semanal** (30 min, ou um agente agendado que escreve um rascunho em `radar/inbox/`).
- **Revisão do radar** a cada trimestre (1 h com o time): promove, rebaixa, abre experimentos.
- **Nova edição** do arquivo `AAAA-MM_radar.md` a cada revisão.

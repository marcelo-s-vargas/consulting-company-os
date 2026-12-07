# Versão B · Até 5 pessoas, ferramentas mistas (Claude Code, Codex, Cursor e outras)

> v1 · 06/12/2026 · Complementa o núcleo comum em `README.md`. Aqui ficam só a distribuição, a garantia e a governança desta versão.

## Ideia central
Cada dev usa a ferramenta que quiser. Por isso o padrão **não pode depender da ferramenta**:
- O que orienta o agente fica em **arquivos abertos no repositório**: `AGENTS.md` e skills no formato `SKILL.md`. Claude Code, Codex e Cursor leem os dois.
- O que garante o padrão é o **CI e a revisão humana**. Se não passou no CI, não entra, qualquer que seja a ferramenta.

## 1. Peças

| Peça | O que faz | Onde |
|---|---|---|
| **`AGENTS.md`** | Fonte única das instruções. Codex e Cursor leem direto. O Claude Code lê pelo `CLAUDE.md` com `@AGENTS.md` | Raiz de cada repositório |
| **Skills em `SKILL.md`** | As mesmas skills da Quartzo, num formato que as três ferramentas entendem | Fonte: `skills/` do company-os. Cópia em cada repositório de código: `.agents/skills/` (Cursor e outros) e `.claude/skills/` (Claude Code) |
| **Script de sincronização** | `tools/sync-padrao` copia o kit e as skills do company-os para um repositório e mostra o que mudou. Roda na criação do projeto e a cada versão nova do padrão | `tools/sync-padrao/` |
| **Kit de projeto** | Núcleo comum | `templates/repo-codigo/` |
| **CI** | Lint, testes, testes de arquitetura, varredura de segredos, mutation testing nos caminhos críticos e **uma checagem do próprio padrão**: `AGENTS.md` existe e está na versão atual, o template de PR foi preenchido, não há segredo | `.github/workflows/qualidade.yml` |
| **Revisão de PR** | Humana em todo PR. Caminhos críticos com 2 pessoas (CODEOWNERS). Revisão por IA opcional, com a ferramenta de cada um ou via GitHub Actions | GitHub |

**O que não existe nesta versão:** política central na máquina de cada dev, distribuição automática e Claude Ship (precisa de plano Team). Se um dev tiver plano Team, pode usar o `/ship` local como complemento, mas o padrão não depende disso.

**Equivalências entre ferramentas** (o kit traz um arquivo mínimo para cada uma, apontando para o `AGENTS.md`):

| Conceito | Claude Code | Codex | Cursor |
|---|---|---|---|
| Instruções do projeto | `CLAUDE.md` → `@AGENTS.md` | `AGENTS.md` | `AGENTS.md` (e `.cursor/rules/`, se necessário) |
| Skills | `.claude/skills/` | Skills do projeto ou `~/.codex/skills/` | `.agents/skills/`; também lê `.claude/skills/` |
| Permissões e hooks | `.claude/settings.json` | Configuração do Codex | Configuração do Cursor |

As permissões e os hooks de cada ferramenta são **recomendação**, não garantia. A garantia é o CI.

## 2. Governança (até 5 pessoas)
- **Marcelo aprova** toda mudança em `standards/`, `skills/` e no kit (CODEOWNERS no company-os).
- Qualquer pessoa propõe por PR.
- **Revisão do radar** a cada mês, em 30 minutos, com todo o time. Não precisa de guardiões.
- Um repositório só (o company-os) continua viável. A dúvida D1 pode esperar o time crescer.

## 3. Cronograma detalhado

| Fase | Entregas específicas da versão B |
|---|---|
| **0 · Fundação** (semana de 07/12) | Levantar quem usa qual ferramenta · fechar a tabela de equivalências |
| **1 · Kit e distribuição** (14 a 23/12) | `tools/sync-padrao` · kit testado nas três ferramentas (a mesma tarefa num repositório de teste: o agente segue o `AGENTS.md` e encontra as skills?) · CI com a checagem do padrão |
| **2 · Piloto LifeLink** | Kit instalado no dia 1 · os experimentos rodam com a ferramenta de cada dev, e anotamos qual ferramenta foi usada em cada item, para comparar |
| **3 · Expansão** | Sincronização para a Mereo e a Massalas · o que passou no piloto vira regra de CI, quando der |
| **4 · Contínuo** | Varredura semanal do radar (pode ser um agente agendado) · revisão mensal |

## 4. Treinamento
- **1 h para todos:** o padrão, o kit, o fluxo de PR e o que o CI bloqueia.
- **Onboarding:** clonar o company-os, rodar o `sync-padrao` no projeto, ler o `AGENTS.md`.

## 5. Custos
- Quase zero além do que cada dev já paga: o CI do GitHub e o tempo de manter o script.
- O custo escondido é a **divergência entre ferramentas**: a mesma skill pode se comportar diferente no Codex e no Claude Code. O teste da Fase 1 e a anotação de ferramenta no piloto medem isso.

## 6. Riscos

| Risco | Como tratar |
|---|---|
| Cópias das skills desatualizadas nos repositórios | O CI acusa versão antiga do kit; o `sync-padrao` mostra a diferença |
| Ferramenta que ignora o `AGENTS.md` ou uma skill | O CI pega o resultado; o teste da Fase 1 pega a ferramenta |
| Dado sensível vazando por ferramenta sem política central | Regra de dados sintéticos + varredura de segredos no pre-commit e no CI + lista de ferramentas aprovadas por projeto (cliente com dado de saúde pode restringir) |
| Time cresce e a versão B não escala | Gatilho para migrar para a versão A: mais de 8 pessoas ou mais de 4 projetos de código em paralelo. O kit e o CI são os mesmos, então a migração só acrescenta |

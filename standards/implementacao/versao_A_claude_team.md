# Versão A · Mais de 15 pessoas, Claude Code com plano Claude Team

> v1 · 06/12/2026 · Complementa o núcleo comum em `README.md`. Aqui ficam só a distribuição, a garantia e a governança desta versão.

## Ideia central
O padrão chega **sozinho** na máquina de cada dev, pela configuração da organização no Claude Team, e é **garantido duas vezes**: pela política central do Claude Code e pelo CI de cada repositório. Ninguém precisa lembrar de instalar nada.

## 1. Peças

| Peça | O que faz | Onde |
|---|---|---|
| **Configuração gerenciada pelo servidor** (claude.ai → Organization settings → Claude Code → Managed settings) | Permissões negadas para todos (ex.: ler `.env`, comandos de produção), modo "bypass" desligado, hooks obrigatórios, plugins habilitados, marketplaces permitidos, modelos disponíveis, telemetria OpenTelemetry. Tem precedência sobre a configuração do usuário | Console do claude.ai. Só Owner edita. Cópia versionada em `standards/claude/managed-settings.json` para revisão por PR |
| **Marketplace privado de plugins** | Distribui as skills da Quartzo (`estimar-projeto`, `proposta`, `radar`, `kickoff-repo` e as de engenharia), os subagentes (revisor de segurança, avaliador com Playwright) e os hooks | Repositório `quartzo-padroes` com `.claude-plugin/marketplace.json`. Exigido em todas as máquinas pela configuração da organização |
| **Kit de projeto** | Núcleo comum + `.claude/settings.json` do repositório, que habilita os plugins da Quartzo para o projeto | `templates/repo-codigo/` |
| **Claude Ship** | Code Review em todo PR · PR Steward no modo manual · Claude Approvals com `.claude/approvals.yml` em **modo observação** até o piloto terminar | Repositórios no GitHub com o app do Claude instalado |
| **CI** | O mesmo do núcleo comum. Garante o padrão também para PRs que não vieram do Claude Code | `.github/workflows/qualidade.yml` |

**Limites a conhecer:**
- O Claude Ship não funciona com retenção zero de dados, configuração HIPAA nem chaves gerenciadas pelo cliente.
- Ele exige o app do Claude no GitHub. Em repositório de cliente, o cliente precisa autorizar.
- Quem usar provedor próprio (Bedrock, Vertex) sai da configuração gerenciada. A política deve proibir isso.

## 2. Governança (mais de 15 pessoas)

| Papel | Quem | Responsabilidade |
|---|---|---|
| **Dono do padrão** | Marcelo | Aprova toda mudança em `standards/`, `skills/`, kit, marketplace e configuração da organização |
| **Guardiões por área** | Um por área: engenharia, segurança, comercial e estimativas, design e marca | Revisam os PRs da sua área antes do Marcelo e cuidam do radar da área |
| **Champion por projeto** | Um dev sênior por projeto | Instala o kit, mantém o `AGENTS.md` do projeto e leva os aprendizados para a retro |
| **Todos** | — | Propõem mudanças por PR no `quartzo-padroes` |

**Fluxo de mudança no padrão:** PR no `quartzo-padroes` → revisão do guardião → aprovação do Marcelo → nova versão do marketplace → chega em todos na próxima sessão. CODEOWNERS garante esse caminho.

## 3. Cronograma detalhado

| Fase | Entregas específicas da versão A |
|---|---|
| **0 · Fundação** (semana de 07/12) | Confirmar o plano Team e os assentos · definir os Owners · separar o `quartzo-padroes` do company-os (dúvida D1) |
| **1 · Kit e distribuição** (14 a 23/12) | Marketplace com os plugins iniciais · configuração gerenciada em **grupo piloto** (só o time da LifeLink) · Claude Ship ligado em um repositório interno de teste · telemetria para um painel de uso e custo |
| **2 · Piloto LifeLink** | Code Review em todo PR · Approvals em observação · PR Steward manual · limite de gasto mensal no Claude Ship |
| **3 · Expansão** | Configuração gerenciada para **todos** · Approvals para valer só nos caminhos de baixo risco que provaram coincidir com a decisão humana · Claude Ship nos repositórios da Mereo e da Massalas, com autorização do cliente |
| **4 · Contínuo** | Guardiões fazem a varredura semanal do radar por área · revisão trimestral com todos os guardiões |

## 4. Treinamento
- **1 h para todos** na Fase 1: o padrão, o kit, o fluxo de PR e o que a política bloqueia e por quê.
- **2 h para os champions**: manter o `AGENTS.md`, escrever spec, ler o resultado do Approvals.
- **Onboarding de quem entra:** o login no Claude Team já traz tudo. O checklist cabe numa página.

## 5. Custos a levantar antes de decidir
- Assentos do Claude Team: confirmar preço atual e se algum dev precisa do assento premium com Claude Code.
- Tokens do Claude Ship: Code Review, PR Steward e Approvals são cobrados por token, à parte do plano. Definir limite mensal por repositório.
- Nas propostas, o Claude Ship pode entrar como custo de ferramenta do projeto, como já fazemos com nuvem e licenças.

## 6. Riscos

| Risco | Como tratar |
|---|---|
| Política rígida demais trava o dev | Começar pelo grupo piloto e abrir exceção por PR na configuração |
| Approvals dar merge sem revisão humana | Sem auto-merge; caminhos críticos sempre com 2 humanos via CODEOWNERS |
| Instruções e skills acumulando ("instruction bloat") | Revisão trimestral do marketplace: o que não é usado sai |
| Dependência de um fornecedor | O kit e o CI são neutros. Se trocar de ferramenta, perde-se a distribuição automática, não o padrão |

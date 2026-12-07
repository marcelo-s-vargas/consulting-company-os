# Plano de implementação do padrão Quartzo

> v1 · 06/12/2026 · Rascunho para decisão do Marcelo. Objetivo: todas as pessoas, agentes e processos da Quartzo seguirem o mesmo padrão e as práticas do radar (`standards/radar/`).

Este arquivo tem o **núcleo comum**, que vale em qualquer cenário. A forma de distribuir e de garantir o padrão muda conforme o tamanho do time e as ferramentas, e por isso há duas versões:

| | **Versão A** · `versao_A_claude_team.md` | **Versão B** · `versao_B_mista.md` |
|---|---|---|
| Time | Mais de 15 pessoas | Até 5 pessoas |
| Ferramentas | Claude Code como padrão, plano **Claude Team** | Mistas: Claude Code, Codex, Cursor e outras |
| Como o padrão chega | Configuração gerenciada pela organização + marketplace privado de plugins + Claude Ship | Arquivos neutros no repositório (`AGENTS.md`, `SKILL.md`) + script de sincronização |
| Como o padrão é garantido | Política central (permissões, hooks, plugins) **e** CI | **Só CI** e revisão: nada depende da ferramenta de cada um |
| Quem aprova mudanças | Marcelo, com guardiões por área | Marcelo |
| Custo extra | Assentos do Team + tokens do Claude Ship | Quase zero (CI do GitHub) |

Nas duas versões o rollout é o mesmo: **fundação agora, piloto na LifeLink, expansão depois de medir.**

---

## 1. O padrão (o que todo mundo segue)

### 1.1 Processo comercial (já existe, só consolidar)
| Tema | Regra | Onde está |
|---|---|---|
| Pastas | Todo cliente em `clients/<Cliente>/projects/<Projeto>/` com `README.md`, `meetings/`, `upstream/`, `proposta_vN.md` | `README.md` da raiz, `clients/_template/` |
| Estimativa | Pontos pela régua, reserva em linha separada, nunca baixar pontos para caber no preço | `standards/estimativas.md`, `skills/estimar-projeto/` |
| Proposta | Etapa 1 fechada + etapas seguintes indicativas, versão interna (reserva separada) e versão do cliente | Modelo: Mereo · API_MCPs |
| Marca | Todo documento que sai segue o manual | `standards/Quartzo-Manual-da-Marca-v1.0.pdf` |
| Artefatos do claude.ai | `ARTEFATO.md` em toda pasta com artefato; editar pelo slug | `AGENTS.md` |
| Calibração | Ao fechar projeto, horas reais por item na régua | `standards/estimativas.md` |

### 1.2 Engenharia (novo: vem do radar)
**Adotar já, em todo repositório de código:**
1. `AGENTS.md` curto (menos de 200 linhas) em todo repositório, revisado a cada fase do projeto. `CLAUDE.md` só aponta para ele (`@AGENTS.md`).
2. **Regra importante vira checagem**: lint, teste de arquitetura, hook ou CI. Texto no `AGENTS.md` é para contexto, não para garantir.
3. Toda tarefa de agente tem **uma verificação que ele mesmo roda** (teste, build, screenshot). Fluxo: explorar → planejar → implementar → PR.
4. **Nenhum segredo e nenhum dado real de cliente no repositório nem no contexto do agente.** Dados sintéticos para desenvolvimento. Varredura de segredos no pre-commit e no CI.
5. Agente com o **mínimo de permissão**: sem acesso a produção, com lista de comandos negados.
6. **Threat modeling** no início de todo projeto, incluindo os riscos de IA quando o produto tiver agente (OWASP Top 10 for Agentic Applications).
7. **Mutation testing** nos módulos marcados como críticos na estimativa.
8. PR com template: risco (alto ou baixo), como verificar, link para a spec ou o item da estimativa.

**Testar no piloto LifeLink antes de virar regra** (cartões em `clients/LifeLink/projects/Plataforma_ADA/upstream/piloto_estado_da_arte.md`):
- Spec antes do código, com aprovação entre as fases (EXP-01).
- Avaliador separado do gerador, com Playwright (EXP-02).
- Revisão proporcional ao risco (EXP-03).
- Regras de negócio como dados + mutation testing (EXP-04).
- Ambiente efêmero por PR (EXP-05).

### 1.3 Medição (igual nas duas versões)
| Métrica | Para quê |
|---|---|
| Horas reais por item da régua | Recalibrar a régua (é o único caminho para a IA baixar preço) |
| Tempo de revisão por PR e retrabalho | Ver se o gargalo está na revisão |
| Reverts e defeitos que escaparam para homologação e produção | Qualidade |
| Repositórios com o kit instalado e CI verde | Adesão ao padrão |
| Custo de tokens por item entregue | Custo |

Não medir linhas de código, número de commits nem % de código gerado por IA.

---

## 2. O kit de projeto (o que vai em cada repositório de código)
O mesmo kit serve para repositório na organização da Quartzo ou na do cliente. Fica em `templates/repo-codigo/` no company-os.

| Arquivo | Conteúdo |
|---|---|
| `AGENTS.md` | Modelo com seções fixas: contexto do produto, comandos (build, teste, lint), arquitetura, caminhos críticos, dados permitidos, links para specs e ADRs |
| `CLAUDE.md` | `@AGENTS.md` |
| `docs/specs/`, `docs/adr/` | Specs por módulo e decisões de arquitetura |
| `.github/pull_request_template.md` | Risco, como verificar, link para a spec |
| `.github/CODEOWNERS` | Caminhos críticos exigem revisor sênior |
| `.github/workflows/qualidade.yml` | Lint, testes, testes de arquitetura, varredura de segredos, mutation testing nos caminhos críticos |
| `.pre-commit-config.yaml` | Varredura de segredos e lint |
| Específicos de cada versão | Ver versões A e B |

**Repositório do cliente:** antes de instalar, confirmar com o cliente o que pode entrar (CI, apps do GitHub, CODEOWNERS). O que ele não permitir fica no nosso fluxo local (pre-commit e `/ship` ou revisão local) e é anotado no `README.md` do projeto.

---

## 3. Cronograma (rollout: piloto LifeLink e expansão)

| Fase | Quando | Entregas |
|---|---|---|
| **0 · Fundação** | Semana de 07/12/2026 | Limpar segredos do company-os · escrever `standards/engenharia.md` (seção 1.2) · decidir as dúvidas da seção 4 · escolher a versão A ou B |
| **1 · Kit e distribuição** | 14/12 a 23/12/2026 | `templates/repo-codigo/` pronto · distribuição da versão escolhida (A: marketplace e configuração da organização; B: script de sincronização) · treinamento de 1 h |
| **2 · Piloto LifeLink** | Do início do projeto até o fim da Etapa 1 (~8 a 12 semanas) | Kit instalado no dia 1 · EXP-01 a EXP-05 rodando · métricas da seção 1.3 desde a primeira semana · retro de 30 min por fase |
| **3 · Expansão** | 2 semanas depois do fim do piloto | Retro do piloto · itens que passaram sobem para Adotar no radar e entram em `standards/engenharia.md` · régua recalibrada com as horas reais · kit instalado na Mereo e na Massalas · depois em todos os projetos novos |
| **4 · Contínuo** | Sempre | Varredura semanal do radar · revisão trimestral · teste trimestral do próprio kit (as skills e os hooks ainda funcionam?) |

**Se a LifeLink não fechar**, o piloto passa para a Etapa 1 da Mereo, que também é um projeto novo e tem escopo fechado.

---

## 4. Sobreposições e dúvidas para decidir

| # | Ponto | Por que importa | Sugestão |
|---|---|---|---|
| D1 | O company-os mistura **comercial** (preços, propostas, PDFs de clientes) com **padrões de engenharia** | Com mais de 15 pessoas, todo dev teria acesso a preços e documentos de todos os clientes | Separar em dois repositórios: `quartzo-padroes` (padrões, skills, kit, marketplace: aberto a todo o time) e `consulting-company-os` (comercial: restrito). Na versão B, pode continuar um só |
| D2 | **Há credenciais no git** (`clients/LifeLink/projects/Plataforma_ADA/README.md`, já no GitHub) | Contradiz a regra 4 do padrão | Trocar a senha, remover do arquivo e do histórico, ativar varredura de segredos no company-os |
| D3 | O `AGENTS.md` atual só fala do company-os (estimativa, marca, artefatos). **Não existe padrão de engenharia escrito** | Cada repositório de código inventaria as próprias regras | Criar `standards/engenharia.md` e o modelo de `AGENTS.md` do kit (Fase 0) |
| D4 | O `README.md` cita `tools/meeting_extract`, mas a pasta `tools/` está vazia. Alguns documentos antigos citam `padroes/estimativas.md`, e o caminho certo é `standards/` | Agente e pessoa seguem referência quebrada | Corrigir na Fase 0 |
| D5 | Régua "não baixar pontos" × expectativa de a IA baratear o projeto | Pressão comercial na LifeLink (preço-alvo de R$ 210–220 mil) | Já resolvido: a IA só baixa preço por recalibração com horas reais. Escrever isso em `standards/estimativas.md` |
| D6 | Quem aprova o quê | Versão A tem mais gente mexendo no padrão | Marcelo aprova toda mudança em `standards/`, `skills/` e no kit. Na versão A, guardiões por área revisam antes |

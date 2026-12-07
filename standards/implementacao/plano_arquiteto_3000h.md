# Plano: um arquiteto, 3.000 h por mês

> v1 · 06/12/2026 · Interno. Pergunta: com as ferramentas de hoje e tokens à vontade, o que precisamos **construir** para que um arquiteto sênior, que também toca o upstream, entregue o equivalente a 3.000 h da régua por mês (cerca de 430 pontos)?
> Base: `standards/radar/2026-12_radar.md`, `standards/implementacao/README.md`, o piloto LifeLink (`clients/LifeLink/projects/Plataforma_ADA/upstream/piloto_estado_da_arte.md`) e a pesquisa de 06/12 (fontes no fim).

## 1. A conta que manda
- **430 pontos por mês, com cerca de 160 h do arquiteto, dão um orçamento de ~22 minutos de atenção humana por ponto.** Isso inclui tudo: entender, decidir, aprovar, revisar e falar com o cliente.
- Gerar código já custa perto de zero minuto humano. O plano inteiro serve para **tirar o arquiteto de tudo que não é decisão de alto valor** e para **trocar "ler código" por "ler evidência"**.
- A métrica principal deste plano é **minutos humanos por ponto entregue e verificado**. A meta é ≤ 22. A primeira coisa a construir é o jeito de medi-la.

**Orçamento de atenção do arquiteto num mês de 3.000 h (meta, não dado):**

| Atividade | h/mês | Como cabe |
|---|---:|---|
| Decisões e aprovação de specs | 40 | Decisões em lote, por exceção, em uma página cada (F01–F03) |
| Revisão de evidências do alto risco | 45 | Lê o pacote de evidências, não o diff. Só cerca de 30% dos pontos são de alto risco (F22) |
| Upstream e cliente (reuniões, proposta, protótipo) | 40 | Skills de upstream e um interlocutor que conversa com o cliente (F04–F06, F10–F12) |
| Melhorar o harness | 20 | Retro, avaliação do harness, radar (F26, F27) |
| Folga para imprevisto | 15 | |
| **Total** | **160** | |

## 2. As travas e o que ataca cada uma

| # | Trava | Por que tokens não resolvem | O que construir (catálogo na seção 3) |
|---|---|---|---|
| T1 | **Decidir o quê** (intenção e regra de negócio) | Só o cliente e o arquiteto sabem | Interlocutor do cliente (F11) · decisões em uma página (F02) · níveis de autonomia (F03) · painel do arquiteto (F01) |
| T2 | **Especificar** | Uma spec ambígua multiplica o retrabalho | Protótipo → spec com rastreabilidade (F05, F06) · matriz de perfis → testes (F07) · N-versões para achar ambiguidade (F18) |
| T3 | **Verificar** | O agente aprova o próprio trabalho, e a revisão de diff não executa o código | Ambiente efêmero e simuladores (F19, F20) · oráculo do protótipo (F08) · avaliador Playwright (F09) · testes como dados e property-based (F15) · mutation (F16) · revisão cruzada entre modelos (F17) · pacote de evidências (F22) · checagens protegidas (F23) |
| T4 | **Coerência** com muitos agentes em paralelo | Agentes divergem de arquitetura e de contrato | Planejador com contratos e dono por arquivo (F13) · fitness functions com catraca (F14) |
| T5 | **Mundo real** (acessos, aparelhos, homologação) | Depende de terceiros e do calendário do cliente | Interlocutor cobra pré-requisitos (F11) · simuladores primeiro (F20) · bancada com aparelho real (F21) · demo assíncrona para aceite contínuo (F12) |
| T6 | **Plantão e responsabilidade** | Uma pessoa não faz plantão 24 h | Triagem só leitura + runbooks + primeira linha externa (F24). **Não some: vira contrato** |
| T7 | **Upstream comercial** (o arquiteto também vende) | Cada proposta hoje é artesanal | Skills de reunião, inventário de protótipo, estimativa e proposta (F04, F05, F10) |
| T8 | **Não saber onde a fila trava** | Sem medir, otimiza-se o lugar errado | Painel de fluxo (F25) · avaliação do harness (F26) |

## 3. Catálogo do que construir

Pontos pela régua v1 (1 ponto = 7 h), por comparação com as âncoras de `standards/estimativas.md`. É estimativa inicial, a revisar item a item.
- **Coluna "Onde nasce":** "Projeto" = construído dentro de um projeto de cliente e generalizado depois; "Interno" = investimento da Quartzo.
- **Base:** o que já temos ou o que dá para comprar ou adaptar.

### 3.1 Decisão e cliente (T1, T5)
| ID | Nome | Tipo | O que faz | Base | Onde nasce | Pts |
|---|---|---|---|---|---|---:|
| F01 | **Painel do arquiteto** | Ferramenta + agente agendado | Caixa única de tudo que espera o arquiteto em todos os projetos (decisões, specs, PRs de alto risco, perguntas do cliente), ordenada por risco e por quanto trabalho cada item trava. Resumo 2× por dia. Aprovação pelo celular | Issues do GitHub com rótulos · Remote Control e notificações do Claude Code · painel `claude agents` · Orca | Interno | 5 |
| F02 | **Skill `decisao-em-uma-pagina`** e registro de decisões | Skill + formato | Toda decisão chega como: contexto, opções, recomendação, reversibilidade, nível de autonomia, quem decide. O aceite vira ADR com autor e autoridade (humano, agente aceito por humano, agente com delegação) | Modelo de registros de Luca Bianchi (AWS) · `docs/adr/` do kit | Interno | 3 |
| F03 | **Política de autonomia N0–N4** por domínio | Documento + configuração | N0 lê · N1 rascunha · N2 abre PR · N3 executa fora de produção · N4 ação pré-autorizada em produção. Decisão reversível e de baixo risco fica com o agente (N2–N3), e só o irreversível sobe ao arquiteto | Permissões e hooks do Claude Code · Approvals | Interno | 3 |
| F11a | **Interlocutor do cliente** (Slack, Teams, e-mail) | Bot | Conversa direto com o PO do cliente: perguntas em lote com print do protótipo, registra a resposta como decisão com fonte e data, cobra pré-requisitos (acessos, aparelhos, credenciais) com dono e prazo. **Começa em modo sombra:** ele redige e o arquiteto envia | Claude no Slack · F02 · `perguntas_e_riscos.md` | Projeto (LifeLink) | 5 |
| F11b | Interlocutor no **WhatsApp** | Bot | O mesmo canal que muitos clientes de médio porte usam | API do WhatsApp Business (aprovação da Meta, consentimento LGPD) | Projeto | ? |
| F12 | **Demo assíncrona** por funcionalidade | Agente no CI | Cada PR aprovado gera um vídeo curto narrado (Playwright + legenda) e o envia ao cliente pelo interlocutor, com botão "aceito" ou "não é isso". Homologação contínua em vez de homologação no fim | Playwright · F11 | Projeto | 5 |

### 3.2 Upstream e especificação (T2, T7)
| ID | Nome | Tipo | O que faz | Base | Onde nasce | Pts |
|---|---|---|---|---|---|---:|
| F04 | **Skill `upstream-reuniao`** | Skill | Transcrição → resumo, perguntas e riscos, C4, stakeholders e casos de uso, no formato da pasta `upstream/` | O que já fizemos à mão na Mereo e na LifeLink | Interno | 3 |
| F05 | **Skill `inventario-prototipo`** | Skill + script | Protótipo navegável → telas, perfis, menus, casos de uso com a linha de código que os comprova | `extrair_prototipo.py` e `rastreabilidade_casos_de_uso.md` da LifeLink, generalizados | Interno | 5 |
| F06 | **Skill `spec-de-modulo`** | Skill | Rastreabilidade → spec por módulo com critérios de aceite verificáveis e matriz de permissões. Termina no portão de aprovação | F05 · Spec Kit, versão leve | Projeto | 5 |
| F07 | **Testes de autorização gerados da matriz de perfis** | Gerador | Perfis × ações → testes automáticos (na LifeLink: 13 perfis) | Matriz do protótipo (`app.js:1069`, `roleNavAllowed`) | Projeto | 3 |
| F10 | **Skill `proposta`** | Skill | Estimativa pela régua → proposta interna (reserva separada) e versão do cliente (reserva distribuída) + one page na marca | Mereo v3 · manual da marca · `estimar-projeto` | Interno | 5 |

### 3.3 Verificação (T3), a maior trava
| ID | Nome | Tipo | O que faz | Base | Onde nasce | Pts |
|---|---|---|---|---|---|---:|
| F08 | **Oráculo do protótipo** (back-to-back) | Ferramenta | O mesmo roteiro roda no protótipo e no app novo, e as diferenças de comportamento e de permissão vão para triagem. **Cuidado:** o protótipo pode estar errado. Divergência não é bug automático: vira pergunta para o cliente (F11) ou correção da spec | Protótipo HTML com lógica · Playwright · ISTQB (back-to-back testing) | Projeto | 8 |
| F09 | **Avaliador separado** | Agente | Navega a tela com Playwright e avalia contra a spec e o protótipo, com critérios e limites explícitos. Nunca é o mesmo agente que gerou o código | Anthropic, harness design · EXP-02 | Projeto | 5 |
| F15 | **Skill `testes-como-dados`** + property-based | Skill | Regras de negócio em tabelas YAML validadas pelo cliente. Propriedades com Hypothesis ou fast-check (pedir o framework explicitamente melhora muito o resultado, segundo o PBT-Bench) | Radar vol. 35 · PBT-Bench | Interno | 3 |
| F16 | **Mutation testing como portão** nos caminhos críticos | Configuração de CI | Mede se os testes, inclusive os gerados por IA, pegam bug | Stryker, mutmut ou PIT, conforme a linguagem · EXP-04 | Interno | 3 |
| F17 | **Revisão cruzada entre modelos** | Agentes | O Codex procura defeitos, o Claude revisa desenho e simplicidade, e o contrário também. Modelos diferentes erram de jeitos diferentes | Projeto `cross-model-review` (A2A, ainda inicial) · Claude Ship Code Review | Interno | 3 |
| F18 | **N-versões nos núcleos críticos** | Agentes | 3 implementações independentes do núcleo (ex.: motor de alarmes), por modelos diferentes, comparadas com milhares de entradas aleatórias. As discordâncias apontam **ambiguidade da spec**, que vira pergunta para o cliente | Ron, Baudry e Monperrus (2026): votação em trios reduziu as falhas de ~387 para ~131 | Projeto | 5 |
| F19 | **Ambiente efêmero por PR** | Infraestrutura | Cada PR sobe um ambiente isolado, com dados sintéticos | EXP-05 · The New Stack | Projeto | 5 |
| F20 | **Simuladores e reprodução de tráfego** | Ferramenta | Dublês de terceiros e reprodução de tráfego real gravado (na LifeLink: telemetria Flespi com SOS, queda, bateria, satélite; Zenvia e Telegram falsos). Ninguém fica parado esperando acesso ou aparelho | EXP-05 | Projeto | 8 |
| F21 | **Bancada com hardware real** | Laboratório | Aparelhos reais, com SIM, acionados por relé (o "dedo robô" que aperta o SOS) e com o evento real chegando ao ambiente do PR | — | Projeto | ? |
| F22 | **Pacote de evidências por PR** + aprovação por risco | Agente + política | Manifesto do PR: revisão da spec, checagens, veredito dos revisores, modelo e versão das ferramentas, política aplicada. **O arquiteto lê o pacote, não o diff.** O baixo risco com pacote completo segue pela política do Approvals | Bianchi (AWS) · Claude Approvals · EXP-03 | Interno | 5 |
| F23 | **Checagens protegidas** | Hook + CODEOWNERS | Agente não altera testes, CI, regras de aprovação nem exclusões de teste sem aprovação independente. Fecha o furo do "orquestrador que julga as próprias checagens" | Hook `PreToolUse` · CODEOWNERS · arXiv 2611.05094 | Interno | 2 |

### 3.4 Coerência e operação (T4, T6, T8)
| ID | Nome | Tipo | O que faz | Base | Onde nasce | Pts |
|---|---|---|---|---|---|---:|
| F13 | **Planejador com contratos** | Skill + agente | Antes de paralelizar: contratos OpenAPI e AsyncAPI como testes executáveis, dono por arquivo, e **WIP limitado pela capacidade de verificação**, não pelos tokens | Specmatic · worktrees · Orca | Interno | 5 |
| F14 | **Fitness functions com catraca** | CI + agente | Regras determinísticas (direção de dependência, camadas) que só impedem violações novas. Um agente checa a deriva semântica (contrato que compila mas mudou de sentido, ADR desatualizada) | archfit · InfoQ | Interno | 5 |
| F24 | **Triagem de incidentes e primeira linha** | Agente + contrato | Agente só leitura sobre a observabilidade, com runbooks. A **primeira linha humana é externa**: a central 24 h do próprio cliente (na LifeLink ela existe) ou um parceiro de NOC | Radar vol. 35 (production-aware agents) | Projeto | 5 |
| F25 | **Painel de fluxo** | Ferramenta | Minutos humanos por ponto, espera em cada portão (decisão, verificação, cliente), retrabalho, custo de tokens por ponto | Telemetria OpenTelemetry do Claude Code · GitHub | Interno | 5 |
| F26 | **Avaliação do harness** + melhorador | Agente agendado | Testa periodicamente se skills, hooks e agentes ainda funcionam. Propõe mudanças no `AGENTS.md` e nas skills a partir dos traces, e um humano aprova | Radar vol. 35 (harness quality evaluation, self-improving harness) | Interno | 5 |
| F27 | **Varredura semanal do radar** | Agente agendado | Rascunho semanal em `standards/radar/inbox/` | `standards/radar/README.md` | Interno | 2 |

### 3.5 Totais
| | Pontos | Horas-base |
|---|---:|---:|
| Nasce dentro de projeto (F06, F07, F08, F09, F11a, F12, F18, F19, F20, F24) | 54 | 378 |
| Investimento interno (demais itens) | 62 | 434 |
| **Total** | **116** | **812** |
| Reserva de risco 20% (integrações com terceiros sem documentação: WhatsApp, Flespi, hardware) | | 162 |
| **Total com reserva** | | **974** |

Fora do total (marcados "?"): F11b (WhatsApp) e F21 (bancada com hardware). Perguntas de discovery:
- F11b: o cliente aceita bot no WhatsApp? Há conta Business verificada? Qual a base legal na LGPD?
- F21: quantos modelos de aparelho? A LifeLink cede um de cada? Onde fica a bancada?

**Os itens "de projeto" são construídos dentro do escopo pago do cliente e depois generalizados.** Na LifeLink, F19 e F20 já estão previstos como item próprio da estimativa. **A fábrica é o primeiro produto da fábrica:** o investimento interno é feito pelo próprio arquiteto com agentes, e já serve para medir os minutos por ponto.

## 4. Implementation plan em ondas

| Onda | Quando | Constrói | Meta de min/ponto | Meta h-régua/mês do arquiteto | Critério para seguir |
|---|---|---|---:|---:|---|
| **0 · Medir e upstream** | 07/12 a 20/12/2026 | F25 (versão mínima), F04, F10, F05, F02, F03, F23, F27 | Medir a linha de base | — | Linha de base medida. Propostas da Massalas e da LifeLink feitas com F04 e F10 |
| **1 · Verificação** | Jan/2027, início do piloto LifeLink | F19, F20, F22, F16, F15, F17, F09, F07, F06, F13 | ≤ 60 | ~1.000 | Nenhum defeito de alto risco escapa para a homologação. Revisão por evidência em vez de diff funcionando |
| **2 · Cliente e paralelismo** | Fev/2027 | F11a (modo sombra → direto), F12, F01, F08, F18, F14, Approvals para valer no baixo risco | ≤ 35 | ~2.000 | Tempo de resposta do cliente < 1 dia útil. Divergências do oráculo triadas em < 2 dias |
| **3 · Escala** | Mar/2027 | Segundo projeto em paralelo (Mereo), F24, F26, F11b e F21 se a discovery liberar | ≤ 22 | **~3.000 (meta máxima)** | Minutos por ponto estáveis por 4 semanas com reverts e defeitos dentro do limite |

**Regras do plano:**
- **Cada onda tem um portão.** Se não bater o critério, não avança: corrige onde a fila trava (F25 mostra onde).
- **A régua só muda com dado.** Se o h/ponto real cair, a régua ganha uma versão nova, e aí decidimos entre preço e margem. Nenhuma proposta usa a meta deste plano como premissa.
- **O que este plano não elimina:**
  - a primeira linha de plantão (vira contrato com o cliente ou com um parceiro);
  - um **segundo revisor humano nos caminhos que envolvem vida ou dinheiro**. Proposta: um revisor sênior fracionado, cerca de 10 h por mês, contratado por projeto crítico.

## Status
| Data | O que mudou |
|---|---|
| 06/12/2026 | F04 `skills/upstream-reuniao/` e F10 `skills/proposta/` criadas (o script `distribuir_reserva.py` reproduz a tabela da Mereo v3). Os bots do Orca (Propostas Comerciais, ProductManager, Arquiteto de Soluções, Benchmarks) foram atualizados para usar as skills e o radar. Imagem do processo: `fabrica_arquiteto.png` |

## 5. Quick wins para esta semana
1. **F04 `upstream-reuniao`** e **F10 `proposta`**: usar já na Massalas e na LifeLink.
2. **F23 checagens protegidas** e **F27 radar semanal**: baratos e imediatos.
3. **F25 mínimo**: uma planilha ou tabela no repositório com minutos humanos por ponto nas propostas desta semana. É a linha de base.

## 6. Fontes desta rodada
- N-version programming with coding agents, arXiv 2606.20158: https://arxiv.org/abs/2606.20158
- Luca Bianchi (AWS), Engineering the SDLC for coding agents: https://builder.aws.com/content/39aNqfp8SPC6CP3zZ8fCJbtJSiB/engineering-the-sdlc-for-coding-agents-decisions-evidence-and-autonomy
- PBT-Bench, arXiv 2605.15229: https://arxiv.org/abs/2605.15229
- Testes property-based com LLM em vários domínios, arXiv 2610.34487: https://arxiv.org/abs/2610.34487
- LLM-based test oracles, revisão sistemática, arXiv 2607.05031: https://arxiv.org/pdf/2607.05031
- cross-model-review (Codex + Claude via A2A): https://github.com/akam1o/cross-model-review
- Fitness functions agênticas, InfoQ: https://infoq.com/articles/agentic-fitness-functions-evolutionary-architecture
- archfit: https://pkg.go.dev/github.com/alexei-led/archfit@v0.5.2
- Contratos AsyncAPI e OpenAPI como teste para agentes (Specmatic): https://dev.to/kanugurajesh/building-ai-native-infrastructure-with-specmatic-how-i-eliminated-integration-uncertainty-in-a-21m6
- Claude Code Remote Control: https://code.claude.com/docs/en/remote-control
- Agentes no celular (Remote Control, Happy, Orca Mobile): https://developertoolkit.ai/en/ecosystem/agent-tools/remote-mobile.md
- Clarificação de requisitos com agentes, arXiv 2505.20973: https://www.arxiv.org/pdf/2505.20973
- Demais fontes: `standards/radar/2026-12_radar.md`

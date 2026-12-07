# LifeLink · ADA+ — piloto de práticas de ponta

> v1 · 06/12/2026 · Interno. A LifeLink é o primeiro projeto piloto do radar Quartzo (`standards/radar/2026-12_radar.md`). Os cartões seguem o formato de `standards/radar/README.md`.

## Por que este projeto
- A LifeLink fez o MVP com Claude Code e sabe que ele "não escala e não tem segurança". **A diferença entre o MVP e o produto é o harness**: specs, testes, segurança e revisão. É isso que vendemos e é isso que o piloto testa.
- O material já favorece specs: protótipo navegável, inventário, 13 perfis e a rastreabilidade de casos de uso com linha de código (`prototipo/personas/rastreabilidade_casos_de_uso.md`).
- Tem partes de risco muito diferente: o fluxo de alarme atende vidas, enquanto os cadastros são CRUD. Isso permite testar a revisão proporcional ao risco.

## Regra para a proposta desta semana
A estimativa segue a régua v1 **sem desconto por IA**. Se o piloto medir menos horas por ponto, a régua é recalibrada com dados na próxima versão. Essa é a forma correta de a IA baixar o preço. Na proposta, as práticas entram como **diferencial de qualidade e segurança**, não como desconto.

## Mapa: fase do projeto → prática

| Fase | Prática (anel no radar) | Como aplicar na LifeLink |
|---|---|---|
| Proposta e discovery | Grilling (Testar) | O agente entrevista o time sobre as 23 perguntas e as premissas antes da reunião com a LifeLink |
| Proposta e discovery | Planos visuais interativos (Testar) | Proposta em artefato com o fluxo de alarme e o mapa de módulos por etapa |
| Especificação | SDD com portões (Testar) | Uma spec por módulo, gerada a partir da rastreabilidade do protótipo, com aprovação antes de codar |
| Especificação | Threat modeling com IA (Adotar) | Fluxo de alarme, dados de saúde e LIA (OWASP Agentic: sequestro de objetivo, mau uso de ferramenta) |
| Construção | Configuração versionada e regras como checagem (Adotar) | `AGENTS.md` do repositório LifeLink com hooks, linter e testes de arquitetura desde a semana 1 |
| Construção | Sandbox e menor agência (Adotar) | Agentes só com dados sintéticos. Nenhum dado real de saúde ou localização no contexto |
| Construção | Gerador × avaliador (Testar) | Avaliador com Playwright compara cada tela com o protótipo e com os critérios de aceite |
| Construção | Tests as data (Avaliar → candidato) | Regras de alarme (queda, tempo sem resposta, cerca virtual, bateria) como tabela YAML de casos |
| Verificação | Mutation testing (Adotar) | Motor de alarmes e regras de escalonamento |
| Verificação | Auditoria de segurança por skill (Testar) | `cloudflare/security-audit-skill`, lida antes, a cada marco |
| Revisão | Revisão proporcional ao risco (Testar) | Alto risco (alarme, filas, integrações, autenticação): dois revisores humanos. Baixo (telas de cadastro): um humano e revisão por agente |
| Ao longo do projeto | Feedback flywheel (Testar) | Retro de 30 min por fase. O que for aprendido vira mudança revisada no `AGENTS.md` e nas skills |

## Cartões de experimento

### EXP-01 · SDD com portões
- **Hipótese:** specs aprovadas antes de codar reduzem o retrabalho de "não era isso" (65% dos devs relatam esse problema, Atlassian 2026).
- **Métrica:** retrabalho por item (horas e número de PRs reabertos); horas reais por ponto.
- **Escopo:** dois módulos com spec completa (Alarmes e Dispositivos) e dois sem (Operadores e Suporte), para comparar.
- **Ferramenta:** primeiro Spec Kit; plan.md leve como alternativa.
- **Saída:** se o retrabalho cair e as horas por ponto não subirem, vai para Adotar.

### EXP-02 · Avaliador separado com Playwright
- **Hipótese:** um avaliador independente pega defeitos de tela e de fluxo que o gerador aprova sozinho.
- **Métrica:** defeitos achados pelo avaliador × defeitos achados depois, na homologação com a LifeLink; custo de tokens.
- **Escopo:** todas as telas do painel interno.
- **Saída:** vai para Adotar se achar mais de 30% dos defeitos antes da homologação, a um custo aceitável.

### EXP-03 · Revisão proporcional ao risco (com Claude Ship)
- **Hipótese:** concentrar a revisão humana no que é crítico reduz o tempo de revisão sem aumentar os defeitos.
- **Como:** Code Review em todo PR. Claude Approvals com `.claude/approvals.yml` **só em modo observação** durante o piloto. Caminhos de alarme, filas, integrações e autenticação exigem dois humanos. Telas de cadastro aceitam um humano mais a revisão do Claude. PR Steward no modo manual. Sem auto-merge.
- **Pré-requisitos:** repositório no GitHub e plano Team ou Enterprise. Falta definir de quem são a organização do GitHub e o plano (Quartzo, LifeLink ou Raro). O custo em tokens vai como item de terceiros na proposta.
- **Métrica:** tempo de revisão por PR, defeitos que escaparam por nível de risco, e o quanto a decisão "observada" do Approvals coincide com a decisão humana.
- **Saída:** se a coincidência for alta no baixo risco, ligar o Approvals para valer só nesses caminhos. A classificação de risco vira coluna da estimativa nos próximos projetos.

### EXP-05 · Ambiente efêmero por PR com simulador de telemetria
- **Hipótese:** revisão de diff não pega o que mais quebra na ADA+, que são integrações (Flespi, Zenvia, Telegram), mensagens de dispositivo e migração da base atual. Um ambiente por PR, com eventos reais gravados da Flespi tocados de novo e dublês da Zenvia e do Telegram, pega isso antes da homologação.
- **Como:** cada PR sobe um ambiente isolado com dados sintéticos, roda o simulador (SOS, queda, bateria crítica, sinal fraco, desconexão, satélite) e os testes de ponta a ponta. O mesmo ambiente serve ao avaliador do EXP-02.
- **Na estimativa:** entra como item próprio, pontuado pela régua. Âncoras prováveis: "nuvem com homologação, produção e CI/CD" (5) para o ambiente e "integração com a balança" (8) para o simulador. A confirmar na pontuação.
- **Métrica:** defeitos de integração achados no PR × na homologação; tempo para subir o ambiente; custo por PR.

### EXP-04 · Regras de alarme como dados + mutation testing
- **Hipótese:** casos em tabela, validados com a central da LifeLink, mais mutation testing, dão confiança verificável no motor de alarmes.
- **Métrica:** mutation score ≥ 80% no motor; zero regressão de regra de alarme em homologação.

## O que medir desde o primeiro dia
Horas reais por item da régua (alimenta a calibração) · retrabalho · tempo de revisão · defeitos que escaparam · mutation score · custo de tokens por item.

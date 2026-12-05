# Mereo · API e MCPs — estimativa fatiada v2 (interna)

> 04/12/2026 · Substitui a divisão em fases da `analise_estimativa_v1.md`, que continua valendo como inventário completo. Régua v1 (1 ponto = 7 h), reserva de 20%.
> Motivo: depois da conversa com a Mereo, propor uma **Etapa 1 menor**, de padrões e provas de conceito. Ela gera as ADRs e entrega de 5 a 9 ferramentas MCP prontas para a **BIA**, o agente interno da Mereo. Etapa 2 com o que tem API pronta. Etapa 3 com o que depende de MVC, construção ou migração de SOAP.

## Etapa 1 · Padrões, ADRs e primeiras ferramentas para a BIA (valor fechado)

| # | Item | Linha | Pontos | Comparação com a v1 |
|---|---|---|---:|---|
| E1.1 | Imersão focada: acessos, repositório da API escolhida, serviço WCF escolhido, Keycloak, Kong e BIA | Projeto | 8 | v1 tinha 13 para os 33 repositórios |
| E1.2 | Mapa de autorização e roteamento por cliente | Projeto | 5 | = 1.1 |
| E1.3 | ADRs: autenticação (3) · gateway, Kong ou alternativa (2) · norma de contrato T1–T8 (5) · stack e hospedagem do MCP (2) · fachada REST sobre WCF (3) · observabilidade e auditoria (2) | Norma | 17 | absorve 1.6 e 1.9 |
| E1.4 | Acesso: credencial da BIA e atuação em nome da pessoa, com permissão dela | API | 8 | parte de 1.2 e 1.4 |
| E1.5 | Isolamento por cliente, com teste automatizado entre dois clientes | API | 5 | parte de 1.3 |
| E1.6 | Pacote .NET mínimo: envelope, erro, versionamento e idempotência (se houver escrita) | Norma | 5 | parte de 1.7 |
| E1.7 | Base do servidor MCP | MCP | 8 | = 1.10 |
| E1.8 | Infraestrutura e CI/CD do servidor MCP | MCP | 5 | = 1.11 |
| E1.9 | Observabilidade da camada MCP (OpenTelemetry, métricas por ferramenta e por cliente, alertas) | MCP | 3 | novo |
| E1.10 | Pacote A · API pronta: ajuste das operações escolhidas à norma | API | 5 | |
| E1.11 | Pacote A · até 6 ferramentas (no máximo 1 de escrita, reversível e com confirmação) | MCP | 5 | |
| E1.12 | Pacote B · fachada REST nova sobre 1 serviço WCF, só leitura | API | 8 | prova o padrão das Ondas 3 e 4 |
| E1.13 | Pacote B · até 3 ferramentas | MCP | 3 | |
| E1.14 | Integração com a BIA, testes e homologação | Projeto | 8 | |
| E1.15 | Plano de evolução: reestimar a Etapa 2 com base nas ADRs | Projeto | 3 | |
| | **Total** | | **96** | |

96 × 7 = **672 h** · reserva de 20% = **134 h** · **total 806 h**

Variante sem o Pacote B (só API pronta): 85 pts, 714 h com reserva. Não recomendo, porque o Pacote B é o que tira o risco das Ondas 3 e 4.

Ferramenta extra além do pacote: API pronta, leitura = 1 pt · API pronta, escrita com confirmação = 2 pts · outro serviço WCF = repontuar (a partir de 8).

## Etapa 2 · Ondas com API pronta (indicativo)

| Bloco | Pontos |
|---|---:|
| Complemento da Fundação: credenciais para sistemas dos clientes (5), auditoria de credenciais e limite e medição no gateway (5), pacote .NET completo (3), OpenAPI por versão e publicação (5) | 18 |
| Onda 1 · Pessoas e estrutura: API 26 · MCP 5 | 31 |
| Onda 1 · Metas: API 8 · MCP 5 | 13 |
| Onda 1 · Competências: API 15 (com a investigação de `ai-assistant`) · MCP 5 | 20 |
| Onda 1 · Atividades: API 5 · MCP 5 | 10 |
| Onda 1 · catálogo de erros e homologação | 11 |
| Onda 5 · OKR: API 3 · MCP 5 | 8 |
| Onda 5 · Atividades restante | 2 |
| Onda 5 · Dashboards: API 2 · MCP 2 | 4 |
| Abatimento do que a Etapa 1 já entregar (a recalcular com a lista da BIA) | −10 |
| **Total** | **107** |

107 × 7 = **749 h** · reserva de 20% = **150 h** · **total 899 h**. Opcional: MCP de suporte interno, 8 pts (67 h).

## Etapa 3 · Futuro, depois da validação (indicativo)

| Bloco | Pontos | Total com reserva |
|---|---:|---:|
| Onda 2 · Sucessão (MVC, construção) | 70 | 588 h |
| Onda 3 · Remuneração variável (WCF) | 32 | 269 h |
| Onda 4 · Carga em lote (SOAP), que pode subir de posição se o Pacote B validar o padrão | 34 | 286 h |
| Onda 5 · Estratégia e QuickMeeting (MVC) | 8 | 67 h |
| Onda 6 · Eventos de saída (construção) | 21 | 176 h |
| **Total** | **165** | **1.386 h** |

## Comparação com a v1
- v1, três fases: 352 pts, **2.957 h**.
- v2, três etapas: 368 pts, **3.091 h** (+134 h, +4,5%).
- A diferença vem das ADRs, da integração com a BIA, da observabilidade e de alguma repetição entre etapas. É o custo de decidir os padrões antes de comprometer o grosso do investimento.

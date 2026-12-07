# Mereo · API e MCPs — estimativa fatiada v3 (interna)

> 05/12/2026 · Substitui a v2 depois da reunião de 04/12 com Marcus e Adriano. Régua v1 (1 ponto = 7 h), reserva de 20%. É a base do one page enviado à Mereo, artefato "Mereo · Proposta técnica Etapa 1 (one page)".

## O que mudou desde a v2
- O agente se chama **MIA**, não BIA.
- **O Kong não está em uso como gateway:** está "em planejamento" e hoje é usado para outra coisa. Por isso entrou o item E1.6, gateway mínimo conforme a ADR-02, com 5 pts.
- **Nuvem:** hoje na GCP, com créditos até março; anexos na AWS; migração para a OCI a partir de março. A proposta é agnóstica de nuvem, e entrou a ADR de hospedagem e topologia.
- **ADRs passam de 6 para 9:** entraram hospedagem e topologia, esteira de publicação e dados pessoais (LGPD). A ADR "tools, MCP ou os dois" ganhou a medição de tokens nos três formatos: tool nativa, MCP e modo código.
- **Demonstração com Claude e ChatGPT** em homologação: item E1.16, 3 pts.
- **Pacote C (MVC) opcional:** 10 pts.
- **Simplificações recusadas pelo comercial:** Pacote B continua na base, e a Etapa 2 não tem a opção de time por sprint.

## Etapa 1 (escopo fechado)

| # | Item | Pontos |
|---|---|---:|
| E1.1 | Imersão | 8 |
| E1.2 | Mapa de autorização e roteamento por cliente | 5 |
| E1.3 | Nove ADRs: autenticação 3 · gateway 2 · hospedagem e topologia 2 · esteira 1 · tools × MCP com medição 5 · norma 5 · fachada sobre legado 3 · observabilidade 2 · LGPD 2 | 25 |
| E1.4 | Credencial da MIA e atuação em nome da pessoa | 8 |
| E1.5 | Isolamento por cliente | 5 |
| E1.6 | Gateway mínimo (novo) | 5 |
| E1.7 | Pacote .NET da norma | 5 |
| E1.8 | Base do servidor de tools e MCP | 8 |
| E1.9 | Infraestrutura agnóstica e esteira | 5 |
| E1.10 | Observabilidade | 3 |
| E1.11 | Pacote A · API | 5 |
| E1.12 | Pacote A · até 6 tools | 5 |
| E1.13 | Pacote B · fachada REST sobre WCF | 8 |
| E1.14 | Pacote B · até 3 tools | 3 |
| E1.15 | Integração com a MIA, testes e homologação | 8 |
| E1.16 | Demonstração com Claude e ChatGPT (novo) | 3 |
| E1.17 | Plano de evolução | 3 |
| | **Total** | **112** |

112 × 7 = **784 h** · reserva de 20% = **157 h** · **total 941 h**, cerca de 9 semanas com ~2,75 pessoas.

Opcional, Pacote C (MVC): 10 pts = 70 h + 14 h de reserva = **84 h**.

## Etapa 2 (faixa provável)
**750 a 1.150 h.** A base de 899 h vem da v2.
- **Ponta baixa:** o gateway e o Keycloak já atendem, e a Etapa 1 adianta mais tools.
- **Ponta alta:** o acesso precisa ser reconstruído, com cerca de 240 h a mais.

## Etapa 3
**TBD.** É estimada depois da Etapa 1.

## Versão para o cliente: reserva distribuída nos itens
Por decisão comercial (05/12/2026), a proposta enviada à Mereo não mostra a reserva em linha separada. Os 20% foram distribuídos em cada item. Aqui, no documento interno, a reserva continua separada.

| Item | Base (h) | Na proposta (h) |
|---|---:|---:|
| E1.1 | 56 | 67 |
| E1.2 | 35 | 42 |
| E1.3 | 175 | 210 |
| E1.4 | 56 | 67 |
| E1.5 | 35 | 42 |
| E1.6 | 35 | 42 |
| E1.7 | 35 | 42 |
| E1.8 | 56 | 68 |
| E1.9 | 35 | 42 |
| E1.10 | 21 | 25 |
| E1.11 | 35 | 42 |
| E1.12 | 35 | 42 |
| E1.13 | 56 | 67 |
| E1.14 | 21 | 25 |
| E1.15 | 56 | 68 |
| E1.16 | 21 | 25 |
| E1.17 | 21 | 25 |
| **Total** | **784** | **941** |

O ajuste de arredondamento foi para E1.8 e E1.15. O Pacote C opcional aparece como +84 h, já com reserva.

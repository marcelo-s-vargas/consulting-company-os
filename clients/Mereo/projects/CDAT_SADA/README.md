# Mereo · Adequação CDAT do cliente — resumo do escopo

> Escopo para o fornecedor recebido em 03/12/2026 (7 p., `Escopo-Fornecedor-CDAT-SADA.pdf`). Situação: **recebido, a analisar**. Esta é a única das três demandas que é customização para um cliente da Mereo.

## O que é
Um cliente da Mereo tem um plano de adequação de segurança (CDAT) e pediu melhorias de segurança de conta, sessão e dados pessoais. A Mereo organizou o pedido em 9 funcionalidades e 1 estudo de SSO. Todo o trabalho é no **monólito** (ASP.NET, OWIN Identity 2 e ABP). O item 9 também mexe nos módulos novos e no DW.

## Itens
| # | Item | Fase | Natureza |
|---|---|---|---|
| 1 | E-mail ao titular em 5 eventos de senha e 2FA | 1 | Estende MailBLL |
| 2 | Auditoria do reset de 2FA feito por administrador | 1 | Reaproveita o envio do item 1 |
| 5 | Intervalo mínimo entre trocas de senha (padrão 0) | 1 | Estende a política de senha |
| 3 | Reautenticação de login local em 5 ações críticas | 1 | Identity + TOTP |
| 6 | Alerta e histórico de bloqueio de conta | 1 | Limite de envio + resumo aos admins |
| 7 | Alerta de acesso por navegador ou SO novo | 1 | Usa LOG_LOGIN, só a família do navegador |
| 8 | Timeout de inatividade por cliente, só no monólito | 2 | Hoje fixo no Web.config |
| — | Estudo de SSO: confirmar o protocolo e demonstrar a reautenticação | 2 | Prazo e valor próprios |
| 4 | Reautenticação de usuário SSO (OIDC, SAML2, WS-Fed) | 2 | Indicativo até o estudo |
| 9 | Anonimização sob demanda, propagada a módulos e DW | 3 | Construção do zero, indicativo até o mapa de dados |

**Critérios comuns:** configurável por cliente com padrão que não muda os outros clientes (T1), auditoria de configuração (T2), evento de segurança registrado sem segredo (T3), e-mail em pt-BR, en e es (T4), comportamento separado para login local e SSO (T5) e testes automatizados sem regressão no login (T6).

**Fora da cotação:** homologação com o cliente e com o IDP dele, e a redação dos textos dos e-mails.

## Próximo passo
Análise e estimativa v1 em `upstream/`, no mesmo formato de `../API_MCPs/` (itens 1 a 8 numa régua, item 9 em outra, como o escopo pede).

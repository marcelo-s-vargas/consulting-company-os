# Mereo — visão do cliente

> Criado em 03/12/2026. Site: https://mereo.com/

## Quem é
A Mereo vende uma plataforma de RH e gestão de desempenho: Metas (MBO e OKR), Gestão de Competências, Sucessão, Remuneração Variável, Atividades e Dashboards. A plataforma é **single-tenant, com um banco por cliente**. O código é um monólito ASP.NET/ABP em .NET Framework 4.7.2, com SOAP/WCF e AngularJS 1.4, e cerca de 32 serviços mais novos em .NET 8 (core-api, core-backend, mbo-backend, competences-backend, tasks, notification-center e outros). Keycloak é o IDP e Kong é o gateway.

## Como trabalharíamos juntos
A Mereo tem muita demanda de customização. A ideia é que ela contrate a Quartzo como **fornecedor de desenvolvimento** para essas demandas. O formato é sempre o mesmo: Produto Mereo escreve um "escopo para o fornecedor" e pede de volta um orçamento faseado (valor por fase e por item), premissas, o que fica de fora, cronograma e composição do time.

Atenção: dos três escopos recebidos, só o CDAT é customização para um cliente da Mereo. O de API e MCPs e o de Notas de Metas são **evolução do próprio produto**. O épico de Metas diz isso com todas as letras.

## Projetos

| Pasta | Projeto | Escopo recebido | Situação |
|---|---|---|---|
| `projects/API_MCPs/` | API pública e camada de MCPs | 02/12/2026 · 15 p. | **Em estimativa (v1)**. Começamos por aqui |
| `projects/CDAT_SADA/` | Adequação CDAT (segurança de conta, sessão e dados pessoais) | 03/12/2026 · 7 p. | Recebido, a analisar |
| `projects/Atualizar_Notas_Metas/` | Atualizar notas de Metas no ciclo de Competências · Épico #83388 | 30/11/2026 · v2.0 · 55 p. | Recebido, a analisar |

## Estrutura de cada projeto
- `README.md`: resumo do escopo recebido e situação
- PDF original do escopo enviado pela Mereo
- `meetings/`: gravações e transcrições de reuniões
- `upstream/`: `analise_estimativa_vN.md` (entendimento, diagramas C4 e de stakeholders, pontuação pela régua, premissas e cronograma) e `perguntas_e_riscos.md`
- `proposta_vN.md`: proposta enviada à Mereo, quando houver

## Padrão de estimativa
Régua de `standards/estimativas.md` (v1: 1 ponto = 7 h), com reserva de risco em linha separada. Os três escopos pedem **valor por fase e por item**, e os itens indefinidos vêm com **valor indicativo**, não com preço fechado.

# LifeLink · Plataforma ADA+ — perguntas em aberto e riscos

> Artefato de upstream da proposta, v1.1 · 30/11/2026 (atualizado: projeto em conjunto com a Raro). Base: briefing da reunião de 10/09/2026, proposta Raro v2 (R$ 217.008) e briefing do Anderson. Acompanha os diagramas `c4_contexto.png`, `c4_containers.png` e `stakeholders_casos_uso_canais.png`.

## O que o briefing de 10/09 já respondeu
- **Dispositivos:** Eview, Suntech (celular) e Globalstar (satélite). Todos entram pela **Flespi**, que normaliza o protocolo. A preocupação "celular × satélite" fica, em grande parte, na Flespi e no cadastro de parsers, que a Raro v2 deixa com a LifeLink.
- **Já existe uma ADA em produção** (aparece em vli.ada.athenetec.com). Não é um sistema novo: é uma modernização, com base de dados e operação em andamento.
- **Arquitetura macro** com 14 integrações numeradas: Flespi, Zenvia (voz, SMS, WhatsApp), Telegram (contingência sem servidor), LIA, Kommo, Autentique, Iugu (só PF), Omie, ada.lifelink.com.br e cliente.lifelink.com.br.
- **Objetivos ditos na reunião que a Raro v2 deixou de fora ou implícitos:** gravação de chamadas dentro da plataforma, contingência entre canais, saúde do dispositivo com checklist de testes, contrato assinado (Autentique) visível na ficha do cliente.

## Perguntas em aberto

### Acesso e material
1. A Raro ou a LifeLink cria **usuários nominais nossos** no protótipo (ada.lifelink.com.br)? O acesso que recebemos é a conta da Raro.
2. Conseguimos o documento **LIFELINK_ADA_Requisitos_V1**? É a referência de escopo da Raro v2; sem ele, a estimativa fica em faixa.
3. O diagrama de "arquitetura atual" é a ADA em produção ou o **alvo** da nova versão? Ele inclui a LIA e o cliente.lifelink.com.br, que parecem novos.

### ADA em produção e dados
4. Quem mantém a ADA atual (athenetec?) e vai **colaborar na migração**? Em que banco ela está? A Raro v2 fala em "MongoDB já usado pela LifeLink".
5. Quantos clientes, usuários monitorados, dispositivos e contratos ativos há hoje? O protótipo mostra ~1.284 em uso e ~1.412 em campo; confirmar se é dado real.
6. A troca da ADA atual pela nova será por **corte único** ou com operação em paralelo?

### Dispositivos e comunicação
7. Quantos modelos existem por fabricante? Recebemos **um aparelho de cada** para homologação?
8. Como a Flespi entrega os eventos hoje (stream MQTT, HTTP, webhook)? Qual o volume de eventos por dia e o pico?
9. **Contingência sem servidor:** quem dispara o Telegram quando a Zenvia ou o servidor falham? É configuração na Flespi, um serviço isolado ou o próprio aparelho?
10. O aparelho Globalstar (satélite) manda voz ou só mensagem? Como fica o atendimento de quem só tem satélite?
11. Quais indicadores de saúde do dispositivo aparecem na tela e quais geram alarme automático? (ponto em aberto do próprio briefing)

### Telefonia e gravação
12. Quem grava as ligações hoje, por quanto tempo guarda e por qual motivo (contrato, auditoria, regulação)?
13. Gravar na plataforma significa gravar ligações feitas pela Zenvia, pela telefonia atual da central ou pelas duas?
14. A Zenvia contratada permite gravação e recebimento das chamadas do aparelho? Quais produtos estão ativos?

### LIA
15. A LIA já existe em algum formato ou é só conceito no protótipo? Quais provedores de voz e IA estão previstos?
16. Até onde a LIA decide sozinha? Ela pode **encerrar um alarme** sem humano? (o protótipo mostra "LIA resolveu 42% hoje")

### Escopo e prioridade
17. Dos itens cortados pela Raro, quais são **indispensáveis para a primeira entrega** e quais aceitam uma fase 2?
18. Contrato assinado: só na ficha do cliente ou também no ambiente do próprio cliente? (ponto em aberto do briefing)
19. Iugu atende só PF: como o PJ (mineradoras) é cobrado hoje?
20. Há meta de disponibilidade (ex.: 99,9%) e expectativa de **suporte 24h** depois da entrada em operação?

### Comercial
- **Projeto em conjunto com a Raro (definido em 30/11/2026):** qual parte do escopo fica com a gente e qual com a Raro? Quem contrata quem, quem fatura a LifeLink e quem responde por incidente e SLA?
21. Ele tem a **v1 completa da Raro** (~R$ 300 mil), com o detalhamento do que estava dentro?
22. O cliente aceita prazo maior que 3 meses com o escopo de volta? Aceita parcela de entrada?
23. Quem decide do lado da LifeLink? A pessoa que fez o protótipo é a decisora final?

## Riscos

| # | Risco | Impacto | Probabilidade | Como tratar |
|---|---|---|---|---|
| R1 | **Falha ou atraso de alarme numa central que atende vidas** (fila parada, WebSocket caído, Flespi sem conexão) | Muito alto | Média | Alta disponibilidade, monitoramento e alerta de fila parada, contingência Telegram fora do servidor, teste de carga; definir SLA e **limite de responsabilidade** no contrato |
| R2 | **Migração da ADA em produção** fora do escopo da Raro v2: sem ela, recadastro manual de clientes e dispositivos | Alto | Alta | Incluir migração como item próprio; depende de acesso ao banco atual e da colaboração de quem mantém a ADA (pergunta 4) |
| R3 | **Dados de saúde e localização (dado sensível na LGPD)** | Alto | Média | 2FA, perfis com escopo de dados, auditoria, criptografia, exportação e anonimização (cortadas na Raro v2), contrato de operador de dados |
| R4 | **Gravação de chamadas**: requisitos legais, armazenamento e integração com duas telefonias | Alto | Média | Discovery antes de estimar (pontuação "?" na régua); confirmar produtos Zenvia |
| R5 | **LIA decidindo em emergência** sem humano | Muito alto | Média | Fase separada, humano no circuito, registro "humano × agente" já previsto; não entrar no preço fixo da primeira entrega |
| R6 | **Contingência entre canais** mal definida (quem dispara o quê quando o servidor cai) | Alto | Alta | Desenhar o fluxo com a LifeLink antes de fechar o escopo (pergunta 9) |
| R7 | **Preço-alvo de R$ 210–220 mil** e divisão do valor com a Raro ainda indefinidos | Alto | Alta | Estimar a nossa parte pela régua sem baixar pontos; se não couber, cortar escopo ou mudar preço por decisão escrita |
| R8 | **Dependência de terceiros para começar**: aparelhos, credenciais Flespi, Zenvia, Telegram, provedor de nuvem | Médio | Alta | Prazo contado a partir dos acessos (como a Raro fez); checklist de pré-requisitos na proposta |
| R9 | **Escopo de referência que não temos** (LIFELINK_ADA_Requisitos_V1) e protótipo que segue mudando | Médio | Alta | Congelar a referência na proposta; mudanças por aditivo |
| R10 | **Parceria com a Raro sem regras escritas**: acessos compartilhados, propriedade do código, quem responde em incidente | Alto | Média | Acordo de parceria por escrito (escopo, faturamento, responsabilidade, confidencialidade); contas nominais próprias em cada ferramenta |
| R11 | **Pagamento sem entrada** (modelo Raro: 30/60/90 dias) | Médio | Média | Propor entrada ou marcos de entrega |

## Próximo passo para estimar
Com o MVP e o LIFELINK_ADA_Requisitos_V1 em mãos, pontuar item a item pela régua (`padroes/estimativas.md`, v1: 1 ponto = 7 h), com reserva de risco de +20% (integração com hardware e terceiros). LIA, gravação de chamadas e contingência entre canais ficam como "?" até a discovery.

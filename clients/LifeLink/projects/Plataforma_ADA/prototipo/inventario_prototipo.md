# LifeLink · Plataforma ADA+ — inventário do protótipo navegável

> Levantado em 30/11/2026 no protótipo em ada.lifelink.com.br, com o acesso da Quartzo. O protótipo é um único arquivo HTML (~2,8 MB, exportado de ferramenta de design) com dados fictícios e um seletor de perfil que simula o acesso. Capturas das telas em `telas/`. Cópia do arquivo baixada no navegador como `ADA_prototipo_2026-11-30.html` (pasta Downloads).

## Perfis de acesso (13)

| Grupo | Perfil (id) | Papel | Menu que enxerga |
|---|---|---|---|
| Equipe interna | admin | Administração | Painel, Alarmes, Atendimentos, Bem-estar, Suporte, Usuários, Clientes, Dispositivos, Movimentações, Operadores, Relatórios, Auditoria, Configurações |
| Equipe interna | operador | Monitoramento | Painel, Alarmes, Atendimentos, Bem-estar, Configurações |
| Equipe interna | suporte | Suporte técnico | Painel, Suporte, Usuários, Dispositivos, Relatórios, Auditoria, Configurações |
| Equipe interna | comercial | Vendas | Painel, Usuários, Clientes, Dispositivos, Relatórios, Configurações |
| Equipe interna | posvenda | Pós-venda | Painel, Alarmes, Atendimentos, Bem-estar, Suporte, Usuários, Clientes, Dispositivos, Movimentações, Configurações |
| Clientes — empresas | cliente_b2b_gestor | Gestor do contrato | Painel, Alarmes, Atendimentos, Bem-estar, Usuários, Dispositivos, Relatórios |
| Clientes — empresas | cliente_b2b_supervisor | Supervisora | Painel, Alarmes, Atendimentos, Bem-estar, Usuários |
| Clientes — empresas | cliente_b2b_usuario | Usuário monitorado | Painel |
| Clientes — famílias | cliente_b2c_usuaria | Usuário monitorado | Painel |
| Clientes — famílias | cliente_b2c_familiar | Familiar | Painel, Alarmes, Atendimentos, Bem-estar |
| Clientes — famílias | cliente_novo | Responsável aguardando o dispositivo | Painel (tela de espera) |
| Clientes — prestadores | cliente_b2b2c_cliente | Responsável (ex.: residencial) | Painel, Alarmes, Atendimentos, Bem-estar, Usuários |
| Clientes — prestadores | cliente_b2b2c_usuaria | Usuário monitorado | Painel |

O supervisor da central aparece como função da equipe (Configurações → Equipe: "Supervisão de monitoramento", "Supervisão técnica", "Supervisão comercial"), não como perfil separado no seletor.

**Achado importante:** o portal do cliente (gestor, supervisor, responsável, familiar e usuário) **está dentro do mesmo protótipo**, com menus por perfil. Na proposta Raro v2 ele está fora do escopo.

## Telas e abas (42 estados de tela no código)

| Módulo | Telas e abas | Na Raro v2? |
|---|---|---|
| Painel | painel interno, painel do cliente, painel de espera (cliente novo) | Painel interno sim; painéis de cliente não |
| Alarmes | lista com KPIs (na fila, emergências, técnicos, sem operador) | Sim |
| Atendimentos | lista com detalhe expansível (duração, despacho, canal, operador); tela de atendimento | Sim |
| Bem-estar | lista com KPIs (agendadas, realizadas, sem resposta, conduzidas pela LIA), recorrência semanal/quinzenal/mensal | Sim, sem LIA |
| Suporte | Chamados · Comunicados | Chamados sim; Comunicados não |
| Usuários | Usuários · Grupos; ficha do usuário; ficha médica | Sim; regras por grupo não |
| Clientes | lista; ficha do cliente; novo contrato; ativação PF e PJ | Lista e ficha sim; contratação e ativação não |
| Dispositivos | Dispositivos · SIM cards · Acessórios · Contrato (estoque do contrato); ficha do dispositivo; novo dispositivo; laudos; checklist de testes | Parcial (laudos e checklist não explícitos) |
| Movimentações | Movimentações · Solicitações (mobilização e desmobilização de aparelhos) | Não |
| Operadores | Operadores · Escala | Sim (escala de 2 turnos) |
| Relatórios | Relatórios (gerador com filtros) · Medição · Laudos | Não |
| Auditoria | Casos (reclamação, fora do prazo, sinistro, LGPD) · Registros | Não (só a trilha gravada) |
| Configurações | Equipe · Regras de acesso · Catálogo (fornecedores, modelos, acessórios) · Notificações automáticas · Modo demonstração · Parâmetros de voz (telefonia, gravação e roteamento) | Equipe, permissões, catálogo e notificações sim; modo demonstração e voz não |
| Outros | Financeiro · Mensagens · Telefonia · Regras de alarme · Meu perfil | Regras sim (cliente/dispositivo); financeiro, mensagens e telefonia não |

Elementos fixos do cabeçalho: indicadores "LIA resolveu X% hoje" e "Resposta média", mapa de dispositivos, som de alarme (com soneca), notificações, mensagens, menu da conta, interruptor "LIA ativa", botão da LIA, aviso de alarme chegando e de recontato.

## Janelas (modais) encontradas (20)
Trocar operador, nova conversa, mapa, legenda, formulário de laudo, editar ficha, fornecedor, modelo, desmobilização, ficha médica, editar usuário, ponto de interesse, checklist, seletor de status, LIA, menu de som, notificações, mensagens, conta, item de faturamento.

## Regras de negócio que o protótipo já traz
- **Tipos de cliente:** Empresa (b2b, para os próprios colaboradores, com gestor e supervisões por área), Prestador de serviço (b2b2c, terceiriza o monitoramento em nome de quem atende) e Família (b2c, um responsável, familiares convidados, um dispositivo).
- **Planos:** Essencial (R$ 79: botão, localização, atendimento 24h), Completo (R$ 119: + sensor de queda, bem-estar recorrente, mobilização), Sob medida (valor negociado por licença).
- **Serviços contratáveis:** Monitoramento 24h (sempre incluído), Sensor de queda, Bem-estar recorrente, Mobilização, LIA.
- **Opções de faturamento:** cobrança detalhada por usuário, faturar para outro CNPJ, carência de 30 dias.
- **Permissões delegáveis ao cliente:** cadastrar usuário, convidar inspetor (leitura), inativar usuário.
- **Tipos de dispositivo:** relógio, botão, rastreador; modelos EV07B, EV04, EV7BX, GENX, GEN4; indicação "SAT" para satélite.

## O que isso muda na proposta
1. O protótipo é **bem maior** que o escopo da Raro v2: cerca de metade dos módulos, todos os painéis de cliente e as telas de contratação, financeiro, movimentações, relatórios, auditoria, telefonia e LIA estão fora do preço de R$ 217 mil.
2. A Raro amarrou o escopo ao documento LIFELINK_ADA_Requisitos_V1 e excluiu "telas incluídas no protótipo depois desse documento". Sem esse documento não dá para saber o que mudou depois dele.
3. Com o inventário, já dá para pontuar pela régua (`padroes/estimativas.md`) o escopo completo e o escopo da Raro v2, lado a lado.

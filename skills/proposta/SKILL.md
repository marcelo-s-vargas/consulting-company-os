---
name: proposta
description: Monta a proposta da Quartzo a partir da estimativa pela régua - versão interna (reserva separada, R$/h, decisões) e versão do cliente (etapa 1 fechada e etapas indicativas, reserva distribuída nos itens, premissas, fora do escopo, cronograma e time), mais one page na marca. Use depois de estimar-projeto, quando o dono pedir proposta, orçamento ou one page.
---

# Proposta

Item F10 de `standards/implementacao/plano_arquiteto_3000h.md`. Modelo real: Mereo · API_MCPs (`clients/Mereo/projects/API_MCPs/`):
- `upstream/estimativa_fatiada_v3.md`: versão interna;
- `proposta_v1_etapa1.md`: rascunho para o cliente;
- `proposta_tecnica_etapa1/`: one page em artefato, com `ARTEFATO.md`.

## Antes de começar: pré-requisitos (pare e pergunte se faltar)
1. **Estimativa pela régua** feita com a skill `estimar-projeto`: item → pontos, versão da régua, horas-base, reserva com motivo, itens "?".
2. **R$/h confirmado pelo dono.** É decisão comercial. Nunca assuma; se não houver, deixe `R$ <a confirmar>/h` e avise.
3. Upstream em dia: `upstream/perguntas_e_riscos.md` com as perguntas que mudam o preço respondidas ou viradas premissa.
4. Decisão comercial sobre a **reserva na versão do cliente**. O padrão desde 05/12/2026 é distribuir a reserva nos itens. Confirme por cliente.

## Regras inegociáveis
- **Nunca baixar pontos para caber no preço.** Se o total passa do orçamento do cliente, apresente ao dono opções escritas: cortar escopo (quais itens, quantas horas), mudar o preço ou fatiar em etapas. A decisão tomada fica registrada na versão interna.
- A versão interna sempre mostra a **reserva em linha separada** e o R$/h usado.
- A versão do cliente **nunca** traz: dados de outros clientes, comparação com concorrente (ex.: Raro), reserva separada (quando a decisão for distribuir), horas por ponto, a régua.
- Informe a versão da régua na versão interna.
- Siga o manual da marca (`standards/Quartzo-Manual-da-Marca-v1.0.pdf`) e a voz da Quartzo: precisa, com números, sem jargão de efeito.

## Passo a passo

### 1. Fatiar
Proponha **uma Etapa 1 pequena e fechada**, que:
- ataque os maiores riscos e as decisões de arquitetura (ADRs);
- entregue algo real em produção ou em homologação, com um consumidor real;
- termine com a reestimativa das etapas seguintes.

As etapas seguintes vão como **indicativas, em faixa**, a ser recotadas ao fim da Etapa 1. Explique em uma frase por que fatiar ("por que começar por uma etapa menor").

### 2. Versão interna: `upstream/estimativa_fatiada_vN.md`
- O que mudou desde a versão anterior (se houver).
- Tabela por etapa: `# · Item · Pontos` (e a linha API, MCP ou Projeto, quando o cliente pedir).
- Conta: pontos × h/ponto = horas-base · reserva (% e motivo) · total.
- Opcionais com pontos e horas próprios.
- Etapas seguintes: faixa (ponta baixa e ponta alta, com o que leva a cada uma).
- **Versão para o cliente:** rode o script e cole a tabela:
  ```
  python -I skills/proposta/scripts/distribuir_reserva.py itens.csv --reserva 20 --rh <R$/h> [--preferir E1.8,E1.15]
  ```
  O CSV tem `item;horas_base`. O script garante que a soma dos itens seja igual ao total e marca os itens que receberam o ajuste de arredondamento.
- Decisões comerciais tomadas, com data.

### 3. Versão do cliente: `proposta_vN.md` (rascunho)
Siga `modelos/proposta_cliente.md`. As seções são:
1. Por que começar por uma etapa menor.
2. Visão geral das etapas (horas, valor, tipo: fechado ou indicativo).
3. Arquitetura da Etapa 1 (Mermaid) e stakeholders, casos de uso e canais.
4. Etapa 1 em detalhe: itens e valores, extras com preço unitário, critérios de escolha, critérios de aceite, o que fica fora.
5. Etapas seguintes (indicativas).
6. Premissas e dependências do cliente (**o prazo conta a partir dos acessos**).
7. Cronograma e time.
8. Condições: validade da proposta, forma de pagamento (prefira entrada ou marcos de entrega), responsabilidade e SLA quando o sistema for crítico, LGPD quando houver dado pessoal.
9. Próximos passos.

No topo: `RASCUNHO INTERNO vN · DD/MM/AAAA` até o dono aprovar.

### 4. One page (se o dono pedir)
Artefato do tipo Design no claude.ai, na marca, sem horas na primeira página. Registre-o numa pasta `proposta_<tema>/` com `ARTEFATO.md` (título, endereço, slug, procedimento de edição), a exportação em PDF e a cópia da fonte em `fonte/`, como manda o `AGENTS.md`. Para editar depois, sempre pelo slug.

### 5. Atualizar o README do projeto
Situação, tabela de arquivos e os números da versão atual.

## Checklist antes de entregar ao dono
- [ ] Soma dos itens = total, nas duas versões; horas × R$/h = valor.
- [ ] Versão da régua e motivo da reserva escritos na versão interna.
- [ ] Nenhum ponto foi reduzido para caber; cortes de escopo estão explícitos.
- [ ] Premissas, fora do escopo e dependências do cliente estão escritos.
- [ ] A versão do cliente não cita concorrente, régua, outros clientes nem segredo.
- [ ] O prazo está condicionado aos acessos e dependências.
- [ ] O README do projeto foi atualizado.

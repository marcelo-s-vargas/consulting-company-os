# Régua de estimativa: pontos × horas

Vale para toda estimativa de esforço, prazo ou preço feita no consulting-company-os: propostas, fases, comparativos de escopo, respostas a "quantas horas". Pessoas e agentes de IA usam a mesma régua.

**Versão 1 · 30/11/2026 · calibrada por Marcelo Vargas** (âncora: Massalas · Balança Inteligente v1 ≈ 750 h)

## A conversão

**1 ponto = 7 horas** de esforço total da equipe.

- **Entra na hora:** desenvolvimento, testes, revisão de código, deploy, reuniões com o cliente e gestão do projeto.
- **Não entra na hora:** reserva de risco (somada à parte, ver abaixo), nuvem, licenças, hardware.

## Escala de pontos

Pontue comparando com as âncoras. Não calcule horas direto: as horas saem da soma dos pontos.

| Pontos | Horas | Quando usar | Âncoras calibradas (Massalas v1) |
|---:|---:|---|---|
| 1 | 7 | Ajuste pequeno, sem regra nova | — |
| 2 | 14 | Tela simples ou tarefa técnica isolada, padrão conhecido | Exportação CSV · vários clientes na mesma plataforma · custo de destinação por refeição |
| 3 | 21 | Tela de cadastro ou lista com poucas regras | Login e perfis · lista de pesagens com registro manual · custo do alimento · lançamento de coleta com conferência de 5% |
| 5 | 35 | Tela com formulário e regras, ou infraestrutura padrão | Nuvem com homologação, produção e CI/CD · cadastros (cliente, unidade, refeitório, turno, contrato) · cardápio e refeições por planilha · painel da operação ("Hoje") · fatura mensal e projeção |
| 8 | 56 | Módulo com regra de negócio forte, cálculo ou integração | Integração com a balança (HTTP/MQTT, duplicidade, offline) · classificação de lixeiras e fila de correção · motor de indicadores · painel do cliente com gráficos · agendamento de coletas |
| 13 | 91 | Atividade de projeto inteira ou módulo grande | Imersão e especificação (workshop, regras, contrato da balança) · piloto e implantação (balança real, treinamento, operação assistida) |
| 21 | 147 | Alerta: grande demais, quebre em itens menores antes de fechar | — |
| ? | — | Não dá para estimar: faça uma discovery antes e liste as perguntas | App de rotas da frota (Massalas) |

## Como estimar

1. **Liste o escopo:** cada funcionalidade e as atividades de projeto (imersão, infraestrutura, piloto ou implantação). Atividade de projeto também recebe pontos.
2. **Pontue por comparação:** para cada item, ache a âncora mais parecida na tabela e use os mesmos pontos. Na dúvida entre dois valores, fique com o maior.
3. **Quebre ou separe:**
   - Item de 21 pontos ou mais deve ser quebrado.
   - Item que ninguém entende o suficiente recebe "?", fica fora do total e vai com as perguntas de discovery.
4. **Converta:** total de pontos × 7 h = horas-base.
5. **Some a reserva de risco** como linha separada, com o motivo:
   - +10% quando tudo é conhecido;
   - +20% quando há integração com hardware ou com sistema de terceiros sem documentação.
6. **Preço é decisão comercial:**
   - Registre o R$/h usado.
   - Nunca baixe pontos para caber no orçamento. Se não couber, corte escopo ou mude o preço, e deixe a decisão escrita.
7. **Registre no documento do projeto:** tabela item → pontos, total de pontos, versão da régua, horas-base, reserva e total.

## Calibração

Ao fechar cada projeto, registre as horas reais. A régua passa a usar a média de horas por ponto dos últimos 3 projetos. Toda mudança gera uma nova versão neste arquivo.

| Data | Projeto | Pontos | Horas estimadas | Horas reais | h/ponto real | Observação |
|---|---|---:|---:|---:|---:|---|
| 30/11/2026 | Massalas · Balança Inteligente v1 | 109 | 750 (Vargas) | — | — | Âncora inicial. O total de 750 h é do Vargas. A pontuação por item foi feita por comparação e precisa de revisão do time. A estimativa anterior, de 488 h (≈ 4,5 h/ponto), foi considerada baixa. |

### Pontuação da âncora (Massalas v1)

| Item | Pontos |
|---|---:|
| Imersão e especificação | 13 |
| Nuvem, CI/CD, logs | 5 |
| Login e perfis | 3 |
| Vários clientes na mesma plataforma | 2 |
| Integração com a balança | 8 |
| Cadastros | 5 |
| Classificação de lixeiras e fila de correção | 8 |
| Lista de pesagens e registro manual | 3 |
| Custo do alimento | 3 |
| Cardápio e refeições (planilha e lançamento) | 5 |
| Motor de indicadores | 8 |
| Painel do cliente | 8 |
| Exportação CSV | 2 |
| Painel da operação | 5 |
| Fatura mensal e projeção | 5 |
| Lançamento e conferência de coleta | 3 |
| Custo de destinação | 2 |
| Agendamento de coletas | 8 |
| Piloto e implantação | 13 |
| **Total** | **109 pontos × 7 h = 763 h** |

## Pendências da régua

- Confirmar se os 750 h já incluem reserva de risco. Se incluírem, a hora-base cai para cerca de 6 h por ponto.
- Revisar com o time a pontuação item a item da âncora.

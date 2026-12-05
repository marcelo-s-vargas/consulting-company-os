# Mereo · API e MCPs — comparativo de estimativa: Raro × Quartzo

> 03/12/2026. Fontes: proposta Raro "Integração de avaliações com aplicações parceiras" (`../Proposta-Raro-Integracao-Avaliacoes-Parceiras.pdf`, sem data, A/C Henrique Alves) e nossa `analise_estimativa_v1.md` (régua v1, 1 ponto = 7 h, reserva de 20%). Nossas horas abaixo já incluem a reserva.

## 1. Antes dos números: não é o mesmo escopo nem a mesma arquitetura

| | Raro | Quartzo (sobre o escopo da Mereo de 02/12) |
|---|---|---|
| **Pedido de origem** | Um pedido anterior da Mereo: API para aplicações parceiras **responderem avaliações**, com um caso de uso de entrevista falada | "API pública e camada de MCPs": contrato público de 6 módulos, Fundação e MCPs |
| **Onde mexe** | **Por fora**: uma API nova e independente (.NET, EF, SQL Server) que consome endpoints do monólito. Não altera o monólito | **Por dentro**: publica contrato nos serviços que já existem (core-api, mbo-backend, competences-backend, tasks) e reaproveita Keycloak e Kong |
| **Autenticação** | Constrói tudo: cadastro próprio de credenciais, emissão de token, cadastro de cliente e endereço do monólito | Configura e estende Keycloak e Kong (premissa P1) |
| **Limite de chamadas** | Implementado na API nova | Kong |
| **Adequações no monólito** | **Fora do preço**. Envio atômico, validação acumulada, endpoints de leitura e autenticação em nome do avaliador ficam "sem esforço estimado", para contrato à parte | Dentro do escopo, por item |
| **MCP** | Fora ("pode ser estimada separadamente") | Dentro, linha a linha |
| **Metas, Sucessão, RV, eventos, suporte interno** | Fora | Metas na Onda 1; os demais com valor indicativo |
| **Como estimou** | **Capacidade**: 3 pessoas × 168 h/mês × meses, distribuída por peso entre as entregas | **Item a item** pela régua de pontos |

A proposta da Raro é a leitura **"por fora do produto"**, a mesma que o Anderson descreveu. O escopo da Mereo de 02/12 inverte isso: diz que Keycloak e Kong "já existem e o fornecedor não constrói", pede contrato sobre os serviços atuais e inclui MCP. Tudo indica que a Mereo reescreveu o pedido depois da proposta da Raro, mas é preciso confirmar.

## 2. Números da Raro

| Situação | Equipe | Prazo | Horas | Valor | R$/h |
|---|---|---|---:|---:|---:|
| Bloco A · escopo inegociável | 1 sênior + 1 pleno + 1 QA | 3 meses | 1.512 | R$ 197.200 | ~R$ 130 |
| Escopo adicional completo | 1 sênior + 1 pleno + 1 QA | 4 meses | 2.016 | R$ 268.500 | ~R$ 133 |
| **Total** | | 7 meses | **3.528** | **R$ 465.700** | |

## 3. Comparativo por bloco

| Bloco | Raro (h) | Quartzo (h) | Observação |
|---|---:|---:|---|
| Fundação, autenticação, limite e contrato de erro | 814 (174 + 367 + 74 + 199) | 546 (Fase 1 sem MCP, itens 1.0 a 1.8) | A Raro constrói credenciais e limite do zero. Nós reaproveitamos Keycloak e Kong. Se P1 falhar, somamos ~244 h e chegamos perto dos ~790 h |
| Cliente de comunicação com o monólito | 373 | — | Não existe no nosso desenho, porque publicamos nos próprios serviços |
| Competências: formulário, envio e resultado | 325 (137 + 154 + 34) | 126 (itens 2.8 a 2.11) | A Raro inclui teste de carga do pico de fechamento de ciclo. Nós partimos do contrato já tipado |
| **Subtotal comparável ao Bloco A** | **1.512** | **~672** | A Raro é ~2,2× maior, mas deixa de fora as adequações no monólito |
| Pessoas, áreas, cargos e ciclos (leitura) | 152 (+ cargos 133, com escrita) | 218 (itens 2.1 a 2.4) | Nós cobrimos 13 operações e a consolidação de core-api com core-backend |
| Carga em lote (camada, pessoas e áreas, filiais, históricos, permissão de área, arquivos) | 672 | 286 (Onda 4, indicativo) | A Raro inclui histórico de área e cargo, permissão de área e upload de CSV e Excel, que o escopo de 02/12 não pede (histórico ficou fora da Onda 1) |
| Atividades | 88 | 59 (piloto 42 + restante 17) | |
| Competências além do envio (resultados, participantes, feedback, calibragem, liberação, importações) | 799 | — | Não está no escopo de 02/12 |
| OKR | 172 | 25 (API) + 42 (MCP) | O escopo de 02/12 só pede tipar as respostas e publicar o OpenAPI; a rota já existe |
| Metas | — | 67 | Fora da Raro |
| MCPs (base, suporte interno e os 3 da Onda 1) | — | 361 (193 + 168) | Fora da Raro |
| Sucessão, Remuneração variável e Eventos de saída | — | 1.033 (indicativo) | Fora da Raro |

## 4. Leitura

1. **No que se sobrepõe, estimamos menos da metade da Raro.** Parte da diferença é de arquitetura: reaproveitar Keycloak e Kong e não ter um cliente HTTP para o monólito economiza ~640 h. A outra parte é de método: a Raro mede pela capacidade do time (QA em tempo integral, guia do parceiro, teste de carga, apoio à homologação), e a régua mede pelo item.
2. **A Raro tem um custo escondido.** As adequações no monólito (envio atômico, validação acumulada, endpoints de leitura que faltam, autenticação em nome do avaliador) não estão no preço. Sem elas, a API nova não garante "tudo ou nada" no envio. O valor real para a Mereo é maior que R$ 197 mil.
3. **Nosso ponto fraco é a Fundação.** A Raro reservou 367 h só para autenticação, e nós temos ~244 h nos itens 1.2 a 1.5. Se Keycloak e Kong não cobrirem o que supomos (P1), a nossa Fundação se aproxima da deles. Vale manter a premissa bem visível na proposta.
4. **Preço por hora.** A Raro está em ~R$ 130/h. Nossas Fases 1 e 2 (1.453 h) custariam R$ 290,6 mil a R$ 200/h e R$ 188,9 mil a R$ 130/h. Se entrarmos como subcontratados da Raro, nossa hora precisa ficar abaixo da deles.

## 5. Perguntas que este comparativo levanta
- Qual pedido está valendo: o "por fora" que a Raro cotou ou o "por dentro, com MCP" do escopo de 02/12?
- A Raro vai disputar o mesmo escopo, ou vamos executar parte dele com ela (como na LifeLink)?
- Se a Mereo já tem a proposta da Raro, ela espera de nós um preço comparável por hora?

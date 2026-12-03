# Massalas — design system

Massalas faz gestão de resíduos orgânicos e compostagem para empresas de Belo Horizonte e região, com a metodologia própria **MGR®** (seis etapas: diagnóstico, implantação, coleta, triagem e transbordo, compostagem e **dados**). Este sistema traduz a identidade do site [massalas.com.br](https://massalas.com.br) para a plataforma de dados da etapa 06, o **Painel MGR®**: telas de cliente, back-office da operação e materiais da proposta.

Fonte: cores, fonte, raios e sombras lidos do CSS computado do site em 29/11/2026. Valores marcados como *derivados* não existem no site; são misturas das cores oficiais sobre branco, criadas para superfícies de aplicação.

## Voz e conteúdo

- **Direta e concreta**, em português do Brasil, frases curtas. A marca fala de resultado mensurável: "Transformamos resíduos em dados. E dados em reputação."
- **Números primeiro.** Indicadores aparecem grandes, com unidade pequena ao lado (`8.729 kg`, `154 g`, `R$ 2,20`) e uma frase curta abaixo explicando o que significam.
- **Vocabulário do setor, sem jargão de TI:** pré-preparo, sobra limpa, sobra suja, resto-ingesta, comensal, bombona, coleta, compostagem, aterro zero, MTR, CDF.
- **Destaque por palavra, não por frase:** em títulos, uma ou duas palavras-chave ganham o marcador lima ("Gestão de **resíduos orgânicos**") ou a cor lima sobre fundo escuro.
- Sem emoji, sem exclamação, sem superlativos vazios.

## Cores

A marca é feita de quatro cores fortes sobre branco.

| Token | Valor | Uso |
| --- | --- | --- |
| `petroleo` | #1F4242 | Tinta principal (texto, ícones), seções escuras, cartões de indicador |
| `lima` | #BDF567 | Acento: botões primários, marcador de palavra, números sobre fundo escuro, faixas de seção |
| `vinho` | #773F3F | Cabeçalho e seções institucionais |
| `laranja` | #FF6F00 | Etiquetas (eyebrow), faixa diagonal, sublinhado curto sob títulos |
| `laranja-texto` | #C0521A | Texto de alerta sobre branco ("acima da meta") |

Regras de contraste (verificadas):
- Lima **nunca** é texto sobre branco. Texto sobre lima é sempre `petroleo` (8,6:1).
- Texto sobre laranja é `on-laranja` (preto, 7,5:1). Petróleo sobre laranja não passa (3,9:1).
- Sobre `petroleo` e `vinho`: branco (`on-escuro`), branco 85% (`on-escuro-suave`) ou lima.
- `laranja-texto` passa sobre branco (4,7:1) e sobre `superficie`.

## Tipografia

Uma família: **Sora** (Google Fonts, pesos 300–800). Títulos em 700 com espaçamento negativo (-1,5px em 60px; -0,92px em 46px). Subtítulo de destaque em 300, 28px, em lima sobre escuro. Corpo em 400, 16/25,6. Etiquetas em maiúsculas, 12px, 700, espaçamento largo, dentro de uma pílula laranja.

## Forma e motivos

- **Raio 10px** em cartões, botões e campos; **pílula** (999px) em etiquetas e chips.
- **Corte diagonal:** seções terminam em ângulo, com uma faixa laranja estreita na borda inclinada (seção de indicadores do site). Use em capas, cabeçalhos de seção e materiais de proposta, nunca dentro de tabelas ou formulários.
- **Cartão de indicador:** fundo `petroleo`, número grande em `lima`, legenda em branco 85%, sombra `shadow-card`. É a assinatura visual do bloco "Nossos indicadores".
- **Marcador lima:** fundo lima atrás de uma palavra do título, com texto `petroleo`.
- **Sublinhado curto:** traço laranja de 48×3px sob títulos de seção.
- Fotos reais da operação (caminhão, contentores marrons, compostagem). Nunca banco de imagens genérico.

## Iconografia

Ícones de linha, traço 1,5px, cantos arredondados, herdam a cor do texto (`currentColor`), 20px em interface. Ex.: o ícone do WhatsApp nos botões do site.

## Dados e gráficos

Os quatro tipos de descarte usam as cores da marca, sempre com rótulo direto (as cores escuras `petroleo` e `vinho` têm luminosidade próxima, então nunca dependa só da cor):

| Tipo | Token |
| --- | --- |
| Pré-preparo | `dado-pre-preparo` (petróleo) |
| Sobra limpa | `dado-sobra-limpa` (lima) |
| Sobra suja | `dado-sobra-suja` (laranja) |
| Resto-ingesta | `dado-resto-ingesta` (vinho) |

Estados: **dentro da meta** = chip `lima-suave` com texto `petroleo`; **atenção** = chip `laranja-suave` com texto `laranja-texto`. Não há vermelho na marca; alerta crítico usa `laranja` cheio com texto `on-laranja`.

## Logo

O arquivo oficial do logo (símbolo "M" em círculo + MASSALAS + "gestão de resíduos orgânicos") **não está neste sistema**. Até recebê-lo da Massalas, use o nome em Sora 400, caixa alta, espaçamento largo, em branco sobre `vinho` ou `petroleo`. Não redesenhe o símbolo.

## Usando este sistema

Tokens de cor são semânticos e têm um tema (claro). A plataforma usa fundo `superficie` com cartões brancos; o cabeçalho é `vinho` (cliente) ou `petroleo` (operação Massalas), para o usuário saber de que lado está. Foco de teclado: anel de 2px `lima` com 2px de folga em `petroleo` sobre fundo escuro, ou anel `petroleo` sobre fundo claro.

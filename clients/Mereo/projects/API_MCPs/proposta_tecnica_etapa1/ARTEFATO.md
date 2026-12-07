# Artefato: Mereo · Proposta técnica Etapa 1

> Para pessoas e agentes de IA. Leia este arquivo antes de qualquer edição na proposta técnica da Mereo.

| Campo | Valor |
|---|---|
| Título | Mereo · Proposta técnica Etapa 1 (one page) |
| Tipo | Design: canvas com 4 artboards A4 |
| Endereço | https://claude.ai/artifact/LfFUDCR8X73my3ZfyN2agx |
| Slug | `9f34d091-e129-46e6-9387-254ce8d1f1a9` |
| Dono | Marcelo Vargas (privado até ser compartilhado) |
| Criado em | 05/12/2026 |

## Regra principal
**A fonte da verdade é o artefato do endereço acima.** Toda mudança na proposta é feita nele, pelo slug. Não crie outro artefato e não edite só os arquivos desta pasta: aqui ficam apenas uma exportação e uma cópia da fonte.

## Artboards (arquivos dentro do artefato)

| Arquivo no artefato | Página |
|---|---|
| `project/Main.dc.html` | 01 · One page: proposta técnica, arquitetura, por que fatiar, entregáveis, 9 ADRs e benchmarks. Sem horas |
| `project/Etapa1-arquitetura.dc.html` | 02 · Decisões, riscos e contrapartidas, e o que cada ADR responde |
| `project/Etapa1-itens.dc.html` | 03 · Itens e horas da Etapa 1 (941 h), com a reserva distribuída nos itens |
| `project/Etapa1-execucao.dc.html` | 04 · Cronograma de 9 semanas, medição de tokens, critérios e próximos passos |
| `project/canvas.json` | Índice do canvas: posição, título e ordem das páginas |

## Como editar (agente do Claude com as ferramentas de artefato)
1. Liste os arquivos do artefato pelo slug (`list_files`) e leia o arquivo que vai mudar (`read_file`), porque alguém pode ter editado à mão no editor.
2. Leia as instruções do tipo Design, em `SKILL.md` dentro do artefato, e respeite as regras do formato `.dc.html`.
3. Edite só o que foi pedido e publique por cima do artefato existente: `publish_files`, `mode: "patch"`, `base_version` igual à versão atual.
4. Siga o manual de marca (`standards/Quartzo-Manual-da-Marca-v1.0.pdf`): ônix `#10131A`, ametista `#7B61FF` (máximo de 10% da peça), quartzo `#F5F6F8`, fontes Manrope e JetBrains Mono, voz direta e sem jargão de efeito.
5. Depois de publicar, atualize esta pasta:
   - copie os arquivos de `project/` para `fonte/`;
   - gere de novo `Mereo-Proposta-Tecnica-Etapa1.pdf`, pelo editor (Export › All artboards) ou pelo mesmo processo da v1: HTML a partir da fonte e Chrome headless em A4 de 794 × 1123 px;
   - registre a mudança no histórico abaixo.

## Assets usados pelo artefato
- Logo positivo: `/_blob/3b320c8ff5d56e6e757eb36bfd72447a` (cópia em `assets/quartzo-logo-positivo.svg`)
- Logo negativo: `/_blob/3ebbf2cee8d5234cf136aee2ec6f8d1b` (cópia em `assets/quartzo-logo-negativo.svg`)
- Símbolo: `/_blob/71d56abad2a32666581644da52dc1119` (cópia em `assets/quartzo-simbolo.svg`)

O logo foi extraído em vetor do manual da marca. Quando os SVGs oficiais forem encontrados, suba os novos no artefato e troque os endereços.

## Se o artefato não estiver acessível
Crie um artefato do tipo Design, suba os SVGs de `assets/` e publique os arquivos de `fonte/` em `project/`, trocando os endereços `/_blob/...` pelos novos. Depois, atualize o endereço e o slug neste arquivo.

## Histórico
| Data | Versão do artefato | Mudança |
|---|---|---|
| 05/12/2026 | 1796483221-ad05 | v1: one page sem horas, página 2 com riscos e contrapartidas, reserva distribuída nos itens da página 3 |

## Contexto
- Pontuação interna: `../upstream/estimativa_fatiada_v3.md`
- Perguntas e riscos: `../upstream/perguntas_e_riscos.md`
- Reunião de 04/12/2026: `../meetings/2026-12-04_Mereo_Quartzo.vtt`

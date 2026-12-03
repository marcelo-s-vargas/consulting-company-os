# consulting-company-os

Sistema operacional da consultoria: clientes, propostas, padrões e ferramentas. Vale para pessoas e para agentes de IA (Claude, Codex, Cursor e outros).

## Comece por aqui

| Pasta ou arquivo | Para que serve |
|---|---|
| `standards/` | Padrões da empresa. **Toda estimativa usa `standards/estimativas.md`** (pontos × horas). |
| `skills/` | Passo a passo para tarefas recorrentes. Ex.: `skills/estimar-projeto/SKILL.md`. |
| `clients/<cliente>/projects/<projeto>/` | Material de cada projeto: briefing, reuniões, propostas, protótipos. Modelo em `clients/_template/`. |
| `tools/` | Ferramentas internas (ex.: `meeting_extract`). |
| `AGENTS.md` | Regras que qualquer agente de IA deve seguir neste repositório. |
| `CLAUDE.md` | Aponta o Claude Code para o `AGENTS.md`. |

## Estimativas, em uma linha

Pontue cada item comparando com as âncoras de `standards/estimativas.md`, converta pela hora por ponto da versão vigente (hoje **1 ponto = 7 h**), some a reserva de risco à parte e registre as horas reais ao fechar o projeto para recalibrar a régua.

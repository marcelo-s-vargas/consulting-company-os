# <Cliente> · <Projeto> — análise vN

> DD/MM/AAAA · Base: <documentos e reuniões>. Perguntas e riscos em `perguntas_e_riscos.md`.
> Status: **rascunho interno**.

## O que mudou desde a vN-1
<só a partir da v2>

## 1. O que o cliente pede, em uma página
**O problema.** ...
**O que entregar.** ...
**As regras que mais pesam no desenho.** ...
**O que eles querem de volta.** <formato da proposta, fases, prazo>
**Nossa leitura.** <onde está o risco de verdade>

## 2. Diagrama C4 (contexto e containers)
```mermaid
flowchart LR
  subgraph Usuarios
    U1["<ator>"]
  end
  subgraph Sistema["<sistema> (novo)"]
    A["<container>"]
  end
  EXT["<sistema externo>"]
  U1 --> A
  A -->|"<protocolo>"| EXT
```

## 3. Stakeholders, casos de uso e canais
```mermaid
flowchart LR
  subgraph ST["Stakeholders"]
    S1["<papel>"]
  end
  subgraph CAN["Canais"]
    C1["<canal>"]
  end
  subgraph UC["Casos de uso"]
    U1["<caso de uso>"]
  end
  S1 --> C1 --> U1
```

## 4. Itens de escopo candidatos à estimativa
| # | Item | Fonte | Observação |
|---|---|---|---|

## 5. Premissas que, se mudarem, mudam o preço
1. ...

## 6. O que fica de fora
- ...

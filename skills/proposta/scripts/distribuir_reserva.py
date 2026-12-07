"""Distribui a reserva de risco nos itens da proposta do cliente, com total exato.

Uso:
    python distribuir_reserva.py itens.csv --reserva 20 [--rh 200]

itens.csv tem duas colunas, sem cabeçalho obrigatório: item;horas_base
(aceita ';' ou ',' como separador). Exemplo:
    E1.1;56
    E1.2;35

O total com reserva é arredondado para hora inteira. Cada item recebe
horas_base × (1 + reserva) arredondado para baixo, e as horas que sobram vão
para os itens com maior parte decimal (método do maior resto). A soma dos
itens fica sempre igual ao total. Os itens que receberam o ajuste são
marcados, para registrar no documento interno.
"""
import argparse
import csv
import math
import sys
from decimal import ROUND_HALF_UP, Decimal


def ler_itens(caminho):
    itens = []
    with open(caminho, encoding="utf-8") as f:
        amostra = f.read()
    sep = ";" if ";" in amostra else ","
    for linha in csv.reader(amostra.splitlines(), delimiter=sep):
        if len(linha) < 2 or not linha[0].strip():
            continue
        try:
            horas = float(linha[1].replace(",", "."))
        except ValueError:
            continue  # cabeçalho
        itens.append((linha[0].strip(), horas))
    if not itens:
        sys.exit("Nenhum item lido. Formato esperado: item;horas_base")
    return itens


def arredondar(x):
    return int(Decimal(str(x)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def distribuir(itens, reserva_pct, preferir=()):
    fator = 1 + reserva_pct / 100
    base_total = sum(h for _, h in itens)
    total = arredondar(base_total * fator)
    brutos = [(nome, h, h * fator) for nome, h in itens]
    pisos = [math.floor(b) for _, _, b in brutos]
    sobra = total - sum(pisos)
    ordem = sorted(
        range(len(brutos)),
        key=lambda i: (round(brutos[i][2] - pisos[i], 9), brutos[i][0] in preferir),
        reverse=True,
    )
    ajustados = set(ordem[:sobra])
    resultado = []
    for i, (nome, h, b) in enumerate(brutos):
        final = pisos[i] + (1 if i in ajustados else 0)
        ajuste = final != arredondar(b)
        resultado.append((nome, h, final, ajuste))
    return base_total, total, resultado


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv")
    p.add_argument("--reserva", type=float, required=True, help="reserva de risco em %% (ex.: 20)")
    p.add_argument("--rh", type=float, help="R$/h para calcular o valor (decisão comercial)")
    p.add_argument("--preferir", default="", help="itens que recebem o ajuste em caso de empate, separados por vírgula (ex.: E1.8,E1.15)")
    a = p.parse_args()

    preferir = {x.strip() for x in a.preferir.split(",") if x.strip()}
    base_total, total, linhas = distribuir(ler_itens(a.csv), a.reserva, preferir)
    cab = "| Item | Base (h) | Na proposta (h) |" + (" Valor (R$) |" if a.rh else "")
    print(cab)
    print("|---|---:|---:|" + ("---:|" if a.rh else ""))
    for nome, h, final, ajuste in linhas:
        marca = " *" if ajuste else ""
        valor = f" {final * a.rh:,.0f} |".replace(",", ".") if a.rh else ""
        print(f"| {nome}{marca} | {h:g} | {final} |{valor}")
    valor_total = f" **{total * a.rh:,.0f}** |".replace(",", ".") if a.rh else ""
    print(f"| **Total** | **{base_total:g}** | **{total}** |{valor_total}")
    ajustados = [n for n, _, _, aj in linhas if aj]
    print()
    print(f"Reserva de {a.reserva:g}%: {total - base_total:g} h.", end=" ")
    if ajustados:
        print("Ajuste de arredondamento (*) em: " + ", ".join(ajustados) + ".")
    else:
        print("Sem ajuste de arredondamento.")


if __name__ == "__main__":
    main()

"""Separa o protótipo exportado (bundler) em arquivos legíveis, com quebras de linha,
para que cada caso de uso possa citar arquivo e linha.

Uso: python3 -I extrair_prototipo.py <arquivo.html> <pasta_saida>
"""
import json
import re
import sys
from pathlib import Path

src_path, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
out_dir.mkdir(parents=True, exist_ok=True)
s = src_path.read_text(encoding="utf-8")


def bloco(tipo: str) -> str:
    abre = f'<script type="{tipo}">'
    i = s.index(abre) + len(abre)
    j = s.index("</script>", i)
    return s[i:j].strip()


template = json.loads(bloco("__bundler/template"))

# 1) script principal do app (o maior <script> inline do template)
scripts = re.findall(r"<script([^>]*)>([\s\S]*?)</script>", template)
app_attrs, app_js = max(scripts, key=lambda x: len(x[1]))
(out_dir / "app.js").write_text(app_js, encoding="utf-8")

# 2) template de telas, sem scripts, sem <style> e sem imagens base64
markup = re.sub(r"<script[\s\S]*?</script>", "<!-- script removido -->", template)
markup = re.sub(r"<style[\s\S]*?</style>", "<!-- style removido -->", markup)
markup = re.sub(r"data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+", "data:<base64-removido>", markup)
markup = re.sub(r'\sstyle="[^"]*"', "", markup)  # estilos inline não importam para casos de uso
# uma tag por linha para dar número de linha útil
markup = re.sub(r">\s*<", ">\n<", markup)
(out_dir / "template.html").write_text(markup, encoding="utf-8")

print("app.js:", len(app_js), "chars,", app_js.count("\n") + 1, "linhas; attrs:", app_attrs.strip()[:80])
print("template.html:", len(markup), "chars,", markup.count("\n") + 1, "linhas")

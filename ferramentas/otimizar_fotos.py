"""Prepara fotos de clientes para o carrossel "Resultados dos clientes".

- Reduz para no máximo 900x1200 (leve para celular)
- Corrige a rotação e REMOVE metadados (EXIF/GPS) por privacidade
- Salva em assets/resultados/ com o próximo número livre (resultado-12.jpg, ...)

Uso (na pasta do projeto):
    python ferramentas/otimizar_fotos.py "Clientes/foto nova.jpeg" "Clientes/outra.jpeg"

Depois, acrescente uma linha para cada foto em js/config.js, na lista "galeria".
Requer Pillow: pip install pillow
"""
import os
import re
import sys

from PIL import Image, ImageOps

DESTINO = os.path.join(os.path.dirname(__file__), "..", "assets", "resultados")


def proximo_numero():
    nums = [int(m.group(1)) for f in os.listdir(DESTINO) if (m := re.match(r"resultado-(\d+)\.jpg$", f))]
    return max(nums, default=0) + 1


def main(arquivos):
    if not arquivos:
        print(__doc__)
        return
    os.makedirs(DESTINO, exist_ok=True)
    n = proximo_numero()
    for arq in arquivos:
        im = ImageOps.exif_transpose(Image.open(arq)).convert("RGB")
        im.thumbnail((900, 1200), Image.LANCZOS)
        nome = f"resultado-{n:02d}.jpg"
        im.save(os.path.join(DESTINO, nome), "JPEG", quality=80, optimize=True, progressive=True)
        print(f'{arq} -> assets/resultados/{nome}')
        print(f'    {{ src: "assets/resultados/{nome}", estilo: "", alt: "" }},')
        n += 1


if __name__ == "__main__":
    main(sys.argv[1:])

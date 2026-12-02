"""Gera as thumbs das aulas rápidas que NÃO têm um curso igual no B3 Educação.
Estilo parecido com os banners do B3 Educação: fundo azul-marinho, título branco com destaque amarelo,
marca [B]³ no canto e uma ilustração em linha à direita. Formato 1216x320 (mesma proporção do card).

uso: python3 scripts/gerar_thumbs.py   (grava em assets/thumbs/aula-<id>.svg)
"""
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "..", "assets", "thumbs")

# id: (linha branca, linha em destaque, ícone em linha no grid 24x24)
AULAS = {
    "b3": ("O que é", "a B3?", '<path d="M3 21h18M4 10h16M12 3 3 8h18z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>'),
    "acao": ("O que é uma", "ação?", '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>'),
    "dividendos": ("Dividendos e", "data-com", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 15h3"/><circle cx="15.5" cy="15.5" r="2"/>'),
    "juros": ("Juros compostos:", "a bola de neve", '<path d="M3 3v18h18"/><path d="M6 17c4 0 7-2 9-5s3-6 6-8"/><path d="M17 4h4v4"/>'),
    "diversificar": ("Não coloque todos os", "ovos na mesma cesta", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    "risco": ("Risco e", "retorno", '<path d="M2 17c3-9 5-9 7 0s4 9 6 0 4-9 7-3"/><path d="M2 21h20"/>'),
    "cripto": ("ETFs de", "Criptomoedas", '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
}

FONTE = "Arial, Helvetica, sans-serif"


def svg(l1, l2, icone):
    tam2 = 78 if len(l2) <= 10 else 68
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1216" height="320" viewBox="0 0 1216 320">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#001b44"/><stop offset=".55" stop-color="#002c63"/><stop offset="1" stop-color="#0b56b8"/>
    </linearGradient>
    <pattern id="pontos" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" fill="#ffffff" fill-opacity=".09"/></pattern>
  </defs>
  <rect width="1216" height="320" fill="url(#fundo)"/>
  <rect x="740" width="476" height="320" fill="url(#pontos)"/>
  <circle cx="1000" cy="160" r="150" fill="#ffffff" fill-opacity=".05"/>
  <circle cx="1000" cy="160" r="108" fill="#ffffff" fill-opacity=".07"/>
  <g transform="translate(904 64) scale(8)" fill="none" stroke="#9cc4ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{icone}</g>
  <rect x="812" y="34" width="22" height="22" fill="#ffd862"/><rect x="840" y="34" width="22" height="22" fill="#ffd862" fill-opacity=".55"/><rect x="812" y="62" width="22" height="22" fill="#ffd862" fill-opacity=".55"/>
  <g fill="#ffffff" font-family="{FONTE}" font-weight="700">
    <text x="56" y="74" font-size="34">[B]</text><text x="110" y="54" font-size="17">3</text>
  </g>
  <rect x="56" y="94" width="214" height="34" rx="17" fill="none" stroke="#ffd862" stroke-width="2"/>
  <text x="163" y="117" text-anchor="middle" font-family="{FONTE}" font-weight="700" font-size="15" letter-spacing="1.5" fill="#ffd862">AULA RÁPIDA · 1 MIN</text>
  <text x="56" y="198" font-family="{FONTE}" font-weight="700" font-size="58" fill="#ffffff">{l1}</text>
  <text x="56" y="{198 + tam2 + 2}" font-family="{FONTE}" font-weight="700" font-size="{tam2}" fill="#ffd862">{l2}</text>
</svg>
'''


if __name__ == "__main__":
    os.makedirs(SAIDA, exist_ok=True)
    for k, (a, b, ic) in AULAS.items():
        with open(os.path.join(SAIDA, f"aula-{k}.svg"), "w", encoding="utf-8") as f:
            f.write(svg(a, b, ic))
    print("thumbs geradas:", ", ".join(sorted(AULAS)))

"""Rebalanceia a carteira do investidor de teste padrão (INV-035) em js/data.js.

Alocação pedida pelo time (mesmo patrimônio total de antes, R$ 189.472,16):
  - Renda fixa (Tesouro Direto, debênture, LCA, LCI) ......... 30%
  - ETFs estrangeiros + ETFs de criptomoedas (metade cada) ... 20%
  - Ações brasileiras ......................................... 20%
  - FIIs ...................................................... 30%
O fundo de investimento sai da carteira e o BOVA11 (ETF de ações do Brasil) dá lugar ao IVVB11 (S&P 500).
Quantidades de ações, FIIs e ETFs ficam inteiras, então os percentuais finais são aproximados.

Uso: python3 scripts/rebalancear_inv035.py   (roda uma vez; se rodar de novo, não muda nada)
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARQ = os.path.join(ROOT, "js", "data.js")
INV = "INV-035"
TOTAL = 189472.16  # patrimônio total (B3 + corretoras + ETFs de cripto), igual ao de antes
ALVO = {"rf": 0.30, "inter": 0.10, "cripto": 0.10, "acoes": 0.20, "fii": 0.30}
PRECO = {"IVVB11": 345.93, "Tesouro IPCA+ 2035": 3101.01}  # preço médio da amostra (igual à cotação do protótipo)

s = open(ARQ, encoding="utf-8").read()
i = s.index("window.B3DATA = ") + len("window.B3DATA = ")
head, body, tail = s[:i], s[i:].rstrip(), s[len(s.rstrip()):]
d = json.loads(body[:-1])
inv = d["investidores"][INV]
if inv.get("criptoAlvo"):
    print("INV-035 já está rebalanceado; nada a fazer.")
    raise SystemExit

at = {a[0]: a for a in inv["ativos"]}
fator = {}  # quanto a quantidade de cada ativo mudou (para ajustar os proventos já recebidos)


def escala(tks, alvo):
    soma = sum(at[t][5] for t in tks)
    for t in tks:
        a = at[t]
        q = max(1, round(a[3] * alvo / soma))
        fator[t] = q / a[3]
        a[3], a[5] = q, round(q * a[4], 2)


escala(["PETR4", "TAEE11", "B3SA3"], TOTAL * ALVO["acoes"])
escala(["MXRF11", "XPML11", "XPLG11", "KNCR11"], TOTAL * ALVO["fii"])

# ETFs: sai o BOVA11, entra o IVVB11 (S&P 500)
del at["BOVA11"]
q = round(TOTAL * ALVO["inter"] / PRECO["IVVB11"])
at["IVVB11"] = ["IVVB11", "Renda variavel", "ETF", q, PRECO["IVVB11"], round(q * PRECO["IVVB11"], 2)]

# Renda fixa: debênture, LCA e LCI continuam; o Tesouro completa os 30% (Selic + IPCA+)
rf_banco = sum(c[4] for c in inv["classes"] if c[1] == "Renda fixa")
tesouro = TOTAL * ALVO["rf"] - rf_banco
q_ipca = round(10000 / PRECO["Tesouro IPCA+ 2035"], 2)
at["Tesouro IPCA+ 2035"] = ["Tesouro IPCA+ 2035", "Tesouro Direto", "Titulo publico", q_ipca, PRECO["Tesouro IPCA+ 2035"], round(q_ipca * PRECO["Tesouro IPCA+ 2035"], 2)]
selic = at["Tesouro Selic 2029"]
q_sel = round((tesouro - at["Tesouro IPCA+ 2035"][5]) / selic[4], 2)
selic[3], selic[5] = q_sel, round(q_sel * selic[4], 2)

ordem = ["PETR4", "MXRF11", "TAEE11", "B3SA3", "XPLG11", "XPML11", "KNCR11", "IVVB11", "Tesouro Selic 2029", "Tesouro IPCA+ 2035"]
inv["ativos"] = sorted(at.values(), key=lambda a: ordem.index(a[0]))

v = lambda *tks: round(sum(at[t][5] for t in tks), 2)
rf_cls = [c for c in inv["classes"] if c[1] == "Renda fixa"]
inv["classes"] = [
    ["Instituição 07", "Renda variavel", "FII", 4, v("MXRF11", "XPML11", "XPLG11", "KNCR11")],
    ["Instituição 07", "Renda variavel", "Acoes", 2, v("TAEE11", "B3SA3")],
    ["Instituição 07", "Renda variavel", "ETF", 1, v("IVVB11")],
    ["Instituição 10", "Renda variavel", "Acoes", 1, v("PETR4")],
    ["Instituição 07", "Tesouro Direto", "Titulo publico", 2, v("Tesouro Selic 2029", "Tesouro IPCA+ 2035")],
] + rf_cls  # o fundo de investimento sai

# ETFs de cripto: valor-alvo usado por js/cripto.js (em vez do percentual sorteado)
inv["criptoAlvo"] = round(TOTAL * ALVO["cripto"], 2)

# proventos já recebidos acompanham a nova quantidade de cada ativo
for p in inv["prov"]:
    if p[3] in fator:
        p[5] = round(p[5] * fator[p[3]], 2)

# histórico do patrimônio na B3: mesma curva, terminando no novo total
novo_b3 = sum(c[4] for c in inv["classes"])
k = novo_b3 / inv["evol"][-1][1]
inv["evol"] = [[dt, round(val * k, 2)] for dt, val in inv["evol"]]

open(ARQ, "w", encoding="utf-8").write(head + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";" + tail)
print("B3 + corretoras:", round(novo_b3, 2), "· cripto (alvo):", inv["criptoAlvo"])
for c in inv["classes"]:
    print(c[1], c[2], c[4])

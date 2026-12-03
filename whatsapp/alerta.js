// Envia um alerta iniciado pela B3 (fora da janela de 24 h). A Meta exige modelos de mensagem aprovados.
// Uso:  node alerta.js 5511987654321 prov|datacom|semana
// Os modelos (nome, texto e variáveis) estão em README.md, seção "Modelos de mensagem".
import { carregarNucleo } from "./nucleo.js";
import * as V from "./vinculos.js";
import * as Meta from "./meta.js";

const [numero, tipo] = process.argv.slice(2);
const v = V.obter(numero);
if (!v) { console.error("Número não ligado. Use cadastrar.js antes."); process.exit(1); }
if (!v.alertas[tipo]) { console.error(`O investidor desligou o alerta "${tipo}".`); process.exit(1); }
const n = carregarNucleo(); n.usar(v.inv);
const MODELOS = {
  prov: () => { const a = n.proximoProvento(); return a && ["b3_provento", [a.tk, a.valor, a.data]]; },
  datacom: () => { const a = n.proximoProvento(); return a && ["b3_datacom", [a.tk]]; },
  semana: () => ["b3_resumo_semana", [n.variacao7d()]],
};
const m = MODELOS[tipo] && MODELOS[tipo]();
if (!m) { console.error("Nada para avisar agora, ou tipo desconhecido (use prov, datacom ou semana)."); process.exit(1); }
await Meta.modelo(V.soDigitos(numero), m[0], m[1]);
console.log(`Alerta "${tipo}" enviado para ${V.mascarar(numero)} com o modelo ${m[0]}.`);

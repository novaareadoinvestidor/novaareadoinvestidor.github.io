// Liga um número de WhatsApp a um investidor de teste, com PIN.
// Uso:  node cadastrar.js 5511987654321 INV-035          (pergunta o PIN sem mostrar na tela)
//       node cadastrar.js --remover 5511987654321
// Na B3 real, este vínculo nasce da tela B3 Pro › WhatsApp, depois do login e do código de 6 dígitos.
import readline from "node:readline";
import { carregarNucleo } from "./nucleo.js";
import * as V from "./vinculos.js";

const [a, b] = process.argv.slice(2);
if (a === "--remover") { console.log(V.remover(b) ? "Removido." : "Esse número não estava ligado."); process.exit(0); }
const numero = V.soDigitos(a), inv = b;
if (!/^\d{12,13}$/.test(numero)) { console.error("Número com DDI e DDD, só dígitos. Ex.: 5511987654321"); process.exit(1); }
if (!carregarNucleo().existe(inv)) { console.error(`Investidor ${inv} não existe nos dados de teste (use INV-001 a INV-100).`); process.exit(1); }

function perguntaOculta(q) {
  return new Promise((ok) => {
    if (process.env.WA_PIN_CADASTRO) return ok(process.env.WA_PIN_CADASTRO); // só para testes automáticos
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(q)) rl.output.write(s); };
    rl.question(q, (r) => { rl.close(); process.stdout.write("\n"); ok(r.trim()); });
  });
}
const pin = await perguntaOculta("PIN de 4 dígitos: ");
const erro = V.pinValido(pin); if (erro) { console.error(erro); process.exit(1); }
if ((await perguntaOculta("Repita o PIN: ")) !== pin) { console.error("Os PINs não conferem."); process.exit(1); }
V.vincular(numero, inv, pin);
console.log(`Pronto: ${V.mascarar(numero)} ligado a ${inv}. Mande "oi" desse número para o WhatsApp da B3.`);

# Emília no WhatsApp (servidor real)

Este é o servidor que conecta a **Emília**, a assistente da área B3 Pro, a um **WhatsApp de verdade**, pela API oficial da Meta (WhatsApp Business Platform, Cloud API).

Ele responde exatamente como o celular simulado do site (`#/pro/whatsapp`), porque usa o mesmo motor: `js/wa-bot.js`. O que muda no protótipo muda aqui também.

## O que ele faz

- **Recebe as mensagens** do WhatsApp no endereço `/webhook`. Antes de qualquer coisa, confere a assinatura da Meta em cada mensagem.
- **Responde com os mesmos recursos do site:**
  - menu com botões;
  - saldo e resultado, proventos e rentabilidade;
  - qualquer ativo pelo código;
  - dúvidas gerais.
- **Manda gráficos como imagem.** Desenha a carteira em pizza e a evolução do patrimônio e envia como PNG.
- **Protege os valores com PIN.** O PIN nunca é digitado na conversa:
  - o bot manda o botão **Digitar PIN**, que abre uma página segura deste servidor;
  - o link vale 10 minutos e só pode ser usado uma vez;
  - 3 erros bloqueiam por 15 minutos.
- **Recusa recomendação** de compra ou venda, nunca pede senha ou CPF e desliga tudo quando a pessoa manda **SAIR**.
- **Não guarda dado em texto aberto.** O número fica salvo como hash e o PIN com scrypt. Os logs mostram só os 4 últimos dígitos.
- **IA é opcional.** Com `ANTHROPIC_API_KEY`, as perguntas abertas vão para o Claude (Haiku 5.5 por padrão). A IA recebe só um resumo da carteira, sem CPF e sem nome. Sem a chave, o servidor usa as respostas prontas do site.

> **Hoje a demonstração roda sem PIN:** qualquer número que escrever conversa com a carteira fictícia do investidor de teste. A verificação descrita acima volta com `WA_EXIGIR_PIN=sim`, e um método melhor ainda vai ser desenhado.

## Áudio e PDF

- **Áudio:** com `GROQ_API_KEY` (console.groq.com), a mensagem de voz vira texto (Whisper) e a Emília responde.
- **Resumo para o assessor:** vai como PDF, gerado em `pdf.js` com os dados de quem pediu.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `servidor.js` | Servidor do webhook, da página do PIN e do `/saude` |
| `meta.js` | Envio pela API da Meta: texto, botões, link, imagem e modelos |
| `nucleo.js` | Carrega no Node os arquivos do site (dados, cálculos e o motor) |
| `vinculos.js` | Ligação número → investidor, com PIN, guardada com hash |
| `cadastrar.js` | Liga ou desliga um número de teste |
| `alerta.js` | Envia um alerta iniciado pela B3 (modelo aprovado) |
| `teste.js` | Teste de ponta a ponta com uma "Meta de mentira" (19 verificações) |

## Rodar e testar no computador

Precisa do Node 20 ou mais novo.

```bash
cd whatsapp
```

```bash
npm install
```

```bash
npm test
```

O teste sobe o servidor e uma Meta falsa e confere o caminho inteiro. Vai do "oi" ao SAIR, passando pelo PIN e pelo gráfico em PNG.

## Ligar num WhatsApp de verdade (passo a passo)

### 1. Criar o app na Meta

1. Entre em developers.facebook.com com a conta do grupo, crie um app do tipo **Empresa** e adicione o produto **WhatsApp**.
2. Em **WhatsApp › Configuração da API**, a Meta já dá um **número de teste gratuito**. Cadastre ali até 5 celulares que vão receber mensagens (os de vocês). Para a banca, isso basta. O número oficial da B3 fica para a produção.
3. Anote o **Phone number ID** (vai em `WA_PHONE_ID`).
4. Gere um **token**. O token temporário dura 24 horas. Para durar, crie um usuário do sistema no Business Manager e gere um token permanente com as permissões `whatsapp_business_messaging` e `whatsapp_business_management` (vai em `WA_TOKEN`).
5. Em **Configurações do app › Básico**, copie a **Chave secreta do app** (vai em `WA_APP_SECRET`).

### 2. Colocar o servidor no ar (Render)

O GitHub Pages só serve páginas. Para o servidor usamos o Render, que já está conectado ao GitHub da conta.

1. No render.com, clique em **New › Blueprint** e escolha o repositório `novaareadoinvestidor.github.io`. Ele lê o arquivo `render.yaml` da raiz.
2. Preencha as variáveis pedidas:
   - `WA_TOKEN`, `WA_PHONE_ID` e `WA_APP_SECRET`, que vêm da Meta;
   - `PUBLIC_URL` não precisa: no Render o servidor usa o próprio endereço sozinho;
   - `ANTHROPIC_API_KEY`, se quiserem ligar a IA.
3. Para a demonstração, preencha `WA_DEMO_NUMERO` (celular de vocês, com 55 e DDD) e `WA_DEMO_PIN`. Assim o número já sobe ligado ao investidor de teste `INV-035`.
4. Abra `https://SEU-SERVICO.onrender.com/saude`. Tem que aparecer `"ok":true`. Sem as chaves da Meta ele mostra `"configurado":false` e a lista do que falta: dá para subir antes e colar as chaves depois.

O plano gratuito do Render "dorme" depois de um tempo parado. A primeira mensagem pode levar uns 50 segundos e as seguintes são rápidas. Mandem um "oi" um minuto antes de apresentar.

### 3. Ligar o webhook na Meta

1. Em **WhatsApp › Configuração**, no bloco **Webhook**, clique em **Editar**.
2. Preencha **URL de retorno** com `PUBLIC_URL/webhook` e **Token de verificação** com o mesmo valor de `WA_VERIFY_TOKEN` (no Render, ele aparece nas variáveis do serviço).
3. Clique em **Verificar e salvar** e assine o campo **messages**.
4. Mande "oi" do celular cadastrado para o número de teste. A Emília responde.

### 4. Alertas (opcional)

Mensagens que a B3 inicia, como aviso de provento, só podem ser enviadas com **modelos aprovados pela Meta**. Crie os modelos abaixo em **WhatsApp Manager › Modelos de mensagem**, na categoria Utilidade e em Português (BR):

| Nome | Texto |
|---|---|
| `b3_provento` | Provento confirmado. {{1}} vai pagar {{2}} para você em {{3}}. Responda MENU para ver mais. |
| `b3_datacom` | Amanhã é a data-com de {{1}}. Quem tem o ativo no fim do dia garante o próximo provento. |
| `b3_resumo_semana` | Resumo da semana: sua carteira variou {{1}} nos últimos 7 dias. Responda 1 para ver os valores. |

Depois de aprovados:

```bash
node alerta.js 5511987654321 prov
```

Na produção, um agendador rodaria isso sozinho (por exemplo, todo dia às 8h para data-com e às sextas às 18h para o resumo).

## Regras da Meta que valem aqui

- A pessoa precisa ter **autorizado** receber mensagens (opt-in), como na ativação da B3 Pro.
- Respostas livres só dentro de **24 horas** depois da última mensagem da pessoa. Fora disso, só modelo aprovado.
- A Meta cobra por modelo de mensagem enviado, conforme a categoria. Confira a tabela atual de preços no site da Meta.
- Até 3 botões de resposta rápida por mensagem, com até 20 caracteres no título.

## O que muda na B3 de verdade

| Protótipo | Produção na B3 |
|---|---|
| Vínculo em arquivo JSON | Tabela no banco da B3, ligada ao CPF da conta e criptografada |
| Cadastro por `cadastrar.js` ou `WA_DEMO_*` | Ativação na Área do Investidor, depois do login com segundo fator e do código de 6 dígitos |
| PIN numa página deste servidor | Confirmação no login da B3 ou no app B3 com biometria |
| Dados de teste (`js/data.js`) | Leitura da base oficial de posições (D+2), sem cópia |
| Um servidor no Render | Infraestrutura da B3 com WAF, monitoramento 24 h e pentest (veja o material da banca) |

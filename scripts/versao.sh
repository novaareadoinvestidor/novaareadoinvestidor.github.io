#!/bin/sh
# Rode antes de publicar: marca CSS e JS do index.html com a versão do momento,
# para o navegador não continuar usando arquivos antigos que guardou.
cd "$(dirname "$0")/.." || exit 1
V=$(date +%Y%m%d%H%M%S)
sed -i.bak -E "s#((src|href)=\"(js|css)/[^\"?]+\.(js|css))(\?v=[0-9]+)?\"#\1?v=$V\"#g" index.html && rm index.html.bak
echo "versão $V"

// Monta 2027/index.html a partir de 2027/src. Uso: node 2027/build.cjs
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, 'src');
const ler = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');

// textos da Ajuda: os mesmos do quadro de design (design-canvas/ajuda.cjs)
const aj = fs.readFileSync(path.join(__dirname, '..', 'design-canvas', 'ajuda.cjs'), 'utf8');
const ini = aj.indexOf('const regras = [');
const fim = aj.indexOf('const card');
const AJUDA = new Function(aj.slice(ini, fim) + '\nreturn { regras, empresa, faq, leg, dias };')();
const troca = (lista, de, para) => lista.forEach((r) => { if (r[0] === de) r[1] = para; });
troca(AJUDA.faq, 'Entrou ou saiu alguém no meio do mês?', 'Clique em Editar dados, ajuste a equipe na etapa 2 e gere a escala de novo. As folgas da pessoa nova já entram distribuídas.');
troca(AJUDA.faq, 'O que é ponto de atenção?', 'É uma regra que não está sendo cumprida. O dia ganha uma marca laranja e o aviso aparece na lista abaixo da escala. A escala só pode ser concluída quando não houver nenhum. Em loja com 1 operador de caixa, os dias sem caixa aparecem só como aviso e não impedem de concluir.');
AJUDA.faq.push(['A semana começa em que dia?', 'Na segunda-feira. A semana vai de segunda a domingo, como diz a Portaria MTE 2.041/2026 (art. 12, § 4º). As 2 folgas e o limite de horas são contados nessa semana.']);
AJUDA.faq.push(['Os dados ficam salvos?', 'Quem entra com o acesso da loja tem tudo salvo no sistema, sozinho, e abre em qualquer computador ou celular. Sem entrar, os dados ficam só neste navegador.']);

const favicon = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#0C1524"/><rect y="26" width="32" height="6" fill="#D20A64"/><text x="16" y="21" font-family="Arial" font-weight="700" font-size="15" fill="#fff" text-anchor="middle">T</text></svg>');

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Simulador de Escala 5x2 · Taco 2027</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wdth,wght@75..100,300..800&display=swap" rel="stylesheet">
<style>
${ler('estilo.css')}
${ler('conta.css')}
${ler('celular.css')}
</style>
</head>
<body>
<div id="app"><p style="padding:40px;font-family:sans-serif">Carregando o simulador…</p></div>
<noscript><p style="padding:40px;font-family:sans-serif">Este simulador precisa do JavaScript ligado no navegador.</p></noscript>
<script>
${ler('motor.js')}
</script>
<script>
${ler('excel.js')}
</script>
<script>
${ler('tabela.js')}
</script>
<script>
${ler('pano.js')}
</script>
<script>
${ler('nuvem.js')}
</script>
<script>
window.AJUDA = ${JSON.stringify(AJUDA)};
</script>
<script>
${ler('app.js').replace('/*CONTAS*/', () => ler('contas.js'))}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('2027/index.html', Math.round(html.length / 1024) + ' KB');

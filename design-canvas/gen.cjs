// Gera as telas 1 a 4 do quadro de design com a mesma moldura.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'project');

const B = {
  logoW: '/_blob/4a628756caa65193b87c3a4fadac6465',
  tmtd: '/_blob/805c33fc197f6fe80e26f715c69453be',
  zl: '/_blob/008c5a27e9c0783bf2af2ca2623d493f',
  zr: '/_blob/b77eeabf548866db62e11219c7aeab23',
  zb: '/_blob/4c6e37d8b79e70a6b32097edbc0720bc',
};

const STEPS = [
  ['Loja', 'Loja, mês e tipo', 'Main'],
  ['Equipe', 'Pessoas por cargo', 'Equipe'],
  ['Turnos', 'Horários da loja e turnos', 'Turnos'],
  ['Folgas', 'Peso de folga de cada dia', 'Folgas'],
  ['Escala', 'Conferir e ajustar', 'Escala'],
];

const check = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="square"></path></svg>';
const arrowR = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h11M10 4.5L14.5 9 10 13.5" stroke="currentColor" stroke-width="2"></path></svg>';
const arrowL = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M15 9H4M8 4.5L3.5 9 8 13.5" stroke="currentColor" stroke-width="2"></path></svg>';

function helmet() {
  return `<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wdth,wght@75..100,300..800&amp;display=swap" rel="stylesheet">
<style>
@font-face{font-family:'Zurich Condensed';src:url(${B.zl}) format('woff2');font-weight:300}
@font-face{font-family:'Zurich Condensed';src:url(${B.zr}) format('woff2');font-weight:400}
@font-face{font-family:'Zurich Condensed';src:url(${B.zb}) format('woff2');font-weight:700}
body{margin:0;background:#F4F5F7}
a{color:#0C1524}a:hover{color:#324673}
input,select,button{font:inherit}
@keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.rise{animation:rise .55s cubic-bezier(.2,.7,.2,1) both}
.grow{transform-origin:left;animation:grow .9s cubic-bezier(.2,.7,.2,1) both}
.press{transition:transform .15s ease,background-color .2s ease,border-color .2s ease,color .2s ease}
.press:hover{transform:translateY(-2px)}.press:active{transform:translateY(1px)}
.cta:hover{background:#A80850 !important}.ghost:hover{background:#0C1524 !important;color:#FFFFFF !important}
.pop{animation:pop .3s cubic-bezier(.2,.7,.2,1) both}@keyframes pop{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.rm{opacity:.35;transition:opacity .2s ease,background-color .2s ease}.prow:hover .rm{opacity:1}.rm:hover{background:#FBEAF1 !important;color:#A80850 !important}
.nm{transition:border-color .2s ease}.nm:hover{border-color:#C4C9D1 !important}.nm:focus{outline:none;border-color:#D20A64 !important;background:#FFFFFF !important}
.tile{transition:border-color .2s ease,background-color .2s ease,transform .2s ease}.tile:hover{border-color:#0C1524 !important}
@media (prefers-reduced-motion:reduce){*{animation:none !important;transition:none !important}}
</style>
</helmet>`;
}

function header(sub) {
  return `<header style="background: #0C1524; color: #FFFFFF; padding: 0 40px; min-height: 84px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
    <div style="display: flex; align-items: center; gap: 20px">
      <a href="Capa.dc.html" aria-label="Início"><img src="${B.logoW}" alt="TACO" style="height: 30px; width: auto; display: block"></a>
      <span style="width: 1px; height: 30px; background: #3A4458"></span>
      <span style="font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 26px; font-weight: 300; letter-spacing: 0.5px">Simulador de Escala 5x2</span>
    </div>
    <div style="display: flex; align-items: center; gap: 24px">
      <span style="font-size: 13px; color: #AEB6C2">${sub}</span>
      <a href="Ajuda.dc.html" style="display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border: 1px solid #3A4458; color: #FFFFFF; font-size: 13px; font-weight: 600; text-decoration: none"><span aria-hidden="true" style="width: 18px; height: 18px; border: 1.5px solid #FFFFFF; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700">?</span>Ajuda</a>
      <img src="${B.tmtd}" alt="Todo mundo. Todo dia." style="height: 52px; width: auto; display: block">
    </div>
  </header>
  <div class="grow" style="display: flex; height: 8px"><div style="flex: 1; background: #324673"></div><div style="flex: 1; background: #6EAAC0"></div><div style="flex: 1; background: #D20A64"></div><div style="flex: 1; background: #F57D32"></div><div style="flex: 1; background: #FFCD28"></div></div>`;
}

function aside(cur, dica) {
  const items = STEPS.map(([t, d], i) => {
    const done = i < cur, now = i === cur;
    const box = done
      ? `<span style="width: 36px; height: 36px; flex: none; display: flex; align-items: center; justify-content: center; background: #0C1524">${check}</span>`
      : now
      ? `<span style="width: 36px; height: 36px; flex: none; display: flex; align-items: center; justify-content: center; background: #D20A64; color: #FFFFFF; font-family: 'Zurich Condensed', sans-serif; font-size: 20px; font-weight: 700">${i + 1}</span>`
      : `<span style="width: 34px; height: 34px; flex: none; display: flex; align-items: center; justify-content: center; border: 1px solid #C4C9D1; color: #5B6472; font-family: 'Zurich Condensed', sans-serif; font-size: 20px">${i + 1}</span>`;
    const line = i < STEPS.length - 1 ? `<span style="position: absolute; left: 17px; top: 52px; width: 2px; height: 28px; background: ${done ? '#0C1524' : '#D8D8D8'}"></span>` : '';
    return `<li style="position: relative; display: flex; gap: 14px; align-items: center; min-height: 66px">${box}${line}<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 15px; font-weight: ${now ? 700 : 600}; color: ${now || done ? '#0C1524' : '#5B6472'}">${t}</b><span style="font-size: 13px; color: #5B6472">${d}</span></span></li>`;
  }).join('\n          ');
  return `<aside class="rise" style="flex: 1 1 240px; max-width: 300px; display: flex; flex-direction: column; gap: 24px">
      <nav aria-label="Etapas">
        <ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column">
          ${items}
        </ol>
      </nav>
      <div style="border-top: 4px solid #FFCD28; background: #FFFFFF; padding: 20px; display: flex; flex-direction: column; gap: 8px">
        <b style="font-size: 14px">Dica</b>
        <p style="margin: 0; font-size: 14px; line-height: 21px; color: #3A4458">${dica}</p>
        <a href="Ajuda.dc.html" style="font-size: 13px; font-weight: 600">Regras e dúvidas frequentes</a>
      </div>
    </aside>`;
}

function footer(cur, gate) {
  const back = cur > 0
    ? `<a class="press ghost" href="${STEPS[cur - 1][2]}.dc.html" style="display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 22px; border: 1px solid #0C1524; color: #0C1524; background: #FFFFFF; font-size: 15px; font-weight: 600; text-decoration: none">${arrowL}Voltar</a>`
    : '<span></span>';
  const nextLabel = cur === 3 ? 'Gerar a escala' : 'Avançar';
  return `<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; border-top: 1px solid #E3E5E9; padding-top: 24px; margin-top: 8px">
          ${back}
          <span style="font-size: 13px; color: #5B6472">Etapa ${cur + 1} de 5</span>
          ${gate ? `<span style="display: flex; align-items: center; gap: 14px">
            <sc-if value="{{bloqueado}}" hint-placeholder-val="{{ false }}"><span style="font-size: 13px; font-weight: 600; color: #A80850; max-width: 260px; text-align: right">{{bloqueio}}</span></sc-if>
            <sc-if value="{{liberado}}" hint-placeholder-val="{{ true }}"><a class="press cta" href="${STEPS[cur + 1][2]}.dc.html" style="display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 28px; background: #D20A64; color: #FFFFFF; font-size: 16px; font-weight: 700; text-decoration: none">${nextLabel}${arrowR}</a></sc-if>
            <sc-if value="{{bloqueado}}" hint-placeholder-val="{{ false }}"><span aria-disabled="true" style="display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 28px; background: #E3E5E9; color: #8A93A0; font-size: 16px; font-weight: 700; cursor: not-allowed">${nextLabel}${arrowR}</span></sc-if>
          </span>` : `<a class="press cta" href="${STEPS[cur + 1][2]}.dc.html" style="display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 28px; background: #D20A64; color: #FFFFFF; font-size: 16px; font-weight: 700; text-decoration: none">${nextLabel}${arrowR}</a>`}
        </div>`;
}

function page({ cur, title, file, sub, eyebrowExtra, h1, lead, dica, body, script, props, h, gate }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${helmet()}
<div style="font-family: 'Open Sans', system-ui, sans-serif; color: #0C1524; background: #F4F5F7; min-height: ${h}px; display: flex; flex-direction: column">
  ${header(sub)}
  <div style="width: 100%; max-width: 1200px; margin: 0 auto; padding: 40px 24px 64px; box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">
    ${aside(cur, dica)}
    <main class="rise" style="animation-delay: .08s; flex: 999 1 600px; min-width: 0; background: #FFFFFF; padding: 40px; box-sizing: border-box; display: flex; flex-direction: column; gap: 28px">
      <div style="display: flex; flex-direction: column; gap: 10px">
        <p style="margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 2px; color: #D20A64">ETAPA ${cur + 1} DE 5${eyebrowExtra || ''}</p>
        <h1 style="margin: 0; font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 46px; line-height: 48px; font-weight: 300">${h1}</h1>
        <p style="margin: 0; font-size: 16px; line-height: 26px; color: #3A4458; max-width: 680px">${lead}</p>
      </div>
${body}
        ${footer(cur, gate)}
    </main>
  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${JSON.stringify(Object.assign({ $preview: { width: 1280, height: h } }, props || {}))}'>
${script}
</script>
</body>
</html>
`;
}

const field = 'height: 52px; padding: 0 14px; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; font-size: 16px; box-sizing: border-box; width: 100%';
const label = 'font-size: 13px; font-weight: 700; letter-spacing: .3px';

// ---------- 1 · Loja e 2 · Equipe ----------
const [p1, p2] = require("./steps12.cjs")(page, field, label);

// ---------- 3 · Turnos ----------
const [p3, p4] = require("./steps34.cjs")(page);

module.exports = { helmet, header, B };
if (require.main === module) {
fs.writeFileSync(path.join(OUT, 'Main.dc.html'), p1);
fs.writeFileSync(path.join(OUT, 'Equipe.dc.html'), p2);
fs.writeFileSync(path.join(OUT, 'Turnos.dc.html'), p3);
fs.writeFileSync(path.join(OUT, 'Folgas.dc.html'), p4);
fs.writeFileSync(path.join(OUT, 'Ajuda.dc.html'), require('./ajuda.cjs')(helmet, header));
fs.writeFileSync(path.join(OUT, 'Capa.dc.html'), require('./capa.cjs')(helmet, B));
console.log([p1, p2, p3, p4].map((x) => x.length));
}

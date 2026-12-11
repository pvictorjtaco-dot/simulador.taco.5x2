// Capa do site: fundo de jeans, logo flutuante e botão para o simulador.
module.exports = function (helmet, B) {
  const JEANS = '/_blob/04f9a6c20247e4c3b09d7a6f0c8ab08e';
  const LOJA = '/_blob/a25ba43cbc2f8396a7e2c8a552d7b39d';
  const arrowR = '<svg width="20" height="20" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h11M10 4.5L14.5 9 10 13.5" stroke="currentColor" stroke-width="2"></path></svg>';
  const down = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M5 8l6 6 6-6" stroke="currentColor" stroke-width="2"></path></svg>';
  const css = `<style>
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes drift{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.12) translate(-1.5%,-1%)}}
@keyframes bob{0%,100%{transform:translateY(0);opacity:.6}50%{transform:translateY(8px);opacity:1}}
@keyframes sign{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(-1deg)}}
.float{animation:float 6s ease-in-out infinite}
.drift{animation:drift 24s ease-in-out infinite alternate}
.bob{animation:bob 2.2s ease-in-out infinite}
.sign{animation:sign 7s ease-in-out infinite}
.step{transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s ease}.step:hover{transform:translateY(-6px)}
.cta-big{transition:transform .2s ease,background-color .2s ease}.cta-big:hover{background:#A80850 !important;transform:translateY(-2px)}.cta-big:hover .arr{transform:translateX(4px)}.arr{display:inline-flex;transition:transform .2s ease}
</style>`;
  const steps = [
    ['1', 'Loja', 'Nome, mês e tipo da loja.', '#324673'],
    ['2', 'Equipe', 'Nome e cargo de cada pessoa.', '#6EAAC0'],
    ['3', 'Turnos', 'Horário da loja e dos turnos.', '#D20A64'],
    ['4', 'Folgas', 'Dias com mais e menos folga.', '#F57D32'],
    ['5', 'Escala', 'Ajuste e baixe para o mural.', '#FFCD28'],
  ].map(([n, t, d, c], i) => `
          <li class="step rise" style="animation-delay: ${0.08 * i}s; list-style: none; background: #FFFFFF; border-top: 6px solid ${c}; padding: 26px 22px 28px; display: flex; flex-direction: column; gap: 12px">
            <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 64px; line-height: 56px; font-weight: 300; color: #0C1524">${n}</b>
            <b style="font-size: 18px">${t}</b>
            <span style="font-size: 14px; line-height: 21px; color: #3A4458">${d}</span>
          </li>`).join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Simulador de Escala 5x2 · Taco</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${helmet().replace('</helmet>', css + '\n</helmet>')}
<div style="font-family: 'Open Sans', system-ui, sans-serif; color: #0C1524; background: #F4F5F7; display: flex; flex-direction: column">

  <section aria-label="Início" style="position: relative; min-height: 760px; overflow: hidden; background: #0C1524; color: #FFFFFF; display: flex; flex-direction: column">
    <img class="drift" src="${JEANS}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block">
    <div style="position: absolute; inset: 0; background: rgba(6, 12, 24, .38)"></div>

    <div class="rise" style="position: relative; display: flex; justify-content: space-between; align-items: center; padding: 32px 48px">
      <span style="font-size: 12px; font-weight: 700; letter-spacing: 3px; color: #DDE3EA">SIMULADOR DE ESCALA</span>
      <span style="font-size: 12px; font-weight: 600; letter-spacing: 2px; padding: 6px 12px; border: 1px solid rgba(255,255,255,.5)">VERSÃO 2027</span>
    </div>

    <div style="position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 24px 80px; gap: 26px">
      <p class="rise" style="animation-delay: .1s; margin: 0; font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 18px; font-weight: 400; letter-spacing: 6px">BEM-VINDO AO SIMULADOR</p>
      <div class="rise" style="animation-delay: .2s"><img class="float" src="${B.logoW}" alt="TACO" style="height: 96px; width: auto; display: block"></div>
      <h1 class="rise" style="animation-delay: .32s; margin: 0; font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 44px; line-height: 48px; font-weight: 300; letter-spacing: 1px">Escala 5x2 da sua loja</h1>
      <p class="rise" style="animation-delay: .42s; margin: 0; max-width: 520px; font-size: 17px; line-height: 26px; color: #DDE3EA">Monte, ajuste e baixe a escala do mês pronta para o mural.</p>
      <a class="cta-big rise" href="Main.dc.html" style="animation-delay: .52s; display: inline-flex; align-items: center; gap: 14px; height: 64px; padding: 0 36px; background: #D20A64; color: #FFFFFF; font-size: 19px; font-weight: 700; text-decoration: none">Acessar o simulador<span class="arr">${arrowR}</span></a>
      <a href="#como" class="bob" style="margin-top: 18px; display: inline-flex; flex-direction: column; align-items: center; gap: 2px; color: #FFFFFF; font-size: 12px; letter-spacing: 2px; text-decoration: none">COMO FUNCIONA${down}</a>
    </div>

    <img class="sign" src="${B.tmtd}" alt="Todo mundo. Todo dia." style="position: absolute; right: 48px; bottom: 44px; height: 96px; width: auto">
    <div class="grow" style="position: relative; display: flex; height: 8px"><div style="flex: 1; background: #324673"></div><div style="flex: 1; background: #6EAAC0"></div><div style="flex: 1; background: #D20A64"></div><div style="flex: 1; background: #F57D32"></div><div style="flex: 1; background: #FFCD28"></div></div>
  </section>

  <section id="como" aria-label="Como funciona" style="padding: 72px 48px 40px; display: flex; flex-direction: column; gap: 32px; max-width: 1344px; width: 100%; margin: 0 auto; box-sizing: border-box">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 10px">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 3px; color: #D20A64">COMO FUNCIONA</span>
        <h2 style="margin: 0; font-family: 'Zurich Condensed', sans-serif; font-size: 52px; line-height: 54px; font-weight: 300">Preencha, avance, ajuste. Pronto.</h2>
      </div>
    </div>
    <ol style="margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px">${steps}
    </ol>
  </section>

  <section aria-label="Escala no mural" style="padding: 40px 48px 80px; max-width: 1344px; width: 100%; margin: 0 auto; box-sizing: border-box; display: grid; grid-template-columns: 1fr 1.2fr; gap: 56px; align-items: center">
    <div style="display: flex; flex-direction: column; gap: 14px">
      <span style="font-size: 12px; font-weight: 700; letter-spacing: 3px; color: #D20A64">NO FINAL</span>
      <h2 style="margin: 0; font-family: 'Zurich Condensed', sans-serif; font-size: 46px; line-height: 48px; font-weight: 300">Uma escala pronta para o mural da loja</h2>
      <p style="margin: 0; font-size: 16px; line-height: 26px; color: #3A4458">Um Excel com o mês e cada semana, com legenda. É imprimir e colar.</p>
      <a class="cta-big" href="Main.dc.html" style="margin-top: 8px; align-self: flex-start; display: inline-flex; align-items: center; gap: 12px; height: 56px; padding: 0 28px; background: #D20A64; color: #FFFFFF; font-size: 17px; font-weight: 700; text-decoration: none">Montar a escala<span class="arr">${arrowR}</span></a>
    </div>
    <div aria-hidden="true" style="background: #FFFFFF; padding: 22px; display: flex; flex-direction: column; gap: 10px; transform: rotate(-1.5deg)">
      <div style="display: flex; justify-content: space-between; align-items: center"><img src="${B.logoW}" alt="" style="height: 20px; filter: invert(1)"><b style="font-family: 'Zurich Condensed', sans-serif; font-size: 22px; font-weight: 400">Escala · Semana 2 · maio de 2027</b></div>
      <div style="display: grid; grid-template-columns: 110px repeat(7, 1fr); gap: 3px; font-size: 11px; font-weight: 700; text-align: center">
        <span></span><span>Dom 2</span><span>Seg 3</span><span>Ter 4</span><span>Qua 5</span><span>Qui 6</span><span>Sex 7</span><span>Sáb 8</span>
        ${[['Marcos V.', 'FG FF FC N N N N'], ['Juliana R.', 'M M M FG FF FC M'], ['Ana Paula S.', 'M FF M FG M M M'], ['Bruno C.', 'FG N FF N N N N'], ['Camila F.', 'FC I I I FF FG I']].map(([n, r]) => `<span style="text-align: left; font-weight: 600">${n}</span>` + r.split(' ').map((c) => {
          const bg = { FF: '#324673', FG: '#6EAAC0', FC: '#F57D32' }[c] || '#F4F5F7', fg = c === 'FF' ? '#FFFFFF' : '#0C1524';
          return `<span style="background: ${bg}; color: ${fg}; padding: 6px 0">${c}</span>`;
        }).join('')).join('\n        ')}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 11px; color: #3A4458; border-top: 1px solid #E3E5E9; padding-top: 8px"><span><b>M</b> manhã</span><span><b>I</b> intermediário</span><span><b>N</b> noite</span><span><b>FF</b> folga fixa</span><span><b>FG</b> folga variável</span><span><b>FC</b> compensatória</span></div>
    </div>
  </section>

  <footer style="background: #0C1524; color: #AEB6C2; padding: 32px 48px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px">
    <span style="display: flex; align-items: center; gap: 16px"><img src="${B.logoW}" alt="TACO" style="height: 22px"><span style="font-size: 13px">Simulador de Escala 5x2 · versão 2027</span></span>
    <span style="font-size: 13px">Dúvidas sobre as regras? Fale com o seu supervisor.</span>
  </footer>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":1760}}'>
class Component extends DCLogic { renderVals() { return {}; } }
</script>
</body>
</html>
`;
};

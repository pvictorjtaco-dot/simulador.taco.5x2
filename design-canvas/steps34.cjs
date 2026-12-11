// Etapas 3 (Turnos) e 4 (Folgas) com avanço bloqueado até estarem completas.
module.exports = function (page) {
  const ok = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" stroke-width="2.4"></path></svg>';
  const tin = 'height: 40px; flex: 1; min-width: 0; border: 1px solid #C4C9D1; padding: 0 6px; font-size: 14px; color: #0C1524; background: #FFFFFF';

  const p3 = page({
    cur: 2, title: 'Etapa 3 · Funcionamento e turnos', file: 'Turnos', h: 1400, gate: true,
    sub: 'Pátio Paulista · maio de 2027',
    h1: 'Que horas a loja abre e quem cobre cada horário?',
    lead: 'Os três tipos de dia ficam lado a lado. Preencha cada coluna: o botão Avançar só libera quando as três estiverem completas.',
    dica: '<b>O que diz a regra</b><br>• Até <b>40 horas</b> por semana (42 h quando a loja estiver nessa fase), pela Portaria MTE 2.041/2026.<br>• Turno acima de 6 horas tem intervalo de 1 a 2 horas; de 4 a 6 horas, 15 minutos (CLT).<br>• Entre a saída de um dia e a entrada do outro, pelo menos 11 horas (CLT).',
    body: `      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; background: #F4F5F7; border-left: 4px solid #0C1524; padding: 12px 16px">
        <b style="font-size: 15px">Turnos desta loja</b>
        <span style="display: inline-flex; gap: 8px; align-items: center; font-size: 14px"><span style="width: 6px; height: 22px; background: #324673"></span>Manhã</span>
        <span style="display: inline-flex; gap: 8px; align-items: center; font-size: 14px"><span style="width: 6px; height: 22px; background: #D20A64"></span>Noite</span>
        <label style="display: inline-flex; gap: 10px; align-items: center; font-size: 14px; font-weight: 600; cursor: pointer; min-height: 44px; padding: 0 14px; background: #FFFFFF; border: 1px solid {{iBorda}}"><input type="checkbox" checked="{{usaI}}" onChange="{{toggleI}}" style="width: 20px; height: 20px; accent-color: #D20A64"> Usar também o Intermediário</label>
        <label style="display: inline-flex; gap: 10px; align-items: center; font-size: 14px">Intervalo <input type="number" value="60" step="15" aria-label="Intervalo em minutos" style="width: 76px; height: 44px; border: 1px solid #C4C9D1; padding: 0 10px; font-size: 15px"> min</label>
      </div>

      <div role="table" aria-label="Horários por tipo de dia" style="display: grid; grid-template-columns: 150px repeat(3, minmax(0, 1fr)); gap: 8px 12px; align-items: center">
        <span role="columnheader"></span>
        <sc-for list="{{cols}}" as="c" hint-placeholder-count="3">
          <div role="columnheader" style="display: flex; flex-direction: column; gap: 8px; padding-bottom: 10px; border-bottom: 3px solid {{c.linha}}">
            <b style="font-size: 16px">{{c.nome}}</b>
            <span style="{{c.chip}}"><sc-if value="{{c.ok}}" hint-placeholder-val="{{ true }}">${ok}</sc-if>{{c.status}}</span>
          </div>
        </sc-for>
        <sc-for list="{{linhas}}" as="l" hint-placeholder-count="4">
          <span role="rowheader" style="display: flex; align-items: center; gap: 10px; opacity: {{l.op}}"><span style="width: 6px; height: 28px; background: {{l.cor}}"></span><span style="display: flex; flex-direction: column"><b style="font-size: 14px">{{l.nome}}</b><span style="font-size: 12px; color: #5B6472">{{l.sub}}</span></span></span>
          <sc-for list="{{l.cells}}" as="x" hint-placeholder-count="3">
            <span role="cell" style="display: flex; gap: 6px; align-items: center; opacity: {{x.op}}">
              <input type="time" value="{{x.i}}" onChange="{{x.setI}}" disabled="{{x.off}}" aria-label="{{x.aria}} início" style="${tin}; border-color: {{x.bi}}">
              <span style="color: #8A93A0">–</span>
              <input type="time" value="{{x.f}}" onChange="{{x.setF}}" disabled="{{x.off}}" aria-label="{{x.aria}} fim" style="${tin}; border-color: {{x.bf}}">
            </span>
          </sc-for>
        </sc-for>
        <span></span>
        <span style="font-size: 12px; color: #5B6472">horário padrão da rede</span>
        <button type="button" class="press ghost" onClick="{{copiar}}" style="justify-self: start; height: 40px; padding: 0 14px; border: 1px dashed #0C1524; background: #FFFFFF; color: #0C1524; font-size: 13px; font-weight: 600; cursor: pointer">Copiar de segunda a sexta</button>
        <label style="display: flex; gap: 8px; align-items: center; font-size: 13px; cursor: pointer; min-height: 40px"><input type="checkbox" checked="{{domFechado}}" onChange="{{toggleDom}}" style="width: 18px; height: 18px; accent-color: #D20A64"> Loja fechada neste dia</label>
      </div>

      <section aria-label="Como fica o dia" style="background: #F4F5F7; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px">
        <div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 15px">Como fica cada dia</b><span style="font-size: 12px; color: #5B6472">a faixa cinza é a loja aberta</span></div>
        <div style="display: grid; grid-template-columns: 150px 1fr; gap: 4px 12px; align-items: center">
          <span></span>
          <div style="position: relative; height: 16px; font-size: 11px; color: #5B6472">
            <sc-for list="{{ticks}}" as="k" hint-placeholder-count="9"><span style="position: absolute; left: {{k.x}}; transform: translateX(-50%)">{{k.h}}</span></sc-for>
          </div>
          <sc-for list="{{vis}}" as="v" hint-placeholder-count="3">
            <b style="font-size: 13px">{{v.nome}}</b>
            <div style="position: relative; height: 58px; background: #FFFFFF">
              <sc-if value="{{v.vazio}}" hint-placeholder-val="{{ false }}"><span style="position: absolute; left: 12px; top: 19px; font-size: 13px; color: #8A93A0">{{v.msg}}</span></sc-if>
              <div style="position: absolute; top: 0; bottom: 0; left: {{v.abre.x}}; width: {{v.abre.w}}; background: #E3E6EB; transition: left .35s ease, width .35s ease"></div>
              <sc-for list="{{v.bars}}" as="b" hint-placeholder-count="3">
                <div style="position: absolute; top: {{b.top}}; height: 14px; left: {{b.x}}; width: {{b.w}}; background: {{b.cor}}; opacity: {{b.op}}; color: #FFFFFF; font-size: 10px; font-weight: 700; line-height: 14px; padding-left: 4px; box-sizing: border-box; transition: left .35s ease, width .35s ease">{{b.k}}</div>
              </sc-for>
            </div>
          </sc-for>
        </div>
      </section>


      <section aria-label="Dias com horário diferente" style="border-top: 4px solid #D20A64; background: #F4F5F7; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: baseline">
          <b style="font-size: 15px">Feriados de maio de 2027</b>
          <span style="font-size: 13px; color: #5B6472">usam a coluna Domingo e feriado</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; background: #FFFFFF; padding: 12px 16px">
          <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 34px; font-weight: 300; line-height: 34px">01</b>
          <span style="display: flex; flex-direction: column; gap: 2px; flex: 1 1 200px"><b style="font-size: 14px">Dia do Trabalho</b><span style="font-size: 12px; color: #5B6472">sábado · feriado nacional</span></span>
          <select aria-label="Horário em 1º de maio" style="height: 44px; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; font-size: 14px; padding: 0 10px"><option>Horário de domingo e feriado</option><option>Horário normal do dia</option><option>Loja fechada</option></select>
        </div>
        <span style="font-size: 13px; line-height: 20px; color: #3A4458">Quem trabalhar no feriado ganha uma <b>folga compensatória (FC)</b> nos dias seguintes, já colocada na escala. Em dezembro e janeiro o simulador já monta sozinho: 24 e 31/12 com horário reduzido, 25/12 e 1/1 com a loja fechada.</span>
      </section>`,
    script: `class Component extends DCLogic {
  constructor(p) {
    super(p);
    const vazio = () => ({ abre: ['', ''], M: ['', ''], I: ['', ''], N: ['', ''] });
    this.state = { usaI: true, domFechado: false, d: { sem: { abre: ['10:00', '22:00'], M: ['10:00', '19:00'], I: ['12:00', '21:00'], N: ['13:00', '22:00'] }, sab: vazio(), dom: vazio() } };
  }
  renderVals() {
    const S = this.state, D = S.d;
    const COLS = [['sem', 'Segunda a sexta'], ['sab', 'Sábado'], ['dom', 'Domingo e feriado']];
    const ROWS = [['abre', 'Loja aberta', 'abre e fecha', '#AEB6C2'], ['M', 'Manhã', 'turno M', '#324673'], ['I', 'Intermediário', 'turno I', '#6EAAC0'], ['N', 'Noite', 'turno N', '#D20A64']];
    const req = ROWS.filter((r) => r[0] !== 'I' || S.usaI).map((r) => r[0]);
    const off = (c) => c === 'dom' && S.domFechado;
    const done = (c) => off(c) || req.every((k) => D[c][k][0] && D[c][k][1]);
    const upd = (c, k, j) => (e) => { const d = JSON.parse(JSON.stringify(D)); d[c][k][j] = e.target.value; this.setState({ d }); };
    const H0 = 8, span = 16;
    const toH = (s) => { const [h, m] = s.split(':').map(Number); return h + m / 60; };
    const pos = (a, b) => (a && b ? { x: ((toH(a) - H0) / span * 100).toFixed(2) + '%', w: (Math.max(0.3, toH(b) - toH(a)) / span * 100).toFixed(2) + '%' } : { x: '0%', w: '0%' });
    const trab = (v) => { if (!v[0] || !v[1]) return 0; const h = toH(v[1]) - toH(v[0]); return h > 6 ? h - 1 : h > 4 ? h - 0.25 : h; };
    const longo = (c, k) => !off(c) && k !== 'abre' && (k !== 'I' || S.usaI) && trab(D[c][k]) > 8;
    const longos = COLS.filter(([c]) => ['M', 'I', 'N'].some((k) => longo(c, k)));
    const faltam = COLS.filter(([c]) => !done(c)).map(([, n]) => n);
    return {
      cols: COLS.map(([c, nome]) => {
        const k = done(c), lg = ['M', 'I', 'N'].some((x) => longo(c, x));
        return { nome, ok: k && !lg, status: off(c) ? 'Loja fechada' : lg ? 'Turno passa de 8h' : k ? 'Completo' : 'Falta preencher', linha: k && !lg ? '#0C1524' : '#D20A64',
          chip: 'display: inline-flex; align-self: flex-start; align-items: center; gap: 6px; height: 24px; padding: 0 10px; font-size: 12px; font-weight: 700; background: ' + (k && !lg ? '#EEF6E0' : '#FBEAF1') + '; color: ' + (k && !lg ? '#3F6B12' : '#A80850') };
      }),
      linhas: ROWS.map(([k, nome, sub, cor]) => ({ nome, sub, cor, op: k === 'I' && !S.usaI ? '0.35' : '1',
        cells: COLS.map(([c, cn]) => {
          const v = D[c][k], need = req.indexOf(k) >= 0 && !off(c);
          return { i: v[0], f: v[1], off: off(c), op: off(c) || (k === 'I' && !S.usaI) ? '0.35' : '1', aria: nome + ' ' + cn,
            bi: need && (!v[0] || longo(c, k)) ? '#D20A64' : '#C4C9D1', bf: need && (!v[1] || longo(c, k)) ? '#D20A64' : '#C4C9D1', setI: upd(c, k, 0), setF: upd(c, k, 1) };
        }) })),
      iBorda: S.usaI ? '#D20A64' : '#C4C9D1',
      copiar: () => { const d = JSON.parse(JSON.stringify(D)); d.sab = JSON.parse(JSON.stringify(D.sem)); this.setState({ d }); },
      domFechado: S.domFechado, toggleDom: () => this.setState({ domFechado: !S.domFechado }),
      usaI: S.usaI, toggleI: () => this.setState({ usaI: !S.usaI }),
      ticks: [8, 10, 12, 14, 16, 18, 20, 22, 24].map((h) => ({ h: h + 'h', x: ((h - H0) / span * 100) + '%' })),
      vis: COLS.map(([c, nome]) => ({ nome, vazio: off(c) || !D[c].abre[0], msg: off(c) ? 'Loja fechada' : 'Preencha o horário da loja',
        abre: off(c) ? pos('', '') : pos(D[c].abre[0], D[c].abre[1]),
        bars: off(c) ? [] : [['M', '#324673', '6px'], ['I', '#6EAAC0', '22px'], ['N', '#D20A64', '38px']].map(([k, cor, top]) => Object.assign(pos(D[c][k][0], D[c][k][1]), { k, cor, top, op: k === 'I' && !S.usaI ? '0.15' : '1' })).filter((b) => b.w !== '0%') })),
      liberado: !faltam.length && !longos.length, bloqueado: faltam.length > 0 || longos.length > 0,
      bloqueio: faltam.length ? 'Falta preencher: ' + faltam.join(', ') + '.' : 'Turno com mais de 8 horas trabalhadas em: ' + longos.map(([, n]) => n).join(', ') + '.',
    };
  }
}`,
  });

  const p4 = page({
    cur: 3, title: 'Etapa 4 · Folgas da semana', file: 'Folgas', h: 1080, gate: true,
    sub: 'Pátio Paulista · maio de 2027',
    h1: 'Em que dias a equipe pode folgar mais?',
    lead: 'São duas contas separadas. O <b>domingo</b> diz quantos folgam em cada domingo. Os <b>dias da semana</b> dividem as outras folgas e precisam somar 100%.',
    dica: '<b>Por que 33% no domingo?</b> Com 1 em cada 3 pessoas de folga a cada domingo, cada um folga 1 domingo a cada 3 semanas. É o que garante que ninguém passe 3 domingos seguidos sem folga, sem tirar gente demais num dia forte.',
    body: `      <div style="display: grid; grid-template-columns: 220px 1fr; gap: 20px; align-items: stretch">
        <section aria-label="Domingo" style="border-top: 4px solid #F57D32; background: #F4F5F7; padding: 18px; display: flex; flex-direction: column; gap: 10px">
          <b style="font-size: 15px">Domingo</b>
          <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 64px; line-height: 60px; font-weight: 300">{{dom}}%</b>
          <span style="font-size: 13px; color: #3A4458">da equipe folga em cada domingo</span>
          <input type="range" min="20" max="50" step="1" value="{{dom}}" onInput="{{setDom}}" aria-label="Domingo: % da equipe de folga" style="width: 100%; accent-color: #F57D32; height: 28px">
          <span style="{{domAvisoStyle}}">{{domAviso}}</span>
        </section>

        <section aria-label="Dias da semana" style="display: flex; flex-direction: column; gap: 14px">
          <div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; align-items: end">
            <sc-for list="{{dias}}" as="d" hint-placeholder-count="6">
              <div style="display: flex; flex-direction: column; align-items: center; gap: 8px">
                <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 30px; font-weight: 300; line-height: 30px; color: {{d.txt}}">{{d.v}}%</b>
                <div style="width: 100%; height: 180px; background: #F4F5F7; display: flex; align-items: flex-end">
                  <div style="width: 100%; height: {{d.h}}; background: {{d.cor}}; transition: height .3s cubic-bezier(.2,.7,.2,1)"></div>
                </div>
                <input type="range" min="0" max="50" step="5" value="{{d.v}}" onInput="{{d.set}}" disabled="{{d.off}}" aria-label="{{d.nome}}: peso de folga" style="width: 100%; accent-color: #D20A64; height: 28px">
                <b style="font-size: 15px; color: {{d.txt}}">{{d.nome}}</b>
                <span style="font-size: 12px; color: #5B6472; height: 16px">{{d.nota}}</span>
              </div>
            </sc-for>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px; background: #0C1524; color: #FFFFFF; padding: 16px 20px">
            <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px">
              <span style="font-size: 14px">Segunda a sexta somam <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 34px; font-weight: 300">{{soma}}%</b> de 100%</span>
              <b style="font-size: 14px; color: {{somaCor}}">{{somaTxt}}</b>
            </div>
            <div style="height: 10px; background: #2A3447; position: relative; overflow: hidden"><div style="position: absolute; left: 0; top: 0; bottom: 0; width: {{somaW}}; background: {{somaBar}}; transition: width .3s ease, background-color .3s ease"></div></div>
          </div>
        </section>
      </div>`,
    script: `class Component extends DCLogic {
  constructor(p) { super(p); this.state = { dom: 33, v: [20, 25, 15, 10, 30] }; }
  renderVals() {
    const S = this.state, v = S.v, soma = v.reduce((a, b) => a + b, 0);
    const N = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], cores = ['#324673', '#6EAAC0', '#324673', '#6EAAC0', '#D20A64'];
    const dom = S.dom;
    return {
      dom, setDom: (e) => this.setState({ dom: Number(e.target.value) }),
      domAviso: dom < 33 ? 'Abaixo de 33%, alguém vai passar 3 domingos seguidos sem folga.' : dom > 33 ? 'Acima de 33%, a loja fica com menos gente no domingo.' : 'Recomendado: 1 domingo de folga a cada 3.',
      domAvisoStyle: 'font-size: 12px; line-height: 18px; font-weight: 600; color: ' + (dom === 33 ? '#3F6B12' : '#A80850'),
      dias: N.map((nome, i) => ({ nome, v: v[i], h: (v[i] / 50 * 100) + '%', cor: cores[i], off: false, txt: '#0C1524', nota: '',
        set: (e) => { const nv = v.slice(); nv[i] = Number(e.target.value); this.setState({ v: nv }); } }))
        .concat([{ nome: 'Sáb', v: 0, h: '0%', cor: '#C4C9D1', off: true, txt: '#8A93A0', nota: 'shopping: sem folga', set: () => {} }]),
      soma, somaW: Math.min(100, soma) + '%',
      somaBar: soma === 100 ? '#A6CE39' : '#D20A64', somaCor: soma === 100 ? '#A6CE39' : '#FF7AB0',
      somaTxt: soma === 100 ? 'Fechou 100%' : soma < 100 ? 'Faltam ' + (100 - soma) + '%' : 'Passou ' + (soma - 100) + '%',
      liberado: soma === 100, bloqueado: soma !== 100,
      bloqueio: soma < 100 ? 'A semana precisa somar 100%: faltam ' + (100 - soma) + '%.' : 'A semana precisa somar 100%: passou ' + (soma - 100) + '%.',
    };
  }
}`,
  });
  return [p3, p4];
};

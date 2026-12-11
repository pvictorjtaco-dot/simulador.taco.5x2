// Etapas 1 (Loja) e 2 (Equipe) da versão 2027: tudo digitado pelo gerente.
module.exports = function (page, field, label) {
  // Datas marcadas automaticamente, para qualquer mês e ano.
  const datasJs = `
function pascoa(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
function nthDow(y, m, dow, n) { const d = new Date(y, m - 1, 1); let c = 0; while (true) { if (d.getDay() === dow && ++c === n) return d.getDate(); d.setDate(d.getDate() + 1); } }
function datasDoMes(y, m, rua) {
  const out = [], add = (mm, dd, k, n) => { if (mm === m) out.push([dd, k, n]); };
  const fer = rua ? 'fechada' : 'feriado';
  add(1, 1, 'fechada', 'Confraternização Universal');
  const p = pascoa(y), off = (n) => { const d = new Date(p); d.setDate(d.getDate() + n); return d; };
  [[-48, 'Carnaval'], [-47, 'Carnaval']].forEach(([n, nm]) => { const d = off(n); add(d.getMonth() + 1, d.getDate(), 'data', nm); });
  const sx = off(-2); add(sx.getMonth() + 1, sx.getDate(), fer, 'Sexta-feira Santa');
  add(4, 21, fer, 'Tiradentes'); add(5, 1, fer, 'Dia do Trabalho');
  add(5, nthDow(y, 5, 0, 2), 'data', 'Dia das Mães'); add(6, 12, 'data', 'Dia dos Namorados'); add(8, nthDow(y, 8, 0, 2), 'data', 'Dia dos Pais');
  add(9, 7, fer, 'Independência do Brasil'); add(10, 12, fer, 'Nossa Senhora Aparecida'); add(11, 2, fer, 'Finados');
  add(11, 15, fer, 'Proclamação da República'); add(11, 20, fer, 'Dia da Consciência Negra'); add(11, nthDow(y, 11, 4, 4) + 1, 'data', 'Black Friday');
  add(12, 24, 'reduzido', 'Véspera de Natal'); add(12, 25, 'fechada', 'Natal'); add(12, 31, 'reduzido', 'Véspera de Ano-Novo');
  return out.sort((a, b) => a[0] - b[0]);
}`;

  const p1 = page({
    cur: 0, title: 'Etapa 1 · Loja', file: 'Main', h: 1320, gate: true,
    sub: 'Simulador 2027',
    h1: 'Vamos montar a escala da sua loja',
    lead: 'Diga qual é a loja, o mês e o tipo. As datas importantes do mês já entram marcadas na escala: você só confere.',
    dica: 'Escala nova a cada mês: comece sempre pela loja e pelo mês. Os feriados nacionais já vêm marcados. <b>Feriado da sua cidade ou do seu estado</b> (ex.: 20/01, São Sebastião, no Rio de Janeiro) você informa logo abaixo.',
    body: `      <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 20px">
        <label style="display: flex; flex-direction: column; gap: 8px">
          <span style="${label}">Nome da loja</span>
          <input type="text" value="{{nome}}" onInput="{{setNome}}" placeholder="Ex.: Shopping Pátio Paulista" style="${field}; font-weight: 600">
        </label>
        <label style="display: flex; flex-direction: column; gap: 8px">
          <span style="${label}">Mês</span>
          <select value="{{mes}}" onChange="{{setMes}}" style="${field}">
            <sc-for list="{{meses}}" as="m" hint-placeholder-count="12"><option value="{{m.v}}">{{m.t}}</option></sc-for>
          </select>
        </label>
        <label style="display: flex; flex-direction: column; gap: 8px">
          <span style="${label}">Ano</span>
          <select value="{{ano}}" onChange="{{setAno}}" style="${field}"><option value="2027">2027</option><option value="2028">2028</option></select>
        </label>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px">
        <span style="${label}">Tipo de loja</span>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
          <button type="button" class="tile" onClick="{{setShop}}" aria-pressed="{{isShop}}" style="{{shopStyle}}">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M6 34V14l14-8 14 8v20M6 34h28M14 34V22h12v12" stroke="#0C1524" stroke-width="2"></path></svg>
            <span style="display: flex; flex-direction: column; gap: 4px; text-align: left"><b style="font-size: 17px">Shopping</b><span style="font-size: 14px; line-height: 20px; color: #3A4458">Abre todo dia. Sábado sem folga, domingo em revezamento e feriado com horário de domingo.</span></span>
          </button>
          <button type="button" class="tile" onClick="{{setRua}}" aria-pressed="{{isRua}}" style="{{ruaStyle}}">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M5 34h30M8 34V16h24v18M8 16l3-8h18l3 8M17 34v-9h6v9" stroke="#0C1524" stroke-width="2"></path></svg>
            <span style="display: flex; flex-direction: column; gap: 4px; text-align: left"><b style="font-size: 17px">Loja de rua</b><span style="font-size: 14px; line-height: 20px; color: #3A4458">Domingo e feriado fechados por padrão. Se a sua região abre, você muda na escala.</span></span>
          </button>
        </div>
      </div>

      <section aria-label="Datas do mês" style="background: #0C1524; color: #FFFFFF; padding: 24px 28px; display: flex; flex-direction: column; gap: 16px">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: baseline">
          <b style="font-size: 15px">Datas de {{mesNome}} de {{ano}} que já vêm marcadas na escala</b>
          <span style="font-size: 13px; color: #AEB6C2">feriados nacionais e datas principais do varejo</span>
        </div>
        <sc-if value="{{semDatas}}" hint-placeholder-val="{{ false }}">
          <p style="margin: 0; font-size: 14px; color: #AEB6C2">Nenhum feriado nacional nem data principal neste mês. A escala sai só com os dias normais.</p>
        </sc-if>
        <ul style="margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
          <sc-for list="{{datas}}" as="d" hint-placeholder-count="2">
            <li class="rise" style="display: flex; align-items: center; gap: 14px; padding: 12px 14px; background: #1A2436; border-left: 4px solid {{d.cor}}">
              <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 34px; font-weight: 300; line-height: 34px; min-width: 44px">{{d.dia}}</b>
              <span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px">{{d.nome}}</b><span style="font-size: 12px; color: #AEB6C2">{{d.wd}} · {{d.tipo}}</span></span>
            </li>
          </sc-for>
        </ul>
      </section>

      <section aria-label="Feriado regional" style="border: 2px solid {{regBorda}}; background: #FFFFFF; padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; transition: border-color .25s ease">
        <div style="display: flex; flex-direction: column; gap: 4px">
          <b style="font-size: 16px">A sua cidade ou o seu estado tem feriado em {{mesNome}} de {{ano}}?</b>
          <span style="font-size: 13px; color: #5B6472">Feriado municipal ou estadual, além dos nacionais. Ex.: 20/01, São Sebastião, no Rio de Janeiro. É obrigatório responder.</span>
        </div>
        <div role="radiogroup" aria-label="Tem feriado regional" style="display: flex; gap: 10px">
          <button type="button" role="radio" aria-checked="{{regNao}}" onClick="{{setNao}}" style="{{naoStyle}}">Não tem</button>
          <button type="button" role="radio" aria-checked="{{regSim}}" onClick="{{setSim}}" style="{{simStyle}}">Sim, tem feriado</button>
        </div>
        <sc-if value="{{regSimB}}" hint-placeholder-val="{{ false }}">
          <div class="rise" style="display: flex; flex-direction: column; gap: 8px">
            <sc-for list="{{regs}}" as="r" hint-placeholder-count="1">
              <div style="display: grid; grid-template-columns: 110px 1fr 200px 40px; gap: 10px; align-items: center">
                <label style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 600; color: #3A4458">Dia</span><input type="number" min="1" max="31" value="{{r.dia}}" onInput="{{r.setDia}}" placeholder="Ex.: 20" style="height: 44px; border: 1px solid {{r.bDia}}; padding: 0 10px; font-size: 15px"></label>
                <label style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 600; color: #3A4458">Nome do feriado</span><input type="text" value="{{r.nome}}" onInput="{{r.setNomeF}}" placeholder="Ex.: São Sebastião" style="height: 44px; border: 1px solid {{r.bNome}}; padding: 0 10px; font-size: 15px"></label>
                <label style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 600; color: #3A4458">A loja</span><select value="{{r.hor}}" onChange="{{r.setHor}}" style="height: 44px; border: 1px solid #C4C9D1; background: #FFFFFF; padding: 0 8px; font-size: 14px"><option value="dom">Abre com horário de domingo</option><option value="normal">Abre no horário normal</option><option value="fechada">Fica fechada</option></select></label>
                <button type="button" onClick="{{r.remove}}" aria-label="Remover feriado" style="margin-top: 20px; width: 40px; height: 40px; border: 0; background: transparent; color: #5B6472; font-size: 20px; cursor: pointer">×</button>
              </div>
            </sc-for>
            <button type="button" class="press ghost" onClick="{{addReg}}" style="align-self: flex-start; height: 40px; padding: 0 14px; border: 1px dashed #0C1524; background: #FFFFFF; color: #0C1524; font-size: 13px; font-weight: 600; cursor: pointer">+ Adicionar outro feriado</button>
            <span style="font-size: 12px; color: #5B6472">Quem trabalhar no feriado regional também ganha folga compensatória (FC).</span>
          </div>
        </sc-if>
      </section>`,
    script: `${datasJs}
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { nome: 'Pátio Paulista', mes: 5, ano: 2027, tipo: 'shop', reg: null, regs: [] }; }
  renderVals() {
    const S = this.state, rua = S.tipo === 'rua';
    const M = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const W = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const T = { regional: ['Feriado regional · informado por você', '#F57D32'], feriado: ['Feriado nacional · horário de domingo', '#D20A64'], fechada: ['Loja fechada', '#8A93A0'], data: ['Data comemorativa · só destacada', '#FFCD28'], reduzido: ['Horário reduzido', '#8C7CC4'] };
    const tile = (on) => 'display: flex; gap: 16px; align-items: flex-start; padding: 20px; cursor: pointer; background: ' + (on ? '#F4F5F7' : '#FFFFFF') + '; border: 2px solid ' + (on ? '#D20A64' : '#D8D8D8') + '; color: #0C1524; font-family: inherit';
    const nd = new Date(S.ano, S.mes, 0).getDate();
    const ok = (r) => r.dia >= 1 && r.dia <= nd && r.nome.trim();
    const regsOk = S.reg === 'sim' ? S.regs.filter(ok) : [];
    const ds = datasDoMes(S.ano, S.mes, rua).concat(regsOk.map((r) => [Number(r.dia), r.hor === 'fechada' || (rua && r.hor === 'dom') ? 'fechada' : 'regional', r.nome])).sort((a, b) => a[0] - b[0]);
    const setR = (i, k) => (e) => this.setState({ regs: S.regs.map((r, j) => (j === i ? Object.assign({}, r, { [k]: e.target.value }) : r)) });
    const rb = (on) => 'height: 44px; padding: 0 18px; cursor: pointer; font-size: 14px; font-weight: 700; border: 2px solid ' + (on ? '#0C1524' : '#C4C9D1') + '; background: ' + (on ? '#0C1524' : '#FFFFFF') + '; color: ' + (on ? '#FFFFFF' : '#0C1524');
    const falta = S.reg === null ? 'Responda se há feriado da cidade ou do estado.' : S.reg === 'sim' && (!S.regs.length || S.regs.some((r) => !ok(r))) ? 'Complete o dia e o nome do feriado regional.' : !S.nome.trim() ? 'Falta o nome da loja.' : '';
    return {
      nome: S.nome, setNome: (e) => this.setState({ nome: e.target.value }),
      mes: String(S.mes), ano: String(S.ano), mesNome: M[S.mes - 1],
      meses: M.map((t, i) => ({ v: String(i + 1), t: t.charAt(0).toUpperCase() + t.slice(1) })),
      setMes: (e) => this.setState({ mes: Number(e.target.value) }), setAno: (e) => this.setState({ ano: Number(e.target.value) }),
      setShop: () => this.setState({ tipo: 'shop' }), setRua: () => this.setState({ tipo: 'rua' }),
      isShop: String(!rua), isRua: String(rua), shopStyle: tile(!rua), ruaStyle: tile(rua),
      semDatas: !ds.length,
      regNao: String(S.reg === 'nao'), regSim: String(S.reg === 'sim'), regSimB: S.reg === 'sim',
      naoStyle: rb(S.reg === 'nao'), simStyle: rb(S.reg === 'sim'), regBorda: S.reg === null ? '#D20A64' : '#E3E5E9',
      setNao: () => this.setState({ reg: 'nao' }), setSim: () => this.setState({ reg: 'sim', regs: S.regs.length ? S.regs : [{ dia: '', nome: '', hor: 'dom' }] }),
      addReg: () => this.setState({ regs: S.regs.concat([{ dia: '', nome: '', hor: 'dom' }]) }),
      regs: S.regs.map((r, i) => ({ dia: r.dia, nome: r.nome, hor: r.hor, setDia: setR(i, 'dia'), setNomeF: setR(i, 'nome'), setHor: setR(i, 'hor'),
        bDia: r.dia >= 1 && r.dia <= nd ? '#C4C9D1' : '#D20A64', bNome: r.nome.trim() ? '#C4C9D1' : '#D20A64',
        remove: () => { const regs = S.regs.filter((_, j) => j !== i); this.setState({ regs, reg: regs.length ? 'sim' : null }); } })),
      liberado: !falta, bloqueado: !!falta, bloqueio: falta,
      datas: ds.map(([dia, k, nome]) => ({ dia: String(dia).padStart(2, '0'), nome, wd: W[new Date(S.ano, S.mes - 1, dia).getDay()], tipo: T[k][0], cor: T[k][1] })),
    };
  }
}`,
  });

  const cargos = [['Gerente', '#324673'], ['Subgerente', '#324673'], ['Vendedor', '#D20A64'], ['Operador de caixa', '#F57D32'], ['Auxiliar de loja', '#FFCD28']];
  const people = [['Marcos V.', 0], ['Juliana R.', 1], ['Ana Paula S.', 2], ['Bruno C.', 2], ['Camila F.', 2], ['Diego M.', 2], ['Elaine T.', 2], ['Felipe A.', 2], ['Gabriela L.', 2],
    ['Henrique B.', 2], ['Isabela N.', 2], ['João P.', 2], ['Karen O.', 3], ['Lucas D.', 3], ['Mariana G.', 3], ['Natália R.', 4], ['Otávio S.', 4], ['Priscila K.', 4]];
  const plus = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="2"></path></svg>';
  const dl = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M3 13h10" stroke="currentColor" stroke-width="2"></path></svg>';
  const up = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 11V3M4.5 6.5L8 3l3.5 3.5M3 13h10" stroke="currentColor" stroke-width="2"></path></svg>';
  const lock = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 8h10v8H4zM6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="2"></path></svg>';
  const p2 = page({
    cur: 1, title: 'Etapa 2 · Equipe', file: 'Equipe', h: 1160, gate: true,
    sub: 'Pátio Paulista · maio de 2027',
    h1: 'Quem trabalha na loja?',
    lead: 'Monte o quadro da sua loja: clique no cargo para adicionar uma pessoa e digite o nome. Saiu alguém? Clique no × da linha.',
    dica: 'Comece pelo <b>gerente</b>. Sem subgerente, o 1º vendedor da lista vira o <b>vendedor responsável</b> e segue as regras da liderança: nunca folga junto com o gerente.',
    body: `      <div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px">
        <sc-for list="{{resumo}}" as="c" hint-placeholder-count="6">
          <div style="background: #F4F5F7; border-top: 4px solid {{c.cor}}; padding: 12px 12px 10px; display: flex; flex-direction: column; gap: 2px; opacity: {{c.op}}; transition: opacity .3s ease">
            <b class="pop" style="font-family: 'Zurich Condensed', sans-serif; font-size: 40px; font-weight: 300; line-height: 40px">{{c.n}}</b>
            <span style="font-size: 12px; font-weight: 600; color: #3A4458">{{c.t}}</span>
          </div>
        </sc-for>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
        <b style="font-size: 14px; margin-right: 4px">Adicionar:</b>
        <sc-for list="{{adds}}" as="a" hint-placeholder-count="5">
          <button type="button" class="press ghost" onClick="{{a.go}}" style="display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border: 1px dashed #0C1524; border-left: 4px solid {{a.cor}}; background: #FFFFFF; color: #0C1524; font-size: 14px; font-weight: 700; cursor: pointer">${plus}{{a.t}}</button>
        </sc-for>
      </div>

      <sc-if value="{{temMsg}}" hint-placeholder-val="{{ false }}"><span class="insp" style="font-size: 13px; font-weight: 600; color: {{msgCor}}">{{msg}}</span></sc-if>

      <sc-if value="{{vazio}}" hint-placeholder-val="{{ true }}">
        <div style="border: 2px dashed #C4C9D1; padding: 48px 24px; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center">
          <b style="font-family: 'Zurich Condensed', sans-serif; font-size: 34px; font-weight: 300; line-height: 36px">O quadro da loja está vazio</b>
          <span style="font-size: 15px; line-height: 22px; color: #3A4458; max-width: 520px">Importe a lista da equipe pela planilha modelo, ou use os botões acima para adicionar uma pessoa por vez, começando pelo <b>gerente</b>.</span>
          <span style="margin-top: 8px; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px"><label class="press cta" style="display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 22px; background: #D20A64; color: #FFFFFF; font-size: 15px; font-weight: 700; cursor: pointer">${up}Importar quadro<input type="file" accept=".csv,.txt" onChange="{{importar}}" style="position: absolute; width: 1px; height: 1px; opacity: 0"></label><a class="press ghost" href="data:text/csv;charset=utf-8,%EF%BB%BFNome%3BCargo%0D%0AMaria%20Souza%3BGerente%0D%0AJo%C3%A3o%20Lima%3BSubgerente%0D%0AAna%20Costa%3BVendedor%0D%0ACarlos%20Dias%3BOperador%20de%20caixa%0D%0APaula%20Reis%3BAuxiliar%20de%20loja%0D%0A" download="modelo-quadro-taco.csv" style="display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; border: 1px solid #0C1524; background: #FFFFFF; color: #0C1524; font-size: 14px; font-weight: 700; text-decoration: none">${dl}Baixar modelo</a></span>
        </div>
      </sc-if>

      <sc-if value="{{temGente}}" hint-placeholder-val="{{ false }}">
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 20px">
          <sc-for list="{{linhas}}" as="r" hint-placeholder-count="4">
            <div class="prow pop" style="display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #E3E5E9; padding: 4px 0">
              <span style="width: 22px; font-size: 12px; color: #8A93A0; text-align: right">{{r.i}}</span>
              <span style="width: 4px; height: 30px; background: {{r.cor}}"></span>
              <input value="{{r.nome}}" onInput="{{r.setNome}}" aria-label="Nome da pessoa {{r.i}}" placeholder="Digite o nome" style="flex: 1; min-width: 0; height: 40px; border: 1px solid {{r.borda}}; background: transparent; padding: 0 8px; font-size: 15px; font-weight: 600; color: #0C1524" class="nm">
              <select value="{{r.cargo}}" onChange="{{r.setCargo}}" aria-label="Cargo da pessoa {{r.i}}" style="width: 160px; height: 40px; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; font-size: 13px; padding: 0 6px">
                <option value="0">Gerente</option><option value="1">Subgerente</option><option value="2">Vendedor</option><option value="3">Operador de caixa</option><option value="4">Auxiliar de loja</option>
              </select>
              <button type="button" class="rm" onClick="{{r.remove}}" aria-label="Remover pessoa {{r.i}}" title="Remover" style="width: 36px; height: 36px; border: 0; background: transparent; color: #5B6472; font-size: 20px; cursor: pointer">×</button>
            </div>
          </sc-for>
        </div>
      </sc-if>

      <span style="display: inline-flex; align-items: center; gap: 10px; font-size: 13px; line-height: 19px; color: #3A4458">${lock}<span><b style="color: #0C1524">Os nomes ficam só neste computador.</b> Eles não vão para o site: aparecem apenas na escala e no Excel do mural.</span></span>`,
    script: `class Component extends DCLogic {
  constructor(p) { super(p); this.state = { p: [], msg: '', msgOk: true }; }
  renderVals() {
    const C = ${JSON.stringify(cargos)}, P = this.state.p;
    const set = (np) => this.setState({ p: np });
    const cnt = (i) => P.filter((x) => x[1] === i).length;
    const ordem = (np) => np.map((x, k) => [x, k]).sort((a, b) => a[0][1] - b[0][1] || a[1] - b[1]).map((y) => y[0]);
    const add = (c) => () => set(ordem(P.concat([['', c]])));
    const ger = cnt(0), semNome = P.filter((x) => !x[0].trim()).length;
    const falta = !P.length ? 'Adicione as pessoas da loja.' : ger === 0 ? 'Falta adicionar o gerente.' : ger > 1 ? 'A loja só pode ter 1 gerente.' : P.length < 3 ? 'Adicione pelo menos 3 pessoas.' : semNome ? (semNome === 1 ? 'Falta o nome de 1 pessoa.' : 'Falta o nome de ' + semNome + ' pessoas.') : '';
    return {
      resumo: [{ t: 'Pessoas', n: P.length, cor: '#0C1524', op: P.length ? '1' : '0.5' }].concat([['Gerente', 0], ['Subgerente', 1], ['Vendedores', 2], ['Caixa', 3], ['Auxiliares', 4]]
        .map(([t, i]) => ({ t, n: cnt(i), cor: C[i][1], op: cnt(i) ? '1' : '0.5' }))),
      adds: [['Gerente', 0], ['Subgerente', 1], ['Vendedor', 2], ['Caixa', 3], ['Auxiliar', 4]].map(([t, c]) => ({ t, cor: C[c][1], go: add(c) })),
      addGerente: add(0),
      temMsg: !!this.state.msg, msg: this.state.msg, msgCor: this.state.msgOk ? '#3F6B12' : '#A80850',
      importar: (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          const map = (c) => { c = c.toLowerCase(); return c.indexOf('subger') >= 0 ? 1 : c.indexOf('gerent') >= 0 ? 0 : c.indexOf('vend') >= 0 ? 2 : c.indexOf('caix') >= 0 ? 3 : c.indexOf('aux') >= 0 ? 4 : -1; };
          const ch = String.fromCharCode, linhas = String(rd.result).split(ch(65279)).join('').split(ch(10)).map((l) => l.split(ch(13)).join('').split(ch(9)).join(';').split(',').join(';').split(';')).filter((x) => x[0] && x[0].trim() && x[0].trim().toLowerCase() !== 'nome');
          const ok = [], ruins = [];
          linhas.forEach((x) => { const c = map(x[1] || ''); if (c < 0) ruins.push(x[0].trim()); else ok.push([x[0].trim(), c]); });
          if (!ok.length) { this.setState({ msg: 'Não achei ninguém no arquivo. Use o modelo: uma pessoa por linha, com nome e cargo.', msgOk: false }); return; }
          set(ordem(P.concat(ok)));
          this.setState({ msg: ok.length + (ok.length === 1 ? ' pessoa importada.' : ' pessoas importadas.') + (ruins.length ? ' Sem cargo reconhecido: ' + ruins.join(', ') + '.' : ' Confira a lista abaixo.'), msgOk: !ruins.length });
        };
        rd.readAsText(f, 'utf-8');
        e.target.value = '';
      },
      vazio: !P.length, temGente: P.length > 0,
      linhas: P.map(([nome, c], i) => ({ i: i + 1, nome, cargo: String(c), cor: C[c][1], borda: nome.trim() ? 'transparent' : '#D20A64',
        setNome: (e) => set(P.map((x, j) => (j === i ? [e.target.value, x[1]] : x))),
        setCargo: (e) => set(ordem(P.map((x, j) => (j === i ? [x[0], Number(e.target.value)] : x)))),
        remove: () => set(P.filter((_, j) => j !== i)) })),
      liberado: !falta, bloqueado: !!falta, bloqueio: falta,
    };
  }
}`,
  });
  return [p1, p2];
};

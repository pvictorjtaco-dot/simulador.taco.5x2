// Página de Ajuda: regras da Portaria, direcionamentos da empresa, dúvidas frequentes e legenda.
module.exports = function (helmet, header) {
  const regras = [
    ['2 folgas em cada semana', 'Na escala 5x2, cada pessoa trabalha 5 dias e folga 2 em cada semana.', 'Portaria MTE 2.041/2026, art. 4º'],
    ['No máximo 6 dias seguidos', 'Ninguém trabalha 7 dias seguidos, nem na virada de uma semana para outra.', 'OJ 410 do TST'],
    ['Domingo de folga a cada 3 semanas', 'No comércio, cada pessoa folga pelo menos 1 domingo a cada 3 semanas.', 'Portaria MTE 2.041/2026, art. 5º, § 4º'],
    ['Jornada de até 40 horas por semana', '42 horas no período em que a loja estiver nessa fase. Com 5 dias de trabalho, são 8 horas por dia.', 'Portaria MTE 2.041/2026, art. 10'],
    ['Feriado na folga fixa', 'Se a loja fecha no feriado e ele cai no dia da folga fixa, esse dia conta como a folga da semana (FE).', 'Portaria MTE 2.041/2026, art. 12, § 3º'],
    ['Loja aberta no feriado', 'Quem trabalha no feriado recebe a folga compensatória (FC) na mesma semana ou o dia pago em dobro. O simulador marca a FC além das 2 folgas da semana.', 'Portaria MTE 2.041/2026, art. 5º, § 6º'],
    ['Folga compensatória', 'A FC por trabalhar no feriado vale conforme a convenção ou o acordo coletivo da região.', 'Portaria MTE 2.041/2026, art. 4º, § 3º'],
    ['Intervalo', 'Turno acima de 6 horas tem intervalo de 1 a 2 horas.', 'CLT, art. 71'],
    ['Descanso entre um dia e outro', 'Entre a saída de um dia e a entrada do dia seguinte, pelo menos 11 horas.', 'CLT, art. 66'],
  ];
  const empresa = [
    ['Sábado sem folga no shopping', 'Sábado é o dia mais forte da semana. Nas lojas de shopping ninguém folga no sábado.'],
    ['Liderança nunca folga junta', 'Gerente e subgerente não folgam no mesmo dia. Sem subgerente, o 1º vendedor da lista é o vendedor responsável e segue a mesma regra.'],
    ['Folga fixa no mesmo dia', 'Cada pessoa tem 1 folga fixa por semana, de segunda a sexta, no mesmo dia da semana o mês inteiro.'],
    ['Turno fixo no mês', 'Cada pessoa fica no mesmo turno (manhã, intermediário ou noite) o mês todo.'],
    ['Nunca o grupo inteiro de folga', 'O simulador evita deixar todos os caixas ou todos os auxiliares de folga no mesmo dia.'],
    ['Dezembro e janeiro', '24 e 31/12 com horário reduzido; 25/12 e 1/1 com a loja fechada. O simulador já monta assim.'],
    ['Datas comemorativas', 'Dia das Mães, Black Friday e outras datas aparecem marcadas na escala só para lembrar. Elas não mudam as folgas.'],
  ];
  const faq = [
    ['Por que o botão Avançar está cinza?', 'Falta preencher algo na etapa. Ao lado do botão aparece o que falta.'],
    ['Como troco a folga de alguém?', 'Na escala, clique na célula da pessoa no dia. Abre uma caixa com as opções de folga e de trabalho.'],
    ['Como troco o turno de uma pessoa?', 'Na escala, use o seletor Turno, ao lado da folga fixa. Ele muda o turno da pessoa no mês inteiro.'],
    ['Entrou ou saiu alguém no meio do mês?', 'Na escala, use Adicionar pessoa ou o × ao lado do nome. As folgas da pessoa nova já entram distribuídas.'],
    ['A minha cidade tem feriado próprio. E agora?', 'Na etapa 1, responda se há feriado municipal ou estadual no mês e informe o dia. Ele entra como os feriados nacionais.'],
    ['Posso importar a equipe de uma planilha?', 'Sim. Na etapa 2, baixe o modelo, preencha nome e cargo e importe.'],
    ['O que é ponto de atenção?', 'É uma regra que não está sendo cumprida. A linha da pessoa fica marcada e, ao clicar no aviso, você vai direto ao dia.'],
    ['Os nomes da equipe vão para a internet?', 'Não. Os nomes ficam só neste computador e aparecem apenas na escala e no Excel do mural.'],
    ['Cliquei em Editar dados. Perdi tudo?', 'Os dados das etapas ficam guardados. Só os ajustes feitos à mão na escala se perdem, porque ela é refeita.'],
  ];
  const leg = [
    ['M', 'Manhã', 'Trabalha no turno da manhã.', '#FFFFFF', '#5B6472', '#E3E5E9'],
    ['I', 'Intermediário', 'Trabalha no turno do meio do dia.', '#FFFFFF', '#5B6472', '#E3E5E9'],
    ['N', 'Noite', 'Trabalha no turno da noite, até o fechamento.', '#FFFFFF', '#5B6472', '#E3E5E9'],
    ['FF', 'Folga fixa', 'A folga de toda semana, sempre no mesmo dia (segunda a sexta).', '#DCE3F0', '#324673', '#DCE3F0'],
    ['FG', 'Folga variável', 'A 2ª folga da semana: o domingo do revezamento ou um dia de menos movimento.', '#DDEEF4', '#2C6A80', '#DDEEF4'],
    ['FC', 'Folga compensatória', 'Folga dada por ter trabalhado no feriado.', '#FDE6D6', '#A9500F', '#FDE6D6'],
    ['FE', 'Feriado na folga fixa', 'A loja fechou no feriado e ele caiu no dia da folga fixa: conta como a folga da semana.', '#E7F2D2', '#4D6B12', '#E7F2D2'],
    ['X', 'Loja fechada', 'Ninguém trabalha neste dia.', '#EEF0F3', '#8A93A0', '#EEF0F3'],
  ];
  const dias = [
    ['#FBD9E7', 'Feriado nacional ou regional', 'A loja abre com o horário de domingo e feriado.'],
    ['#FFF0B8', 'Data comemorativa', 'Só para lembrar. Não muda as folgas.'],
    ['#E6E1F5', 'Horário reduzido', 'A loja fecha mais cedo (24 e 31/12).'],
  ];
  const card = (t, d, s) => `<li style="list-style: none; background: #FFFFFF; padding: 16px 18px; border-left: 4px solid #0C1524; display: flex; flex-direction: column; gap: 4px"><b style="font-size: 15px">${t}</b><span style="font-size: 14px; line-height: 21px; color: #3A4458">${d}</span>${s ? `<span style="font-size: 12px; color: #5B6472">${s}</span>` : ''}</li>`;
  const sec = (id, title, lead, inner) => `<sc-if value="{{show_${id}}}" hint-placeholder-val="{{ ${id === 'regras'} }}">
        <section aria-label="${title}" class="rise" style="display: flex; flex-direction: column; gap: 14px">
          <p style="margin: 0; font-size: 15px; line-height: 23px; color: #3A4458; max-width: 760px">${lead}</p>
          ${inner}
        </section>
      </sc-if>`;
  const tabs = [['regras', 'Regras da Portaria'], ['empresa', 'Direcionamentos da empresa'], ['faq', 'Dúvidas frequentes'], ['legenda', 'Legenda detalhada']];

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Ajuda · Simulador de Escala 5x2</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${helmet()}
<div style="font-family: 'Open Sans', system-ui, sans-serif; color: #0C1524; background: #F4F5F7; min-height: 1300px; display: flex; flex-direction: column">
  ${header('Ajuda')}
  <main style="width: 100%; max-width: 1040px; margin: 0 auto; padding: 36px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 22px">
    <a href="Main.dc.html" style="align-self: flex-start; font-size: 14px; font-weight: 600; text-decoration: none">← Voltar ao simulador</a>
    <div class="rise" style="display: flex; flex-direction: column; gap: 6px">
      <p style="margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 2px; color: #D20A64">AJUDA</p>
      <h1 style="margin: 0; font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 46px; line-height: 48px; font-weight: 300">Regras, dúvidas e legenda</h1>
    </div>
    <div role="tablist" aria-label="Assuntos" style="display: flex; flex-wrap: wrap; border-bottom: 1px solid #D8DCE3">
      <sc-for list="{{tabs}}" as="t" hint-placeholder-count="4">
        <button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.go}}" style="{{t.style}}">{{t.t}}</button>
      </sc-for>
    </div>
      ${sec('regras', 'Regras da Portaria', 'O simulador segue a <b>Portaria MTE nº 2.041/2026</b> e a CLT. Quando uma regra não é cumprida, a escala avisa em Pontos de atenção.', `<ul style="margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">${regras.map(([t, d, s]) => card(t, d, s)).join('')}</ul>`)}
      ${sec('empresa', 'Direcionamentos da empresa', 'Além da lei, a rede Taco segue estas orientações. O simulador já monta a escala assim.', `<ul style="margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">${empresa.map(([t, d]) => card(t, d)).join('')}</ul>`)}
      ${sec('faq', 'Dúvidas frequentes', 'As perguntas que os gerentes mais fazem. Não achou a sua? Fale com o seu supervisor.', `<div style="display: flex; flex-direction: column; gap: 8px">${faq.map(([q, a]) => `<details style="background: #FFFFFF; padding: 14px 18px"><summary style="cursor: pointer; font-size: 15px; font-weight: 700">${q}</summary><p style="margin: 10px 0 0; font-size: 14px; line-height: 21px; color: #3A4458">${a}</p></details>`).join('')}</div>`)}
      ${sec('legenda', 'Legenda detalhada', 'O que significa cada sigla da escala e do Excel do mural.', `<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">${leg.map(([c, n, d, bg, fg, bd]) => `<div style="background: #FFFFFF; padding: 14px 16px; display: flex; gap: 14px; align-items: center"><b style="flex: none; width: 52px; height: 40px; display: flex; align-items: center; justify-content: center; background: ${bg}; color: ${fg}; border: 1px solid ${bd}; font-size: 15px">${c}</b><span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 15px">${n}</b><span style="font-size: 13px; line-height: 19px; color: #3A4458">${d}</span></span></div>`).join('')}</div>
          <b style="font-size: 15px; margin-top: 8px">Cores do dia no cabeçalho</b>
          <div style="display: flex; flex-direction: column; gap: 8px">${dias.map(([c, n, d]) => `<div style="background: #FFFFFF; padding: 12px 16px; display: flex; gap: 14px; align-items: center"><span style="flex: none; width: 52px; height: 28px; background: ${c}"></span><span><b style="font-size: 14px">${n}.</b> <span style="font-size: 13px; color: #3A4458">${d}</span></span></div>`).join('')}</div>`)}
  </main>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":1300}}'>
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { tab: 'regras' }; }
  renderVals() {
    const T = ${JSON.stringify(tabs)}, cur = this.state.tab;
    const out = { tabs: T.map(([id, t]) => ({ t, on: String(cur === id), go: () => this.setState({ tab: id }),
      style: 'height: 48px; padding: 0 18px; border: 0; border-bottom: 3px solid ' + (cur === id ? '#D20A64' : 'transparent') + '; margin-bottom: -1px; background: transparent; color: #0C1524; font-size: 15px; font-weight: ' + (cur === id ? '700' : '500') + '; cursor: pointer' })) };
    T.forEach(([id]) => { out['show_' + id] = cur === id; });
    return out;
  }
}
</script>
</body>
</html>
`;
};

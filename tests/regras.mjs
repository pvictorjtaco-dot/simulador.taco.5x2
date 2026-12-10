// Testes de regra (itens 4.1, 4.2, 4.3 e 4.4 do prompt da v1.1).
// Uso: node regras.mjs [url-da-v1.1]   (padrão: ../index.html local)
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const V11 = process.argv[2] || pathToFileURL(resolve(aqui, '../index.html')).href;
const V10 = pathToFileURL(resolve(aqui, '../original/Simulador_Escala_5x2_Taco_v1.0.html')).href;

const CEN = {
  A: { tipo: 'shop', eq: [1, 1, 10, 2, 3], usaI: true, jornada: '40' },
  B: { tipo: 'rua', eq: [1, 1, 6, 2, 1], usaI: false, jornada: '40' },
  C: { tipo: 'shop', eq: [1, 1, 10, 2, 3], usaI: true, jornada: '40' },
  D: { tipo: 'shop', eq: [1, 1, 40, 5, 4], usaI: true, jornada: '42' },
  E: { tipo: 'rua', eq: [1, 1, 5, 1, 1], usaI: false, jornada: '40' },
  F: { tipo: 'shop', eq: [1, 0, 4, 1, 0], usaI: false, jornada: '40' },
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const erros = [];

async function abrir(url) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => erros.push(url + ' ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) erros.push(url + ' console: ' + m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => window.ESC && window.ESC.res);
  return page;
}

// monta o cenário pelos campos da tela e devolve o resultado do motor (sem funções)
async function gerar(page, cen, mes) {
  return page.evaluate(({ cen, mes }) => {
    const set = (id, v) => { const el = document.getElementById(id); if (!el) return; if (el.type === 'checkbox') el.checked = v; else el.value = v; };
    set('esc-tipo', cen.tipo);
    ['ger', 'sub', 'ven', 'cx', 'aux'].forEach((k, i) => set('esc-n-' + k, String(cen.eq[i])));
    set('esc-usa-i', cen.usaI);
    set('esc-jornada', cen.jornada);
    set('esc-mes', mes);
    window.ESC.refresh();
    const R = window.ESC.res;
    return {
      days: R.days, people: R.people.map((p) => ({ id: p.id, grupo: p.grupo, cargo: p.cargo })),
      grid: R.grid, turnoFixo: R.turnoFixo, fixo: R.fixo, cover: R.cover,
      alerts: R.alerts.map((a) => ({ tipo: a.tipo, pid: a.pid || null, d: a.d, txt: a.txt })),
      erros: R.erros, vig: R.vig, horas: window.ESC.E.horas, jornada: window.ESC.E.jornada,
    };
  }, { cen, mes });
}

const DAY = 864e5;
const dow = (d) => new Date(d * DAY).getUTCDay();
const fmt = (d) => new Date(d * DAY).toISOString().slice(0, 10);
const FOLGA = new Set(['FF', 'FG', 'FC', 'FE', 'FD']);
const TRAB = new Set(['A', 'I', 'F']);

/* ---------- 4.1 regressão de dezembro/2026 ---------- */
const relatorio = { regressao: {}, ano: {}, jornada: [], limite6: [] };
const p10 = await abrir(V10), p11 = await abrir(V11);
for (const k of ['A', 'B']) {
  const a = await gerar(p10, CEN[k], '2026-12');
  const b = await gerar(p11, CEN[k], '2026-12');
  const semHoras = (x) => x.alerts.filter((al) => al.tipo !== 'Horas');
  const igual = JSON.stringify([a.grid, a.turnoFixo, a.fixo, a.cover, a.alerts]) === JSON.stringify([b.grid, b.turnoFixo, b.fixo, b.cover, semHoras(b)]);
  relatorio.regressao[k] = { identico: igual, alertasHorasNovos: b.alerts.length - semHoras(b).length };
}

/* ---------- 4.2 regras de 2027 ---------- */
function checar(meses, cen, rua) {
  // meses: lista de resultados em ordem (jan..dez/2027 + jan/2028), concatenados por data
  const cod = {}; const pessoas = meses[0].people;
  pessoas.forEach((p) => (cod[p.id] = {}));
  meses.forEach((R) => R.days.forEach((d) => pessoas.forEach((p) => { if (R.grid[p.id]) cod[p.id][d] = R.grid[p.id][d]; })));
  const res = {}; // regra -> lista de falhas (por mês de 2027)
  const falha = (regra, d, txt) => { const mes = fmt(d).slice(0, 7); (res[regra] = res[regra] || []).push(mes + ' ' + txt); };
  const todosDias = Object.keys(cod[pessoas[0].id]).map(Number).sort((x, y) => x - y);
  const fimAno = Date.UTC(2027, 11, 31) / DAY;
  const lid = pessoas.filter((p) => p.grupo === 'lid');
  pessoas.forEach((p) => {
    let run = 0, desc = 0, domSem = 0;
    todosDias.forEach((d) => {
      const c = cod[p.id][d];
      if (TRAB.has(c)) { run++; desc = 0; } else { run = 0; desc++; }
      if (run === 7 && d <= fimAno + 7) falha('6 dias seguidos', d, p.id + ' 7º dia em ' + fmt(d));
      if (desc === 3 && d <= fimAno + 7) falha('3 dias de descanso', d, p.id + ' em ' + fmt(d));
      if (dow(d) === 0) {
        if (rua) { if (c !== 'FD') falha('domingo rua = FD', d, p.id + ' ' + fmt(d) + ' = ' + c); }
        else if (FOLGA.has(c) || c === 'X') domSem = 0; else { domSem++; if (domSem === 3 && d <= fimAno + 7) falha('domingo 1 a cada 3', d, p.id + ' 3º domingo em ' + fmt(d)); }
      }
    });
  });
  meses.slice(0, 12).forEach((R) => {
    const first = R.days[0], last = R.days[R.days.length - 1];
    pessoas.forEach((p) => {
      // 2 folgas por semana completa
      for (let ws = first - ((dow(first) + 6) % 7); ws <= last; ws += 7) {
        if (ws < first || ws + 6 > last) continue;
        let n = 0; for (let d = ws; d <= ws + 6; d++) if (FOLGA.has(R.grid[p.id][d])) n++;
        if (n < 2) falha('2 folgas por semana', ws, p.id + ' semana ' + fmt(ws) + ' com ' + n);
      }
      // horas por semana (dias do mês)
      for (let ws = first - ((dow(first) + 6) % 7); ws <= last; ws += 7) {
        let h = 0; for (let d = ws; d <= ws + 6; d++) { const c = R.grid[p.id][d]; if (d >= first && d <= last && TRAB.has(c)) h += R.horas[c]; }
        if (h > R.jornada) falha('horas na jornada', ws, p.id + ' ' + h + 'h semana ' + fmt(ws));
      }
      // turno fixo
      const ts = new Set(R.days.map((d) => R.grid[p.id][d]).filter((c) => TRAB.has(c)));
      if (ts.size > 1) falha('turno fixo no mês', first, p.id + ' ' + [...ts].join('/'));
      // linha vermelha
      if (R.erros[p.id] && R.erros[p.id].length) falha('sem linha vermelha', first, p.id + ': ' + R.erros[p.id][0]);
    });
    // liderança
    if (lid.length >= 2) R.days.forEach((d) => {
      const off = lid.filter((p) => FOLGA.has(R.grid[p.id][d]) && R.grid[p.id][d] !== 'FD');
      if (off.length >= 2) falha('liderança não folga junta', d, fmt(d));
    });
  });
  return res;
}

const MESES = Array.from({ length: 12 }, (_, i) => '2027-' + String(i + 1).padStart(2, '0')).concat(['2028-01']);
for (const k of ['C', 'D', 'E', 'F']) {
  const r11 = [], r10 = [];
  for (const m of MESES) { r11.push(await gerar(p11, CEN[k], m)); r10.push(await gerar(p10, CEN[k], m)); }
  const f11 = checar(r11, CEN[k], CEN[k].tipo === 'rua');
  const f10 = checar(r10, CEN[k], CEN[k].tipo === 'rua');
  relatorio.ano[k] = { v11: f11, v10: f10 };
}

/* ---------- 4.3 jornada (cenário C, janeiro/2027) ---------- */
{
  const page = await abrir(V11);
  await gerar(page, CEN.C, '2027-01');
  const ler = () => page.evaluate(() => ({ alerts: window.ESC.res.alerts.filter((a) => a.tipo === 'Horas').map((a) => a.txt), vermelhas: document.querySelectorAll('.esc-grid-mes tr.esc-row-erro').length }));
  const r0 = await ler();
  relatorio.jornada.push({ passo: 'padrão (40h, turnos 8h)', ...r0 });
  await page.fill('#esc-ta-i', '09:00'); await page.dispatchEvent('#esc-ta-i', 'change');
  const r1 = await ler();
  relatorio.jornada.push({ passo: 'Abertura 9h às 19h (9h líquidas)', ...r1 });
  // tira uma folga de alguém do Fechamento pela edição de célula
  const alvo = await page.evaluate(() => {
    const R = window.ESC.res;
    const p = R.people.find((x) => R.turnoFixo[x.id] === 'F');
    const d = R.days.find((d) => d >= Date.UTC(2027, 0, 4) / 864e5 && ['FG', 'FF'].includes(R.grid[p.id][d]));
    return { pid: p.id, idx: R.days.indexOf(d), label: p.label };
  });
  const linha = page.locator('.esc-grid-mes tbody tr', { has: page.locator(`input[aria-label="Nome de ${alvo.label}"]`) });
  await linha.locator('td.esc-c').nth(alvo.idx).click();
  await linha.locator('td.esc-c select').selectOption('F');
  const r2 = await ler();
  const linhaVermelha = await linha.evaluate((tr) => tr.classList.contains('esc-row-erro'));
  relatorio.jornada.push({ passo: `${alvo.label}: folga trocada por F`, ...r2, linhaDaPessoaVermelha: linhaVermelha });
  await page.selectOption('#esc-jornada', '42');
  const r3 = await ler();
  relatorio.jornada.push({ passo: 'Jornada 42h', ...r3 });
  await page.close();
}

/* ---------- 4.4 limite de 6 dias (janeiro/2027) ---------- */
{
  const page = await abrir(V11);
  await gerar(page, CEN.C, '2027-01');
  // escolhe um vendedor e monta à mão: semana 11-17 com folgas Seg 11 e Ter 12; semana 18-24 com folgas Sáb 23 e Dom 24
  // de 13 a 22 seriam 10 dias. Ajuste: 6 seguidos (13-18) e depois 7 seguidos.
  const cenario = async (ov) => page.evaluate((ov) => {
    const R0 = window.ESC.res; const p = R0.people.find((x) => x.cargo === 'ven');
    window.ESC.overrides = {};
    Object.entries(ov).forEach(([dia, c]) => { window.ESC.overrides[p.id + '|' + (Date.UTC(2027, 0, +dia) / 864e5)] = c; });
    window.ESC.refresh();
    const R = window.ESC.res; const cod = R.days.map((d) => R.grid[p.id][d]).join(' ');
    return { pessoa: p.label, vermelha: !!(R.erros[p.id] && R.erros[p.id].length), motivos: R.erros[p.id] || [], jan: cod };
  }, ov);
  const T = 'F';
  // semana 11-17 (seg-dom) e 18-24. 6 seguidos: folgas 11,12 | trabalha 13..18 | folgas 19,20 | trabalha 21..24
  // jan/2027: seg 11, dom 17, seg 18, dom 24. Domingo 24 de folga para não misturar a regra do domingo.
  const base = {}; for (let d = 11; d <= 24; d++) base[d] = T;
  const seis = { ...base, 11: 'FG', 12: 'FG', 19: 'FG', 20: 'FG', 24: 'FG' };
  const sete = { ...base, 11: 'FG', 12: 'FG', 20: 'FG', 21: 'FG', 24: 'FG' };
  relatorio.limite6.push({ caso: '6 seguidos (qua 13 a seg 18/01, atravessa a semana)', ...(await cenario(seis)) });
  relatorio.limite6.push({ caso: '7 seguidos (qua 13 a ter 19/01, atravessa a semana)', ...(await cenario(sete)) });
  await page.close();
}

relatorio.errosNoConsole = erros;
console.log(JSON.stringify(relatorio, null, 1));
await browser.close();

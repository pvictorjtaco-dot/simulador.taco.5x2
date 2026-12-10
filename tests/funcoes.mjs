// Testes das funções da tela (item 5 do prompt da v1.1).
// Uso: node funcoes.mjs [url-da-v1.1]
import { chromium } from 'playwright-core';
import JSZip from 'jszip';
import { readFile, mkdir } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname, join } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const OUT = join(aqui, 'out');
await mkdir(OUT, { recursive: true });
const V11 = process.argv[2] || pathToFileURL(resolve(aqui, '../index.html')).href;
const V10 = pathToFileURL(resolve(aqui, '../original/Simulador_Escala_5x2_Taco_v1.0.html')).href;
const sufixo = V11.startsWith('http') ? 'publicado' : 'local';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
const erros = [];
const res = [];
const ok = (teste, passou, detalhe = '') => res.push({ teste, resultado: passou ? 'ok' : 'FALHA', detalhe });

async function abrir(url) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.ESC && window.ESC.res);
  return page;
}
const baixar = async (page, sel, pre = '') => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); const p = join(OUT, sufixo + '-' + pre + d.suggestedFilename()); await d.saveAs(p); return p; };
const linhaDe = (page, label) => page.locator('.esc-grid-mes tbody tr', { has: page.locator(`input[aria-label="Nome de ${label}"]`) });

const page = await abrir(V11);
await page.fill('#esc-mes', '2027-01'); await page.dispatchEvent('#esc-mes', 'change');

/* fonte da marca carregada */
const fonte = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "Open Sans"'); });
ok('Open Sans (marca) carregada', fonte);

/* nome sem perder o foco */
{
  const inp = page.locator('#view-mes input[aria-label="Nome de Vendedor 01"]');
  await inp.click(); await page.keyboard.type('Ana Paula', { delay: 30 });
  const foco = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'));
  ok('Digitar nome sem perder o foco', foco === 'Nome de Vendedor 01' && (await inp.inputValue()) === 'Ana Paula', 'foco em: ' + foco);
  await page.keyboard.press('Tab');
}

/* edição de célula + desfazer */
{
  const idx = await page.evaluate(() => { const R = window.ESC.res; return R.days.indexOf(R.days.find((d) => R.grid['ven2'][d] === 'A' || R.grid['ven2'][d] === 'F' || R.grid['ven2'][d] === 'I')); });
  const linha = linhaDe(page, 'Vendedor 02');
  const cel = () => linha.locator('td.esc-c').nth(idx);
  const antes = (await cel().innerText()).trim();
  const vistos = [];
  for (const [valor, rotulo] of [['FF', 'Folga fixa'], ['FG', 'Folga variável'], ['FC', 'Folga compensatória'], ['FE', 'Feriado'], ['A', 'Abertura'], ['F', 'Fechamento']]) {
    await cel().click();
    const sel = linha.locator('td.esc-c select');
    const tem = await sel.locator(`option[value="${valor}"]`).count();
    if (!tem) { vistos.push(rotulo + ': sem opção'); await page.keyboard.press('Escape'); continue; }
    await sel.selectOption(valor);
    const t = (await cel().innerText()).trim();
    vistos.push(rotulo + '→' + t);
    if (!(await page.isDisabled('#esc-desfazer'))) await page.click('#esc-desfazer');
  }
  ok('Editar célula (FF, FG, FC, Feriado, Abertura, Fechamento)', !vistos.some((v) => v.includes('sem opção')), vistos.join(', '));
  // escolher o mesmo valor que a célula já tem não gera histórico: desfaz até o botão desligar
  for (let i = 0; i < 10 && !(await page.isDisabled('#esc-desfazer')); i++) await page.click('#esc-desfazer');
  ok('Desfazer volta ao original', (await cel().innerText()).trim() === antes && (await page.isDisabled('#esc-desfazer')), 'célula: ' + antes);
}

/* dias especiais + restaurar */
{
  const st = () => page.evaluate(() => JSON.stringify(window.ESC.status[window.ESC.E.key]));
  const orig = await st();
  await page.locator('.esc-grid-mes thead th.esc-dh').nth(9).click(); // 10/01
  await page.locator('.esc-grid-mes thead th.esc-dh').nth(9).click();
  const mudou = await st();
  await page.click('#esc-reset-dias');
  ok('Marcar dias especiais e Restaurar', mudou !== orig && (await st()) === orig, 'depois de 2 cliques: ' + mudou);
}

/* salvar, recarregar, abrir */
{
  await page.selectOption('#esc-jornada', '42');
  await page.locator('#view-mes select[aria-label="Folga fixa de Vendedor 03"]').selectOption('4');
  await page.locator('#view-mes select[aria-label="Turno de Vendedor 03"]').selectOption('F');
  const idx = await page.evaluate(() => 14);
  await linhaDe(page, 'Vendedor 03').locator('td.esc-c').nth(idx).click();
  await linhaDe(page, 'Vendedor 03').locator('td.esc-c select').selectOption('FC');
  const antes = await page.evaluate(() => JSON.stringify({ g: window.ESC.res.grid, n: window.ESC.names, j: window.ESC.E.jornada }));
  const arq = await baixar(page, '#esc-salvar');
  const json = JSON.parse(await readFile(arq, 'utf8'));
  ok('Salvar escala (.json com jornada)', json.campos['esc-jornada'] === '42' && json.versao === '1.1', 'esc-jornada=' + json.campos['esc-jornada']);
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForFunction(() => window.ESC && window.ESC.res);
  await page.evaluate(() => { window.ESC.xlsMsg = ''; dash.draw('xls-status'); });
  await page.setInputFiles('#esc-arquivo', arq);
  await page.waitForFunction(() => /Escala aberta/.test(document.querySelector('[data-draw="xls-status"]').textContent));
  const depois = await page.evaluate(() => JSON.stringify({ g: window.ESC.res.grid, n: window.ESC.names, j: window.ESC.E.jornada }));
  ok('Abrir escala salva (nomes, fixas, turnos, ajustes, jornada)', antes === depois);
}

/* abrir .json salvo pela v1.0 */
{
  const p10 = await abrir(V10);
  await p10.fill('#esc-mes', '2027-01'); await p10.dispatchEvent('#esc-mes', 'change');
  const arq10 = await baixar(p10, '#esc-salvar', 'v1.0-');
  await p10.close();
  await page.selectOption('#esc-jornada', '42');
  await page.evaluate(() => { window.ESC.xlsMsg = ''; dash.draw('xls-status'); });
  await page.setInputFiles('#esc-arquivo', arq10);
  await page.waitForFunction(() => /Escala aberta/.test(document.querySelector('[data-draw="xls-status"]').textContent));
  const j = await page.evaluate(() => window.ESC.E.jornada);
  ok('Abrir na v1.1 um .json da v1.0 (jornada volta a 40h)', j === 40, 'jornada=' + j);
}

/* Excel */
{
  const arq = await baixar(page, '#esc-xlsx');
  const zip = await JSZip.loadAsync(await readFile(arq));
  const wb = await zip.file('xl/workbook.xml').async('string');
  const abas = [...wb.matchAll(/sheet name="([^"]+)"/g)].map((m) => m[1]);
  const linha1 = async (n) => { const x = await zip.file(`xl/worksheets/sheet${n}.xml`).async('string'); const r1 = x.match(/<row[^>]*r="1"[^>]*>([\s\S]*?)<\/row>/); return r1 ? r1[1].replace(/<[^>]+>/g, '') : ''; };
  const l1 = await linha1(1), l2 = await linha1(2);
  ok('Excel com abas "Escala do mês" e "Visão semanal"', abas.join('|') === 'Escala do mês|Visão semanal', abas.join(', '));
  ok('Jornada na 1ª linha das duas abas', /Jornada semanal 40h/.test(l1) && /Jornada semanal 40h/.test(l2), l1);
}

/* Impressão / PDF */
{
  await page.emulateMedia({ media: 'print' });
  const cab = await page.locator('.esc-printhead').innerText();
  await page.screenshot({ path: join(OUT, sufixo + '-impressao.png'), fullPage: false });
  await page.pdf({ path: join(OUT, sufixo + '-escala.pdf'), format: 'A4', landscape: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  ok('Imprimir/PDF A4 deitado com jornada no cabeçalho', /Jornada semanal: 40 horas/.test(cab), cab.replace(/\s+/g, ' '));
}
await page.screenshot({ path: join(OUT, sufixo + '-tela.png'), fullPage: false });

ok('Console sem erros', erros.length === 0, erros.join(' | '));
console.log(JSON.stringify(res, null, 1));
await browser.close();

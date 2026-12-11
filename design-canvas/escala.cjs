// Gera a tela 5 (Escala) do quadro de design. Exemplo: maio de 2027.
const fs = require('fs');
const path = require('path');
const { helmet, header } = require('./gen.cjs');

const undoIco = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6 4L2.5 7.5 6 11" stroke="currentColor" stroke-width="2"></path><path d="M3 7.5h7.5a4.5 4.5 0 010 9H8" stroke="currentColor" stroke-width="2"></path></svg>';
const brushIco = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M11 3l4 4-7 7H4v-4l7-7z" stroke="currentColor" stroke-width="2"></path></svg>';
const dlIco = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2v10M4.5 8L9 12.5 13.5 8M3 16h12" stroke="currentColor" stroke-width="2"></path></svg>';
const editIco = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 15h12M4 11l8-8 3 3-8 8H4v-3z" stroke="currentColor" stroke-width="2"></path></svg>';
const chevL = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="2"></path></svg>';
const chevR = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M7 4l5 5-5 5" stroke="currentColor" stroke-width="2"></path></svg>';
const plusIco = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="2"></path></svg>';

const extraCss = `<style>
@keyframes pop{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes slide{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.cell{transition:background-color .2s ease,color .2s ease,outline-color .2s ease}
.cell:hover{outline:2px solid #0C1524 !important;outline-offset:-2px}
.dayh:hover{filter:brightness(.94)}
.tt{position:absolute;left:50%;top:calc(100% + 8px);transform:translate(-50%,-4px);background:#0C1524;color:#FFFFFF;font-size:12px;font-weight:400;line-height:17px;padding:8px 12px;white-space:nowrap;text-align:left;opacity:0;pointer-events:none;transition:opacity .15s ease,transform .15s ease;z-index:20;box-shadow:0 6px 16px rgba(12,21,36,.18)}
.tt::after{content:"";position:absolute;left:50%;bottom:100%;margin-left:-6px;border:6px solid transparent;border-bottom-color:#0C1524}
.dth:hover .tt,.dth:focus-within .tt{opacity:1;transform:translate(-50%,0)}
.insp{animation:slide .3s cubic-bezier(.2,.7,.2,1) both}
.pop{animation:pop .3s cubic-bezier(.2,.7,.2,1) both}
.chip{transition:transform .15s ease,background-color .2s ease,border-color .2s ease}.chip:hover{transform:translateY(-2px)}
.rm{opacity:.3;transition:opacity .2s ease,background-color .2s ease}.prow:hover .rm{opacity:1}.rm:hover{background:#FBEAF1 !important;color:#A80850 !important}
.nm{border:0;border-bottom:1px solid transparent;background:transparent;transition:border-color .2s ease}.nm:hover{border-bottom-color:#C4C9D1}.nm:focus{outline:none;border-bottom-color:#D20A64}
</style>`;

const btnGhost = 'display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border: 1px solid #0C1524; background: #FFFFFF; color: #0C1524; font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none';

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Etapa 5 · Escala</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${helmet().replace('</helmet>', extraCss + '\n</helmet>')}
<div style="font-family: 'Open Sans', system-ui, sans-serif; color: #0C1524; background: #F4F5F7; min-height: 1600px; display: flex; flex-direction: column">
  ${header('Pátio Paulista · maio de 2027')}
  <div style="width: 100%; max-width: 1400px; margin: 0 auto; padding: 28px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 20px">

    <div class="rise" style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 6px">
        <p style="margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 2px; color: #D20A64">ETAPA 5 DE 5 · ESCALA PRONTA PARA AJUSTAR</p>
        <h1 style="margin: 0; font-family: 'Zurich Condensed', 'Open Sans', sans-serif; font-size: 46px; line-height: 48px; font-weight: 300">Escala de maio de 2027 · Pátio Paulista</h1>
        <p style="margin: 0; font-size: 15px; color: #3A4458">5x2 · Shopping · {{nPeople}} pessoas</p>
      </div>
    </div>

    <section class="rise" aria-label="Resumo" style="animation-delay: .06s; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px">
      <sc-for list="{{kpis}}" as="k" hint-placeholder-count="4">
        <div style="background: #FFFFFF; padding: 18px 20px; display: flex; align-items: center; gap: 16px; border-left: 4px solid {{k.cor}}">
          <b class="pop" style="font-family: 'Zurich Condensed', sans-serif; font-size: 44px; line-height: 44px; font-weight: 300; color: {{k.vc}}; min-width: 56px">{{k.v}}</b>
          <span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px">{{k.l}}</b><span style="font-size: 13px; color: #5B6472">{{k.s}}</span></span>
        </div>
      </sc-for>
    </section>

    <section class="rise" style="animation-delay: .12s; background: #FFFFFF; display: flex; flex-direction: column">
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid #E3E5E9">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
          <div role="group" aria-label="Visão" style="display: flex; border: 1px solid #0C1524">
            <button type="button" aria-pressed="{{isMes}}" onClick="{{verMes}}" style="{{mesStyle}}">Mês</button>
            <button type="button" aria-pressed="{{isSem}}" onClick="{{verSem}}" style="{{semStyle}}">Semana</button>
          </div>
          <sc-if value="{{isSemB}}" hint-placeholder-val="{{ false }}">
            <div style="display: flex; align-items: center; gap: 4px">
              <button type="button" onClick="{{wkPrev}}" aria-label="Semana anterior" style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; cursor: pointer">${chevL}</button>
              <b style="font-size: 14px; min-width: 150px; text-align: center">{{wkLabel}}</b>
              <button type="button" onClick="{{wkNext}}" aria-label="Próxima semana" style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; cursor: pointer">${chevR}</button>
            </div>
          </sc-if>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
          <button type="button" class="press" onClick="{{undo}}" disabled="{{noUndo}}" style="{{undoStyle}}">${undoIco}Desfazer<sc-if value="{{hasUndo}}" hint-placeholder-val="{{ false }}"><span style="background: #D20A64; color: #FFFFFF; font-size: 12px; padding: 1px 7px">{{undoN}}</span></sc-if></button>
        </div>
      </div>

      <div style="padding: 14px 20px; background: {{inspBg}}; color: {{inspFg}}; border-bottom: 1px solid #E3E5E9; min-height: 52px; box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; transition: background-color .25s ease">
        <sc-if value="{{modeHint}}" hint-placeholder-val="{{ true }}">
          <span class="insp" style="font-size: 14px; line-height: 20px"><b>Como ajustar:</b> clique no dia de uma pessoa para trocar a folga. Para mudar o turno, use o seletor <b>Turno</b>. Clique no dia do cabeçalho para mudar o horário do dia. Errou? Use <b>Desfazer</b>.</span>
        </sc-if>
        <sc-if value="{{modeDay}}" hint-placeholder-val="{{ false }}">
          <span class="insp" style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; width: 100%">
            <span style="font-size: 14px"><b style="font-size: 16px">{{selDayLong}}</b>{{selDayName}} · o dia é</span>
            <span style="display: flex; flex-wrap: wrap; gap: 6px">
              <sc-for list="{{dayOpts}}" as="o" hint-placeholder-count="5">
                <button type="button" class="chip" onClick="{{o.pick}}" style="{{o.style}}">{{o.t}}</button>
              </sc-for>
            </span>
          </span>
        </sc-if>
      </div>

      <div style="overflow-x: auto; padding: 8px 20px 16px">
        <table style="border-collapse: separate; border-spacing: 2px; font-size: 13px; width: 100%">
          <thead>
            <tr>
              <th style="text-align: left; padding: 6px 8px; font-size: 12px; color: #5B6472; font-weight: 600; min-width: 140px">Colaborador</th>
              <th style="padding: 6px 2px; font-size: 12px; color: #5B6472; font-weight: 600; width: 64px">Fixa</th>
              <th style="padding: 6px 2px; font-size: 12px; color: #5B6472; font-weight: 600; width: 56px">Turno</th>
              <sc-for list="{{cols}}" as="d" hint-placeholder-count="31">
                <th class="dth" style="padding: 0; position: relative"><button type="button" class="dayh" onClick="{{d.pick}}" aria-label="{{d.tip}}" style="{{d.style}}"><span style="display: block; font-size: 10px; font-weight: 400">{{d.wd}}</span>{{d.n}}</button><sc-if value="{{d.temNome}}" hint-placeholder-val="{{ false }}"><span class="tt" role="tooltip"><b style="display: block; font-size: 13px">{{d.nome}}</b>{{d.tipo}}</span></sc-if></th>
              </sc-for>
              <th style="padding: 6px 4px 6px 10px; font-size: 12px; color: #5B6472; font-weight: 600; text-align: left; white-space: nowrap; min-width: {{hrsW}}">{{hrsTitle}}<span style="display: block; font-size: 10px; font-weight: 400">{{hrsSub}}</span></th>
            </tr>
          </thead>
          <tbody>
            <sc-for list="{{rows}}" as="r" hint-placeholder-count="18">
              <sc-if value="{{r.group}}" hint-placeholder-val="{{ false }}">
                <tr><td colspan="{{span}}" style="padding: 14px 8px 4px; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; color: #5B6472; border-bottom: 2px solid {{r.gcor}}">{{r.gname}}</td></tr>
              </sc-if>
              <tr class="prow" style="background: {{r.rowBg}}; transition: background-color .3s ease">
                <td style="padding: 2px 4px 2px 8px; white-space: nowrap; box-shadow: inset 4px 0 0 {{r.flag}}">
                  <span style="display: flex; align-items: center; gap: 6px">
                    <span style="display: flex; flex-direction: column; min-width: 0">
                      <input class="nm" value="{{r.name}}" onChange="{{r.rename}}" aria-label="Nome" style="width: 108px; padding: 0; font-size: 13px; font-weight: 700; color: #0C1524; font-family: inherit">
                      <span style="font-size: 11px; color: #5B6472">{{r.role}}<sc-if value="{{r.hasAlert}}" hint-placeholder-val="{{ false }}"> · <b style="color: #A80850">{{r.nAlert}} ponto de atenção</b></sc-if></span>
                    </span>
                    <button type="button" class="rm" onClick="{{r.remove}}" aria-label="Remover {{r.name}} da escala" title="Remover da escala" style="margin-left: auto; width: 28px; height: 28px; flex: none; border: 0; background: transparent; color: #5B6472; cursor: pointer; font-size: 18px; line-height: 18px">×</button>
                  </span>
                </td>
                <td style="padding: 2px"><select value="{{r.fixa}}" onChange="{{r.setFixa}}" aria-label="Folga fixa de {{r.name}}" style="width: 100%; min-width: 52px; height: 34px; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; font-size: 12px; padding: 0 2px"><option value="1">Seg</option><option value="2">Ter</option><option value="3">Qua</option><option value="4">Qui</option><option value="5">Sex</option></select></td>
                <td style="padding: 2px"><select value="{{r.turno}}" onChange="{{r.setTurno}}" aria-label="Turno de {{r.name}}" style="width: 100%; min-width: 44px; height: 34px; border: 1px solid #C4C9D1; background: #FFFFFF; color: #0C1524; font-size: 12px; font-weight: 700; padding: 0 2px"><option value="M">M</option><option value="I">I</option><option value="N">N</option></select></td>
                <sc-for list="{{r.cells}}" as="c" hint-placeholder-count="31">
                  <td style="padding: 0; position: relative"><button type="button" class="cell" onClick="{{c.pick}}" aria-label="{{c.aria}}" aria-expanded="{{c.open}}" style="{{c.style}}">{{c.t}}<sc-if value="{{c.sub}}" hint-placeholder-val="{{ false }}"><span style="display: block; font-size: 10px; font-weight: 400">{{c.h}}</span></sc-if></button><sc-if value="{{c.isSel}}" hint-placeholder-val="{{ false }}"><div class="pop" role="dialog" aria-label="Alterar o dia" style="{{c.popStyle}}">
                    <span style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px"><b style="font-size: 13px">{{c.popTitle}}</b><button type="button" onClick="{{c.close}}" aria-label="Fechar" style="border: 0; background: transparent; color: #5B6472; font-size: 16px; cursor: pointer; padding: 0 2px">×</button></span>
                    <span style="font-size: 12px; color: #5B6472">{{c.popSub}}</span>
                    <sc-for list="{{c.popOpts}}" as="o" hint-placeholder-count="4"><button type="button" onClick="{{o.pick}}" style="{{o.style}}"><b style="{{o.chip}}">{{o.t}}</b><span>{{o.d}}</span></button></sc-for>
                    <span style="font-size: 11px; color: #5B6472">{{c.popNote}}</span>
                  </div></sc-if></td>
                </sc-for>
                <td style="padding: 2px 4px 2px 10px; white-space: nowrap"><span style="display: flex; gap: 2px"><sc-for list="{{r.hw}}" as="h" hint-placeholder-count="4"><span title="{{h.tip}}" style="{{h.style}}">{{h.v}}</span></sc-for></span></td>
              </tr>
            </sc-for>
            <tr>
              <td colspan="{{span}}" style="padding: 10px 8px 6px">
                <span style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
                  <span style="font-size: 13px; font-weight: 700; margin-right: 4px">Adicionar pessoa:</span>
                  <sc-for list="{{adds}}" as="a" hint-placeholder-count="4">
                    <button type="button" class="press ghost" onClick="{{a.go}}" style="display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border: 1px dashed #0C1524; background: #FFFFFF; color: #0C1524; font-size: 13px; font-weight: 600; cursor: pointer">${plusIco}{{a.t}}</button>
                  </sc-for>
                  <span style="font-size: 12px; color: #5B6472">A pessoa nova entra com folgas já distribuídas. Para tirar alguém, passe o mouse no nome e clique no ×.</span>
                </span>
              </td>
            </tr>
            <tr>
              <td colspan="3" style="padding: 12px 8px 4px; font-size: 13px; font-weight: 700; border-top: 2px solid #0C1524">Na loja no dia</td>
              <sc-for list="{{counts}}" as="k" hint-placeholder-count="31">
                <td style="padding: 12px 0 4px; border-top: 2px solid #0C1524; text-align: center"><b style="{{k.style}}">{{k.v}}</b></td>
              </sc-for>
              <td style="border-top: 2px solid #0C1524"></td>
            </tr>
            <tr>
              <td colspan="3" style="padding: 4px 8px; font-size: 13px; font-weight: 600; color: #3A4458">De folga</td>
              <sc-for list="{{offs}}" as="k" hint-placeholder-count="31">
                <td style="padding: 4px 0; text-align: center; font-size: 13px; color: #3A4458">{{k.v}}</td>
              </sc-for>
              <td></td>
            </tr>
            <tr>
              <td colspan="3" style="padding: 4px 8px 6px; font-size: 13px; font-weight: 600; color: #5B6472; border-top: 1px solid #E3E5E9">Total da loja</td>
              <sc-for list="{{totals}}" as="k" hint-placeholder-count="31">
                <td style="padding: 4px 0 6px; text-align: center; font-size: 13px; color: #5B6472; border-top: 1px solid #E3E5E9">{{k.v}}</td>
              </sc-for>
              <td style="border-top: 1px solid #E3E5E9"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="rise" aria-label="Ações" style="animation-delay: .15s; background: #FFFFFF; padding: 18px 20px; display: flex; flex-direction: column; gap: 14px">
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
        <div style="display: flex; flex-wrap: wrap; gap: 10px">
          <button type="button" class="press ghost" onClick="{{askEdit}}" title="Volta para a etapa 1 para mudar loja, equipe, horários ou folgas" style="${btnGhost}">${editIco}Editar dados</button>
          <button type="button" class="press ghost" onClick="{{reset}}" title="Desfaz todos os ajustes feitos à mão e monta a escala de novo" style="${btnGhost}">Refazer escala</button>
          <button type="button" class="press ghost" onClick="{{resetDays}}" title="Volta os feriados e datas do mês para o padrão, se você mudou algum dia no cabeçalho" style="${btnGhost}">Restaurar datas do mês</button>
        </div>
        <span style="display: flex; flex-direction: column; gap: 6px; align-items: flex-end">
          <button type="button" class="press cta" style="display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 22px; border: 0; background: #D20A64; color: #FFFFFF; font-size: 15px; font-weight: 700; cursor: pointer">${dlIco}Baixar Excel para o mural</button>
          <span style="font-size: 12px; color: #5B6472">aba do mês + uma aba por semana, com legenda</span>
        </span>
      </div>
      <sc-if value="{{confirmEdit}}" hint-placeholder-val="{{ false }}">
        <div class="insp" role="alertdialog" aria-label="Voltar ao início" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; background: #0C1524; color: #FFFFFF; padding: 16px 20px; border-left: 4px solid #FFCD28">
          <span style="display: flex; flex-direction: column; gap: 4px; max-width: 720px"><b style="font-size: 16px">Voltar para o início do simulador?</b><span style="font-size: 14px; line-height: 20px; color: #D6DBE3">Você volta para a etapa 1 com os dados que já preencheu. Ao gerar de novo, a escala é refeita e <b style="color: #FFFFFF">os ajustes feitos à mão nesta tela se perdem</b>. Se quiser guardar esta versão, baixe o Excel antes.</span></span>
          <span style="display: flex; gap: 10px">
            <button type="button" class="press" onClick="{{cancelEdit}}" style="height: 44px; padding: 0 18px; border: 1px solid #FFFFFF; background: transparent; color: #FFFFFF; font-size: 14px; font-weight: 700; cursor: pointer">Continuar na escala</button>
            <a class="press" href="Main.dc.html" style="display: inline-flex; align-items: center; height: 44px; padding: 0 18px; background: #FFCD28; color: #0C1524; font-size: 14px; font-weight: 700; text-decoration: none">Sim, voltar ao início</a>
          </span>
        </div>
      </sc-if>
    </section>

    <div class="rise" style="animation-delay: .18s; display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start">
      <section style="flex: 999 1 560px; background: #FFFFFF; padding: 22px 24px; display: flex; flex-direction: column; gap: 12px; border-top: 4px solid {{alertCor}}">
        <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px">
          <h2 style="margin: 0; font-family: 'Zurich Condensed', sans-serif; font-size: 28px; font-weight: 400">Pontos de atenção</h2>
          <span style="font-size: 13px; color: #5B6472">clique para ir até a célula</span>
        </div>
        <sc-if value="{{noAlerts}}" hint-placeholder-val="{{ false }}">
          <p class="insp" style="margin: 0; padding: 14px 16px; background: #EEF6E0; font-size: 14px"><b>Tudo certo.</b> Nenhuma regra quebrada nesta escala.</p>
        </sc-if>
        <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px">
          <sc-for list="{{alerts}}" as="a" hint-placeholder-count="2">
            <li class="insp"><button type="button" class="chip" onClick="{{a.go}}" style="width: 100%; text-align: left; display: flex; gap: 14px; align-items: center; padding: 12px 16px; background: #FBEAF1; border: 0; border-left: 4px solid #D20A64; cursor: pointer; font-size: 14px; line-height: 20px; color: #0C1524"><b style="min-width: 130px; color: #A80850">{{a.tipo}}</b><span>{{a.txt}}</span></button></li>
          </sc-for>
        </ul>
      </section>
      <section style="flex: 1 1 320px; background: #FFFFFF; padding: 22px 24px; display: flex; flex-direction: column; gap: 10px">
        <h2 style="margin: 0; font-family: 'Zurich Condensed', sans-serif; font-size: 28px; font-weight: 400">Legenda</h2>
        <sc-for list="{{legend}}" as="l" hint-placeholder-count="9">
          <span style="display: flex; align-items: center; gap: 10px; font-size: 13px"><i style="{{l.style}}">{{l.t}}</i>{{l.d}}</span>
        </sc-for>
      </section>
    </div>

  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":1600}}'>
const MES = 'maio', MM = 5, ND = 31;
const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WD1 = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const wdOf = (d) => (d + 5) % 7;               // 1/5/2027 é sábado
const wkOf = (d) => Math.floor((d + 5) / 7);   // semana de domingo a sábado
const FULL = [1, 2, 3, 4];                     // semanas inteiras no mês
const wkDays = (w) => Array.from({ length: ND }, (_, i) => i + 1).filter((d) => wkOf(d) === w);
const SUNDAYS = Array.from({ length: ND }, (_, i) => i + 1).filter((d) => wdOf(d) === 0);
const PEOPLE0 = [
  ['Marcos V.', 'Gerente', 'L', 1, 'N', 0], ['Juliana R.', 'Subgerente', 'L', 4, 'M', 1],
  ['Ana Paula S.', 'Vendedora', 'V', 1, 'M', 2], ['Bruno C.', 'Vendedor', 'V', 2, 'N', 0], ['Camila F.', 'Vendedora', 'V', 4, 'I', 1],
  ['Diego M.', 'Vendedor', 'V', 5, 'M', 2], ['Elaine T.', 'Vendedora', 'V', 2, 'N', 0], ['Felipe A.', 'Vendedor', 'V', 3, 'I', 1],
  ['Gabriela L.', 'Vendedora', 'V', 1, 'N', 2], ['Henrique B.', 'Vendedor', 'V', 5, 'M', 0], ['Isabela N.', 'Vendedora', 'V', 2, 'I', 1], ['João P.', 'Vendedor', 'V', 4, 'N', 2],
  ['Karen O.', 'Operadora de caixa', 'C', 2, 'M', 0], ['Lucas D.', 'Operador de caixa', 'C', 5, 'N', 1], ['Mariana G.', 'Operadora de caixa', 'C', 1, 'I', 2],
  ['Natália R.', 'Auxiliar de loja', 'A', 3, 'M', 0], ['Otávio S.', 'Auxiliar de loja', 'A', 1, 'N', 1], ['Priscila K.', 'Auxiliar de loja', 'A', 4, 'I', 2],
];
const GROUPS = { L: ['LIDERANÇA', '#324673'], V: ['VENDEDORES', '#D20A64'], C: ['OPERADORES DE CAIXA', '#F57D32'], A: ['AUXILIARES DE LOJA', '#FFCD28'] };
const ORDER = ['L', 'V', 'C', 'A'];
const DAYS0 = { 1: ['feriado', 'Dia do Trabalho'], 9: ['data', 'Dia das Mães'] };
const KIND = {
  normal: ['Normal', '', '#0C1524'], feriado: ['Feriado · horário de domingo', '#FBD9E7', '#A80850'], data: ['Data comemorativa', '#FFF0B8', '#7A5B00'],
  reduzido: ['Horário reduzido', '#E6E1F5', '#0C1524'], fechada: ['Loja fechada', '#8A93A0', '#FFFFFF'],
};
const CODE = {
  M: ['#FFFFFF', '#5B6472', 'Manhã'], I: ['#FFFFFF', '#5B6472', 'Intermediário'], N: ['#FFFFFF', '#5B6472', 'Noite'],
  FF: ['#DCE3F0', '#324673', 'Folga fixa'], FG: ['#DDEEF4', '#2C6A80', 'Folga variável'], FC: ['#FDE6D6', '#A9500F', 'Folga compensatória'],
  FE: ['#E7F2D2', '#4D6B12', 'Feriado na folga fixa'], X: ['#EEF0F3', '#8A93A0', 'Loja fechada'],
};
const OFF = { FF: 1, FG: 1, FC: 1, FE: 1 };
const PREF = [5, 2, 1, 3, 4]; // dias de semana por peso de folga: Sex 30, Ter 25, Seg 20, Qua 15, Qui 5

// Monta a linha de uma pessoa seguindo as regras gerais (5x2, shopping).
function buildRow(P, p, kinds, avoid) {
  const [, , , f, t, sg] = P, row = {};
  const isOff = (d) => OFF[row[d]];
  const blocked = (d) => (avoid && OFF[avoid[d]]) || wdOf(d) === 6 || isOff(d) || row[d] === 'X';
  for (let d = 1; d <= ND; d++) {
    const wd = wdOf(d), k = kinds[d] && kinds[d][0];
    if (k === 'fechada') { row[d] = wd === f ? 'FE' : 'X'; continue; }
    if (wd === f) { row[d] = k === 'feriado' ? 'FE' : 'FF'; continue; }
    if (wd === 0 && SUNDAYS.indexOf(d) % 3 === sg && !(avoid && OFF[avoid[d]])) { row[d] = 'FG'; continue; }
    row[d] = t;
  }
  FULL.forEach((w) => {
    const days = wkDays(w);
    let offs = days.filter(isOff).length, i = 0;
    while (offs < 2 && i < 10) {
      const wd = PREF[(p + w + i) % 5], d = days.find((x) => wdOf(x) === wd);
      if (d && !blocked(d)) { row[d] = 'FG'; offs++; }
      i++;
    }
  });
  // quem trabalha no feriado ganha folga compensatória nos dias seguintes
  Object.keys(kinds).map(Number).filter((d) => kinds[d][0] === 'feriado' && !isOff(d) && row[d] !== 'X').forEach((h) => {
    for (let i = 0; i < 12; i++) {
      const d = h + 2 + ((p * 5 + i) % 12);
      if (d <= ND && wdOf(d) !== 0 && !blocked(d)) { row[d] = 'FC'; break; }
    }
  });
  return row;
}
const buildAll = (people, kinds) => { const g = []; people.forEach((P, p) => g.push(buildRow(P, p, kinds, p === 1 ? g[0] : null))); return g; };

class Component extends DCLogic {
  constructor(p) {
    super(p);
    const people = PEOPLE0.map((x) => x.slice());
    const kinds = Object.assign({}, DAYS0);
    const g = buildAll(people, kinds);
    const fg = wkDays(3).find((d) => g[3][d] === 'FG' && wdOf(d) !== 0);
    if (fg) g[3][fg] = 'N';
    this.state = { people, g, kinds, hist: [], sel: null, day: null, brush: null, view: 'mes', wk: 2, confirmEdit: false };
  }
  push(next) {
    const S = this.state;
    this.setState(Object.assign({ hist: S.hist.concat([{ g: S.g, people: S.people, kinds: S.kinds }]).slice(-30) }, next));
  }
  setCell(p, d, code) {
    if (this.state.g[p][d] === code || this.state.g[p][d] === 'X') return;
    this.push({ g: this.state.g.map((r, i) => (i === p ? Object.assign({}, r, { [d]: code }) : r)) });
  }
  renderVals() {
    const S = this.state, g = S.g, PP = S.people, nP = PP.length;
    const days = S.view === 'mes' ? Array.from({ length: ND }, (_, i) => i + 1)
      : Array.from({ length: 7 }, (_, i) => S.wk * 7 - 5 + i).map((d) => (d >= 1 && d <= ND ? d : null));
    const wide = S.view !== 'mes';
    const kindOf = (d) => (S.kinds[d] ? S.kinds[d][0] : 'normal');
    const hrs = (d, c) => {
      const k = kindOf(d);
      if (k === 'reduzido') return { M: '9h30–16h30', I: '10h–16h30', N: '10h30–16h30' }[c];
      if (k === 'feriado' || wdOf(d) === 0) return { M: '13h30–20h', I: '13h30–20h30', N: '14h–20h30' }[c];
      return { M: '10h–19h', I: '12h–21h', N: '13h–22h' }[c];
    };
    const dm = (d) => d + '/' + MM;
    const toM = (s) => { const [h, m] = s.split('h'); return Number(h) * 60 + Number(m || 0); };
    const workH = (d, c) => { const s = hrs(d, c); if (!s) return 0; const [a, b] = s.split('–'); const span = toM(b) - toM(a); return (span > 360 ? span - 60 : span - 15) / 60; };
    const fmtH = (h) => (Math.round(h * 10) / 10).toString().replace('.', ',');
    const LIM = 40;

    // ---- regras (recalculadas a cada mudança) ----
    const alerts = [], bad = {};
    const mark = (p, d) => { bad[p + ':' + d] = 1; };
    PP.forEach(([n], p) => {
      const r = g[p];
      let run = 0, start = 1;
      for (let d = 1; d <= ND; d++) {
        if (!OFF[r[d]] && r[d] !== 'X') { if (!run) start = d; run++; if (run === 7) { alerts.push({ p, d, tipo: '7 dias seguidos', txt: n + ' trabalha de ' + dm(start) + ' a ' + dm(d) + ' sem folga.' }); mark(p, d); } }
        else run = 0;
      }
      FULL.forEach((w) => {
        const ds = wkDays(w), offs = ds.filter((d) => OFF[r[d]]).length;
        const hw = ds.reduce((s, d) => s + workH(d, r[d]), 0);
        if (hw > LIM) { alerts.push({ p, d: ds[3], tipo: 'Jornada', txt: n + ' passa de ' + LIM + ' horas na semana de ' + dm(ds[0]) + ' a ' + dm(ds[6]) + ' (' + fmtH(hw) + 'h).' }); }
        if (offs < 2) { alerts.push({ p, d: ds[3], tipo: 'Folgas da semana', txt: n + ' tem ' + offs + ' folga na semana de ' + dm(ds[0]) + ' a ' + dm(ds[6]) + ' (o 5x2 pede 2).' }); ds.forEach((d) => { if (!OFF[r[d]]) mark(p, d); }); }
      });
      for (let d = 1; d <= ND; d++) if (wdOf(d) === 6 && (r[d] === 'FG' || r[d] === 'FC')) { alerts.push({ p, d, tipo: 'Sábado', txt: n + ' está de folga no sábado ' + dm(d) + ': loja de shopping não folga no sábado.' }); mark(p, d); }
      let sunRun = 0;
      SUNDAYS.forEach((d) => { if (OFF[r[d]]) sunRun = 0; else { sunRun++; if (sunRun === 3) { alerts.push({ p, d, tipo: '3 domingos', txt: n + ' trabalha 3 domingos seguidos sem folga (até ' + dm(d) + ').' }); mark(p, d); } } });
      Object.keys(S.kinds).map(Number).filter((h) => S.kinds[h][0] === 'feriado' && ['M', 'I', 'N'].includes(r[h])).forEach((h) => {
        let fc = false; for (let d = h + 1; d <= ND; d++) if (r[d] === 'FC') fc = true;
        if (!fc) { alerts.push({ p, d: h, tipo: 'Feriado sem FC', txt: n + ' trabalha no feriado de ' + dm(h) + ' e ainda não tem folga compensatória.' }); mark(p, h); }
      });
    });
    if (nP > 1) for (let d = 1; d <= ND; d++) {
      if (OFF[g[0][d]] && OFF[g[1][d]]) { alerts.push({ p: 1, d, tipo: 'Liderança', txt: 'Gerente e subgerente de folga no mesmo dia: ' + WD[wdOf(d)].toLowerCase() + ', ' + dm(d) + '.' }); mark(0, d); mark(1, d); }
    }
    for (let d = 1; d <= ND; d++) {
      if (kindOf(d) === 'fechada') continue;
      ['M', 'N'].forEach((t) => { if (!PP.some((_, p) => g[p][d] === t)) alerts.push({ p: 0, d, tipo: t === 'M' ? 'Manhã vazia' : 'Noite vazia', txt: 'Ninguém no turno ' + t + ' em ' + dm(d) + '.' }); });
    }
    const flagged = {}; Object.keys(bad).forEach((k) => { flagged[k.split(':')[0]] = 1; });

    // ---- contagem por dia ----
    const inStore = (d) => PP.filter((_, p) => ['M', 'I', 'N'].includes(g[p][d])).length;
    const open = Array.from({ length: ND }, (_, i) => i + 1).filter((d) => kindOf(d) !== 'fechada');
    let minD = open[0]; open.forEach((d) => { if (inStore(d) < inStore(minD)) minD = d; });
    const sats = open.filter((d) => wdOf(d) === 6);
    const mediaSab = sats.length ? (sats.reduce((a, d) => a + inStore(d), 0) / sats.length).toFixed(1).replace('.', ',') : '—';
    const low = Math.ceil(nP * 0.6);

    const colTint = { feriado: '#FDF2F7', data: '#FFFBEA', reduzido: '#F5F3FB' };
    const cellStyle = (code, sel, isBad, d) => {
      const c = CODE[code] || CODE.M, k = kindOf(d);
      const work = !OFF[code] && code !== 'X';
      return 'display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; min-width: ' + (wide ? '96px' : '26px') + '; height: ' + (wide ? '52px' : '32px') + '; border: 0; background: ' + (work ? (colTint[k] || 'transparent') : c[0]) + '; color: ' + c[1] + '; font-family: inherit; font-size: ' + (wide ? '14px' : '11px') + '; font-weight: ' + (work ? '500' : '700') + '; cursor: pointer; padding: 0' +
        (sel ? '; outline: 2px solid #D20A64; outline-offset: -2px' : isBad ? '; box-shadow: inset 0 0 0 1px #E79BBD' : '');
    };

    let lastG = null;
    const rows = PP.map((P, p) => {
      const [name, role, grp, fixa, turno] = P;
      const group = grp !== lastG; lastG = grp;
      return {
        group, gname: GROUPS[grp][0], gcor: GROUPS[grp][1], name, role, turno,
        flag: flagged[p] ? '#D20A64' : 'transparent', fixa: String(fixa),
        rowBg: flagged[p] ? '#FDF0F5' : 'transparent', hasAlert: !!flagged[p], nAlert: alerts.filter((a) => a.p === p).length,
        rename: (e) => { const people = PP.map((x, i) => (i === p ? [e.target.value || x[0]].concat(x.slice(1)) : x)); this.push({ people }); },
        remove: () => this.push({ people: PP.filter((_, i) => i !== p), g: g.filter((_, i) => i !== p), sel: null }),
        setFixa: (e) => {
          const nf = Number(e.target.value), row = Object.assign({}, g[p]);
          for (let d = 1; d <= ND; d++) {
            if (row[d] === 'FF') row[d] = turno;
            if (wdOf(d) === nf && row[d] !== 'X') row[d] = 'FF';
          }
          this.push({ g: g.map((r, i) => (i === p ? row : r)), people: PP.map((x, i) => (i === p ? x.slice(0, 3).concat([nf], x.slice(4)) : x)) });
        },
        setTurno: (e) => {
          const nt = e.target.value, row = Object.assign({}, g[p]);
          for (let d = 1; d <= ND; d++) if (['M', 'I', 'N'].includes(row[d])) row[d] = nt;
          this.push({ g: g.map((r, i) => (i === p ? row : r)), people: PP.map((x, i) => (i === p ? x.slice(0, 4).concat([nt], x.slice(5)) : x)) });
        },
        hw: (wide ? [S.wk] : FULL).map((w) => {
          const h = wkDays(w).reduce((s, d) => s + workH(d, g[p][d]), 0), over = h > LIM;
          return { v: fmtH(h), tip: 'Semana ' + w + ': ' + fmtH(h) + ' horas' + (over ? ' (passa de ' + LIM + 'h)' : ''),
            style: 'display: inline-block; min-width: ' + (wide ? '44px' : '26px') + '; padding: 3px 1px; text-align: center; font-size: 12px; font-weight: 700; ' + (over ? 'background: #D20A64; color: #FFFFFF' : 'background: #F4F5F7; color: #0C1524') };
        }),
        cells: days.map((d) => {
          if (d === null) return { t: '', sub: false, h: '', aria: '', pick: () => {}, style: 'display: block; height: ' + (wide ? '52px' : '34px') + '; background: transparent; border: 0' };
          const code = g[p][d], sel = S.sel && S.sel[0] === p && S.sel[1] === d;
          const right = days.indexOf(d) > days.length / 2;
          const opts = [[turno, turno, 'Trabalha no turno ' + ({ M: 'da manhã', I: 'intermediário', N: 'da noite' }[turno])], ['FG', 'FG', 'Folga variável'], ['FC', 'FC', 'Folga compensatória'], ['FE', 'FE', 'Feriado na folga fixa']];
          return {
            isSel: !!sel, open: String(!!sel), close: () => this.setState({ sel: null }),
            popTitle: name + ' · ' + WD[wdOf(d)].toLowerCase() + ' ' + dm(d),
            popSub: code === 'FF' ? 'Folga fixa: para mudar, troque o dia na coluna Fixa.' : 'Hoje: ' + (CODE[code] || [0, 0, code])[2],
            popNote: 'Errou? Use Desfazer, acima da tabela.',
            popOpts: code === 'FF' ? [] : opts.map(([c, t, d2]) => ({ t, d: d2,
              chip: 'display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 22px; padding: 0 4px; font-size: 11px; background: ' + (CODE[c] ? CODE[c][0] : '#FFFFFF') + '; color: ' + (CODE[c] ? CODE[c][1] : '#0C1524') + '; border: 1px solid #E3E5E9',
              style: 'display: flex; align-items: center; gap: 10px; width: 100%; min-height: 38px; padding: 4px 8px; border: 1px solid ' + (code === c ? '#0C1524' : '#E3E5E9') + '; background: ' + (code === c ? '#F4F5F7' : '#FFFFFF') + '; color: #0C1524; font-size: 13px; text-align: left; cursor: pointer',
              pick: () => { this.setCell(p, d, c); this.setState({ sel: null }); } })),
            popStyle: 'position: absolute; top: calc(100% + 6px); ' + (right ? 'right: 0' : 'left: 0') + '; z-index: 30; width: 250px; background: #FFFFFF; border: 1px solid #0C1524; box-shadow: 0 10px 24px rgba(12,21,36,.18); padding: 12px; display: flex; flex-direction: column; gap: 6px; text-align: left; white-space: normal',
            t: code === 'X' ? '' : code, sub: wide && ['M', 'I', 'N'].includes(code), h: hrs(d, code),
            aria: name + ', ' + dm(d) + ': ' + (CODE[code] || [0, 0, code])[2],
            style: cellStyle(code, sel, bad[p + ':' + d], d),
            pick: () => {
              if (code === 'X') return;
              if (S.brush) { if (code !== 'FF') this.setCell(p, d, S.brush); return; }
              this.setState({ sel: sel ? null : [p, d], day: null });
            },
          };
        }),
      };
    });

    const addPerson = (grp, role, turno) => () => {
      let at = -1; PP.forEach((x, i) => { if (ORDER.indexOf(x[2]) <= ORDER.indexOf(grp)) at = i; });
      const P = ['Nova pessoa', role, grp, 3, turno, (at + 1) % 3];
      const row = buildRow(P, at + 1, S.kinds, null);
      const people = PP.slice(0, at + 1).concat([P], PP.slice(at + 1));
      const ng = g.slice(0, at + 1).concat([row], g.slice(at + 1));
      this.push({ people, g: ng, sel: [at + 1, 2] });
    };

    const sel = S.sel && S.sel[0] < nP ? S.sel : null, selCode = sel ? g[sel[0]][sel[1]] : '';
    const optStyle = (on) => 'display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 12px; cursor: pointer; font-family: inherit; font-size: 14px; border: 1px solid ' + (on ? '#FFFFFF' : 'rgba(255,255,255,.35)') + '; background: ' + (on ? '#FFFFFF' : 'transparent') + '; color: ' + (on ? '#0C1524' : '#FFFFFF');
    const brushStyle = (on, code) => {
      const c = CODE[code] || ['#FFFFFF', '#0C1524'];
      return 'min-width: 44px; height: 40px; padding: 0 10px; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 700; border: 2px solid ' + (on ? '#D20A64' : '#D8DCE3') + '; background: ' + (code ? c[0] : (on ? '#0C1524' : '#FFFFFF')) + '; color: ' + (code ? c[1] : (on ? '#FFFFFF' : '#0C1524')) + (on ? '; transform: translateY(-2px)' : '');
    };
    const segStyle = (on) => 'height: 42px; padding: 0 18px; border: 0; cursor: pointer; font-family: inherit; font-size: 14px; font-weight: ' + (on ? '700' : '400') + '; background: ' + (on ? '#0C1524' : '#FFFFFF') + '; color: ' + (on ? '#FFFFFF' : '#0C1524');
    const mode = S.brush ? 'brush' : sel ? 'cell' : S.day ? 'day' : 'hint';
    const nAlerts = alerts.length;
    const nLid = PP.filter((x) => x[2] === 'L').length;

    return {
      nPeople: nP,
      confirmEdit: !!S.confirmEdit, askEdit: () => this.setState({ confirmEdit: true }), cancelEdit: () => this.setState({ confirmEdit: false }),
      kpis: [
        { v: nP, l: 'Equipe total', s: nLid + ' liderança · ' + (nP - nLid) + ' equipe', cor: '#324673', vc: '#0C1524' },
        { v: inStore(minD), l: 'Menor equipe em um dia', s: WD[wdOf(minD)].toLowerCase() + ', ' + dm(minD), cor: '#6EAAC0', vc: '#0C1524' },
        { v: mediaSab, l: 'Média na loja aos sábados', s: 'dia de mais movimento', cor: '#FFCD28', vc: '#0C1524' },
        { v: nAlerts, l: 'Pontos de atenção', s: nAlerts ? 'veja abaixo da escala' : 'nenhuma regra quebrada', cor: nAlerts ? '#D20A64' : '#A6CE39', vc: nAlerts ? '#D20A64' : '#0C1524' },
      ],
      isMes: String(S.view === 'mes'), isSem: String(S.view !== 'mes'), isSemB: S.view !== 'mes',
      mesStyle: segStyle(S.view === 'mes'), semStyle: segStyle(S.view !== 'mes'),
      verMes: () => this.setState({ view: 'mes' }), verSem: () => this.setState({ view: 'sem' }),
      wkLabel: (() => { const a = Math.max(1, S.wk * 7 - 5), b = Math.min(ND, S.wk * 7 + 1); return a + ' a ' + b + ' de ' + MES; })(),
      wkPrev: () => this.setState({ wk: Math.max(0, S.wk - 1) }), wkNext: () => this.setState({ wk: Math.min(5, S.wk + 1) }),
      brushes: [[null, 'Selecionar', 'Clique na célula para ver as opções'], ['M', 'M', 'Manhã'], ['I', 'I', 'Intermediário'], ['N', 'N', 'Noite'], ['FG', 'FG', 'Folga variável'], ['FC', 'FC', 'Folga compensatória'], ['FE', 'FE', 'Feriado na folga fixa']]
        .map(([code, t, tip]) => ({ t, tip, on: String(S.brush === code), style: brushStyle(S.brush === code, code), pick: () => this.setState({ brush: code, sel: null, day: null }) })),
      undo: () => { const h = S.hist; if (!h.length) return; const last = h[h.length - 1]; this.setState({ g: last.g, people: last.people, kinds: last.kinds, hist: h.slice(0, -1), sel: null }); },
      noUndo: !S.hist.length, hasUndo: S.hist.length > 0, undoN: S.hist.length,
      undoStyle: 'display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border: 1px solid ' + (S.hist.length ? '#0C1524' : '#D8DCE3') + '; background: #FFFFFF; color: ' + (S.hist.length ? '#0C1524' : '#8A93A0') + '; font-size: 14px; font-weight: 600; cursor: pointer',
      inspBg: mode === 'hint' ? '#F4F5F7' : '#0C1524', inspFg: mode === 'hint' ? '#0C1524' : '#FFFFFF',
      modeHint: mode === 'hint', modeBrush: mode === 'brush', modeCell: mode === 'cell', modeDay: mode === 'day',
      brushName: S.brush ? S.brush + ' · ' + CODE[S.brush][2] : '',
      selName: sel ? PP[sel[0]][0] : '', selCode: sel ? (CODE[selCode] || [0, 0, selCode])[2] : '',
      selDay: sel ? WD[wdOf(sel[1])].toLowerCase() + ' ' + dm(sel[1]) : '',
      selNote: selCode === 'FF' ? 'A folga fixa não muda aqui: troque o dia na coluna Fixa.' : 'Mudou de ideia? Use Desfazer.',
      opts: selCode === 'FF' ? [] : [['M', 'Manhã'], ['I', 'Intermediário'], ['N', 'Noite'], ['FG', 'Folga variável'], ['FC', 'Compensatória'], ['FE', 'Feriado']].map(([t, d]) => ({
        t, d, style: optStyle(selCode === t), pick: () => { this.setCell(sel[0], sel[1], t); this.setState({ sel: null }); },
      })),
      selDayLong: S.day ? WD[wdOf(S.day)] + ', ' + S.day + ' de ' + MES : '',
      selDayName: S.day && S.kinds[S.day] && S.kinds[S.day][1] ? ' · ' + S.kinds[S.day][1] : '',
      dayOpts: Object.keys(KIND).map((k) => ({ t: KIND[k][0], style: optStyle(kindOf(S.day) === k), pick: () => {
        const d = S.day, name = S.kinds[d] ? S.kinds[d][1] : '';
        const kinds = Object.assign({}, S.kinds);
        if (k === 'normal' && !name) delete kinds[d]; else kinds[d] = [k, name];
        const ng = g.map((r, p) => { const row = Object.assign({}, r); if (k === 'fechada') row[d] = 'X'; else if (row[d] === 'X') row[d] = PP[p][4]; return row; });
        this.push({ kinds, g: ng, day: null });
      } })),
      span: days.length + 4,
      cols: days.map((d) => {
        if (d === null) return { n: '', wd: '', tip: '', pick: () => {}, style: 'display: block; width: 100%; height: 44px; border: 0; background: transparent' };
        const k = KIND[kindOf(d)], on = S.day === d, nm = S.kinds[d] && S.kinds[d][1];
        return {
          n: d, wd: wide ? WD[wdOf(d)] : WD1[wdOf(d)], tip: (nm ? nm + ' · ' : '') + k[0], temNome: !!nm || kindOf(d) !== 'normal', nome: nm || k[0], tipo: nm ? k[0] : '',
          pick: () => this.setState({ day: on ? null : d, sel: null, brush: null }),
          style: 'display: block; width: 100%; min-width: ' + (wide ? '96px' : '26px') + '; height: 44px; border: 0; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 700; background: ' + (k[1] || (wdOf(d) === 0 ? '#EEF0F3' : 'transparent')) + '; color: ' + k[2] + (on ? '; outline: 3px solid #D20A64; outline-offset: -3px' : ''),
        };
      }),
      rows,
      adds: [['V', 'Vendedor', 'M', 'Vendedor'], ['C', 'Operador de caixa', 'M', 'Caixa'], ['A', 'Auxiliar de loja', 'M', 'Auxiliar'], ['L', 'Subgerente', 'M', 'Liderança']]
        .map(([grp, role, t, label]) => ({ t: label, go: addPerson(grp, role, t) })),
      counts: days.map((d) => {
        if (d === null) return { v: '', style: '' };
        const v = kindOf(d) === 'fechada' ? '—' : inStore(d), isLow = v !== '—' && v < low;
        return { v, style: 'display: inline-block; min-width: 24px; padding: 2px 0; font-size: 13px; ' + (isLow ? 'background: #D20A64; color: #FFFFFF' : 'color: #0C1524') };
      }),
      offs: days.map((d) => ({ v: d === null ? '' : kindOf(d) === 'fechada' ? '—' : PP.filter((_, p) => OFF[g[p][d]]).length })),
      totals: days.map((d) => ({ v: d === null ? '' : nP })),
      hrsTitle: 'Horas na semana', hrsSub: wide ? 'semana ' + S.wk + ' · limite ' + LIM + 'h' : 'S1 · S2 · S3 · S4 (máx. ' + LIM + 'h)', hrsW: wide ? '70px' : '110px',
      alerts: alerts.slice(0, 8).map((a) => ({ tipo: a.tipo, txt: a.txt, go: () => this.setState({ sel: [a.p, a.d], day: null, brush: null, view: 'mes' }) })),
      noAlerts: !nAlerts, alertCor: nAlerts ? '#D20A64' : '#A6CE39',
      legend: [['M', 'Trabalha: M manhã, I intermediário, N noite'], ['FF', 'Folga fixa (mesmo dia toda semana)'], ['FG', 'Folga variável (domingo ou dia de menos movimento)'], ['FC', 'Folga compensatória (ex.: por trabalhar no feriado)'], ['FE', 'Feriado no dia da folga fixa'], ['X', 'Loja fechada']]
        .map(([c, d]) => ({ t: c === 'X' ? '' : c, d, style: 'font-style: normal; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 26px; font-size: 12px; font-weight: 700; background: ' + CODE[c][0] + '; color: ' + CODE[c][1] + '; border: 1px solid ' + (c === 'M' ? '#E3E5E9' : 'transparent') }))
        .concat([['#FBD9E7', 'Feriado nacional (horário de domingo)'], ['#FFF0B8', 'Data comemorativa (só para lembrar)'], ['#E6E1F5', 'Horário reduzido']]
          .map(([bg, d]) => ({ t: '', d, style: 'font-style: normal; display: inline-block; width: 34px; height: 26px; background: ' + bg }))),
      reset: () => this.push({ g: buildAll(PP, S.kinds), sel: null, day: null }),
      resetDays: () => { const kinds = Object.assign({}, DAYS0); this.push({ kinds, g: buildAll(PP, kinds), sel: null, day: null }); },
    };
  }
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'project', 'Escala.dc.html'), html);
console.log(html.length);

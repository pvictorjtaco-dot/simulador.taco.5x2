# Simulador de Escala 5x2 | Taco

Monta a escala mensal de folgas e turnos das lojas Taco (shopping e rua), seguindo a Portaria MTE nº 2.041/2026 e as regras da rede. Funciona só no navegador: nomes e escalas nunca saem do computador da loja.

**Link:** https://pvictorjtaco-dot.github.io/simulador-escala-taco/
Abrir no Chrome ou no Edge do computador.

**Versão:** 1.1 · 09/12/2026 (ver [CHANGELOG.md](CHANGELOG.md))

## Regras resumidas

- Semana de segunda a domingo.
- Dezembro/2026: 6x1 até o dia 15 (no máximo 6 dias seguidos) e 5x2 a partir do dia 16 (no máximo 5 dias seguidos).
- 2027: 5x2 o ano todo, com 2 folgas em cada semana e no máximo 6 dias seguidos de trabalho, mesmo de uma semana para a outra (OJ 410 do TST).
- Jornada semanal de 40 ou 42 horas, escolhida na tela. Quem passa do limite aparece nos pontos de atenção, com a linha em vermelho. A jornada não muda a escala automática.
- Folga fixa de segunda a sexta, o mesmo dia em todas as semanas; a 2ª folga é o domingo do revezamento ou um dia de menor movimento, seguindo o % de cada dia.
- Shopping: sábado sem folga e 1 domingo de folga a cada 3 semanas. Loja de rua: domingo fechado conta como folga (FD).
- Gerente e subgerente nunca folgam no mesmo dia. Ninguém tem 3 dias de descanso seguidos.
- Janela de pico: cada pessoa folga exatamente 1 dia da janela (padrão de dezembro: 18 a 23).

**Toda mudança de regra exige validação do RH e do jurídico antes da publicação.**

## Versão 2027 (em desenvolvimento)

Pasta `2027/`: simulador novo, feito a partir do design aprovado (pasta `design-canvas/`). Telas em etapas (loja, equipe, turnos, folgas, escala), semana de segunda a domingo, feriados nacionais e regionais com folga compensatória (FC), horas por semana e Excel com a aba do mês e uma aba por semana. Usa o mesmo motor de escala da v1.1, com os ajustes de 2027.

- Fonte: `2027/src/` (estilo, motor, Excel e telas). Depois de mudar, rode `node 2027/build.cjs` para gerar `2027/index.html`.
- Ainda não é a versão das lojas: precisa da validação do RH e do jurídico antes de substituir a v1.1.

## Como atualizar

1. Alterar só o que foi aprovado em `index.html`.
2. Atualizar o rótulo de versão no topo da página e o `CHANGELOG.md`.
3. Rodar os testes, incluindo a regressão contra a versão anterior:
   ```
   cd tests
   npm install
   node regras.mjs
   node funcoes.mjs
   ```
   Os testes usam o Microsoft Edge instalado no computador. A regressão compara com a versão anterior guardada em `original/` (fora do repositório).
4. Commit, tag da versão (`git tag vX.Y`) e push. O GitHub Pages publica sozinho.
5. Rodar os testes de novo contra a URL publicada: `node regras.mjs <url>` e `node funcoes.mjs <url>`.

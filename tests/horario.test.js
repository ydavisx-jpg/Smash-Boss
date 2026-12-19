// Testes do horário: node tests/horario.test.js
const assert = require('assert');
const H = require('../js/horario.js');

const horario = {
  0: ['18:00', '24:00'], 1: ['18:00', '24:00'], 2: ['18:00', '24:00'], 3: null,
  4: ['18:00', '24:00'], 5: ['18:00', '24:00'], 6: ['18:00', '24:00'],
};
// Horário de São Paulo (UTC-3, sem horário de verão desde 2019) -> Date
const sp = (iso) => new Date(iso + '-03:00');

const casos = [
  // [quando em SP, aberto?, texto]
  ['2026-12-15T17:59', false, 'Fechado · abre hoje às 18h'], // terça 17:59
  ['2026-12-15T18:00', true, 'Aberto agora · até meia-noite'], // terça 18:00
  ['2026-12-15T23:59', true, 'Aberto agora · até meia-noite'], // terça 23:59
  ['2026-12-16T00:00', false, 'Fechado hoje · abre quinta às 18h'], // quarta 00:00
  ['2026-12-16T12:00', false, 'Fechado hoje · abre quinta às 18h'], // quarta meio-dia
  ['2026-12-16T17:59', false, 'Fechado hoje · abre quinta às 18h'], // quarta 17:59
  ['2026-12-16T18:00', false, 'Fechado hoje · abre quinta às 18h'], // quarta 18:00
  ['2026-12-16T23:59', false, 'Fechado hoje · abre quinta às 18h'], // quarta 23:59
  ['2026-12-17T00:00', false, 'Fechado · abre hoje às 18h'], // quinta 00:00
  ['2026-12-17T18:00', true, 'Aberto agora · até meia-noite'], // quinta 18:00
  ['2026-12-19T23:59', true, 'Aberto agora · até meia-noite'], // sábado 23:59
  ['2026-12-20T00:00', false, 'Fechado · abre hoje às 18h'], // domingo 00:00
];

let ok = 0;
for (const [quando, aberto, texto] of casos) {
  const r = H.status(horario, sp(quando));
  assert.strictEqual(r.aberto, aberto, `${quando}: aberto=${r.aberto}`);
  assert.strictEqual(r.texto, texto, `${quando}: "${r.texto}"`);
  ok++;
}

// O resultado não depende do fuso do visitante: o mesmo instante dá o mesmo texto.
const instante = sp('2026-12-15T18:30');
assert.strictEqual(H.status(horario, instante).texto, 'Aberto agora · até meia-noite');

assert.strictEqual(H.resumo(horario), '18h à meia-noite · fechado às quartas');
assert.strictEqual(H.tabela(horario)[2].texto, 'Fechado'); // quarta
assert.strictEqual(H.tabela(horario)[0].texto, '18h à meia-noite');

console.log(`ok: ${ok} casos de status + resumo + tabela`);

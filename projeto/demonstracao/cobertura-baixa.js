'use strict';
// Teste valido, mas insuficiente: o servidor inteiro permanece sem exercicio.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { conflito } = require('../src/horarios');
test('sobreposicao', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 9, fim: 11 }), true);
});

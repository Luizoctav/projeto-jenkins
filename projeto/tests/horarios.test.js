'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { conflito } = require('../src/horarios');
const { createServer } = require('../src/server');

test('horários sobrepostos conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 9, fim: 11 }), true);
});

inclusão de código aleatório no meio do projeto.


test('horários separados não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 11, fim: 12 }), false);
});

test('horários adjacentes não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 1, inicio: 10, fim: 12 }), false);
});

test('dias distintos não conflitam', () => {
  assert.equal(conflito({ dia: 1, inicio: 8, fim: 10 }, { dia: 2, inicio: 8, fim: 10 }), false);
});

test('endpoint /health responde 200 ok', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

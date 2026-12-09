'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

test('pagina e API: valores padrao, sobreposicao e dias distintos', async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Gestão de Horários/);
    const defaults = await (await fetch(`${base}/api/conflito`)).json();
    assert.deepEqual(defaults.a, { dia: 1, inicio: 8, fim: 10 });
    assert.deepEqual(defaults.b, { dia: 1, inicio: 10, fim: 12 });
    assert.equal(defaults.conflito, false);
    const overlap = await (await fetch(`${base}/api/conflito?diaA=1&inicioA=8&fimA=10&diaB=1&inicioB=9&fimB=11`)).json();
    assert.equal(overlap.conflito, true);
    const distinct = await (await fetch(`${base}/api/conflito?diaA=1&inicioA=8&fimA=10&diaB=2&inicioB=9&fimB=11`)).json();
    assert.equal(distinct.conflito, false);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

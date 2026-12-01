const {test} = require('node:test');
const assert = require('node:assert/strict');
const {conflito} = require('../src/horarios');
test('horarios sobrepostos', () => assert.equal(conflito({dia:1,inicio:8,fim:10},{dia:1,inicio:9,fim:11}),true));
test('horarios separados', () => assert.equal(conflito({dia:1,inicio:8,fim:10},{dia:1,inicio:11,fim:12}),false));

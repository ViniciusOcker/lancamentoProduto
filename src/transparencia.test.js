import { test, expect } from 'vitest';
import { normalizarTransparencia, calcularOpacidade } from './transparencia';

const lancamento = new Date('2029-12-31T00:00:00Z');

test('default mode uses legacy porcetagem as opacity or defaults to 0', () => {
  let config = normalizarTransparencia({ porcetagem: 80 }, lancamento);
  expect(config.modo).toBe('default');
  expect(calcularOpacidade(config, lancamento, Date.now())).toBeCloseTo(0.8);

  config = normalizarTransparencia({}, lancamento);
  expect(calcularOpacidade(config, lancamento, Date.now())).toBe(0);

  config = normalizarTransparencia(
    { porcetagem: 'invalid', transparencia: { modo: 'default' } },
    lancamento
  );
  expect(config.modo).toBe('default');
  expect(calcularOpacidade(config, lancamento, Date.now())).toBe(0);
});

test('fixed mode converts transparency percent to opacity and clamps it', () => {
  let config = normalizarTransparencia(
    { transparencia: { modo: 'fixed', valor: 25 } },
    lancamento
  );
  expect(config).toEqual({ modo: 'fixed', transparencia: 25 });
  expect(calcularOpacidade(config, lancamento, Date.now())).toBeCloseTo(0.75);

  config = normalizarTransparencia(
    { transparencia: { modo: 'fixed', valor: 150 } },
    lancamento
  );
  expect(calcularOpacidade(config, lancamento, Date.now())).toBe(0);

  config = normalizarTransparencia(
    { transparencia: { modo: 'fixed', valor: -20 } },
    lancamento
  );
  expect(calcularOpacidade(config, lancamento, Date.now())).toBe(1);
});

test('fixed mode without a valid value falls back to default mode', () => {
  const config = normalizarTransparencia(
    {
      porcetagem: 40,
      transparencia: { modo: 'fixed', valor: 'not-a-number' },
    },
    lancamento
  );
  expect(config.modo).toBe('default');
  expect(calcularOpacidade(config, lancamento, Date.now())).toBeCloseTo(0.4);
});

test('timed mode holds start before inicio, interpolates linearly, and holds end after launch', () => {
  const config = normalizarTransparencia(
    {
      transparencia: {
        modo: 'timed',
        inicio: '2029-12-01T00:00:00Z',
        porcentagemInicio: 100,
        porcentagemFim: 0,
      },
    },
    lancamento
  );
  expect(config.modo).toBe('timed');

  // 100% transparency => opacity 0
  expect(
    calcularOpacidade(config, lancamento, new Date('2029-11-15T00:00:00Z').getTime())
  ).toBe(0);
  // Midpoint between Dec 1 and Dec 31 => 50% transparency => opacity 0.5
  expect(
    calcularOpacidade(config, lancamento, new Date('2029-12-16T00:00:00Z').getTime())
  ).toBeCloseTo(0.5);
  // At launch and after => 0% transparency => opacity 1
  expect(
    calcularOpacidade(config, lancamento, new Date('2029-12-31T00:00:00Z').getTime())
  ).toBe(1);
  expect(
    calcularOpacidade(config, lancamento, new Date('2030-01-05T00:00:00Z').getTime())
  ).toBe(1);
});

test('timed mode clamps percentage values to 0..100', () => {
  const config = normalizarTransparencia(
    {
      transparencia: {
        modo: 'timed',
        inicio: '2029-12-01T00:00:00Z',
        porcentagemInicio: 150,
        porcentagemFim: -20,
      },
    },
    lancamento
  );
  expect(config.porcentagemInicio).toBe(100);
  expect(config.porcentagemFim).toBe(0);
  expect(
    calcularOpacidade(config, lancamento, new Date('2029-11-15T00:00:00Z').getTime())
  ).toBe(0);
  expect(
    calcularOpacidade(config, lancamento, new Date('2030-01-05T00:00:00Z').getTime())
  ).toBe(1);
});

test.each([
  ['unparseable start date', { modo: 'timed', inicio: 'bad-date', porcentagemInicio: 100, porcentagemFim: 0 }],
  ['missing end percentage', { modo: 'timed', inicio: '2029-12-01T00:00:00Z', porcentagemInicio: 100 }],
  ['non-numeric start percentage', { modo: 'timed', inicio: '2029-12-01T00:00:00Z', porcentagemInicio: 'abc', porcentagemFim: 0 }],
  ['start at or after launch', { modo: 'timed', inicio: '2029-12-31T00:00:00Z', porcentagemInicio: 100, porcentagemFim: 0 }],
  ['unknown mode', { modo: 'unknown' }],
])('invalid timed config (%s) falls back safely to default mode', (_label, transparencia) => {
  const config = normalizarTransparencia(
    { porcetagem: 40, transparencia },
    lancamento
  );
  expect(config.modo).toBe('default');
  expect(calcularOpacidade(config, lancamento, Date.now())).toBeCloseTo(0.4);
});

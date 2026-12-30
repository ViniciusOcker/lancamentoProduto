import { render, cleanup } from '@testing-library/react';
import { afterEach, test, expect } from 'vitest';
import Time from './Time';

afterEach(cleanup);

const time = (hora, minuto, segundo) => ({ hora, minuto, segundo });

test('hides the leading zero of seconds while preserving its slot', () => {
  const { container } = render(
    <Time time={time(0, 0, 8)} tamanho={6} temDia={false} />
  );
  const slots = container.querySelectorAll('.digito');
  expect(slots).toHaveLength(2);
  expect(slots[0]).toHaveTextContent('0');
  expect(slots[0]).toHaveStyle({ visibility: 'hidden' });
  expect(slots[1]).toHaveTextContent('8');
  expect(slots[1]).toHaveStyle({ visibility: 'visible' });
});

test('hides the leading zero of the first visible time group only', () => {
  const { container } = render(
    <Time time={time(0, 5, 8)} tamanho={6} temDia={false} />
  );
  const slots = container.querySelectorAll('.digito');
  expect(slots).toHaveLength(4);
  expect(Array.from(slots).map(slot => slot.textContent)).toEqual(['0', '5', '0', '8']);
  expect(slots[0]).toHaveStyle({ visibility: 'hidden' });
  expect(slots[1]).toHaveStyle({ visibility: 'visible' });
  expect(slots[2]).toHaveStyle({ visibility: 'visible' });
  expect(slots[3]).toHaveStyle({ visibility: 'visible' });
  expect(container.querySelectorAll('.doisPontos')).toHaveLength(1);
});

test('keeps padded time groups when days are displayed', () => {
  const { container } = render(
    <Time time={time(0, 0, 8)} tamanho={4} temDia={true} />
  );
  const slots = container.querySelectorAll('.digito');
  expect(slots).toHaveLength(6);
  expect(Array.from(slots).map(slot => slot.textContent)).toEqual(['0', '0', '0', '0', '0', '8']);
  slots.forEach(slot => {
    expect(slot).toHaveStyle({ visibility: 'visible' });
  });
  expect(container.querySelectorAll('.doisPontos')).toHaveLength(2);
});

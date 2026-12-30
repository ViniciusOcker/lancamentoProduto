import { render, cleanup } from '@testing-library/react';
import { afterEach, test, expect } from 'vitest';
import Dia from './Dia';

afterEach(cleanup);

test('hides leading zeros in the day counter while keeping their slots', () => {
  const { container } = render(<Dia dia={1} />);
  const slots = container.querySelectorAll('.digito');
  expect(slots).toHaveLength(3);
  expect(slots[0]).toHaveTextContent('0');
  expect(slots[0]).toHaveStyle({ visibility: 'hidden' });
  expect(slots[1]).toHaveTextContent('0');
  expect(slots[1]).toHaveStyle({ visibility: 'hidden' });
  expect(slots[2]).toHaveTextContent('1');
  expect(slots[2]).toHaveStyle({ visibility: 'visible' });
});

test('hides only the leading zero for two-digit day counts', () => {
  const { container } = render(<Dia dia={12} />);
  const slots = container.querySelectorAll('.digito');
  expect(slots).toHaveLength(3);
  expect(slots[0]).toHaveStyle({ visibility: 'hidden' });
  expect(slots[1]).toHaveTextContent('1');
  expect(slots[1]).toHaveStyle({ visibility: 'visible' });
  expect(slots[2]).toHaveTextContent('2');
  expect(slots[2]).toHaveStyle({ visibility: 'visible' });
});

test('shows all three digits for day counts of 100 or more', () => {
  const { container } = render(<Dia dia={123} />);
  const slots = container.querySelectorAll('.digito');
  expect(Array.from(slots).map(slot => slot.textContent)).toEqual(['1', '2', '3']);
  slots.forEach(slot => {
    expect(slot).toHaveStyle({ visibility: 'visible' });
  });
});

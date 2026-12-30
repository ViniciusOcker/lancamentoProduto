import { render, cleanup } from '@testing-library/react';
import { afterEach, test, expect } from 'vitest';
import Digito from './Digito';

afterEach(cleanup);

test('renders outgoing and incoming digits overlapping during a change', () => {
  const { container, rerender } = render(<Digito number={7} tamanho={4} />);
  expect(container.querySelectorAll('.digito-camada')).toHaveLength(1);
  expect(container.querySelector('.digito')).toHaveTextContent('7');

  rerender(<Digito number={6} tamanho={4} />);

  const outgoing = container.querySelector('.digito-saida');
  const incoming = container.querySelector('.digito-entrada');
  expect(outgoing).toHaveTextContent('7');
  expect(incoming).toHaveTextContent('6');
  expect(outgoing.parentElement).toBe(incoming.parentElement);
  expect(container.querySelectorAll('.digito-camada')).toHaveLength(2);
  expect(container.querySelector('.digito')).toContainElement(outgoing);
  expect(container.querySelector('.digito')).toContainElement(incoming);
});

test('keeps a hidden digit slot in the layout', () => {
  const { container } = render(<Digito number={0} tamanho={6} oculto />);
  const slot = container.querySelector('.digito');
  expect(slot).toBeInTheDocument();
  expect(slot).toHaveTextContent('0');
  expect(slot).toHaveStyle({ visibility: 'hidden' });
});

test('shows a normal digit slot when not hidden', () => {
  const { container } = render(<Digito number={5} tamanho={4} />);
  const slot = container.querySelector('.digito');
  expect(slot).toHaveTextContent('5');
  expect(slot).toHaveStyle({ visibility: 'visible' });
});

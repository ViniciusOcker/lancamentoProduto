import { render, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, test, expect, vi } from 'vitest';
import ImagemFundo from './ImagemFundo';

afterEach(cleanup);

test('renders an optional background image with clamped opacity', () => {
  const { container, rerender } = render(
    <ImagemFundo opacidade={0.7} imagem="/fundo.jpg" />
  );
  const img = container.querySelector('img');
  expect(img).toBeInTheDocument();
  expect(img).toHaveAttribute('src', '/fundo.jpg');
  expect(container.querySelector('.ImagemFundo')).toHaveStyle({ opacity: '0.7' });

  rerender(<ImagemFundo opacidade={2} imagem="/fundo.jpg" />);
  expect(container.querySelector('.ImagemFundo')).toHaveStyle({ opacity: '1' });
});

test('renders nothing when no background image is provided', () => {
  const { container } = render(<ImagemFundo opacidade={0.5} />);
  expect(container.querySelector('.ImagemFundo')).not.toBeInTheDocument();
  expect(container.querySelector('img')).not.toBeInTheDocument();
});

test('falls back cleanly when the background image fails to load', () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { container } = render(
    <ImagemFundo opacidade={0.5} imagem="/missing.jpg" />
  );
  const img = container.querySelector('img');
  expect(img).toBeInTheDocument();

  fireEvent.error(img);

  expect(container.querySelector('.ImagemFundo')).not.toBeInTheDocument();
  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(errorSpy).not.toHaveBeenCalled();
  errorSpy.mockRestore();
});

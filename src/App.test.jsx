import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { afterEach, vi, test, expect } from 'vitest';
import App from './App';

// App starts a 1s setInterval on mount; capture the ids so we can tear them
// down between tests and let the runner exit cleanly. App also clears the
// interval itself on unmount.
const realSetInterval = globalThis.setInterval;
let intervalIds = [];
vi.stubGlobal('setInterval', (...args) => {
  const id = realSetInterval(...args);
  intervalIds.push(id);
  return id;
});

afterEach(() => {
  intervalIds.forEach(clearInterval);
  intervalIds = [];
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const mockFetchConf = conf => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(conf),
    }))
  );
};

const getBackgroundOpacity = async (conf) => {
  mockFetchConf(conf);
  const { container, unmount } = render(<App />);
  await waitFor(() => {
    expect(container.querySelector('.ImagemFundo')).toBeInTheDocument();
  });
  const opacity = container.querySelector('.ImagemFundo').style.opacity;
  unmount();
  return opacity;
};

test('shows the waiting state before /conf.json resolves', () => {
  // fetch never resolves -> App keeps its initial state (lancamento: null, emBreve: false)
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  render(<App />);
  expect(screen.getByText(/Aguarde/i)).toBeInTheDocument();
});

test('shows "Em breve" when conf.json sets emBreve', async () => {
  mockFetchConf({
    lancamento: '2030-01-01T00:00:00',
    porcetagem: 0,
    emBreve: true,
  });
  render(<App />);
  expect(await screen.findByText(/Em breve/i)).toBeInTheDocument();
});

test('renders the countdown when conf.json sets a future launch date', async () => {
  mockFetchConf({
    lancamento: new Date(Date.now() + 86400000).toISOString(), // +1 day
    porcetagem: 50,
    emBreve: false,
  });
  render(<App />);
  // Once the launch date is known the "Aguarde" placeholder is replaced by the timer
  // The timer values only update on the App's 1s interval tick, so allow >1s
  await waitFor(
    () => {
      expect(screen.queryByText(/Aguarde/i)).not.toBeInTheDocument();
    },
    { timeout: 3000 }
  );
});

test('shows the fallback UI when /conf.json returns 404', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({
      ok: false,
      status: 404,
      json: () => Promise.resolve({}),
    }))
  );
  render(<App />);
  expect(
    await screen.findByText(/Não foi possível carregar as configurações/i)
  ).toBeInTheDocument();
});

test('shows the fallback UI when fetching /conf.json fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network error'))));
  render(<App />);
  expect(
    await screen.findByText(/Não foi possível carregar as configurações/i)
  ).toBeInTheDocument();
});

test('shows the fallback UI when /conf.json contains malformed JSON', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.reject(new SyntaxError('Unexpected token in JSON')),
    }))
  );
  render(<App />);
  expect(
    await screen.findByText(/Não foi possível carregar as configurações/i)
  ).toBeInTheDocument();
});

test('shows the fallback UI when /conf.json is incomplete or has an invalid date', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mockFetchConf({ porcetagem: 50, emBreve: false });
  const { unmount } = render(<App />);
  expect(
    await screen.findByText(/Não foi possível carregar as configurações/i)
  ).toBeInTheDocument();
  unmount();

  mockFetchConf({ lancamento: 'not-a-date', porcetagem: 50, emBreve: false });
  render(<App />);
  expect(
    await screen.findByText(/Não foi possível carregar as configurações/i)
  ).toBeInTheDocument();
});

test('falls back to the solid dark background when no background image is provided', async () => {
  mockFetchConf({
    lancamento: new Date(Date.now() + 86400000).toISOString(),
    porcetagem: 'invalid',
  });
  const { container } = render(<App />);
  await waitFor(
    () => {
      expect(screen.queryByText(/Aguarde/i)).not.toBeInTheDocument();
    },
    { timeout: 3000 }
  );
  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(container.querySelector('.ImagemFundo')).not.toBeInTheDocument();
  expect(container.innerHTML).not.toContain('page.jpg');
});

test('uses the default transparency mode with legacy porcetagem opacity', async () => {
  const futuro = new Date(Date.now() + 86400000).toISOString();
  expect(
    await getBackgroundOpacity({
      lancamento: futuro,
      porcetagem: 80,
      emBreve: false,
      transparencia: { modo: 'default' },
      imagem: '/fundo.jpg',
    })
  ).toBe('0.8');
  expect(
    await getBackgroundOpacity({
      lancamento: futuro,
      emBreve: false,
      imagem: '/fundo.jpg',
    })
  ).toBe('0');
});

test('applies a constant clamped opacity in fixed transparency mode', async () => {
  const futuro = new Date(Date.now() + 86400000).toISOString();
  expect(
    await getBackgroundOpacity({
      lancamento: futuro,
      transparencia: { modo: 'fixed', valor: 25 },
      imagem: '/fundo.jpg',
    })
  ).toBe('0.75');
  expect(
    await getBackgroundOpacity({
      lancamento: futuro,
      transparencia: { modo: 'fixed', valor: 150 },
      imagem: '/fundo.jpg',
    })
  ).toBe('0');
  expect(
    await getBackgroundOpacity({
      lancamento: futuro,
      transparencia: { modo: 'fixed', valor: -20 },
      imagem: '/fundo.jpg',
    })
  ).toBe('1');
});

test('ramps opacity in timed mode before start, at midpoint, and after launch', async () => {
  const conf = {
    lancamento: '2029-12-31T00:00:00Z',
    emBreve: false,
    imagem: '/fundo.jpg',
    transparencia: {
      modo: 'timed',
      inicio: '2029-12-01T00:00:00Z',
      porcentagemInicio: 100,
      porcentagemFim: 0,
    },
  };
  const dateSpy = vi.spyOn(Date, 'now');

  const opacityAt = async (iso) => {
    dateSpy.mockReturnValue(new Date(iso).getTime());
    return getBackgroundOpacity(conf);
  };

  expect(await opacityAt('2029-11-15T00:00:00Z')).toBe('0');
  expect(await opacityAt('2029-12-16T00:00:00Z')).toBe('0.5');
  expect(await opacityAt('2030-01-05T00:00:00Z')).toBe('1');
});

test('falls back to default mode when timed transparency config is invalid', async () => {
  const futuro = new Date(Date.now() + 86400000).toISOString();
  const base = {
    lancamento: futuro,
    porcetagem: 60,
    emBreve: false,
    imagem: '/fundo.jpg',
  };

  expect(
    await getBackgroundOpacity({
      ...base,
      transparencia: {
        modo: 'timed',
        inicio: 'invalid-date',
        porcentagemInicio: 100,
        porcentagemFim: 0,
      },
    })
  ).toBe('0.6');
  expect(
    await getBackgroundOpacity({
      ...base,
      transparencia: {
        modo: 'timed',
        inicio: new Date(Date.now() + 1000).toISOString(),
        porcentagemInicio: 100,
      },
    })
  ).toBe('0.6');
  expect(
    await getBackgroundOpacity({
      ...base,
      transparencia: {
        modo: 'timed',
        inicio: futuro,
        porcentagemInicio: 100,
        porcentagemFim: 0,
      },
    })
  ).toBe('0.6');
});

test('clears its countdown interval on unmount', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
  const { unmount } = render(<App />);
  unmount();
  expect(clearIntervalSpy).toHaveBeenCalled();
});

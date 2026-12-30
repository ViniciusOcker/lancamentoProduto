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

test('defaults optional numeric values without breaking the countdown', async () => {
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
  const background = container.querySelector('div[style*="page.jpg"]');
  expect(background).toBeInTheDocument();
  expect(background.style.opacity).toBe('0');
});

test('clears its countdown interval on unmount', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
  const { unmount } = render(<App />);
  unmount();
  expect(clearIntervalSpy).toHaveBeenCalled();
});

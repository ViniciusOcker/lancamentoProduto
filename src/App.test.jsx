import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { afterEach, vi, test, expect } from 'vitest';
import App from './App';

// App starts a 1s setInterval on mount that is never cleared; capture the ids
// so we can tear them down between tests and let the runner exit cleanly.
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
});

const mockFetchConf = conf => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ json: () => Promise.resolve(conf) }))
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

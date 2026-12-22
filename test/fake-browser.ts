/**
 * A browser for the panel's router in Node (SC-2026-043): the address, the history with its steps and their state,
 * Back and Forward with their `popstate`, and the window's events. The tests load the router once; after installing
 * this, they call its `startFromHistory()`, as loading the panel would.
 */

interface Step {
  state: unknown;
  url: string;
}

export interface FakeBrowser {
  /** What the address bar shows: the path, the query and what follows `#`. */
  address(): string;
  /** How many steps the history holds. */
  steps(): number;
  /** The state of the step on screen. */
  state(): unknown;
  /** Every move through the history, by Back, Forward or `go`, in steps: -1 is one back. */
  moves(): number[];
  back(): void;
  forward(): void;
  /** Puts back the globals the test replaced. */
  restore(): void;
}

const GLOBALS = ['location', 'history', 'addEventListener', 'removeEventListener'] as const;

/** What a test needs of the panel's router. */
export interface PanelRouter {
  startFromHistory(): void;
  currentPath(): string;
}

/**
 * Where a link of the panel goes: the page its click opens in a fresh tab (Enter on a link is a click), or undefined
 * when it does not go anywhere by itself.
 */
export function destinationOf(router: PanelRouter, link: { props: Record<string, unknown> } | undefined): string | undefined {
  const onClick = link?.props['onClick'];
  if (typeof onClick !== 'function') return undefined;
  const browser = installBrowser();
  try {
    router.startFromHistory();
    onClick({ button: 0, defaultPrevented: false, preventDefault: () => undefined });
    return router.currentPath();
  } finally {
    browser.restore();
  }
}

/** Installs a browser that opened `start` (an address of the panel, maybe with a `#`) in a new tab. */
export function installBrowser(start = '/admin/'): FakeBrowser {
  const scope = globalThis as Record<string, unknown>;
  const saved = Object.fromEntries(GLOBALS.map((name) => [name, scope[name]]));
  const events = new EventTarget();
  const entries: Step[] = [{ state: null, url: new URL(start, 'https://kb.test').href }];
  let index = 0;
  const moved: number[] = [];
  const here = () => new URL(entries[index]?.url ?? 'https://kb.test/');
  const write = (state: unknown, address: string | URL | null | undefined) => ({
    state: structuredClone(state),
    url: address === undefined || address === null ? here().href : new URL(address, here()).href,
  });
  const move = (by: number) => {
    moved.push(by);
    const next = index + by;
    if (next < 0 || next >= entries.length) return;
    index = next;
    events.dispatchEvent(Object.assign(new Event('popstate'), { state: structuredClone(entries[index]?.state) }));
  };

  Object.assign(scope, {
    location: {
      get pathname() {
        return here().pathname;
      },
      get search() {
        return here().search;
      },
      get hash() {
        return here().hash;
      },
      get hostname() {
        return here().hostname;
      },
    },
    history: {
      get state() {
        return structuredClone(entries[index]?.state);
      },
      get length() {
        return entries.length;
      },
      pushState(state: unknown, _title: string, address?: string | URL | null) {
        entries.splice(index + 1, entries.length, write(state, address));
        index = entries.length - 1;
      },
      replaceState(state: unknown, _title: string, address?: string | URL | null) {
        entries[index] = write(state, address);
      },
      back: () => move(-1),
      forward: () => move(1),
      go: (delta: number) => move(delta),
    },
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  });

  return {
    address: () => {
      const url = here();
      return `${url.pathname}${url.search}${url.hash}`;
    },
    steps: () => entries.length,
    state: () => structuredClone(entries[index]?.state),
    moves: () => [...moved],
    back: () => move(-1),
    forward: () => move(1),
    restore: () => {
      for (const name of GLOBALS) {
        if (saved[name] === undefined) delete scope[name];
        else scope[name] = saved[name];
      }
    },
  };
}

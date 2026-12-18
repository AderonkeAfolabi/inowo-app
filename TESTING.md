# Testing

This project uses [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for unit and component tests.

## Running tests

```bash
# Run all tests once
npm test

# Run a single test file
npx vitest run app/components/wallet/ConnectButton.test.tsx

# Run in watch mode during development
npx vitest
```

## File placement and naming

Tests are co-located with the modules or components they test:

- Pure utility tests use `.test.ts` (e.g. `app/lib/format.test.ts`, `app/activity/groupFeedByDay.test.ts`).
- React component tests use `.test.tsx` (e.g. `app/components/wallet/ConnectButton.test.tsx`, `app/components/wallet/EventActions.test.tsx`).

## Component testing conventions

### 1. Opt into `jsdom` per file

There is no global `jsdom` setting in a Vitest config file. Pure logic tests run in the default Node environment, while component test files must declare the `jsdom` environment on line 1:

```tsx
// @vitest-environment jsdom
```

### 2. Clean up the DOM between tests

Import `cleanup` from `@testing-library/react` and register it with `afterEach` so rendered trees do not leak across test cases:

```tsx
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);
```

### 3. Use Vitest's built-in matchers

This repo does not install `@testing-library/jest-dom`. Assert element presence and absence using standard Vitest matchers with React Testing Library queries:

```tsx
expect(screen.getByRole("button", { name: "Connect wallet" })).toBeTruthy();
expect(screen.queryByRole("button", { name: "Connect wallet" })).toBeNull();
```

### 4. Mock wallet, transaction, and contract dependencies

Components under `app/components/wallet/` depend on Freighter/wallet context, transaction state, and Soroban contract helpers. Mock those modules at the top of the test file instead of hitting a browser extension or network:

- **Wallet state (`./WalletProvider`):** Use `vi.hoisted` for mutable state when different tests in the same file need connected vs. disconnected states:

```tsx
const wallet = vi.hoisted(() => ({ address: null as string | null }));

vi.mock("./WalletProvider", () => ({
  useWallet: () => ({
    address: wallet.address,
    connecting: false,
    error: null,
    connect: vi.fn(),
    disconnect: vi.fn(),
  }),
}));
```

- **Transaction hook (`./useTransaction`):** Stub `useTransaction` and `TxOutcome` when testing surrounding UI states without submitting transactions:

```tsx
vi.mock("./useTransaction", () => ({
  useTransaction: () => ({ busy: false, outcome: null, run: vi.fn() }),
  TxOutcome: () => null,
}));
```

- **Contract client (`../../lib/contract`):** Stub `inowo` and helper exports (such as `parseUsdc`) when the component imports them directly:

```tsx
vi.mock("../../lib/contract", () => ({
  inowo: {},
  parseUsdc: () => null,
}));
```

## Existing test suites

- `app/lib/format.test.ts` — formatting and utility helpers
- `app/activity/groupFeedByDay.test.ts` — activity feed day grouping
- `app/components/wallet/ConnectButton.test.tsx` — wallet connect/disconnect button states
- `app/components/wallet/EventActions.test.tsx` — event action banners and states
- `app/components/wallet/MyTickets.test.tsx` — user ticket list states
- `app/components/wallet/OrganizerPanel.test.tsx` — organizer controls and units

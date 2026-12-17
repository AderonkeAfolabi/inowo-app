# ADR 0001: No server-side database of our own

- Status: Accepted
- Date: 2026-12-17

## Context

Inowo exists to make event financing auditable. Every sponsorship, ticket
sale, payout, and refund is recorded on the Stellar contract, and the public
read API (`inowo-api`) exposes that state as JSON.

The web app renders event pages, organizer track records, the activity feed,
and platform stats. All of that data already has a canonical source: the
contract state indexed and served by the API.

## Decision

This app does not own a server-side database. Every server-rendered value is
read live from `inowo-api`, and nothing is cached or persisted by the app
itself. Client-side `localStorage` is used only for UI preferences (currently
the analytics consent choice), never for financial or contract data.

The `fetch` calls use `cache: "no-store"` because contract state changes with
every transaction; a stale page would be misleading.

## Consequences

Positive:

- There is no second source of truth that can drift from the contract.
- Nothing in this app can be queried or altered in a way that hides on-chain
  activity; what the API says is what the user sees.
- No database to provision, migrate, back up, or secure.
- New contract features become visible as soon as the API exposes them.

Negative:

- Page renders depend on API availability. If the API is down, data pages
  cannot show their content (the `/status` page makes that state visible).
- Repeated reads cost RPC work; the API owns its own cache for this reason.
- We cannot add app-only fields (drafts, user profiles, private notes)
  without revisiting this decision.

## Alternatives considered

- **Add a local cache/database of API responses.** Rejected: it creates a
  second source of truth and reintroduces staleness for no user-visible gain
  while the API already caches RPC reads.
- **Write app state (comments, tags) to a local database.** Rejected for now:
  it would be off-chain and therefore outside the transparency guarantee.
  If the product ever needs app-only data, revisit with a new ADR that keeps
  contract-derived data strictly read-through.

## Compliance

When adding a page that needs data, add a typed method to `app/lib/api.ts`
rather than introducing local persistence. Prefer server-side reads with
`cache: "no-store"` so values stay live.

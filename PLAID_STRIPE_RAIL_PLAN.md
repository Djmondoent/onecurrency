# Fund Your Bitcoin Wallet — Plaid + Stripe Rail: Build & Risk Plan

Status: PLANNED — not live. No Plaid or Stripe code, SDK, or keys exist in this
project yet. This document is the blueprint we code from the day Plaid approves
production access and issues API keys, and the reference for Plaid's risk
assessment. Owner: DJ Billions Holdings · OneCurrency (onecurrency.net).
Drafted December 11, 2026.

MODEL DECISION (owner, December 11, 2026): Option A — provider onramp.
Stripe is the seller and merchant of record; OneCurrency never holds
Bitcoin inventory, never sells its own Bitcoin, and never touches user
funds. The principal/inventory model (OneCurrency selling its own BTC
at a spread) was considered and set aside: it would make OneCurrency a
regulated money transmitter / virtual currency business with its own
KYC/AML program and inventory and payment-reversal risk. Revenue share:
whether Stripe offers platforms any revenue share or partner economics
on onramp volume was asked of Axis Delara (Plaid) on December 11, 2026;
answer pending.

## 1. What this feature is

A "Fund Your Bitcoin Wallet" button in the Buy Bitcoin screen. The user links a
US bank account through Plaid, completes identity verification and the purchase
through Stripe (Crypto Onramp), and the purchased Bitcoin is delivered by the
provider directly to the user's own OneCurrency wallet address.

OneCurrency is Bitcoin wallet SOFTWARE. It is not a bank, exchange, broker, or
custodian. It never holds user funds, never takes custody of Bitcoin or keys,
never sees bank credentials, and never collects identity documents. Plaid and
Stripe are the regulated rails; OneCurrency is the self-custody destination.

There is no live buy provider today. A MoonPay checkout integration was
built in November 2026 but was never activated (no keys issued, no service
deployed, purchases disabled), and it was removed from the codebase on
December 11, 2026 at the owner's direction. This Plaid + Stripe rail will
be the buy path once approved. Nothing about the wallet changes: keys are
generated and stored encrypted on the user's device, exactly as today.

## 2. User flow (target)

1. User opens Buy Bitcoin and taps "Fund Your Bitcoin Wallet" (shipped as a
   disabled COMING SOON button, "Powered by Plaid and Stripe", until launch).
2. User enters a USD amount. The app shows an estimate (BTC amount, provider
   fees, network fee, delivery estimate) — final figures are always confirmed
   inside the provider's checkout before payment. No hidden spread by
   OneCurrency: OneCurrency charges no fee on the purchase at launch (any
   future OneCurrency fee would be disclosed on this screen before purchase).
3. User confirms the delivery address is their OneCurrency address and ticks
   explicit consent to share that address with Plaid/Stripe for this purchase.
4. Plaid Link opens (provider-hosted flow). The user selects their bank and
   enters credentials INSIDE Plaid's flow. OneCurrency's app and servers never
   receive, see, log, or store bank credentials or account/routing numbers.
5. Stripe's flow runs identity verification (KYC), sanctions/AML screening,
   fraud checks, and payment authorization. Identity documents go to Stripe
   only. Stripe is merchant of record for the purchase.
6. On success, the provider delivers BTC on-chain directly to the confirmed
   address. The app polls the Bitcoin network (as it already does for
   balances) and shows "processing → delivered" from public chain data plus
   the provider's purchase-status webhook (status only — see §4).
7. Receipts/support: purchase disputes, refunds, and payment questions are
   handled by Stripe as merchant of record; OneCurrency support
   (info@onecurrency.net) helps with wallet/delivery-address questions.

Failure paths: bank link fails or account ineligible → Plaid returns an error
code, the app shows a plain-language retry or another way to receive
Bitcoin. KYC fails or is flagged → handled and explained by Stripe;
OneCurrency receives only a status (e.g. rejected/completed), never the reason
documents or underlying identity data. Payment fails/ACH returns → Stripe
handles reversal per its terms; BTC is only delivered after Stripe confirms
payment per the onramp's delivery rules.

## 3. Technical design (ready to code)

Client (this repo, Vite/React):
- Button + amount/address/consent UI (button ships first, disabled).
- Plaid Link is loaded from Plaid's CDN at runtime and initialized with a
  short-lived `link_token` fetched from our server. The Plaid `public_token`
  returned on success is sent to our server once for exchange and is never
  stored client-side.
- Stripe onramp session is created server-side; the client opens Stripe's
  hosted flow with the session client secret. No Stripe secret key ever ships
  in the client bundle.

Server (new small service on the VPS, alongside existing services; secrets in
/etc/onecurrency/onecurrency.env, mode 600 root:root — the pattern already in
use; .env* is gitignored and no key is ever committed):
- POST /api/funding/link-token — creates a Plaid link_token (products: auth +
  transactions not requested; minimum scope needed for funding: auth and
  identity where Plaid requires it). No user account exists, so the token is
  bound to a one-time, server-generated funding session id.
- POST /api/funding/exchange — exchanges public_token → access_token,
  immediately tokenizes the selected account via Plaid + Stripe processor
  integration (Stripe processor token), then DISCARDS the Plaid access_token
  unless recurring funding is later offered (v1: one purchase = one link;
  no stored bank access). Stores only: funding session id, Stripe processor
  token reference, purchase status, timestamps. Never stores account/routing
  numbers — Stripe holds the tokenized account.
- POST /api/funding/onramp-session — creates the Stripe Crypto Onramp session
  locked to the user's confirmed wallet address and amount.
- POST /api/webhooks/stripe — verifies Stripe signature, records purchase
  status transitions only (created/processing/delivered/failed/refunded).
- GET /api/funding/status/:session — status for the app to display.
- Env vars (names only, values in the root-only env file, entered via secure
  entry — never in chat, never in git): PLAID_CLIENT_ID, PLAID_SECRET,
  PLAID_ENV (sandbox → production), STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET, STRIPE_PUBLISHABLE_KEY (client-safe).
- Sandbox first: full flow built and tested on Plaid sandbox + Stripe test
  mode during the Dec–Feb ramp; production keys swapped in only after Plaid
  production approval and the March contract start.

Data the server stores (complete list): funding session id, wallet delivery
address (user-consented, per purchase), amount, Stripe session/payment ids,
purchase status, timestamps, Plaid item id only if a link is kept for a
pending purchase (deleted when the purchase resolves). Nothing else. No bank
credentials, no account numbers, no identity data, no seed phrases, no keys —
by architecture, not just by policy.

## 4. Data boundaries (what each party sees)

- OneCurrency: wallet address (with consent), amount, purchase status.
- Plaid: bank credentials and account data, inside Plaid's flow, under
  Plaid's privacy policy. OneCurrency never touches them.
- Stripe: payment details + identity/KYC data, inside Stripe's flow, under
  Stripe's policy, as merchant of record.
- Public Bitcoin network: the delivery transaction (address + amount), as
  with any Bitcoin payment.

Published user-facing version of this table: the privacy policy at
https://onecurrency.net/privacy.html (§4 Plaid, §5 Stripe — written as
planned until launch, then updated to live wording on launch day).

## 5. Risk assessment — what Plaid's team reviews, and our answers

- Business model clarity: self-custody Bitcoin wallet software; no custody,
  no exchange, no transmission of user funds by OneCurrency. (Site copy,
  FAQ, README, SECURITY.md all state this consistently — updated Dec 11,
  2026.)
- Privacy policy live: https://onecurrency.net/privacy.html (10 sections,
  dated Dec 11, 2026; Plaid/Stripe sections pre-written as "planned").
- Onboarding flow for review: wireframe pack (8 screens, Built vs Planned
  labeled) already prepared for the risk team; this rail is screens 6–8.
- KYC/AML: performed by Stripe (merchant of record) — identity verification,
  sanctions screening, fraud controls are Stripe's; OneCurrency performs
  none and holds no identity data. Plaid handles bank-account ownership/auth
  signals in its flow.
- Fraud/chargeback exposure: sits with Stripe as merchant of record under
  the onramp agreement; OneCurrency has no payment instruments to dispute.
- Prohibited use: Bitcoin only; no other assets. Terms will prohibit use by
  sanctioned persons/regions per the providers' own restrictions, enforced in
  the providers' flows (geolocation/KYC by Stripe).
- Security posture: keys never leave the device (AES-256-GCM encrypted local
  storage, PBKDF2 150k iterations); server secrets root-only in env file;
  signed app releases (Ed25519); SECURITY.md published; quantum posture
  documented in the FAQ (no "quantum-proof" claims; fresh-address guidance;
  BIP-360 migration tracked).
- Support & disclosures: fees/limits/delivery timing disclosed before
  purchase and confirmed in provider checkout; support contact published
  (info@onecurrency.net); coming-soon labeling everywhere until the feature
  is actually live — no user can mistake the rail as available today.

Open items for Minister (decisions, not defaults): per-purchase and daily
limits to request (providers set hard caps; we set ours at or below theirs),
whether v1 is one-time links only (recommended) vs saved bank links for
repeat funding.

## 6. Build sequence once keys arrive

1. Plaid sandbox keys + Stripe test keys into the root-only env file.
2. Server endpoints (§3) + webhook handler; status page in app.
3. Client: enable the button behind a server config flag (same pattern as
   the existing funding config), Plaid Link + Stripe session wiring.
4. End-to-end sandbox test: link → verify → buy → testnet/test delivery →
   status transitions → failure paths.
5. Risk team walkthrough with the live sandbox flow + this document.
6. Production approval → production keys → small-limit launch → raise limits
   per provider guidance. Privacy policy §4/§5 flip from "planned" to live
   wording on launch day, same commit as the feature flag.

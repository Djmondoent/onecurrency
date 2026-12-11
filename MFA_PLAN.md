# OneCurrency MFA Plan

Status: PLANNED — not built, not live. (Decided Dec 11, 2026)
Plaid Security Questionnaire answer today: **No — we do not currently deploy MFA on our consumer-facing application.** The app unlocks with the wallet password only. This plan is the roadmap; nothing in it may be described as existing until it ships and is verified.

## Why this is not a standard MFA build

OneCurrency is self-custody and local-only. There is no OneCurrency account and no server session to protect: the wallet, its encrypted seed, and the password all live on the user's device. So MFA here means a **second local gate on the device**, not a server login factor. Anything we build must keep the core rule intact: secrets never leave the device and OneCurrency's servers never hold keys, passwords, or second-factor secrets.

## Recommended design

### Phase 1 — Passkey / biometric unlock gate (phishing-resistant)
- Add a WebAuthn platform-authenticator step (device biometrics / passkey) as an optional-but-encouraged second gate after password entry, before the wallet unlocks.
- The WebAuthn credential is created and stored on the user's device only. The assertion just releases the local session; nothing is sent to a OneCurrency server.
- Fallback stays the wallet password + recovery phrase, so a lost device never means lost funds.

### Phase 2 — Authenticator-app TOTP for sensitive actions
- Optional TOTP enrollment (authenticator app) with the TOTP secret stored **inside the encrypted wallet vault** (same PBKDF2 150,000-iteration + AES-256-GCM protection as the seed). It never leaves the device and is never transmitted.
- Require the TOTP code (or a Phase 1 passkey assertion) before sensitive actions:
  - Surfacing Plaid Link (this is the exact gate the Plaid questionnaire asks about)
  - Revealing or downloading the recovery phrase / backup
  - Sending above a user-set amount threshold
- One-time backup codes generated at enrollment, shown once, stored hashed inside the vault.

### What we will NOT do
- No SMS codes (SIM-swap risk, and no phone number is collected — privacy policy stays true).
- No server-side MFA database, no accounts, no email codes — all of those would break the non-custodial, no-account model.

## Build sequence
1. WebAuthn unlock gate behind a feature flag; test on Android Chrome + iOS Safari PWA.
2. Settings screen: "Security — second factor" with enroll / disable flows for passkey and TOTP.
3. Gate wiring: unlock, Plaid Link surface point (when the rail ships), recovery-phrase reveal, large sends.
4. Lockout and recovery testing: wrong codes, lost authenticator, recovery-phrase restore re-enrollment.
5. Update the privacy policy and SECURITY.md to describe it exactly as built — only after it is live.
6. Capture real screenshots of the shipped MFA screens for the Plaid questionnaire follow-up; update the questionnaire answer to Yes only then, with the screenshots as evidence.

## Open decisions for Minister
- Phase 1 only, or Phase 1 + 2 in one build?
- MFA optional (recommended at setup) vs required before Plaid Link can be used — the Plaid question is specifically about MFA *before Plaid Link is surfaced*, so "required before Link, optional for plain wallet use" is the cleanest posture.
- Send-amount threshold for the step-up gate.

## Honest limits
- Local MFA stops someone who picks up an unlocked/lost device or learns the password from casually opening the wallet. It does not change on-chain security and cannot recover funds — the recovery phrase remains the root of control, which is why the step-up gate protects phrase reveal most of all.

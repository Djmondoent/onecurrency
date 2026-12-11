# Security Policy

## Reporting a vulnerability

OneCurrency is self-custody software: vulnerabilities matter, and we want to hear about them.

- **Please do not open a public issue for a security vulnerability.**
- Report privately by email: **ministerdjbillions@gmail.com** with the subject line: OneCurrency security report
- Include what you found, steps to reproduce, and the version or commit you tested.
- We aim to acknowledge reports within 3 business days and to publish a fix or a status update as quickly as the severity requires.

Independent audits, code reviews, and pull requests are welcome.

## Supported versions

Only the latest release and the main branch are supported with security updates.

## Security model (summary)

- **Self-custody:** private keys and seed phrases are created and stored on the user device only. OneCurrency never holds user Bitcoin and has no custodial accounts.
- **Encrypted backups:** PBKDF2-SHA256 with 150,000 iterations derives a 256-bit AES-GCM key; backups are encrypted JSON protected by the user passphrase.
- **Session handling:** the decrypted seed lives in the browser session only and expires after 30 minutes.
- **Fees, stated plainly:** a fixed platform fee of 3,337 sats per send transaction, plus the Bitcoin network fee, always shown before sending. Receiving is free.
- **Reviews:** see AUDIT.md and AUDIT-2026-11-17.md in this repository for security review notes, and the Open Source section at https://onecurrency.net for how to audit the code yourself.

## Third-party features and data boundaries

- OneCurrency never has access to user funds, bank login credentials, account information, or identity (KYC) documents.
- Buying Bitcoin will be handled by third-party providers (Stripe Crypto Onramp planned; no buy provider is live today). Any identity verification happens inside the provider's own flow, under the provider's policy.
- Bank linking through Plaid is planned (not live yet). When added, bank credentials and account details will be entered in Plaid's own flow and will never touch OneCurrency's servers; OneCurrency would receive only purchase status.

## Quantum computing

Bitcoin's signatures use elliptic-curve cryptography, which a future sufficiently powerful quantum computer could attack &mdash; starting with addresses whose public keys are already exposed. No such attack has been publicly demonstrated and no capable machine is known to exist (see the December 2, 2026 NSA/CISA/White House post-quantum advisory, which noted no immediate and widespread threat). OneCurrency follows Bitcoin's post-quantum migration (including BIP-360) and will adopt the network's quantum-resistant standards as they are finalized; it does not claim quantum resistance today. Users should avoid address reuse and keep recovery phrases offline.

## Out of scope

- Vulnerabilities in third-party services the wallet connects to (explorers, price APIs, a user-supplied LNbits instance).
- Issues that require a compromised user device or a user-entered seed phrase on a malicious site.

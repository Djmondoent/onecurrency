# One Currency LLC — Data Retention and Disposal Policy

Effective: December 11, 2026 · Version 1.0 · Owner: Founder, One Currency LLC · Contact: info@onecurrency.net

## 1. Purpose and scope

This policy defines how One Currency LLC ("OneCurrency") retains and disposes of data in connection with the OneCurrency application and website. It is reviewed at least annually and whenever our data practices change, and it is written to comply with applicable data privacy law.

## 2. Guiding principle: we hold almost nothing

OneCurrency is self-custody Bitcoin wallet software. The company operates no user accounts and its servers do not store or process consumer financial data, bank credentials, payment card data, private keys, passwords, or recovery phrases. Consumer wallet data exists only on the consumer's own device. Because there is no central store of consumer data, most retention and deletion is directly controlled by the consumer.

## 3. Data categories and retention

**3.1 Wallet data (on the consumer's device only).** Private keys, the recovery phrase, and wallet settings are generated on the device and stored there in encrypted form (PBKDF2, 150,000 iterations, AES-256-GCM). OneCurrency cannot access, copy, or delete this data. Retention: until the consumer deletes the wallet or uninstalls the application. Disposal is performed by the consumer deleting the wallet/app, which destroys the encrypted data and its keys with it.

**3.2 Website and server access logs.** Our web server records standard access logs (IP address, timestamps, pages requested) for security and operations. Retention: no longer than 30 days, after which logs are rotated and permanently deleted.

**3.3 Partner-integration data (Plaid and Stripe, when live).** Bank credentials are entered only inside Plaid's own interface and never reach OneCurrency systems. Where a token exchange is performed to complete a funding session, access tokens are discarded at the end of that session and are not retained. Transaction status records (for example, whether a purchase completed) are retained no longer than 12 months for accounting and dispute handling, then deleted.

**3.4 Business correspondence.** Email and business records (for example, correspondence with partners and vendors) are retained for the duration of the business relationship and up to 3 years afterward for legal and accounting purposes, then deleted.

**3.5 Support communications.** Messages sent to our support or contact addresses are retained no longer than 24 months after the matter is resolved, then deleted.

## 4. Disposal methods

Electronic records are disposed of by secure deletion from the systems holding them; encrypted data is disposed of by destroying the associated encryption keys (cryptographic erasure). Device-held wallet data is disposed of by the consumer's deletion of the wallet or application, as described in §3.1. OneCurrency keeps no paper records containing consumer data.

## 5. Consumer rights and requests

Because wallet data lives only on the consumer's device, consumers delete it directly at any time, with no request to us required. For any business records we do hold that relate to a consumer, the consumer may request access or deletion by writing to info@onecurrency.net; we respond within 45 days. Records subject to a legal hold or a legal retention obligation are kept only as long as that obligation requires and are deleted promptly once it ends.

## 6. Review

This policy is reviewed at least once every 12 months by the Founder, and sooner if our products, integrations, or applicable law change. Material changes are reflected in our published privacy policy at https://onecurrency.net/privacy.html.

import React, { useState } from 'react'
import WindowShell from './WindowShell'
import { isValidAddress } from '../lib/wallet.mainnet'

export default function BuyBitcoin({ address, onRefresh }: { address: string; onRefresh: () => Promise<void> }) {
  const [refreshStatus, setRefreshStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const validAddress = isValidAddress(address)

  return (
    <WindowShell id="buyBitcoin" title="Buy Bitcoin">
      <p>Fund this wallet from your bank account and have Bitcoin delivered straight to your address.</p>
      <div className="note" style={{ marginTop: 12 }}>
        <button className="btn btn-primary" type="button" disabled aria-disabled="true" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <span>Fund Your Bitcoin Wallet</span>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, border: '1px solid currentColor', borderRadius: 999, padding: '2px 8px' }}>COMING SOON</span>
        </button>
        <p className="subtle" style={{ marginTop: 8, textAlign: 'center' }}>Powered by Plaid and Stripe &mdash; link your bank account and fund this wallet directly. Your bank login and identity checks will run inside Plaid and Stripe&rsquo;s own secure flows. OneCurrency never sees them and never holds your funds.</p>
      </div>
      <p className="subtle" style={{ marginTop: 12 }}>Bank funding is not live yet. Until it launches, you can receive Bitcoin at your wallet address below &mdash; anyone can send to it, and it works today.</p>
      <div className="kv" style={{ marginTop: 16 }}>Bitcoin delivery address</div>
      <div className="mono" translate="no" style={{ overflowWrap: 'anywhere', marginTop: 4 }}>{address || 'Unlock your mainnet wallet to get an address.'}</div>
      {!validAddress && <p className="alert">A valid Bitcoin mainnet address is required before buying.</p>}
      <p className="subtle" style={{ marginTop: 16 }}>After receiving a payment, refresh your balance. Bitcoin appears once the sender&rsquo;s transaction reaches the Bitcoin network.</p>
      <button className="btn" type="button" disabled={busy || !validAddress} onClick={async () => {
        setBusy(true)
        setRefreshStatus('Refreshing…')
        try { await onRefresh(); setRefreshStatus('Balance refreshed.') }
        catch { setRefreshStatus('Unable to refresh. Please try again.') }
        finally { setBusy(false) }
      }}>Refresh wallet balance</button>
      <p className="subtle" role="status">{refreshStatus}</p>
    </WindowShell>
  )
}

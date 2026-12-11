// Offline support for the mainnet wallet.
//
// While online, the send screen saves a snapshot of the wallet's spendable
// coins (UTXOs) to this device. Offline, a payment can be built and signed
// from that snapshot; the signed transaction waits in an outbox and is
// broadcast automatically when the connection returns, or it can be handed
// off (QR / text) for any connected device to broadcast. Snapshots and the
// outbox hold no keys and no seed material — only public coin data and
// already-signed transactions.
import { fetchTxHex, type Utxo } from './api.mainnet'

export type SnapshotUtxo = Utxo & { address: string; prevTxHex?: string }

export type UtxoSnapshot = {
  address: string
  utxos: SnapshotUtxo[]
  feeRate: number | null
  savedAt: number
}

export type OutboxEntry = {
  hex: string
  txid: string
  createdAt: number
  summary: string
}

const SNAPSHOT_KEY = 'main.offline.snapshot.v1'
const OUTBOX_KEY = 'main.offline.outbox.v1'

export async function saveUtxoSnapshot(address: string, utxos: Array<Utxo & { address?: string }>, feeRate: number | null): Promise<void> {
  try {
    const enriched: SnapshotUtxo[] = []
    for (const u of utxos) {
      const item: SnapshotUtxo = { ...u, address: (u as any).address || address }
      // Legacy (P2PKH) inputs need the full previous transaction to sign.
      // Fetch and store it now, while we are online, so offline signing works.
      if (address.startsWith('1')) {
        try { item.prevTxHex = await fetchTxHex(u.txid) } catch {}
      }
      enriched.push(item)
    }
    const snap: UtxoSnapshot = { address, utxos: enriched, feeRate, savedAt: Date.now() }
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap))
  } catch {}
}

export function loadUtxoSnapshot(): UtxoSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as UtxoSnapshot
    if (!parsed || !parsed.address || !Array.isArray(parsed.utxos)) return null
    return parsed
  } catch {
    return null
  }
}

export function listOutbox(): OutboxEntry[] {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function addToOutbox(entry: OutboxEntry): void {
  try {
    const list = listOutbox().filter((e) => e.hex !== entry.hex)
    list.push(entry)
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(list))
  } catch {}
}

export function removeFromOutbox(hex: string): void {
  try {
    const list = listOutbox().filter((e) => e.hex !== hex)
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(list))
  } catch {}
}

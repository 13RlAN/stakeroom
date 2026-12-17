'use client'

import { useEffect, useState } from 'react'

export default function Home() {
  const [validators, setValidators] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('https://api.metalblockchain.org/ext/bc/P', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'platform.getCurrentValidators',
            params: {}
          })
        })
        const data = await res.json()
        const list = (data.result?.validators || []).map(v => {
          const owned = Number(v.weight) / 1e9
          const delegated = Number(v.delegatorWeight || 0) / 1e9
          const total = owned + delegated
          const max = 3000000 // approximate max weight in METAL
          const opening = Math.max(0, max - total)
          return {
            nodeID: v.nodeID,
            fee: Number(v.delegationFee),
            uptime: Number(v.uptime),
            owned,
            delegated,
            delegators: Number(v.delegatorCount || 0),
            end: Number(v.endTime),
            opening: opening > 1000 ? opening : 0,
            connected: v.connected
          }
        }).sort((a, b) => a.fee - b.fee)
        setValidators(list)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = validators.filter(v =>
    v.nodeID.toLowerCase().includes(search.toLowerCase())
  )

  const formatMetal = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 0 })
  const formatEnd = (ts) => {
    const days = Math.max(0, Math.round((ts * 1000 - Date.now()) / 86400000))
    return days === 0 ? 'ending soon' : `in ${days}d`
  }

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">METAL Validators</h2>
          <p className="text-slate-400 text-sm mt-1">
            Live capacity openings. Full nodes the wallet hides are shown here.
          </p>
        </div>
        <input
          type="text"
          placeholder="Search node ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-slate-600 w-full sm:w-64"
        />
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm">Loading live validators…</div>
      ) : (
        <div className="space-y-2">
          {filtered.slice(0, 50).map((v) => (
            <div
              key={v.nodeID}
              className="bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 hover:border-slate-700 transition"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{v.nodeID.replace('NodeID-', '')}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {v.delegators} delegators · {formatMetal(v.owned)} owned
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <div className="text-slate-400 text-xs">Fee</div>
                  <div>{v.fee.toFixed(2)}%</div>
                </div>
                <div className="text-right min-w-[90px]">
                  <div className="text-slate-400 text-xs">Opening</div>
                  {v.opening > 0 ? (
                    <div className="text-emerald-400 font-medium">{formatMetal(v.opening)} METAL</div>
                  ) : (
                    <div className="text-slate-500">Full</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-slate-400 text-xs">Ends</div>
                  <div className="text-slate-300">{formatEnd(v.end)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 mt-8">
        Showing first 50 · Live data from Metal P-Chain · Capacity is approximate based on 3M max weight
      </p>
    </div>
  )
}

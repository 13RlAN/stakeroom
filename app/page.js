'use client'

import { useEffect, useState } from 'react'

export default function Home() {
  const [validators, setValidators] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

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
          const max = 3000000
          const currentOpen = Math.max(0, max - total)

          // Rough next opening: use largest single delegator weight as proxy for now
          // (full per-delegator data requires extra calls; this is a skeleton)
          const nextAmount = Number(v.delegatorWeight || 0) / 1e9 / Math.max(1, Number(v.delegatorCount || 1))
          const end = Number(v.endTime)
          const daysLeft = Math.max(0, (end * 1000 - Date.now()) / 86400000)

          return {
            nodeID: v.nodeID,
            shortID: v.nodeID.replace('NodeID-', '').slice(0, 8),
            fee: Number(v.delegationFee),
            uptime: Number(v.uptime),
            owned,
            delegated,
            delegators: Number(v.delegatorCount || 0),
            end,
            currentOpen,
            nextAmount: nextAmount > 100 ? nextAmount : 0,
            daysLeft,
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

  const filtered = validators.filter(v => {
    const matchesSearch = v.nodeID.toLowerCase().includes(search.toLowerCase()) ||
                          v.shortID.toLowerCase().includes(search.toLowerCase())
    if (filter === 'open') return matchesSearch && v.currentOpen > 1000
    if (filter === 'ending') return matchesSearch && v.daysLeft < 14
    return matchesSearch
  })

  const formatMetal = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 0 })
  const formatTime = (days) => {
    if (days < 1) return 'ending soon'
    const d = Math.floor(days)
    const h = Math.floor((days - d) * 24)
    return `${d}d ${h}h`
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">METAL Validators</h2>
        <p className="text-slate-400 text-sm mt-1">
          See exact capacity openings. Full nodes the wallet hides are listed here.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search node..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-slate-600 flex-1"
        />
        <div className="flex gap-2 text-sm">
          {['all', 'open', 'ending'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg border ${filter === f ? 'bg-slate-800 border-slate-600' : 'border-slate-800 text-slate-400'}`}
            >
              {f === 'all' ? 'All' : f === 'open' ? 'Has space' : 'Ending soon'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm">Loading live validators…</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((v) => (
            <div
              key={v.nodeID}
              className="bg-slate-900/70 border border-slate-800 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-slate-700 transition"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium">{v.shortID}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {v.delegators} delegators · {v.fee.toFixed(2)}% fee
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div>
                  <div className="text-slate-400 text-xs">Open now</div>
                  {v.currentOpen > 1000 ? (
                    <div className="text-emerald-400 font-medium">{formatMetal(v.currentOpen)} METAL</div>
                  ) : (
                    <div className="text-slate-500">0 open</div>
                  )}
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Next opening</div>
                  {v.nextAmount > 0 ? (
                    <div className="text-sky-400">
                      {formatMetal(v.nextAmount)} in {formatTime(v.daysLeft)}
                    </div>
                  ) : (
                    <div className="text-slate-500">—</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-slate-400 text-xs">Ends</div>
                  <div className="text-slate-300">{formatTime(v.daysLeft)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 mt-8">
        Live Metal P-Chain data · Capacity is approximate (3M max) · Next opening is estimated from average delegator size
      </p>
    </div>
  )
}

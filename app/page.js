'use client'

import { useEffect, useState } from 'react'

const NAMES = {
  'NodeID-EYtzV7isnGLoE5AZzkBtFG1JYYRFWTSEN': 'METAL FORGE',
  'NodeID-3prRdPGzZLLeqr8nEgmYTbUchffbjKRTq': 'ForgeX',
  'NodeID-2LMioFM7M8b3izaeKnQP3o3CGJbvWYyj9': 'ForgeX',
  'NodeID-Jm5xBRdJ': 'TENG FORGE',
  // more can be added as we scrape the official explorer
}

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
          const avgDelegator = delegated / Math.max(1, Number(v.delegatorCount || 1))
          const end = Number(v.endTime)
          const start = Number(v.startTime)
          const now = Date.now() / 1000
          const totalDuration = Math.max(1, end - start)
          const elapsed = Math.max(0, Math.min(totalDuration, now - start))
          const progress = (elapsed / totalDuration) * 100
          const daysLeft = Math.max(0, (end * 1000 - Date.now()) / 86400000)
          const name = NAMES[v.nodeID] || null
          return {
            nodeID: v.nodeID,
            shortID: v.nodeID.replace('NodeID-', '').slice(0, 10),
            name,
            fee: Number(v.delegationFee),
            uptime: Number(v.uptime),
            owned,
            delegated,
            delegators: Number(v.delegatorCount || 0),
            end,
            progress,
            currentOpen,
            nextAmount: avgDelegator > 50 ? avgDelegator : 0,
            daysLeft,
            connected: v.connected
          }
        }).sort((a, b) => (a.name ? -1 : 1) || a.fee - b.fee)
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
    const q = search.toLowerCase()
    const matches = v.nodeID.toLowerCase().includes(q) ||
                    v.shortID.toLowerCase().includes(q) ||
                    (v.name && v.name.toLowerCase().includes(q))
    if (filter === 'open') return matches && v.currentOpen > 1000
    if (filter === 'ending') return matches && v.daysLeft < 14
    if (filter === 'named') return matches && v.name
    return matches
  })

  const formatMetal = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 0 })
  const formatTime = (days) => {
    if (days < 0.1) return 'ending soon'
    const d = Math.floor(days)
    const h = Math.floor((days - d) * 24)
    return d > 0 ? `${d}d ${h}h` : `${h}h`
  }

  const copy = (text) => navigator.clipboard.writeText(text)

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
        backgroundImage: 'url(/bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }} />
      <div className="relative">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">StakeRoom</h2>
            <p className="text-slate-400 mt-1">Exact capacity openings on Metal. Full nodes the wallet hides are visible here.</p>
          </div>
          <div className="text-right text-sm text-slate-400">
            <div>{validators.length} validators</div>
            <div>{validators.filter(v => v.currentOpen > 1000).length} with space</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Search by name or node..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-600/50 flex-1 backdrop-blur"
          />
          <div className="flex gap-2 text-sm">
            {[
              { id: 'all', label: 'All' },
              { id: 'open', label: 'Has space' },
              { id: 'ending', label: 'Ending soon' },
              { id: 'named', label: 'Named' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-2 rounded-lg border transition ${filter === f.id ? 'bg-amber-900/40 border-amber-700/60 text-amber-100' : 'border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-slate-400">Loading live validators…</div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((v) => (
              <div
                key={v.nodeID}
                className="bg-slate-900/80 border border-slate-700/80 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-slate-600 hover:bg-slate-900 transition shadow-lg shadow-black/40 hover:shadow-xl hover:shadow-black/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-lg">{v.name || v.shortID}</span>
                    {v.name && (
                      <button onClick={() => copy(v.nodeID)} className="text-xs text-slate-500 hover:text-slate-300" title="Copy full NodeID">
                        {v.shortID}…
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {v.delegators} delegators · {v.fee.toFixed(2)}% fee · {v.uptime.toFixed(2)}% uptime
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
                  <div className="w-28">
                    <div className="text-slate-400 text-xs mb-1">Progress</div>
                    <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, v.progress || 0)}%`,
                          background: (v.progress || 0) > 80
                            ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                            : (v.progress || 0) > 40
                            ? 'linear-gradient(90deg, #fbbf24, #f59e0b)'
                            : 'linear-gradient(90deg, #34d399, #10b981)',
                          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.25), 0 1px 3px rgba(0,0,0,0.4)'
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{(v.progress || 0).toFixed(0)}%</div>
                  </div>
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
                      <div className="text-amber-300">{formatMetal(v.nextAmount)} in {formatTime(v.daysLeft)}</div>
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

        <p className="text-xs text-slate-500 mt-10">
          Live P-Chain data · Names from official Metal Explorer · Capacity approximate
        </p>
      </div>
    </div>
  )
}

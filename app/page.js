'use client'

import { useEffect, useState } from 'react'

const NAMES = {
  'NodeID-EYtzV7isnGLoE5AZzkBtFG1jYyrFWtseN': 'METAL FORGE',
  'NodeID-3prRdPGzZLLeqr8nEgmYTbUchffbjKRTq': 'ForgeX',
  'NodeID-2LMioFM7M8b3izaeKnQP3o3CGJbvWYyj9': 'ForgeX',
  'NodeID-Jm5xBRdJZmBHjCMdks2wJ4rRxNJwchdvG': 'TENG FORGE',
  'NodeID-425j7Fj4EUJXMP8pNQA56xrBP8riiTuAh': 'LATAM METAL NODE',
  'NodeID-9pRe2eaWhPmq7MskztLqsqA': 'Metal.Solar.West',
  'NodeID-As9kSSNM1vSx4VPku7A2rK2': 'TotalProton',
  'NodeID-eLiuwZsfPBud7FKK6zDfwDwU7Utwn3tH': 'ChainInfra',
  'NodeID-Dvcuhx3W8uGyGRREAoPAzeK5V1kkuaLYU': 'METAL v1',
}

export default function Home() {
  const [validators, setValidators] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [maxFee, setMaxFee] = useState(10)
  const [minCapacity, setMinCapacity] = useState(0)
  const [sortKey, setSortKey] = useState('fee')
  const [sortDir, setSortDir] = useState('asc')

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
        const list = await Promise.all((data.result?.validators || []).map(async (v) => {
          const owned = Number(v.weight) / 1e9
          const delegated = Number(v.delegatorWeight || 0) / 1e9
          const total = owned + delegated
          const max = 3000000
          const currentOpen = Math.max(0, max - total)
          const end = Number(v.endTime)
          const start = Number(v.startTime)
          const now = Date.now() / 1000
          const totalDuration = Math.max(1, end - start)
          const elapsed = Math.max(0, Math.min(totalDuration, now - start))
          const progress = (elapsed / totalDuration) * 100
          const daysLeft = Math.max(0, (end * 1000 - Date.now()) / 86400000)
          const name = NAMES[v.nodeID] || null
          const rewardVelocity = Math.min(100, (total / max) * (1 - Number(v.delegationFee) / 100) * 120)

          let weekAmount = 0
          try {
            const detailRes = await fetch('https://api.metalblockchain.org/ext/bc/P', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'platform.getCurrentValidators',
                params: { nodeIDs: [v.nodeID] }
              })
            })
            const detail = await detailRes.json()
            const dels = detail.result?.validators?.[0]?.delegators || []
            const weekFromNow = now + 7 * 86400
            weekAmount = dels
              .filter(d => Number(d.endTime) <= weekFromNow && Number(d.endTime) > now)
              .reduce((sum, d) => sum + Number(d.weight || 0) / 1e9, 0)
          } catch (err) {
            console.error('detail fetch failed', err)
          }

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
            nextAmount: weekAmount,
            daysLeft,
            rewardVelocity,
            connected: v.connected
          }
        }))
        setValidators(list)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const baseFiltered = validators.filter(v => {
    const q = search.toLowerCase()
    const matchesSearch = v.nodeID.toLowerCase().includes(q) ||
                          v.shortID.toLowerCase().includes(q) ||
                          (v.name && v.name.toLowerCase().includes(q))
    const meetsFee = v.fee <= maxFee
    return matchesSearch && meetsFee
  })

  const readyNow = baseFiltered
    .filter(v => v.currentOpen >= minCapacity)
    .sort((a, b) => {
      let av = a[sortKey] ?? 0
      let bv = b[sortKey] ?? 0
      if (sortKey === 'name') {
        av = a.name || a.shortID
        bv = b.name || b.shortID
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  const upcomingOnly = baseFiltered
    .filter(v => v.currentOpen < minCapacity && (v.currentOpen + (v.nextAmount || 0)) >= minCapacity)
    .sort((a, b) => a.daysLeft - b.daysLeft)

  const formatMetal = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 0 })
  const formatTime = (days) => {
    if (days < 0.1) return 'soon'
    const d = Math.floor(days)
    const h = Math.floor((days - d) * 24)
    return d > 0 ? `${d}d ${h}h` : `${h}h`
  }

  const copy = (text) => navigator.clipboard.writeText(text)

  const SortHeader = ({ k, label, align = 'left' }) => (
    <button
      onClick={() => toggleSort(k)}
      className={`text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 ${align === 'right' ? 'justify-end w-full' : ''}`}
    >
      {label}
      {sortKey === k && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
    </button>
  )

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
        backgroundImage: 'url(/bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }} />
      <div className="relative max-w-6xl mx-auto px-4">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-amber-50">StakeRoom</h2>
            <p className="text-slate-400 mt-1 text-sm">Shop room capacity. Exact amounts. Full nodes the wallet hides are visible here.</p>
          </div>
          <div className="text-right text-sm text-slate-400">
            <div>{readyNow.length + upcomingOnly.length} shown</div>
            <div className="text-xs">{validators.length} total</div>
          </div>
        </div>

        <div className="mb-6 space-y-4">
          <input
            type="text"
            placeholder="Search by name or node..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-600/50 w-full max-w-md"
          />

          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center text-sm">
            <div className="flex-1 max-w-xs">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Max fee</span>
                <span>{maxFee.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="2"
                max="20"
                step="0.5"
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
            <div className="flex items-end gap-2">
              <div>
                <div className="text-xs text-slate-400 mb-1">Min capacity (METAL)</div>
                <input
                  type="number"
                  placeholder="e.g. 100000"
                  value={minCapacity || ''}
                  onChange={(e) => setMinCapacity(Number(e.target.value) || 0)}
                  className="bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-1.5 text-sm w-36"
                />
              </div>
              <button
                onClick={() => setMinCapacity(minCapacity)}
                className="px-3 py-1.5 text-sm rounded-lg bg-amber-700/70 hover:bg-amber-700 text-amber-100"
              >
                Apply
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-14 gap-2 px-4 py-2 text-xs border-b border-slate-800 mb-2 min-w-[1100px]">
          <div className="col-span-3"><SortHeader k="name" label="Node" /></div>
          <div className="col-span-1 text-right"><SortHeader k="fee" label="Fee" align="right" /></div>
          <div className="col-span-2 text-right"><SortHeader k="currentOpen" label="Open now" align="right" /></div>
          <div className="col-span-2"><SortHeader k="nextAmount" label="Upcoming" /></div>
          <div className="col-span-2"><SortHeader k="progress" label="Duration" /></div>
          <div className="col-span-2 text-center"><SortHeader k="rewardVelocity" label="Reward Velocity" /></div>
          <div className="col-span-2 text-center"><SortHeader k="heatScore" label="Opening Heat" /></div>
        </div>

        {loading ? (
          <div className="text-slate-400">Loading live validators…</div>
        ) : (
          <div className="space-y-2">
            {readyNow.map((v) => (
              <div
                key={v.nodeID}
                className="bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-700/60 rounded-2xl px-5 py-4 lg:grid lg:grid-cols-14 lg:items-center gap-3 hover:border-amber-700/40 hover:shadow-lg hover:shadow-amber-900/20 transition"
              >
                <div className="md:col-span-4 min-w-0 flex items-center gap-3">
                  <div className="w-14 h-12 rounded-md bg-slate-800 border border-slate-600 flex items-center justify-center shrink-0 relative">
                    <svg className="w-8 h-7 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/>
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{v.name || v.shortID}</span>
                      {v.name && (
                        <button onClick={() => copy(v.nodeID)} className="text-xs text-slate-500 hover:text-slate-300">
                          {v.shortID}…
                        </button>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {v.delegators} delegators · {v.uptime.toFixed(1)}% uptime
                    </div>
                  </div>
                </div>
                <div className="md:col-span-1 text-right text-sm">{v.fee.toFixed(2)}%</div>
                <div className="md:col-span-2 text-right text-sm">
                  {v.currentOpen > 500 ? (
                    <span className="text-emerald-400 font-medium">{formatMetal(v.currentOpen)}</span>
                  ) : (
                    <span className="text-slate-500">0</span>
                  )}
                </div>
                <div className="md:col-span-3 text-sm">
                  {v.nextAmount > 0 ? (
                    <>
                      <div className="text-amber-300 font-medium">Upcoming this week {formatMetal(v.nextAmount)} METAL</div>
                      <div className="text-xs text-slate-400">Next 7 days</div>
                    </>
                  ) : (
                    <div className="text-slate-500 text-xs">None this week</div>
                  )}
                </div>
                <div className="md:col-span-2 flex flex-col items-center">
                  <div className="relative w-24 h-14">
                    <svg viewBox="0 0 36 20" className="w-full h-full">
                      <path d="M2 18 A16 16 0 0 1 34 18" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                      <path
                        d="M2 18 A16 16 0 0 1 34 18"
                        fill="none"
                        stroke="url(#heatGrad)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={`${Math.min(50, (v.heatScore || 0) / 2)} 50`}
                      />
                      <defs>
                        <linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#fbbf24" />
                          <stop offset="50%" stopColor="#f97316" />
                          <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-end justify-center pb-0.5">
                      <span className="text-sm font-medium text-orange-300">{formatMetal(v.nextAmount || 0)}</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-orange-400/80">Opening Heat</div>
                </div>
                <div className="md:col-span-2 flex flex-col items-center">
                  <div className="relative w-24 h-14">
                    <svg viewBox="0 0 36 20" className="w-full h-full">
                      <path d="M2 18 A16 16 0 0 1 34 18" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                      <path
                        d="M2 18 A16 16 0 0 1 34 18"
                        fill="none"
                        stroke="url(#velGrad)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={`${Math.min(50, (v.rewardVelocity || 0) / 2)} 50`}
                      />
                      <defs>
                        <linearGradient id="velGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-end justify-center pb-0.5">
                      <span className="text-sm font-medium text-orange-300">{Math.round(v.rewardVelocity || 0)}</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-orange-400/80">Reward Velocity</div>
                </div>
              </div>
            ))}

            {upcomingOnly.length > 0 && (
              <>
                <div className="pt-6 pb-2 text-sm text-amber-300/80 font-medium border-t border-slate-800 mt-4">
                  Upcoming capacity (not available yet)
                </div>
                {upcomingOnly.map((v) => (
                  <div
                    key={v.nodeID}
                    className="bg-slate-900/50 border border-slate-800 rounded-2xl px-5 py-3.5 md:grid md:grid-cols-12 md:items-center gap-4 opacity-90"
                  >
                    <div className="md:col-span-4 min-w-0 flex items-center gap-3">
                      <div className="w-12 h-10 rounded-md bg-slate-800 border border-slate-600 flex items-center justify-center shrink-0 relative">
                        <svg className="w-7 h-6 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/>
                        </svg>
                        <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-slate-600 rounded"></div>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-300">{v.name || v.shortID}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {v.delegators} delegators · {v.fee.toFixed(2)}% fee
                        </div>
                      </div>
                    </div>
                    <div className="md:col-span-1 text-right text-sm text-slate-400">{v.fee.toFixed(2)}%</div>
                    <div className="md:col-span-2 text-right text-sm text-slate-500">
                      {formatMetal(v.currentOpen)} now
                    </div>
                    <div className="md:col-span-3 text-sm">
                      <div className="text-amber-300 font-medium">Upcoming {formatMetal(v.nextAmount)} METAL</div>
                      <div className="text-xs text-slate-400">{formatTime(v.daysLeft)}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, v.progress || 0)}%`,
                            background: (v.progress || 0) > 75
                              ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                              : 'linear-gradient(90deg, #fbbf24, #f59e0b)',
                            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.2)'
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        <p className="text-xs text-slate-500 mt-8">
          Live P-Chain data · Filter by fee and capacity · Capacity approximate
        </p>
      </div>
    </div>
  )
}

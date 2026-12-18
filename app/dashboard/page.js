'use client'

import { useState } from 'react'

export default function Dashboard() {
  const [connected, setConnected] = useState(false)

  // Placeholder data — will be replaced with real wallet + snapshot data
  const delegations = [
    {
      node: 'METAL FORGE',
      amount: 50000,
      fee: 3.9,
      uptime: 99.96,
      daysLeft: 97,
      perceivedReward: 412.5,
      status: 'active'
    },
    {
      node: 'ForgeX',
      amount: 25000,
      fee: 4.0,
      uptime: 99.99,
      daysLeft: 15,
      perceivedReward: 89.2,
      status: 'ending soon'
    }
  ]

  const past = [
    { node: 'Metal.Solar.West', earned: 1240, uptime: 99.9, fee: 9.0, note: 'Solid uptime' },
    { node: 'ChainInfra', earned: 680, uptime: 98.3, fee: 4.0, note: 'Good fee' }
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Your Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Free personalized view of your delegations</p>
        </div>
        <button
          onClick={() => setConnected(!connected)}
          className="px-4 py-2 rounded-lg bg-amber-600/80 hover:bg-amber-600 text-sm"
        >
          {connected ? 'Disconnect' : 'Connect Wallet'}
        </button>
      </div>

      {!connected ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <p className="text-slate-300">Connect your Metal wallet to see your delegations, reward tally, and history.</p>
          <p className="text-xs text-slate-500 mt-2">Free · No membership required</p>
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-medium mb-3">Active Delegations</h2>
            <div className="space-y-3">
              {delegations.map((d, i) => (
                <div key={i} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{d.node}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{d.amount.toLocaleString()} METAL · {d.fee}% fee</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm ${d.uptime >= 80 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {d.uptime}% uptime
                      </div>
                      <div className="text-xs text-slate-400">{d.daysLeft}d left</div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between text-sm">
                    <span className="text-slate-400">Perceived rewards</span>
                    <span className={d.uptime >= 80 ? 'text-amber-300' : 'text-slate-500'}>
                      {d.uptime >= 80 ? `${d.perceivedReward} METAL` : 'Paused (uptime < 80%)'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">Past Delegations</h2>
            <p className="text-xs text-slate-500 mb-3">Use this to refine your next node choice</p>
            <div className="space-y-2">
              {past.map((p, i) => (
                <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 flex justify-between text-sm">
                  <div>
                    <div>{p.node}</div>
                    <div className="text-xs text-slate-500">{p.note}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400">{p.earned} METAL</div>
                    <div className="text-xs text-slate-400">{p.uptime}% uptime · {p.fee}% fee</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <h2 className="text-sm font-medium mb-2">Alerts</h2>
            <div className="text-xs text-slate-400 space-y-1">
              <div>• ForgeX ends in 15 days</div>
              <div>• METAL FORGE has stayed above 99% uptime</div>
            </div>
          </section>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-10 text-center">
        Free dashboard · Wallet connection coming · Reward tally only counts above 80% uptime
      </p>
    </div>
  )
}

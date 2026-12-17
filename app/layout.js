import './globals.css'

export const metadata = {
  title: 'StakeRoom — METAL Staking',
  description: 'See Metal validators with exact capacity openings. Full nodes hidden in the wallet are visible here.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <header className="border-b border-slate-800 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-semibold tracking-tight">StakeRoom</h1>
            <nav className="text-sm text-slate-400">
              <span className="mr-4">Validators</span>
              <span>Members</span>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}

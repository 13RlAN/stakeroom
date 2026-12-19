
import './globals.css'

export const metadata = {
  title: 'StakeRoom — METAL Staking',
  description: 'See Metal validators with exact capacity openings. Full nodes hidden in the wallet are visible here.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <header className="border-b border-amber-900/40 bg-gradient-to-b from-slate-950 to-slate-900/80 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <a href="/" className="text-xl font-semibold tracking-tight text-amber-100 hover:text-amber-200">StakeRoom</a>
            <nav className="text-sm text-slate-400 flex gap-4">
              <a href="/" className="hover:text-amber-200">Validators</a>
              <a href="/dashboard" className="hover:text-amber-200">Dashboard</a>
              <a href="/members" className="hover:text-amber-200">Members</a>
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

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-2">METAL Validators</h2>
        <p className="text-slate-400 text-sm">
          Exact capacity openings. Full nodes the wallet hides are listed here.
        </p>
      </div>

      <div className="border border-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Node</th>
              <th className="text-left px-4 py-3 font-medium">Fee</th>
              <th className="text-left px-4 py-3 font-medium">Capacity Opening</th>
              <th className="text-left px-4 py-3 font-medium">Ends</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-800">
              <td className="px-4 py-3">Example Node</td>
              <td className="px-4 py-3">2.00%</td>
              <td className="px-4 py-3 text-emerald-400">42,500 METAL</td>
              <td className="px-4 py-3 text-slate-400">in 12d</td>
            </tr>
            <tr className="border-t border-slate-800">
              <td className="px-4 py-3">Another Node</td>
              <td className="px-4 py-3">5.00%</td>
              <td className="px-4 py-3 text-slate-500">Full</td>
              <td className="px-4 py-3 text-slate-400">in 48d</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500 mt-6">
        Public view — exact capacity amounts shown. Member features coming.
      </p>
    </div>
  )
}

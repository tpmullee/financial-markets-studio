export default function Architecture(){
  const structure=`apps/
  api/                 # FastAPI app (PoC routes)
  web/                 # Next.js dashboard (this site)
packages/
  finlab_core/
    data/{clients,storage,utils}
    models/{regime,risk}
    backtest/engine.py
    workflows/regime_graph.py
legacy/
  app_legacy/          # quarantined older app (not packaged)
data/
  market.duckdb        # local cache
tests/                 # 3 passing tests`;
  return (<div className="p-6 space-y-4">
    <h1 className="text-xl font-semibold">Architecture</h1>
    <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
      <h2 className="text-sm opacity-80 mb-2">Monorepo layout</h2>
      <pre className="text-xs leading-5 overflow-auto">{structure}</pre>
    </section>
    <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
      <h2 className="text-sm opacity-80 mb-2">Notes</h2>
      <ul className="list-disc pl-5 text-sm text-neutral-300 space-y-1">
        <li><b>apps/api</b>: FastAPI with regime PoCs, CSV ingest, rolling metrics, and presets.</li>
        <li><b>packages/finlab_core</b>: reusable core (data clients, cache, models, backtests, workflows).</li>
        <li><b>DuckDB</b>: local cache at <code>data/market.duckdb</code> for demo-speed replays.</li>
        <li><b>LangGraph</b>: simple 4-node pipeline for orchestration cred.</li>
      </ul>
    </section>
  </div>);
}

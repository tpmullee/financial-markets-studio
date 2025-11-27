'use client';
import Link from 'next/link';

const tiles = [
  { href:'/exchange', title:'Edge Exchange', desc:'Live order book & fills for explaining liquidity, pricing, and latency trade-offs.' },
  { href:'/regime', title:'Regime Intelligence', desc:'Trend/volatility regimes with risk-targeted sizing for steadier P&L.' },
  { href:'/api-lab', title:'Edge API Lab', desc:'Interactive endpoints for analysts & engineers; parameters + live results.' },
  { href:'/datasets', title:'Data Fabric', desc:'CSV ingest and connectors with normalized OHLCV & local caching.' },
  { href:'/architecture', title:'Architecture', desc:'Composability, orchestration, and data flow behind the lab.' },
];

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
tests/                 # 3 passing tests
`;

export default function Home() {
  const apiBase=process.env.NEXT_PUBLIC_API_BASE||'http://localhost:8000';
  return (
    <div className="space-y-6">
      <section className="px-2">
        <h1 className="text-2xl font-semibold">Fin Markets Lab</h1>
        <p className="text-muted mt-1">
          A compounding set of **building blocks** for finance: analytics, trading UX, and data fabric.
          The goal is to shorten time-to-value—turn ideas into investor-grade experiences quickly,
          reuse orchestration, and keep decisions explainable for leaders and clients.
          Open <a className="link" href={`${apiBase}/docs`} target="_blank">Swagger</a> for the live API.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiles.map(t=>(
          <Link key={t.href} href={t.href} className="card hover:opacity-95">
            <div className="text-base font-semibold">{t.title}</div>
            <div className="text-sm text-muted mt-1">{t.desc}</div>
          </Link>
        ))}
      </section>

      <section className="panel p-4">
        <h2 className="text-sm opacity-80 mb-2">Repository structure</h2>
        <pre className="text-xs leading-5 overflow-auto">{structure}</pre>
      </section>

      <section className="panel p-4">
        <h2 className="text-sm opacity-80 mb-2">What’s included</h2>
        <ul className="list-disc pl-5 text-sm space-y-1">
          <li>Regime signals with volatility targeting (steadier P&amp;L, explainable risk)</li>
          <li>Exchange visuals for liquidity, spread and execution education</li>
          <li>LangGraph orchestration so workflows are reusable and auditable</li>
          <li>DuckDB cache + zero-key YFinance for instant demos and tests</li>
          <li>CSV ingest &amp; connectors to bring enterprise data on day one</li>
        </ul>
      </section>
    </div>
  );
}

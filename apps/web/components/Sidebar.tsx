'use client';
import NavLink from './NavLink';
import {
  Newspaper,
  Home,
  Activity,
  Database,
  LineChart,
  Layers,
  FlaskConical,
  Landmark,
  Link2,
} from 'lucide-react';
import Link from 'next/link';

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 p-4">
      <div className="panel h-full flex flex-col">
        {/* Title + Intro */}

        <div className="px-2 pt-2">
          <div className="text-lg font-semibold tracking-tight">Fin Markets Lab</div>
          <div className="text-xs text-muted">Unified finance models &amp; API</div>

          {/* Business-centric purpose */}
          <p className="text-xs text-muted mt-3 leading-5">
            Compress time-to-value for financial software. 

            These building blocks let you ship institutional-grade analytics, trading UX faster with resuable explainability, integrated data and orchestration.
          </p>
        </div>

        {/* Nav groups (renamed where appropriate) */}
        <nav className="mt-4 space-y-1 px-2">
          <div className="text-[10px] uppercase tracking-wide text-muted mt-2 mb-1">Applications</div>
          <NavLink href="/" icon={<Home size={16} />}>Home</NavLink>
          <NavLink href="/regime" icon={<Activity size={16} />}>Regime Intelligence</NavLink>
          <NavLink href="/exchange" icon={<Landmark size={16} />}>Edge Exchange</NavLink>
          <NavLink href="/metrics" icon={<LineChart size={16} />}>Risk Metrics</NavLink>

          <div className="text-[10px] uppercase tracking-wide text-muted mt-3 mb-1">APIs</div>
          <NavLink href="/api-lab" icon={<FlaskConical size={16} />}>Edge API Lab</NavLink>
          <NavLink href="/api" icon={<Newspaper size={16} />}>API (Swagger)</NavLink>

          <div className="text-[10px] uppercase tracking-wide text-muted mt-3 mb-1">Data Fabric &amp; Infrastructure</div>
          <NavLink href="/datasets" icon={<Database size={16} />}>Datasets</NavLink>
          <NavLink href="/connectors" icon={<Layers size={16} />}>Connectors</NavLink>

          <div className="text-[10px] uppercase tracking-wide text-muted mt-3 mb-1">Documentation</div>
          <NavLink href="/architecture" icon={<Layers size={16} />}>Architecture</NavLink>
        </nav>

        {/* Footer */}
        <div className="mt-auto text-xs text-muted px-3 py-3">
          <p>Repo: <code>fin-markets-lab</code></p>
          <p>Backend: FastAPI &amp; LangGraph</p>
          <p>Data: DuckDB cache</p>
        </div>
      </div>
    </aside>
  );
}

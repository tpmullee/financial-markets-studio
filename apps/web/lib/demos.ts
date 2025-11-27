export type Param = {
  name: string; label: string; type: 'text'|'number'|'file'|'boolean';
  required?: boolean; default?: any; min?: number; max?: number; step?: number;
};

export type ApiSpec = {
  id: string;
  title: string;
  tagline: string;         // business-first benefit
  tech?: string;           // short tech tags
  method: 'GET'|'POST';
  path: string;            // e.g. /poc/regime/backtest
  params: Param[];
};

const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

export const apiDemos: ApiSpec[] = [
  {
    id: 'regime-backtest',
    title: 'Regime Backtest',
    tagline: 'Detects market regimes and sizes positions by risk to stabilize returns.',
    tech: 'FastAPI · EWMA vol · LangGraph',
    method: 'GET',
    path: '/poc/regime/backtest',
    params: [
      { name: 'symbol', label: 'Symbol', type: 'text', default: 'SPY', required: true },
      { name: 'start', label: 'Start', type: 'text', default: '2017-01-01', required: true },
      { name: 'end', label: 'End', type: 'text', default: '2025-11-01', required: true },
      { name: 'target_vol', label: 'Target Vol (0.05–0.30)', type: 'number', default: 0.10, min: 0.05, max: 0.30, step: 0.01 },
      { name: 'refresh', label: 'Refresh cache', type: 'boolean', default: false },
    ],
  },
  {
    id: 'regime-equity',
    title: 'Equity Curve',
    tagline: 'Generates risk-targeted strategy equity for quick performance visuals.',
    tech: 'Vector backtest · DuckDB cache',
    method: 'GET',
    path: '/poc/regime/equity',
    params: [
      { name: 'symbol', label: 'Symbol', type: 'text', default: 'SPY', required: true },
      { name: 'start', label: 'Start', type: 'text', default: '2017-01-01', required: true },
      { name: 'end', label: 'End', type: 'text', default: '2025-11-01', required: true },
      { name: 'target_vol', label: 'Target Vol', type: 'number', default: 0.10, min: 0.05, max: 0.30, step: 0.01 },
      { name: 'refresh', label: 'Refresh cache', type: 'boolean', default: false },
    ],
  },
  {
    id: 'rolling-metrics',
    title: 'Rolling Metrics',
    tagline: 'Exec view of rolling Sharpe and drawdown for any asset.',
    tech: 'Pandas · Risk analytics',
    method: 'GET',
    path: '/poc/alpha/rolling',
    params: [
      { name: 'symbol', label: 'Symbol', type: 'text', default: 'SPY', required: true },
      { name: 'start', label: 'Start', type: 'text', default: '2017-01-01', required: true },
      { name: 'end', label: 'End', type: 'text', default: '2025-11-01', required: true },
      { name: 'window', label: 'Window (days)', type: 'number', default: 60, min: 20, max: 252, step: 1 },
    ],
  },
  {
    id: 'csv-upload',
    title: 'CSV Upload → CUSTOM:name',
    tagline: 'Bring-your-own data. Instantly backtest against your series.',
    tech: 'FormData · Validated ingest',
    method: 'POST',
    path: '/poc/data/upload',
    params: [
      { name: 'name', label: 'Dataset Name', type: 'text', default: 'my_series', required: true },
      { name: 'file', label: 'CSV File', type: 'file', required: true },
    ],
  },
];

export type Showcase = {
  id: string; title: string; blurb: string; tech?: string; href: string;
};

export const modelShowcase: Showcase[] = [
  {
    id: 'regime',
    title: 'Regime-Aware Momentum',
    blurb: 'LLM-orchestrated pipeline that classifies trend/volatility regimes to reduce whipsaw. Business value: steadier P&L with explainable guardrails.',
    tech: 'LangGraph · EWMA · FastAPI',
    href: '/regime',
  },
];

export const connectorShowcase: Showcase[] = [
  {
    id: 'yfinance',
    title: 'Yahoo Finance (no key)',
    blurb: 'Zero-friction market data for demos and prototyping. Auto-normalized OHLCV.',
    tech: 'yfinance · Pandas',
    href: '/datasets',
  },
  {
    id: 'duckdb',
    title: 'Local DuckDB Cache',
    blurb: 'Milliseconds reloads; reproducible results for exec demos and tests.',
    tech: 'DuckDB',
    href: '/architecture',
  },
  {
    id: 'csv',
    title: 'CSV Ingest',
    blurb: 'Self-serve data onboarding → CUSTOM:<name> available in all endpoints.',
    tech: 'FormData · Validators',
    href: '/datasets',
  },
];

'use client';
import { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

type MetricBlock={cagr:number;sharpe:number;max_drawdown:number;equity_end:number;days:number;last_signal:number;last_vol:number;target_vol:number;};
type BacktestResp={ok:boolean;symbol:string;metrics:MetricBlock;sample:{date:string;close:number;regime:string;signal:number;vol:number;z:number;}[]};
type PointsResp={ok:boolean;symbol:string;points:{date:string;equity?:number;rolling_sharpe?:number;drawdown?:number;}[]};
type PresetResp={ok:boolean;name:string;config:{z_thresh:number;span_fast:number;span_slow:number;target_vol:number;}};
const apiBase=process.env.NEXT_PUBLIC_API_BASE||'http://localhost:8000';

export default function Page(){
  const [symbol,setSymbol]=useState('SPY'); const [start,setStart]=useState('2017-01-01'); const [end,setEnd]=useState('2025-11-01');
  const [targetVol,setTargetVol]=useState(0.10); const [preset,setPreset]=useState('balanced');
  const [metrics,setMetrics]=useState<MetricBlock|null>(null); const [sample,setSample]=useState<BacktestResp['sample']>([]);
  const [equity,setEquity]=useState<PointsResp['points']>([]); const [rolling,setRolling]=useState<PointsResp['points']>([]);
  const [loading,setLoading]=useState(false); const [msg,setMsg]=useState<string|null>(null); const [err,setErr]=useState<string|null>(null);
  async function fetchAll(refresh=false){
    setLoading(true); setErr(null); setMsg(null);
    const q=`symbol=${encodeURIComponent(symbol)}&start=${start}&end=${end}&target_vol=${targetVol}${refresh?'&refresh=true':''}`;
    try{
      const [bt,eq,rl]=await Promise.all([
        fetch(`${apiBase}/poc/regime/backtest?${q}`).then(r=>r.json()),
        fetch(`${apiBase}/poc/regime/equity?${q}`).then(r=>r.json()),
        fetch(`${apiBase}/poc/alpha/rolling?symbol=${encodeURIComponent(symbol)}&start=${start}&end=${end}`).then(r=>r.json()),
      ]);
      if(!bt.ok) throw new Error(bt.error||'Backtest failed');
      if(!eq.ok) throw new Error(eq.error||'Equity failed');
      if(!rl.ok) throw new Error(rl.error||'Rolling failed');
      setMetrics(bt.metrics); setSample(bt.sample); setEquity(eq.points); setRolling(rl.points); setMsg('Refreshed');
    }catch(e:any){ setErr(e.message); } finally{ setLoading(false); }
  }
  useEffect(()=>{ fetchAll(false); /* eslint-disable-next-line */ },[]);
  async function applyPreset(name:string){ const res:PresetResp=await fetch(`${apiBase}/poc/preset/regime?name=${name}`).then(r=>r.json()); if(res.ok){ setPreset(name); setTargetVol(res.config.target_vol);} }
  const last=useMemo(()=>sample.at(-1),[sample]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Regime Demo</h1>

      <section className="grid grid-cols-1 md:grid-cols-6 gap-3">
        <input className="panel px-3 py-2" value={symbol} onChange={e=>setSymbol(e.target.value)} placeholder="Symbol or CUSTOM:name"/>
        <input className="panel px-3 py-2" value={start} onChange={e=>setStart(e.target.value)}/>
        <input className="panel px-3 py-2" value={end} onChange={e=>setEnd(e.target.value)}/>
        <select className="panel px-3 py-2" value={preset} onChange={e=>applyPreset(e.target.value)}>
          <option value="conservative">conservative</option><option value="balanced">balanced</option><option value="aggressive">aggressive</option>
        </select>
        <div className="panel px-3 py-2 min-w-0">
          <div className="text-xs text-muted">Target Vol: {(targetVol*100).toFixed(0)}%</div>
          <input type="range" min="0.05" max="0.30" step="0.01" value={targetVol}
                 onChange={e=>setTargetVol(parseFloat(e.target.value))} className="w-full"/>
        </div>
        <button onClick={()=>fetchAll(false)} className="accent text-white rounded-xl px-3 py-2">Run</button>
      </section>

      {err && <div className="panel border-red-700 text-red-200 p-3">Error: {err}</div>}
      {msg && <div className="text-emerald-400 text-sm">{msg}</div>}

      <section className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <KPI title="CAGR" value={fmtPct(metrics?.cagr)}/>
        <KPI title="Sharpe" value={metrics?.sharpe?.toFixed(2)}/>
        <KPI title="MaxDD" value={fmtPct(metrics?.max_drawdown)}/>
        <KPI title="Equity×" value={metrics?.equity_end?.toFixed(2)}/>
        <KPI title="Last Sig" value={last? (last.signal?'LONG':'FLAT'):'—'}/>
        <KPI title="Last Vol (d)" value={last? last.vol.toFixed(4):'—'}/>
      </section>

      <section className="panel p-4 min-w-0">
        <h2 className="text-sm mb-2 text-muted">Equity Curve</h2>
        <div className="h-56 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={equity}><XAxis dataKey="date" hide/><YAxis hide/><Tooltip contentStyle={{background:'#0a0a0a',border:'1px solid #333'}}/><Line type="monotone" dataKey="equity" dot={false} strokeWidth={2}/></LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title="Rolling Sharpe (ann.)" data={rolling} dataKey="rolling_sharpe"/>
        <ChartCard title="Drawdown" data={rolling} dataKey="drawdown"/>
      </section>

      <section className="panel p-4">
        <h2 className="text-sm mb-3 text-muted">Latest observations</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted"><tr><th className="text-left p-2">Date</th><th className="text-right p-2">Close</th><th className="text-center p-2">Regime</th><th className="text-center p-2">Signal</th><th className="text-right p-2">Vol</th><th className="text-right p-2">z</th></tr></thead>
            <tbody>{sample.slice().reverse().map((r,i)=>(
              <tr key={i} className="border-t border-subtle">
                <td className="p-2">{r.date}</td><td className="p-2 text-right">{r.close.toFixed(2)}</td>
                <td className="p-2 text-center">{r.regime}</td><td className="p-2 text-center">{r.signal?'LONG':'FLAT'}</td>
                <td className="p-2 text-right">{r.vol.toFixed(4)}</td><td className="p-2 text-right">{r.z.toFixed(2)}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </section>
      {loading && <div className="text-center text-muted">Loading…</div>}
    </div>
  );
}
function KPI({title,value}:{title:string;value:any}){ return (<div className="panel p-3"><div className="text-xs text-muted">{title}</div><div className="text-lg font-semibold">{value??'—'}</div></div>); }
function ChartCard({title,data,dataKey}:{title:string;data:any[];dataKey:string}){ return (
  <div className="panel p-4 min-w-0"><h2 className="text-sm mb-2 text-muted">{title}</h2>
    <div className="h-48 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}><XAxis dataKey="date" hide/><YAxis hide/><Tooltip contentStyle={{background:'#0a0a0a',border:'1px solid #333'}}/><Line type="monotone" dataKey={dataKey} dot={false} strokeWidth={2}/></LineChart>
      </ResponsiveContainer>
    </div>
  </div>); }
function fmtPct(x?:number){ if(x==null) return '—'; return (x*100).toFixed(2)+'%'; }

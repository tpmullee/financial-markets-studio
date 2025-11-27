'use client';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
const apiBase=process.env.NEXT_PUBLIC_API_BASE||'http://localhost:8000';
export default function Metrics(){
  const [symbol,setSymbol]=useState('SPY'); const [start,setStart]=useState('2017-01-01'); const [end,setEnd]=useState('2025-11-01');
  const [points,setPoints]=useState<any[]>([]); const [err,setErr]=useState<string|null>(null);
  async function load(){ setErr(null); try{ const r=await fetch(`${apiBase}/poc/alpha/rolling?symbol=${encodeURIComponent(symbol)}&start=${start}&end=${end}`).then(r=>r.json()); if(!r.ok) throw new Error(r.error); setPoints(r.points);}catch(e:any){setErr(e.message);} }
  useEffect(()=>{ load(); /* eslint-disable-next-line */ },[]);
  return (<div className="space-y-4">
    <h1 className="text-2xl font-semibold">Rolling Metrics</h1>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      <input className="panel px-3 py-2" value={symbol} onChange={e=>setSymbol(e.target.value)}/>
      <input className="panel px-3 py-2" value={start} onChange={e=>setStart(e.target.value)}/>
      <input className="panel px-3 py-2" value={end} onChange={e=>setEnd(e.target.value)}/>
      <button onClick={load} className="accent text-white rounded-xl px-3 py-2">Run</button>
    </div>
    {err && <div className="panel p-3 border-red-700 text-red-200">Error: {err}</div>}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card title="Rolling Sharpe (ann.)"><Chart data={points} dataKey="rolling_sharpe"/></Card>
      <Card title="Drawdown"><Chart data={points} dataKey="drawdown"/></Card>
    </div>
  </div>); }
function Card({title,children}:{title:string;children:any}){ return <section className="panel p-4 min-w-0"><h2 className="text-sm text-muted mb-2">{title}</h2>{children}</section>; }
function Chart({data,dataKey}:{data:any[];dataKey:string}){ return <div className="h-56 min-w-0"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><XAxis dataKey="date" hide/><YAxis hide/><Tooltip contentStyle={{background:'#0a0a0a',border:'1px solid #333'}}/><Line type="monotone" dataKey={dataKey} dot={false} strokeWidth={2}/></LineChart></ResponsiveContainer></div>; }

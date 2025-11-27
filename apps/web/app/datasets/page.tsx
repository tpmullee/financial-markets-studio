'use client';
import { useState } from 'react';
const apiBase=process.env.NEXT_PUBLIC_API_BASE||'http://localhost:8000';
export default function Datasets(){
  const [msg,setMsg]=useState<string|null>(null); const [err,setErr]=useState<string|null>(null);
  async function onUploadCSV(e:React.ChangeEvent<HTMLInputElement>){
    if(!e.target.files||!e.target.files[0]) return;
    const f=e.target.files[0]; const base=f.name.replace(/\.[^/.]+$/,'').toLowerCase().replace(/[^a-z0-9_-]/g,'');
    const form=new FormData(); form.append('name',base); form.append('file',f);
    setMsg(null); setErr(null);
    try{ const r=await fetch(`${apiBase}/poc/data/upload?name=${base}`,{method:'POST',body:form}).then(x=>x.json());
      if(!r.ok) throw new Error(r.error||'Upload failed'); setMsg(`Uploaded ${f.name} as CUSTOM:${base} (${r.rows} rows).`);
    }catch(e:any){ setErr(e.message); }
  }
  return (<div className="p-6 space-y-4">
    <h1 className="text-xl font-semibold">Datasets (CSV upload)</h1>
    <p className="text-sm text-neutral-400">Headers accepted: date, open, high, low, close, volume (case/spacing flexible).</p>
    <input type="file" accept=".csv" onChange={onUploadCSV} className="text-sm file:mr-3 file:bg-neutral-800 file:border-0 file:px-3 file:py-2 file:rounded-xl"/>
    {msg && <div className="text-emerald-400 text-sm">{msg}</div>}
    {err && <div className="text-red-400 text-sm">{err}</div>}
  </div>);
}

'use client';
import { useMemo, useState } from 'react';
import type { ApiSpec } from '@/lib/demos';

function pretty(obj:any){ try { return JSON.stringify(obj, null, 2); } catch { return String(obj); } }

export default function ApiTester({ spec }:{ spec: ApiSpec }) {
  const [values, setValues] = useState<Record<string, any>>(
    Object.fromEntries(spec.params.map(p => [p.name, p.default ?? '']))
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';
  const url = useMemo(() => base + spec.path, [base, spec.path]);

  const onChange = (name:string, v:any) => setValues(s => ({...s, [name]: v}));

  async function run() {
    setLoading(true); setResult(null);
    try {
      let res;
      if (spec.method === 'GET') {
        const search = new URLSearchParams();
        for (const p of spec.params) {
          const v = values[p.name];
          if (v === '' || v === undefined || v === null) continue;
          if (p.type === 'boolean') search.set(p.name, v ? 'true' : 'false');
          else search.set(p.name, String(v));
        }
        res = await fetch(`${url}?${search.toString()}`);
      } else {
        // POST with FormData (supports file + fields)
        const fd = new FormData();
        for (const p of spec.params) {
          const v = values[p.name];
          if (v === undefined || v === null) continue;
          if (p.type === 'file' && v instanceof File) fd.append('file', v);
          else fd.append(p.name, v);
        }
        res = await fetch(`${url}?name=${encodeURIComponent(values['name'] ?? '')}`, { method: 'POST', body: fd });
      }
      const json = await res.json();
      setResult(json);
    } catch (e:any) {
      setResult({ ok:false, error: e.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{spec.tagline}{spec.tech ? ` · ${spec.tech}` : ''}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {spec.params.map(p => (
          <div key={p.name} className="space-y-1">
            <div className="text-xs text-muted">{p.label}</div>
            {p.type === 'text' && (
              <input className="panel px-3 py-2 w-full" value={values[p.name] ?? ''} onChange={e=>onChange(p.name, e.target.value)} />
            )}
            {p.type === 'number' && (
              <input type="number" className="panel px-3 py-2 w-full"
                value={values[p.name] ?? p.default ?? 0}
                min={p.min} max={p.max} step={p.step}
                onChange={e=>onChange(p.name, parseFloat(e.target.value))} />
            )}
            {p.type === 'boolean' && (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={!!values[p.name]} onChange={e=>onChange(p.name, e.target.checked)} />
                <span className="text-sm">Enabled</span>
              </label>
            )}
            {p.type === 'file' && (
              <input type="file" accept=".csv" onChange={e=>onChange(p.name, e.target.files?.[0] ?? null)} />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button onClick={run} disabled={loading} className="accent text-white rounded-xl px-3 py-2">
          {loading ? 'Running…' : `Call ${spec.method}`}
        </button>
        <div className="text-xs text-muted">{url}</div>
      </div>

      <pre className="panel p-3 text-xs overflow-auto max-h-[50vh]">{result ? pretty(result) : 'Result will appear here.'}</pre>
    </div>
  );
}

'use client';
import { connectorShowcase } from '@/lib/demos';
import Link from 'next/link';

export default function Connectors(){
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Connectors</h1>
      <p className="text-muted">Data and infra pieces that make demos reliable and fast.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {connectorShowcase.map(c=>(
          <div key={c.id} className="card">
            <div className="text-base font-semibold">{c.title}</div>
            <div className="text-sm text-muted mt-1">{c.blurb}</div>
            {c.tech && <div className="text-xs text-muted mt-2">{c.tech}</div>}
            <Link href={c.href} className="accent text-white rounded-xl inline-block mt-3 px-3 py-2">See in action</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

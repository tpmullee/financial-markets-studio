'use client';
import { modelShowcase } from '@/lib/demos';
import Link from 'next/link';

export default function Models(){
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Models</h1>
      <p className="text-muted">Short, investor-ready descriptions with the tech under the hood.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {modelShowcase.map(m=>(
          <div key={m.id} className="card">
            <div className="text-base font-semibold">{m.title}</div>
            <div className="text-sm text-muted mt-1">{m.blurb}</div>
            {m.tech && <div className="text-xs text-muted mt-2">{m.tech}</div>}
            <Link href={m.href} className="accent text-white rounded-xl inline-block mt-3 px-3 py-2">Open</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

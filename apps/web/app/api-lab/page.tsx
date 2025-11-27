'use client';
import { useState } from 'react';
import { apiDemos } from '@/lib/demos';
import Modal from '@/components/Modal';
import ApiTester from '@/components/ApiTester';

export default function ApiLab(){
  const [openId, setOpenId] = useState<string|null>(null);
  const current = apiDemos.find(d => d.id === openId) || null;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">API Lab</h1>
      <p className="text-muted">Clickable tiles with an in-place tester. For execs: short benefit; for engineers: parameters and live result.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {apiDemos.map(d=>(
          <div key={d.id} className="card hover:opacity-95 cursor-pointer" onClick={()=>setOpenId(d.id)}>
            <div className="text-base font-semibold">{d.title}</div>
            <div className="text-sm text-muted mt-1">{d.tagline}</div>
            {d.tech && <div className="text-xs mt-2 text-muted">{d.tech}</div>}
          </div>
        ))}
      </div>

      <Modal open={!!current} title={current?.title || ''} onClose={()=>setOpenId(null)}>
        {current && <ApiTester spec={current}/>}
      </Modal>
    </div>
  );
}

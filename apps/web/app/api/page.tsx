'use client';
import { useEffect } from 'react';
export default function Api(){
  const base=process.env.NEXT_PUBLIC_API_BASE||'http://localhost:8000';
  useEffect(()=>{ window.location.href=`${base}/docs`; },[base]);
  return <div className="p-6">Opening <a className="underline" href={`${base}/docs`}>Swagger</a>…</div>;
}

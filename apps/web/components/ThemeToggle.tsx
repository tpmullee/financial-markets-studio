'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
export default function ThemeToggle(){
  const [theme,setTheme]=useState<'light'|'dark'>('dark');
  useEffect(()=>{ const t=(localStorage.getItem('finlab_theme') as any)||'dark';
    document.documentElement.dataset.theme=t; setTheme(t); },[]);
  const flip=()=>{ const next=theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next; localStorage.setItem('finlab_theme',next); setTheme(next); };
  return (<button onClick={flip} className="flex items-center gap-2 px-3 py-2 rounded-xl border-subtle panel hover:opacity-90">
    {theme==='dark'?<Sun size={16}/>:<Moon size={16}/>} <span className="text-sm">{theme==='dark'?'Light mode':'Dark mode'}</span>
  </button>);
}

'use client';
export default function Modal({ open, title, onClose, children }:{
  open:boolean; title:string; onClose:()=>void; children:any;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}/>
      <div className="relative panel w-[min(900px,90vw)] max-h-[85vh] overflow-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-base font-semibold">{title}</div>
          <button onClick={onClose} className="text-muted hover:opacity-80">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

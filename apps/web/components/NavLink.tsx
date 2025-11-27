'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
export default function NavLink({ href, icon, children }:{
  href:string; icon?:React.ReactNode; children:React.ReactNode;
}) {
  const pathname = usePathname(); const active = pathname===href;
  return (
    <Link href={href}
      className={clsx('flex items-center gap-2 px-3 py-2 rounded-xl text-sm',
        active ? 'bg-neutral-800 text-white' : 'text-neutral-300 hover:bg-neutral-900 hover:text-white')}>
      {icon}{children}
    </Link>
  );
}

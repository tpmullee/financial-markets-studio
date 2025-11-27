'use client';
import ThemeToggle from './ThemeToggle';

export default function TopBar() {
  return (
    <div className="sticky top-0 z-20 bg-app" style={{backdropFilter:'saturate(120%) blur(2px)'}}>
      <div className="px-6 py-4 border-b border-subtle flex items-center justify-between">
        <div className="text-lg font-semibold tracking-wide">Fin Markets Lab</div>
        <ThemeToggle />
      </div>
    </div>
  );
}

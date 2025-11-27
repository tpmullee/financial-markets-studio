// apps/web/app/layout.tsx
import './globals.css';
import Script from 'next/script';
import { riviera } from './fonts';          

export const metadata = {
  title: 'Fin Markets Lab',
  description: 'Unified finance models, API, and demos',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // @ts-ignore
  const Sidebar = require('../components/Sidebar').default;
  // @ts-ignore
  const TopBar = require('../components/TopBar').default;

  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">{`
          try {
            var t = localStorage.getItem('finlab_theme') || 'dark';
            document.documentElement.dataset.theme = t;
          } catch (e) {}
        `}</Script>
      </head>
      <body className={`${riviera.variable} bg-app text-app`}>
        <Sidebar />
        <main className="ml-64 min-h-dvh">
          <TopBar />
          <div className="px-6 py-6">{children}</div>
        </main>
      </body>
    </html>
  );
}

import localFont from 'next/font/local';

export const riviera = localFont({
  src: [
    { path: '../public/fonts/rivieranights/RivieraNights-Ultralight.woff2',      weight: '200', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-UltralightItalic.woff2',weight: '200', style: 'italic' },
    { path: '../public/fonts/rivieranights/RivieraNights-Light.woff2',           weight: '300', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-LightItalic.woff2',     weight: '300', style: 'italic' },
    { path: '../public/fonts/rivieranights/RivieraNights-Regular.woff2',         weight: '400', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-Italic.woff2',          weight: '400', style: 'italic' },
    { path: '../public/fonts/rivieranights/RivieraNights-Medium.woff2',          weight: '500', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-MediumItalic.woff2',    weight: '500', style: 'italic' },
    { path: '../public/fonts/rivieranights/RivieraNights-Bold.woff2',            weight: '700', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-BoldItalic.woff2',      weight: '700', style: 'italic' },
    { path: '../public/fonts/rivieranights/RivieraNights-Black.woff2',           weight: '900', style: 'normal' },
    { path: '../public/fonts/rivieranights/RivieraNights-BlackItalic.woff2',     weight: '900', style: 'italic' },
  ],
  display: 'swap',
  preload: true,
  variable: '--font-brand',
});

import { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';

// Next publica este archivo en /manifest.webmanifest y agrega el <link> solo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: BRAND.fullName,
    short_name: BRAND.name,
    description: BRAND.description,
    lang: 'es-MX',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: BRAND.backgroundColor,
    theme_color: BRAND.themeColor,
    categories: ['travel', 'navigation'],
    icons: [
      {
        src: '/icons/tlaxgo-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/tlaxgo-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}

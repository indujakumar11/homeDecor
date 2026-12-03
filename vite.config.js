import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site's public address, for search engines and link previews (canonical
// URL, Open Graph image, structured data, sitemap). Defaults to the live
// Cloudflare address; once a custom domain is connected, set SITE_URL as a
// build variable (e.g. https://www.example.com) and redeploy.
const SITE_URL = (process.env.SITE_URL || 'https://homedecor.homedecor-blackshade.workers.dev').replace(/\/+$/, '')

// Fills __SITE_URL__ in index.html, and writes robots.txt and sitemap.xml
// into the build. The site uses hash routes (/#/about), which search engines
// treat as the home page, so the sitemap lists just that one URL.
function seo() {
  return {
    name: 'seo',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('__SITE_URL__', SITE_URL),
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n  </url>\n` +
          '</urlset>\n',
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seo()],
  base: '/',
})

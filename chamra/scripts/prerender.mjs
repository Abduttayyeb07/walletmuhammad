// Runs after `vite build`. Writes finished HTML for each page into dist/, so the browser
// can show the page before JavaScript loads. Pages that depend on the visitor's cart
// (cart, checkout, order) use dist/app.html, an empty shell that the app fills in.

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, '.vite', 'manifest.json'), 'utf8'))
const { render, routes } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href)

// The empty shell, served for every route that isn't prebuilt (see vercel.json).
fs.writeFileSync(path.join(DIST, 'app.html'), template)

// The stylesheet is small (about 7 KB compressed), so prebuilt pages carry it inline.
// That saves a round trip before the first paint, which matters most on slow mobile data.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/)
const inlineCss = cssLink ? `<style>${fs.readFileSync(path.join(DIST, cssLink[1]), 'utf8')}</style>` : null

// Which page file each route needs, so its code can start downloading straight away.
const pageFile = (url) => {
  if (url === '/') return null
  if (url.startsWith('/product/')) return 'src/pages/ProductPage.jsx'
  if (url.startsWith('/policies/')) return 'src/pages/Policy.jsx'
  const name = { '/shop': 'Shop', '/about': 'About', '/faq': 'Faq', '/contact': 'Contact', '/track': 'TrackOrder' }[url]
  return `src/pages/${name}.jsx`
}

const preloadsFor = (src) => {
  if (!src || !manifest[src]) return ''
  const seen = new Set()
  const walk = (key) => {
    const entry = manifest[key]
    if (!entry || seen.has(entry.file)) return
    seen.add(entry.file)
    for (const imp of entry.imports || []) if (!manifest[imp]?.isEntry) walk(imp)
  }
  walk(src)
  // Skip files the template already preloads.
  return [...seen].filter((f) => !template.includes(`/${f}"`)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`).join('\n    ')
}

for (const url of routes) {
  const rendered = await render(url)

  // React puts each page's <title> and <meta> at the start; move them into <head>.
  const head = rendered.match(/^(?:<title>[\s\S]*?<\/title>|<meta[^>]*\/?>|<link[^>]*\/?>)*/)[0]
  const body = rendered.slice(head.length)

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `  ${head}\n    ${preloadsFor(pageFile(url))}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  if (inlineCss) html = html.replace(cssLink[0], () => inlineCss)

  const file = url === '/' ? 'index.html' : `${url.slice(1)}.html`
  fs.mkdirSync(path.dirname(path.join(DIST, file)), { recursive: true })
  fs.writeFileSync(path.join(DIST, file), html)
}

fs.rmSync('dist-ssr', { recursive: true, force: true })
console.log(`Prerendered ${routes.length} pages.`)

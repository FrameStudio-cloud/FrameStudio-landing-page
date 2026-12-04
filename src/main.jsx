import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

/**
 * The prerendered HTML already holds this route's title, description and
 * canonical in <head>. React 19 renders its own copies — it does not adopt
 * tags it did not create — and `createRoot` never removes the static ones. The
 * result was two of every head tag in the live DOM, and after an in-app
 * navigation two *different* canonicals, because the entry page's tag survived.
 *
 * Clearing the static copies before the mount leaves exactly one of each, owned
 * by React, so a route change replaces it instead of stacking another beside it.
 * A crawler that does not execute JavaScript still reads the prerendered tags;
 * this only removes them once the app is about to take over.
 */
const PRERENDERED_METADATA = [
  'head > title',
  'head > meta[name="description"]',
  'head > link[rel="canonical"]',
  'head > meta[property^="article:"]',
  // PageMeta renders these per route; the shell no longer holds them, so these
  // selectors only ever remove the copy the prerender saved.
  'head > meta[property="og:url"]',
  'head > meta[property="og:title"]',
  'head > meta[property="og:description"]',
  'head > meta[property="og:type"]',
  'head > meta[property="og:image"]',
  'head > meta[property="og:image:alt"]',
  'head > meta[property="og:image:type"]',
  'head > meta[property="og:image:width"]',
  'head > meta[property="og:image:height"]',
  'head > meta[name="twitter:title"]',
  'head > meta[name="twitter:description"]',
  'head > meta[name="twitter:image"]',
]

for (const selector of PRERENDERED_METADATA) {
  document.querySelectorAll(selector).forEach((tag) => tag.remove())
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

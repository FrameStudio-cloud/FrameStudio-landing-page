import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import { SERVICE_PAGES } from './lib/servicePages'

/**
 * Every page is loaded on demand.
 *
 * The site used to ship one 1.1 MB bundle to every visitor — the invoice system,
 * the chat widget, the dashboard demos and six service pages, whether or not they
 * were being read. On a 3G phone that is the difference between the "1.1s" the
 * websites page promises and what actually lands.
 *
 * What stays eager: `Layout` (nav, footer and the chat launcher are on every
 * page) and `SERVICE_PAGES` (the nav dropdown and the route list are built from
 * it, so it is needed before anything renders). Everything else — including this
 * file's own 404 — is a chunk the visitor asks for by navigating.
 *
 * The prerender still captures the same HTML: Puppeteer waits for `networkidle0`,
 * so a route's chunk has arrived before the page is written. The `<h1>` check in
 * `prerender.js` fails the build if a chunk never landed, which is the guard that
 * makes lazy loading safe to ship on a prerendered site.
 */
const Home = lazy(() => import('./pages/Home'))
const Services = lazy(() => import('./pages/Services'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const Seo = lazy(() => import('./pages/Seo'))
const Keel = lazy(() => import('./pages/Keel'))
const Products = lazy(() => import('./pages/Products'))
const About = lazy(() => import('./pages/About'))
const Portfolio = lazy(() => import('./pages/Portfolio'))
const Websites = lazy(() => import('./pages/Websites'))
const Designs = lazy(() => import('./pages/Designs'))
const Motion = lazy(() => import('./pages/Motion'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const DesignDetail = lazy(() => import('./pages/DesignDetail'))
const Developers = lazy(() => import('./pages/Developers'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Contact = lazy(() => import('./pages/Contact'))
const FAQ = lazy(() => import('./pages/FAQ'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const Terms = lazy(() => import('./pages/Terms'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Refund = lazy(() => import('./pages/Refund'))
const Cookies = lazy(() => import('./pages/Cookies'))
const Invoice = lazy(() => import('./pages/Invoice'))
const Start = lazy(() => import('./pages/Start'))
const NotFound = lazy(() => import('./pages/NotFound'))

/**
 * The paper background rather than nothing: a route chunk takes a moment on a
 * slow connection, and a white flash between pages reads as a reload.
 */
function RouteFallback() {
  return <div className="min-h-screen bg-paper" />
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            {/* One template, one registry: publishing a service page is an entry in
                src/lib/servicePages.js, not a new page component. */}
            {SERVICE_PAGES.map((page) => (
              <Route
                key={page.slug}
                path={`/services/${page.slug}`}
                element={<ServicePage page={page} />}
              />
            ))}
            {/* Inside Layout but under the Services dropdown in the nav, because it
                is a service page reached from the menu rather than a top-level one. */}
            <Route path="/seo" element={<Seo />} />
            {/* The shelf of products the studio owns; each row points at the
                product's own page, which keeps its existing URL. */}
            <Route path="/products" element={<Products />} />
            <Route path="/keel" element={<Keel />} />
            <Route path="/about" element={<About />} />
            <Route path="/portfolio" element={<Portfolio />} />
            {/* Collection indexes, declared before the generic detail route so
                neither is read as a project called "websites" or "designs". */}
            <Route path="/portfolio/websites" element={<Websites />} />
            <Route path="/portfolio/designs" element={<Designs />} />
            <Route path="/portfolio/motion" element={<Motion />} />
            <Route path="/portfolio/designs/:slug" element={<DesignDetail />} />
            <Route path="/portfolio/:slug" element={<ProjectDetail />} />
            <Route path="/developers" element={<Developers />} />
            {/* The page is called "Developers", but people type the singular. */}
            <Route path="/developer" element={<Navigate to="/developers" replace />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/refund" element={<Refund />} />
            <Route path="/cookies" element={<Cookies />} />
            {/* Catch-all. Must stay last: it swallows every marketing URL we don't
                have, and it lives inside Layout so a lost visitor still gets nav
                and footer to leave by. */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Outside Layout on purpose: an invoice is a transactional page, not a
              marketing page. No nav, no footer, no cookie banner competing with
              the pay button. */}
          <Route path="/invoice" element={<Invoice />} />
          <Route path="/invoice/:token" element={<Invoice />} />

          {/* Also outside Layout: a scope request is a form a client was sent, not
              a page they browsed to. Nav and footer are noise between them and
              the next question. */}
          <Route path="/start" element={<Start />} />
          <Route path="/start/:token" element={<Start />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

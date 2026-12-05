const makeSvg = (bg, accent, label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="${bg}"/>
      <circle cx="650" cy="110" r="70" fill="${accent}" opacity="0.25"/>
      <rect x="60" y="320" width="680" height="120" rx="12" fill="#0f172a" opacity="0.75"/>
      <text x="90" y="385" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="32" font-weight="700">${label}</text>
      <text x="90" y="420" fill="#94a3b8" font-family="monospace" font-size="18">EVIDENCE // VERIFIED ARTIFACT</text>
    </svg>`
  )}`;

export const CATEGORIES = ['all', 'network', 'ui-audit', 'architecture'];

export const EVIDENCE_ITEMS = [
  {
    id: 'ev-01',
    title: 'Slow 3G AbortController Trace',
    category: 'network',
    capturedAt: '2026-11-20',
    source: 'Chrome DevTools Network',
    alt: 'Network waterfall showing cancelled in-flight fetch requests via AbortController',
    src: makeSvg('#0f172a', '#38bdf8', 'EV-01: AbortController Trace'),
    notes: 'Confirmed zero race conditions when rapidly switching forum channels under Slow 3G.',
  },
  {
    id: 'ev-02',
    title: 'React Router v7 Outlet Tree',
    category: 'architecture',
    capturedAt: '2026-11-21',
    source: 'React DevTools',
    alt: 'Component tree showing PeopleLayout wrapping Outlet and PersonDetail',
    src: makeSvg('#1e1b4b', '#a855f7', 'EV-02: Router v7 Outlet Tree'),
    notes: 'Migrated from legacy Switch to declarative Routes and nested Outlet.',
  },
  {
    id: 'ev-03',
    title: 'WCAG 2.2 AA Contrast & Focus Ring',
    category: 'ui-audit',
    capturedAt: '2026-11-22',
    source: 'Lighthouse Accessibility Audit',
    alt: 'Accessibility audit report showing 100/100 score and focus-visible outlines',
    src: makeSvg('#064e3b', '#34d399', 'EV-03: WCAG 2.2 AA Audit'),
    notes: 'All interactive controls pass 4.5:1 contrast ratio and keyboard navigation.',
  },
  {
    id: 'ev-04',
    title: 'Synchronous Context Form Render',
    category: 'architecture',
    capturedAt: '2026-11-23',
    source: 'React Profiler',
    alt: 'Single render pass flamegraph for SimpleForm and InputField without useEffect',
    src: makeSvg('#31102f', '#f472b6', 'EV-04: Single-Pass Form'),
    notes: 'Eliminated 5-layer useEffect validation waterfall.',
  },
  {
    id: 'ev-05',
    title: 'Express CORS & UUID Payload Log',
    category: 'network',
    capturedAt: '2026-11-24',
    source: 'Express Server Logs',
    alt: 'HTTP 201 Created response with crypto.randomUUID() generated message ID',
    src: makeSvg('#172554', '#60a5fa', 'EV-05: Express POST 201'),
    notes: 'Validated POST /api/messages/:forum rejects empty payloads with HTTP 400.',
  },
  {
    id: 'ev-06',
    title: 'Zero CLS Skeleton Fallback',
    category: 'ui-audit',
    capturedAt: '2026-11-25',
    source: 'Lighthouse Performance',
    alt: 'Cumulative Layout Shift metric at 0.000 with Suspense Skeleton',
    src: makeSvg('#27272a', '#facc15', 'EV-06: CLS 0.000 Skeleton'),
    notes: 'Dimension-matched skeleton prevents layout shift during lazy chunk load.',
  },
];

import React, { useMemo, useState } from 'react';

const FLOW_LENSES = [
  {
    id: 'all',
    label: 'Full Supply Chain',
    description: 'Every service cooperating from upstream data feeds to your browser.',
  },
  {
    id: 'transit',
    label: 'Transit Telemetry',
    description: 'Daily Q train scraping, Git archival, and real-time Brighton Line tracking.',
  },
  {
    id: 'reading',
    label: 'Reading Pipeline',
    description: 'Weekly paper ingestion, queue updates, and serverless CMS archiving.',
  },
  {
    id: 'auth',
    label: 'Authenticated Writes',
    description: 'Clerk identity middleware protecting internal dashboards and API endpoints.',
  },
];

const EDGES = [
  { id: 'e-feeds-actions', from: 'feeds', to: 'actions', label: 'Daily & Weekly Fetch', flows: ['all', 'transit', 'reading'] },
  { id: 'e-feeds-browser', from: 'feeds', to: 'browser', label: 'Live 60s Poll', flows: ['all', 'transit'] },
  { id: 'e-actions-github', from: 'actions', to: 'github', label: 'Auto-Commit JSON', flows: ['all', 'transit', 'reading'] },
  { id: 'e-github-astro', from: 'github', to: 'astro', label: 'Build Trigger', flows: ['all', 'transit', 'reading'] },
  { id: 'e-astro-netlify', from: 'astro', to: 'netlify', label: 'SSG + SSR Bundle', flows: ['all', 'transit', 'reading', 'auth'] },
  { id: 'e-netlify-browser', from: 'netlify', to: 'browser', label: 'HTTPS + Headers', flows: ['all', 'transit', 'reading', 'auth'] },
  { id: 'e-browser-clerk', from: 'browser', to: 'clerk', label: 'Session & API Req', flows: ['all', 'auth'] },
  { id: 'e-clerk-netlify', from: 'clerk', to: 'netlify', label: 'Authorized Route', flows: ['all', 'auth'] },
  { id: 'e-netlify-gdocs', from: 'netlify', to: 'gdocs', label: 'Read / Append Docs', flows: ['all', 'reading', 'auth'] },
];

// Coordinates on a 920 x 410 SVG canvas for desktop diagram
const NODE_POS = {
  feeds:   { x: 115, y: 82 },
  actions: { x: 350, y: 82 },
  github:  { x: 585, y: 82 },
  astro:   { x: 805, y: 150 },
  netlify: { x: 585, y: 268 },
  clerk:   { x: 350, y: 268 },
  gdocs:   { x: 805, y: 330 },
  browser: { x: 115, y: 268 },
};

const TIER_BADGE = {
  upstream: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
  pipeline: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border-sky-200 dark:border-sky-800/70',
  runtime: 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300 border-orange-200 dark:border-orange-800/70',
  security: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
  client: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300 border-violet-200 dark:border-violet-800/70',
};

const StackArchitectureMap = ({ metrics }) => {
  const [selectedId, setSelectedId] = useState('astro');
  const [activeLens, setActiveLens] = useState('all');

  const nodes = useMemo(
    () => [
      {
        id: 'feeds',
        shortTitle: 'External APIs',
        subtitle: 'goodservice.io · Feeds',
        tier: 'upstream',
        tierLabel: 'Upstream Data',
        icon: '📡',
        accent: '#f59e0b',
        flows: ['all', 'transit', 'reading'],
        summary:
          'Live NYC subway status from goodservice.io / Subway Now feeds and external academic & engineering article sources supply the raw signal for automated logs and live trackers.',
        pencilRole: 'Raw graphite & cedar—the external signals entering the supply chain.',
        stats: [
          { label: 'Transit Feed', value: 'goodservice.io (Q/B)' },
          { label: 'Live Refresh', value: 'Every 60s on /q-train' },
          { label: 'Latest Snapshot', value: metrics.latestTrainDate || 'Daily' },
        ],
        links: [
          { label: 'Live Q Train Board →', href: '/q-train' },
          { label: '2026 Q Train Wrapped →', href: '/q-train-wrapped' },
        ],
      },
      {
        id: 'actions',
        shortTitle: 'GitHub Actions',
        subtitle: 'Daily & Weekly Crons',
        tier: 'pipeline',
        tierLabel: 'Automation ETL',
        icon: '⚙️',
        accent: '#0ea5e9',
        flows: ['all', 'transit', 'reading'],
        summary:
          'Two scheduled Node 22 workflows run unattended: daily_log.yml captures Q train status every morning at 8:00 AM ET (updating both the 30-day rolling log and 2026 archive), while weekly_fetch.yml refreshes the Monday article queue.',
        pencilRole: 'The automated milling floor—scheduled ETL without paying for an always-on worker.',
        stats: [
          { label: 'Daily Q Train Cron', value: '0 13 * * * (8 AM ET)' },
          { label: 'Weekly Article Cron', value: '0 13 * * 1 (Mon)' },
          { label: '2026 Snapshots', value: `${metrics.trainSnapshots2026} logged` },
        ],
        links: [
          { label: '30-Day Scorecard →', href: '/q-train-history' },
          { label: '2026 Wrapped →', href: '/q-train-wrapped' },
        ],
      },
      {
        id: 'github',
        shortTitle: 'GitHub Repo',
        subtitle: 'Git as Source of Truth',
        tier: 'pipeline',
        tierLabel: 'State & VCS',
        icon: '🗂️',
        accent: '#6366f1',
        flows: ['all', 'transit', 'reading'],
        summary:
          'The astro_blog repository holds every Markdown/MDX post, curated JSON dataset, and daily Q train archive. Automated commits push directly to main, preserving a complete auditable history.',
        pencilRole: 'The immutable ledger—every word, config, and historical transit snapshot versioned in Git.',
        stats: [
          { label: 'Published Posts', value: `${metrics.blogCount} articles` },
          { label: 'Reading List', value: `${metrics.readingListCount} curated` },
          { label: 'Article Queue', value: `${metrics.queuedArticlesCount} queued` },
        ],
        links: [
          { label: 'Browse Posts →', href: '/blog' },
          { label: 'Reading List →', href: '/interesting-articles' },
        ],
      },
      {
        id: 'astro',
        shortTitle: 'Astro 5 Hybrid',
        subtitle: `Astro ${metrics.versions.astro} · React ${metrics.versions.react}`,
        tier: 'runtime',
        tierLabel: 'Build & Framework',
        icon: '🚀',
        accent: '#ff6b35',
        flows: ['all', 'transit', 'reading', 'auth'],
        summary:
          'Configured in server output mode with selective static prerendering. Content pages ship zero-JS HTML at build time, while interactive tools hydrate isolated React 18 islands only where needed.',
        pencilRole: 'The assembly line—turning Markdown, JSON, and React islands into fast HTML and serverless bundles.',
        stats: [
          { label: 'Framework', value: `Astro ${metrics.versions.astro}` },
          { label: 'Interactive Tools', value: `${metrics.interactiveCount} applets` },
          { label: 'Styling', value: `Tailwind ${metrics.versions.tailwind}` },
        ],
        links: [
          { label: 'Interactive Gallery →', href: '/interactive' },
          { label: 'RSS Feed →', href: '/rss.xml' },
        ],
      },
      {
        id: 'netlify',
        shortTitle: 'Netlify Edge + SSR',
        subtitle: 'CDN · Functions · Headers',
        tier: 'runtime',
        tierLabel: 'Edge & Compute',
        icon: '🌐',
        accent: '#14b8a6',
        flows: ['all', 'transit', 'reading', 'auth'],
        summary:
          'Netlify builds on every push to main, serves prerendered pages from global edge caches, executes SSR routes and API handlers as serverless functions, and enforces HSTS, CSP, and crawler headers.',
        pencilRole: 'Global distribution—putting the finished pencil on every desk in milliseconds.',
        stats: [
          { label: 'Adapter', value: `@astrojs/netlify ${metrics.versions.netlify}` },
          { label: 'API Routes', value: `${metrics.apiRoutesCount} serverless endpoints` },
          { label: 'Security Headers', value: 'HSTS · CSP · X-Frame' },
        ],
        links: [
          { label: 'Sitemap Index →', href: '/sitemap-index.xml' },
        ],
      },
      {
        id: 'clerk',
        shortTitle: 'Clerk Auth Layer',
        subtitle: 'Middleware & Allowlist',
        tier: 'security',
        tierLabel: 'Identity & Guard',
        icon: '🔐',
        accent: '#10b981',
        flows: ['all', 'auth'],
        summary:
          'Astro middleware wraps every server request with Clerk session validation and email allowlist checks, gating internal dashboards and write APIs while injecting security headers on every response.',
        pencilRole: 'Quality control & access gates—keeping admin workflows private while public pages stay open.',
        stats: [
          { label: 'Auth SDK', value: `@clerk/astro ${metrics.versions.clerk}` },
          { label: 'Protected Pages', value: '3 internal routes' },
          { label: 'Protected APIs', value: '4 write endpoints' },
        ],
        links: [],
      },
      {
        id: 'gdocs',
        shortTitle: 'Google Docs API',
        subtitle: `googleapis ${metrics.versions.googleapis}`,
        tier: 'upstream',
        tierLabel: 'Serverless CMS',
        icon: '📄',
        accent: '#3b82f6',
        flows: ['all', 'reading', 'auth'],
        summary:
          'Instead of running a paid relational database for personal notes, server endpoints authenticate via Google service credentials to read and append structured entries directly in Google Docs.',
        pencilRole: 'Lightweight storage—using familiar documents as a zero-maintenance serverless backend.',
        stats: [
          { label: 'SDK Version', value: `googleapis ${metrics.versions.googleapis}` },
          { label: 'Role', value: 'Serverless Doc CMS' },
          { label: 'Workloads', value: 'Summaries & Trackers' },
        ],
        links: [],
      },
      {
        id: 'browser',
        shortTitle: 'Browser & Islands',
        subtitle: 'React · Mermaid · PostHog',
        tier: 'client',
        tierLabel: 'User Experience',
        icon: '✨',
        accent: '#a855f7',
        flows: ['all', 'transit', 'reading', 'auth'],
        summary:
          'Readers get fast static HTML by default, enhanced with on-demand React simulations (Boids, Game of Life, Housing Market, Q Train Tracker & Wrapped), client-side Mermaid diagrams, Holiday Mode, and PostHog analytics.',
        pencilRole: 'The finished pencil in your hand—simple on the surface, powered by everything behind it.',
        stats: [
          { label: 'Analytics', value: `PostHog ${metrics.versions.posthog}` },
          { label: 'Diagrams', value: `Mermaid ${metrics.versions.mermaid}` },
          { label: 'Latest Q Status', value: metrics.latestTrainStatus || 'Logged' },
        ],
        links: [
          { label: 'Explore Simulations →', href: '/interactive' },
          { label: 'About Dominick →', href: '/about' },
        ],
      },
    ],
    [metrics]
  );

  const nodeById = useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const selectedNode = nodeById[selectedId] || nodes[0];

  const upstreamNodes = useMemo(
    () =>
      EDGES.filter((e) => e.to === selectedNode.id)
        .map((e) => ({ edge: e, node: nodeById[e.from] }))
        .filter((x) => x.node),
    [selectedNode.id, nodeById]
  );

  const downstreamNodes = useMemo(
    () =>
      EDGES.filter((e) => e.from === selectedNode.id)
        .map((e) => ({ edge: e, node: nodeById[e.to] }))
        .filter((x) => x.node),
    [selectedNode.id, nodeById]
  );

  const activeLensObj = FLOW_LENSES.find((l) => l.id === activeLens) || FLOW_LENSES[0];

  const handleLensChange = (lensId) => {
    setActiveLens(lensId);
    const currentInLens = selectedNode.flows.includes(lensId);
    if (!currentInLens) {
      const firstMatch = nodes.find((n) => n.flows.includes(lensId));
      if (firstMatch) setSelectedId(firstMatch.id);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Live Supply Chain Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Published Posts', value: metrics.blogCount, sub: 'MD / MDX in Git' },
          { label: '2026 Q Snapshots', value: metrics.trainSnapshots2026, sub: `Latest: ${metrics.latestTrainStatus}` },
          { label: 'Curated Articles', value: metrics.readingListCount, sub: `+${metrics.queuedArticlesCount} in queue` },
          { label: 'Automated Crons', value: '2', sub: 'Daily + Weekly' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {kpi.label}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
              {kpi.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {kpi.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Main Interactive Diagram Shell */}
      <section
        aria-label="Interactive cloud-native stack architecture diagram"
        className="rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-xl overflow-hidden"
      >
        {/* Lens Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60">
          <div className="space-y-0.5">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff8c42]">
              Interactive Architecture Map
            </div>
            <p className="text-xs text-slate-400 m-0">{activeLensObj.description}</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter architecture by data flow">
            {FLOW_LENSES.map((lens) => (
              <button
                key={lens.id}
                type="button"
                onClick={() => handleLensChange(lens.id)}
                aria-pressed={activeLens === lens.id}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  activeLens === lens.id
                    ? 'bg-[#ff6b35] text-white border-[#ff6b35] shadow-sm'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                }`}
              >
                {lens.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Interactive SVG Graph (md+) */}
        <div className="hidden md:block relative p-5 bg-[radial-gradient(circle_at_top_right,rgba(255,107,53,0.12),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.10),transparent_45%)]">
          <svg
            viewBox="0 0 920 400"
            className="w-full h-auto select-none"
            role="img"
            aria-label="System architecture graph showing External APIs, GitHub Actions, GitHub Repo, Astro 5, Netlify Edge, Clerk Auth, Google Docs API, and Browser Islands"
          >
            <defs>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#475569" />
              </marker>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#ff8c42" />
              </marker>
            </defs>

            {/* Subtle Blueprint Grid */}
            <g opacity="0.08" stroke="#94a3b8" strokeWidth="1">
              {[80, 160, 240, 320].map((y) => (
                <line key={`hy-${y}`} x1="16" y1={y} x2="904" y2={y} />
              ))}
              {[115, 232, 350, 467, 585, 700, 805].map((x) => (
                <line key={`vx-${x}`} x1={x} y1="16" x2={x} y2="384" />
              ))}
            </g>

            {/* Edges */}
            {EDGES.map((edge) => {
              const p1 = NODE_POS[edge.from];
              const p2 = NODE_POS[edge.to];
              const inLens = edge.flows.includes(activeLens);
              const touchesSelected = edge.from === selectedId || edge.to === selectedId;
              const isHighlighted = inLens && touchesSelected;

              // Compute slight curve for readability on overlapping paths
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 1;
              // Trim endpoints so lines stop cleanly outside node boxes
              const trimStart = 64;
              const trimEnd = 68;
              const sx = p1.x + (dx / dist) * trimStart;
              const sy = p1.y + (dy / dist) * (Math.abs(dy) > Math.abs(dx) ? 40 : 22);
              const ex = p2.x - (dx / dist) * trimEnd;
              const ey = p2.y - (dy / dist) * (Math.abs(dy) > Math.abs(dx) ? 42 : 24);

              const mx = (sx + ex) / 2;
              const my = (sy + ey) / 2 - (edge.id === 'e-netlify-browser' ? -52 : 0);

              const pathD =
                edge.id === 'e-netlify-browser'
                  ? `M ${sx} ${sy + 12} Q ${mx} ${my + 42} ${ex} ${ey + 12}`
                  : `M ${sx} ${sy} L ${ex} ${ey}`;

              const labelX = mx;
              const labelY =
                edge.id === 'e-netlify-browser'
                  ? my + 34
                  : edge.id === 'e-feeds-browser'
                    ? (sy + ey) / 2
                    : my - 8;

              return (
                <g key={edge.id} style={{ opacity: inLens ? 1 : 0.16, transition: 'opacity 0.25s ease' }}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? '#ff8c42' : inLens ? '#64748b' : '#334155'}
                    strokeWidth={isHighlighted ? 2.6 : 1.6}
                    strokeDasharray={isHighlighted ? '6 4' : undefined}
                    markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                    className={isHighlighted ? 'stack-edge-animated' : ''}
                  />
                  {(isHighlighted || (activeLens !== 'all' && inLens)) && (
                    <g>
                      <rect
                        x={labelX - 52}
                        y={labelY - 10}
                        width="104"
                        height="18"
                        rx="9"
                        fill="#0f172a"
                        stroke={isHighlighted ? '#ff8c42' : '#475569'}
                        strokeWidth="1"
                      />
                      <text
                        x={labelX}
                        y={labelY + 2}
                        textAnchor="middle"
                        fill={isHighlighted ? '#fde68a' : '#cbd5e1'}
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Clickable Nodes */}
            {nodes.map((node) => {
              const pos = NODE_POS[node.id];
              const isSelected = node.id === selectedId;
              const inLens = node.flows.includes(activeLens);
              const isNeighbor = EDGES.some(
                (e) =>
                  e.flows.includes(activeLens) &&
                  ((e.from === selectedId && e.to === node.id) ||
                    (e.to === selectedId && e.from === node.id))
              );

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x - 84}, ${pos.y - 38})`}
                  onClick={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`Inspect ${node.shortTitle}: ${node.subtitle}`}
                  className="cursor-pointer focus:outline-none"
                  style={{
                    opacity: inLens ? 1 : 0.25,
                    transition: 'opacity 0.25s ease',
                  }}
                >
                  {/* Selection halo */}
                  {isSelected && (
                    <rect
                      x="-5"
                      y="-5"
                      width="178"
                      height="86"
                      rx="18"
                      fill="none"
                      stroke={node.accent}
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  )}
                  <rect
                    x="0"
                    y="0"
                    width="168"
                    height="76"
                    rx="14"
                    fill={isSelected ? '#1e293b' : '#0f172a'}
                    stroke={isSelected ? node.accent : isNeighbor ? '#94a3b8' : '#334155'}
                    strokeWidth={isSelected ? 2.2 : 1.3}
                  />
                  {/* Top Accent Bar */}
                  <rect
                    x="14"
                    y="0"
                    width="42"
                    height="3.5"
                    rx="2"
                    fill={node.accent}
                  />
                  <text x="16" y="29" fontSize="16" aria-hidden="true">
                    {node.icon}
                  </text>
                  <text
                    x="41"
                    y="29"
                    fill="#ffffff"
                    fontSize="13"
                    fontWeight="800"
                  >
                    {node.shortTitle}
                  </text>
                  <text
                    x="16"
                    y="49"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    {node.subtitle}
                  </text>
                  <text
                    x="16"
                    y="65"
                    fill={node.accent}
                    fontSize="9.5"
                    fontWeight="700"
                    letterSpacing="0.06em"
                  >
                    {node.tierLabel.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile / Compact Interactive Node Grid (< md) */}
        <div className="md:hidden p-4 grid grid-cols-2 gap-2.5">
          {nodes.map((node) => {
            const isSelected = node.id === selectedId;
            const inLens = node.flows.includes(activeLens);
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedId(node.id)}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 border-[#ff6b35] shadow-md'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                } ${inLens ? 'opacity-100' : 'opacity-35'}`}
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true">{node.icon}</span>
                  <span className="text-xs font-extrabold text-white truncate">{node.shortTitle}</span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-1">{node.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Node Inspector Panel */}
        <div className="p-5 sm:p-6 bg-slate-900/95 border-t border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-2xl" aria-hidden="true">{selectedNode.icon}</span>
                <h3 className="text-xl sm:text-2xl font-black text-white m-0">
                  {selectedNode.shortTitle}
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${TIER_BADGE[selectedNode.tier]}`}
                >
                  {selectedNode.tierLabel}
                </span>
              </div>
              <p className="text-xs sm:text-sm italic text-amber-200/90 m-0">
                Milton&rsquo;s Pencil role: {selectedNode.pencilRole}
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 self-start">
              {selectedNode.subtitle}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed m-0">
            {selectedNode.summary}
          </p>

          {/* Node-Specific Live Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {selectedNode.stats.map((st) => (
              <div
                key={st.label}
                className="p-3 rounded-xl bg-slate-950/80 border border-slate-800"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {st.label}
                </div>
                <div className="text-sm font-extrabold text-white mt-0.5">{st.value}</div>
              </div>
            ))}
          </div>

          {/* Upstream / Downstream Quick Navigation + Deep Links */}
          <div className="pt-3 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {upstreamNodes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    Receives from:
                  </span>
                  {upstreamNodes.map(({ node }) => (
                    <button
                      key={`up-${node.id}`}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer transition-colors"
                    >
                      &larr; {node.shortTitle}
                    </button>
                  ))}
                </div>
              )}
              {downstreamNodes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] ml-1">
                    Feeds into:
                  </span>
                  {downstreamNodes.map(({ node }) => (
                    <button
                      key={`down-${node.id}`}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer transition-colors"
                    >
                      {node.shortTitle} &rarr;
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedNode.links.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedNode.links.map((lk) => (
                  <a
                    key={lk.href}
                    href={lk.href}
                    className="px-3 py-1.5 rounded-lg bg-[#ff6b35]/15 hover:bg-[#ff6b35] text-[#ff8c42] hover:text-white border border-[#ff6b35]/40 font-extrabold transition-colors no-underline"
                  >
                    {lk.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes stackDashFlow {
          to {
            stroke-dashoffset: -20;
          }
        }
        .stack-edge-animated {
          animation: stackDashFlow 1.1s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .stack-edge-animated {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default StackArchitectureMap;

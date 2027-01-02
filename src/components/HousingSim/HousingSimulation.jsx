
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import weights from './housing_weights.json';

// --- Constants from JSON ---
// --- Updates to JSON need to be reflected
const HOMES_TOTAL = weights.HOMES_TOTAL;
const INITIAL_SEED = weights.INITIAL_SEED;
const POPULATION_GROWTH_RATE = weights.POPULATION_GROWTH_RATE;
const INCOME_GROWTH_RATE = weights.INCOME_GROWTH_RATE;
const AFFORDABILITY_MULTIPLIER = weights.AFFORDABILITY_MULTIPLIER;
const BASE_APPRECIATION = weights.BASE_APPRECIATION;
const INITIAL_VACANCY_RATE = weights.INITIAL_VACANCY_RATE;
const RENTAL_TURNOVER_RATE = weights.RENTAL_TURNOVER_RATE;
const RE_ENTRANT_RATE = weights.RE_ENTRANT_RATE;
const STR_CONVERSION_CHANCE = weights.STR_CONVERSION_CHANCE;
const STR_CAP_RATE = weights.STR_CAP_RATE;
const MAX_RENT_INCREASE = weights.MAX_RENT_INCREASE;
const HOMEOWNER_TO_HOMEOWNER_SALE_CHANCE = weights.HOMEOWNER_TO_HOMEOWNER_SALE_CHANCE;
const FORECLOSURE_RATE = weights.FORECLOSURE_RATE;
const INCOME_TIERS = weights.INCOME_TIERS;



// --- Helper Components ---
const Card = ({ label, value, subValue }) => (
  <div className="bg-slate-800/60 border border-slate-800/80 p-4 rounded-2xl text-center shadow-md transition-all hover:border-slate-700/60">
    <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">{label}</label>
    <span className="text-lg md:text-xl font-extrabold text-white block">{value}</span>
    {subValue && <span className="block text-xs font-semibold mt-1">{subValue}</span>}
  </div>
);

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1000 },
  { label: '1x', ms: 500 },
  { label: '2x', ms: 200 },
  { label: 'Instant', ms: 40 },
];

const buildHistoryPoint = (yearNum, stock, seekers, annualRatePct, isCollapse = false) => {
  const totalHomes = Math.max(1, stock.length);
  const prices = stock.map((h) => h.price).sort((a, b) => a - b);
  const medianPrice = prices.length > 0 ? prices[Math.floor(prices.length / 2)] : 0;

  const rents = stock
    .filter((h) => h.ownerType !== 'homeowner')
    .map((h) => h.rent)
    .sort((a, b) => a - b);
  const medianRent = rents.length > 0 ? rents[Math.floor(rents.length / 2)] : 0;

  const homeowners = stock.filter((h) => h.ownerType === 'homeowner').length;
  const landlords = stock.filter((h) => h.ownerType === 'landlord').length;
  const unsold = stock.filter((h) => h.status === 'Unsold' || h.status === 'UnsoldNew').length;

  const incomes = seekers.map((s) => s.income).sort((a, b) => a - b);
  const medianIncome = incomes.length > 0 ? incomes[Math.floor(incomes.length / 2)] : 0;
  const rentBurdenPct =
    medianIncome > 0 && medianRent > 0 ? ((medianRent * 12) / medianIncome) * 100 : 0;

  const availableHomes = stock.filter((h) => h.status === 'Unsold' || h.status === 'UnsoldNew');
  const lowestPrice =
    availableHomes.length > 0
      ? Math.min(...availableHomes.map((h) => h.price))
      : medianPrice;
  const mortgageEligible = seekers.filter((s) =>
    canSeekerAffordHome(s, lowestPrice, annualRatePct)
  ).length;
  const eligiblePct = seekers.length > 0 ? (mortgageEligible / seekers.length) * 100 : 0;

  return {
    year: yearNum,
    medianPrice,
    medianRent,
    homeownerPct: (homeowners / totalHomes) * 100,
    landlordPct: (landlords / totalHomes) * 100,
    unsoldPct: (unsold / totalHomes) * 100,
    rentBurdenPct,
    eligiblePct,
    mortgageEligible,
    seekerCount: seekers.length,
    collapse: Boolean(isCollapse),
  };
};

const TrendChart = ({ history, landlordCap, yearsToRun }) => {
  const [activeTab, setActiveTab] = useState('prices'); // 'prices' | 'ownership' | 'affordability'
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!history || history.length === 0) return null;

  const width = 760;
  const height = 225;
  const pad = { top: 20, right: 56, bottom: 32, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxSlots = Math.max(2, yearsToRun, history.length);
  const xForIndex = (idx) => {
    if (history.length <= 1) return pad.left;
    const denom = Math.max(1, Math.min(maxSlots, Math.max(history.length, yearsToRun)) - 1);
    return pad.left + (idx / denom) * plotW;
  };

  // Compute Y scales per tab
  const prices = history.map((d) => d.medianPrice);
  const minPrice = Math.max(0, Math.floor((Math.min(...prices) * 0.85) / 25000) * 25000);
  const maxPrice = Math.max(minPrice + 50000, Math.ceil((Math.max(...prices) * 1.12) / 25000) * 25000);

  const rents = history.map((d) => d.medianRent);
  const minRent = Math.max(0, Math.floor((Math.min(...rents) * 0.85) / 200) * 200);
  const maxRent = Math.max(minRent + 400, Math.ceil((Math.max(...rents) * 1.12) / 200) * 200);

  const maxAffordPct = Math.max(
    100,
    Math.ceil(Math.max(...history.map((d) => Math.max(d.rentBurdenPct, d.eligiblePct))) / 10) * 10
  );

  const yLinear = (val, min, max) => {
    const ratio = max === min ? 0.5 : (val - min) / (max - min);
    return pad.top + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  const buildPath = (pts) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const buildArea = (pts) => {
    if (pts.length < 2) return '';
    const baseY = pad.top + plotH;
    return `${buildPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
  };

  const seriesByTab = {
    prices: [
      {
        key: 'medianPrice',
        label: 'Median Price',
        color: '#818cf8',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.medianPrice, minPrice, maxPrice), val: d.medianPrice })),
        format: (v) => `$${Math.round(v / 1000)}k`,
        area: true,
      },
      {
        key: 'medianRent',
        label: 'Median Rent',
        color: '#fbbf24',
        axis: 'right',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.medianRent, minRent, maxRent), val: d.medianRent })),
        format: (v) => `$${Math.round(v).toLocaleString()}/mo`,
      },
    ],
    ownership: [
      {
        key: 'homeownerPct',
        label: 'Homeowners',
        color: '#34d399',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.homeownerPct, 0, 100), val: d.homeownerPct })),
        format: (v) => `${v.toFixed(1)}%`,
        area: true,
      },
      {
        key: 'landlordPct',
        label: 'Landlords',
        color: '#38bdf8',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.landlordPct, 0, 100), val: d.landlordPct })),
        format: (v) => `${v.toFixed(1)}%`,
      },
      {
        key: 'unsoldPct',
        label: 'Unsold Stock',
        color: '#facc15',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.unsoldPct, 0, 100), val: d.unsoldPct })),
        format: (v) => `${v.toFixed(1)}%`,
      },
    ],
    affordability: [
      {
        key: 'rentBurdenPct',
        label: 'Rent Burden',
        color: '#fb7185',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.rentBurdenPct, 0, maxAffordPct), val: d.rentBurdenPct })),
        format: (v) => `${v.toFixed(1)}%`,
        area: true,
      },
      {
        key: 'eligiblePct',
        label: 'Mortgage-Eligible',
        color: '#2dd4bf',
        axis: 'left',
        pts: history.map((d, i) => ({ x: xForIndex(i), y: yLinear(d.eligiblePct, 0, maxAffordPct), val: d.eligiblePct })),
        format: (v) => `${v.toFixed(1)}%`,
      },
    ],
  };

  const activeSeries = seriesByTab[activeTab];
  const inspectedIdx = hoverIdx !== null && hoverIdx < history.length ? hoverIdx : history.length - 1;
  const inspectedPoint = history[inspectedIdx];

  const yTicksLeft = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    if (activeTab === 'prices') {
      const val = minPrice + t * (maxPrice - minPrice);
      return { y: yLinear(val, minPrice, maxPrice), label: `$${Math.round(val / 1000)}k` };
    }
    const maxPct = activeTab === 'affordability' ? maxAffordPct : 100;
    const val = t * maxPct;
    return { y: yLinear(val, 0, maxPct), label: `${Math.round(val)}%` };
  });

  const yTicksRight =
    activeTab === 'prices'
      ? [0, 0.25, 0.5, 0.75, 1].map((t) => {
          const val = minRent + t * (maxRent - minRent);
          return { y: yLinear(val, minRent, maxRent), label: `$${Math.round(val)}` };
        })
      : [];

  const handlePointerMove = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < history.length; i++) {
      const dist = Math.abs(xForIndex(i) - relX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  const tabs = [
    { id: 'prices', label: 'Prices & Rent' },
    { id: 'ownership', label: 'Ownership Share' },
    { id: 'affordability', label: 'Burden & Eligibility' },
  ];

  const xLabelStep = Math.max(1, Math.ceil(Math.max(history.length, yearsToRun) / 10));

  return (
    <div className="mb-8 p-4 md:p-5 bg-slate-800/60 border border-slate-800 rounded-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 17l6-6 4 4 8-8M14 7h7v7" />
          </svg>
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider m-0">
            Year-by-Year Market Trajectory
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Trend chart views">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selected
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-900/70 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live readout strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 mb-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono font-extrabold text-indigo-300">
            Year {inspectedPoint.year}
            {inspectedPoint.collapse ? ' (Crash)' : ''}
          </span>
          {activeSeries.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-slate-300 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: s.color }} />
              <span className="text-slate-400">{s.label}:</span>
              <span className="font-mono text-white">{s.format(inspectedPoint[s.key])}</span>
            </span>
          ))}
        </div>
        {history.length === 1 && (
          <span className="text-[11px] text-slate-400">
            Press <strong className="text-slate-200">Run</strong> or <strong className="text-slate-200">Advance Year</strong> to plot the curve
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[520px] select-none"
          role="img"
          aria-label={`Housing market trajectory chart showing ${tabs.find((t) => t.id === activeTab)?.label}`}
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            {activeSeries
              .filter((s) => s.area)
              .map((s) => (
                <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
          </defs>

          {/* Horizontal gridlines + left axis ticks */}
          {yTicksLeft.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={tick.y}
                y2={tick.y}
                stroke="#1e293b"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={tick.y + 3.5}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Right axis ticks for dual-axis Prices & Rent */}
          {yTicksRight.map((tick, idx) => (
            <text
              key={idx}
              x={width - pad.right + 8}
              y={tick.y + 3.5}
              textAnchor="start"
              fill="#fbbf24"
              fontSize="10"
              fontFamily="ui-monospace, monospace"
            >
              {tick.label}
            </text>
          ))}

          {/* Reference threshold lines */}
          {activeTab === 'ownership' && landlordCap >= 0 && landlordCap <= 100 && (
            <g>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={yLinear(landlordCap, 0, 100)}
                y2={yLinear(landlordCap, 0, 100)}
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <text
                x={width - pad.right - 4}
                y={yLinear(landlordCap, 0, 100) - 4}
                textAnchor="end"
                fill="#7dd3fc"
                fontSize="9.5"
                fontWeight="700"
              >
                Landlord Cap ({landlordCap}%)
              </text>
            </g>
          )}
          {activeTab === 'affordability' && (
            <g>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={yLinear(30, 0, maxAffordPct)}
                y2={yLinear(30, 0, maxAffordPct)}
                stroke="#fb7185"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
              <text
                x={width - pad.right - 4}
                y={yLinear(30, 0, maxAffordPct) - 4}
                textAnchor="end"
                fill="#fda4af"
                fontSize="9.5"
                fontWeight="700"
              >
                30% Rent-Burdened Threshold
              </text>
            </g>
          )}

          {/* Collapse vertical markers */}
          {history.map((d, i) =>
            d.collapse ? (
              <g key={`crash-${d.year}`}>
                <line
                  x1={xForIndex(i)}
                  x2={xForIndex(i)}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke="#f43f5e"
                  strokeOpacity="0.65"
                  strokeDasharray="3 3"
                  strokeWidth="1.4"
                />
                <text
                  x={xForIndex(i)}
                  y={pad.top - 5}
                  textAnchor="middle"
                  fill="#fb7185"
                  fontSize="9.5"
                  fontWeight="800"
                >
                  CRASH
                </text>
              </g>
            ) : null
          )}

          {/* X-axis year ticks */}
          {history.map((d, i) => {
            if (i !== 0 && i !== history.length - 1 && i % xLabelStep !== 0) return null;
            return (
              <text
                key={`x-${d.year}`}
                x={xForIndex(i)}
                y={height - 10}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
              >
                Y{d.year}
              </text>
            );
          })}

          {/* Hover vertical guide */}
          <line
            x1={xForIndex(inspectedIdx)}
            x2={xForIndex(inspectedIdx)}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke="#64748b"
            strokeOpacity="0.45"
            strokeDasharray="2 3"
            strokeWidth="1"
          />

          {/* Area fills + trend lines + data dots */}
          {activeSeries.map((s) => (
            <g key={s.key}>
              {s.area && s.pts.length > 1 && (
                <path d={buildArea(s.pts)} fill={`url(#grad-${s.key})`} />
              )}
              {s.pts.length > 1 && (
                <path
                  d={buildPath(s.pts)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {s.pts.map((p, idx) => (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={idx === inspectedIdx ? 4.5 : 2.5}
                  fill={s.color}
                  stroke="#0f172a"
                  strokeWidth={idx === inspectedIdx ? 1.8 : 1}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

const ParamLabel = ({ htmlFor, label, tooltip }) => (
  <div className="flex items-center justify-between gap-1">
    <label htmlFor={htmlFor} className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
      {label}
    </label>
    <span className="relative group inline-flex items-center" tabIndex={0} aria-label={`${label}: ${tooltip}`}>
      <span
        className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700 text-slate-400 group-hover:text-indigo-300 group-hover:border-indigo-500/60 group-focus:text-indigo-300 text-[10px] font-bold inline-flex items-center justify-center cursor-help select-none"
        aria-hidden="true"
      >
        ?
      </span>
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150 absolute bottom-full right-0 mb-2 w-56 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-[11px] leading-relaxed font-normal normal-case tracking-normal text-slate-200 shadow-2xl z-30"
      >
        {tooltip}
      </span>
    </span>
  </div>
);

// --- Mortgage & Affordability Helpers ---
// Standard 30-year fixed P&I + ~1.25%/yr property tax & insurance (PITI)
const calcMonthlyHousingPayment = (homePrice, annualRatePct) => {
  const loanAmount = homePrice * 0.80; // 20% down payment
  const monthlyRate = Math.max(0, annualRatePct / 100) / 12;
  const termMonths = 360;
  const monthlyPI =
    monthlyRate === 0
      ? loanAmount / termMonths
      : loanAmount *
        ((monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
          (Math.pow(1 + monthlyRate, termMonths) - 1));
  const monthlyTaxIns = (homePrice * 0.0125) / 12;
  return monthlyPI + monthlyTaxIns;
};

// Classic 28% front-end housing ratio for financed buyers; high-income cash-capable buyers bypass rate limits
const canSeekerAffordHome = (seeker, homePrice, annualRatePct) => {
  if (!seeker || !homePrice || homePrice <= 0) return false;
  if (seeker.income >= homePrice * 0.65) return true; // Wealthy / cash-capable buyer
  const monthlyIncome = seeker.income / 12;
  const monthlyPayment = calcMonthlyHousingPayment(homePrice, annualRatePct);
  return monthlyPayment / monthlyIncome <= 0.28;
};

// Rate lock-in: when mortgage rates rise above 4.5%, fewer existing homeowners list their homes
const calcRateLockInFactor = (annualRatePct) =>
  annualRatePct > 4.5 ? Math.max(0.35, 1 - (annualRatePct - 4.5) * 0.14) : 1.0;

// --- Main App Component ---
// Default values for simulation
const DEFAULT_VALUES = {
  initialHomeowners: 225,
  initialLandlords: 75,
  initialSeekersCount: 36,
  newHomes: 3,
  turnoverRate: 4,
  landlordCap: 45,
  mortgageRate: 6.0,
  yearsToRun: 10
};

const SCENARIO_PRESETS = [
  {
    id: 'baseline',
    name: 'Balanced Baseline',
    badge: 'Default',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    description: '75% owner-occupied, 6.0% mortgage rate, steady construction, and a 45% landlord cap.',
    values: { ...DEFAULT_VALUES },
    collapse: false,
  },
  {
    id: 'investor-squeeze',
    name: 'Investor Squeeze',
    badge: 'High Rate',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    description: '7.25% rate triggers homeowner lock-in & squeezes mortgaged buyers while cash investors and top earners keep buying.',
    values: {
      initialHomeowners: 180,
      initialLandlords: 120,
      initialSeekersCount: 55,
      newHomes: 2,
      turnoverRate: 6,
      landlordCap: 80,
      mortgageRate: 7.25,
      yearsToRun: 12,
    },
    collapse: false,
  },
  {
    id: 'supply-boom',
    name: 'Supply Boom',
    badge: 'High Build',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    description: '5.5% rate + aggressive construction (12 homes/yr) and a 35% landlord cap to cool prices and expand ownership.',
    values: {
      initialHomeowners: 225,
      initialLandlords: 75,
      initialSeekersCount: 40,
      newHomes: 12,
      turnoverRate: 5,
      landlordCap: 35,
      mortgageRate: 5.5,
      yearsToRun: 12,
    },
    collapse: false,
  },
  {
    id: 'credit-crunch',
    name: '2008 Credit Crunch',
    badge: 'Crash Mode',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    description: 'Starts in Mortgage Collapse mode at 6.5% with elevated turnover and stalled construction.',
    values: {
      initialHomeowners: 210,
      initialLandlords: 90,
      initialSeekersCount: 48,
      newHomes: 1,
      turnoverRate: 8,
      landlordCap: 50,
      mortgageRate: 6.5,
      yearsToRun: 12,
    },
    collapse: true,
  },
];

export default function HousingSimulation() {
  const [activePreset, setActivePreset] = useState('baseline');
  const [resetNonce, setResetNonce] = useState(0);
  // --- Sort State ---
  const [sortBy, setSortBy] = useState('color'); // 'color', 'price', 'id'
  
  const sortHouses = useCallback((houses, sortType) => {
    const sortedHouses = [...houses];
    switch (sortType) {
      case 'color':
        return sortedHouses.sort((a, b) => {
          // Color order: green (OwnerOccupied), dark blue (LTR-Occupied), light blue (LTR-Vacant), purple (STR), yellow (Unsold)
          const getColorOrder = (home) => {
            if (home.status === 'OwnerOccupied') return 0;
            if (home.usage === 'LongTermRental' && home.status === 'Occupied') return 1;
            if (home.usage === 'LongTermRental' && home.status === 'Vacant') return 2;
            if (home.status === 'Unsold' || home.status === 'UnsoldNew') return 4;
            if (home.usage === 'ShortTermRental') return 3;
            return 4;
          };
          return getColorOrder(a) - getColorOrder(b);
        });
      case 'price':
        return sortedHouses.sort((a, b) => a.price - b.price);
      case 'id':
        return sortedHouses.sort((a, b) => {
          const idA = parseInt(a.id.split('_')[1]);
          const idB = parseInt(b.id.split('_')[1]);
          return idA - idB;
        });
      default:
        return sortedHouses;
    }
  }, []);

  // --- Simulation Variables ---
  const [initialHomeowners, setInitialHomeowners] = useState(DEFAULT_VALUES.initialHomeowners);
  const [initialLandlords, setInitialLandlords] = useState(DEFAULT_VALUES.initialLandlords);
  const [initialSeekersCount, setInitialSeekersCount] = useState(DEFAULT_VALUES.initialSeekersCount);
  const [newHomes, setNewHomes] = useState(DEFAULT_VALUES.newHomes);
  const [turnoverRate, setTurnoverRate] = useState(DEFAULT_VALUES.turnoverRate);
  const [landlordCap, setLandlordCap] = useState(DEFAULT_VALUES.landlordCap);
  const [mortgageRate, setMortgageRate] = useState(DEFAULT_VALUES.mortgageRate);
  const mortgageRateRef = useRef(DEFAULT_VALUES.mortgageRate);
  mortgageRateRef.current = mortgageRate;
  const [yearsToRun, setYearsToRun] = useState(DEFAULT_VALUES.yearsToRun);

  // Function to handle balanced updates between homeowners and landlords
  const updateBalancedOwnership = useCallback((type, newValue) => {
    const totalHomes = HOMES_TOTAL;
    newValue = Math.max(0, Math.min(newValue, totalHomes)); // Ensure value is between 0 and total homes
    
    if (type === 'homeowners') {
      setInitialHomeowners(newValue);
      setInitialLandlords(totalHomes - newValue);
    } else if (type === 'landlords') {
      setInitialLandlords(newValue);
      setInitialHomeowners(totalHomes - newValue);
    }
  }, []);
  
  // --- Simulation State (runs the model) ---
  const [year, setYear] = useState(1);
  const [housingStock, setHousingStock] = useState([]);
  const [seekerPool, setSeekerPool] = useState([]);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(500);
  const [collapseTriggered, setCollapseTriggered] = useState(false);
  const nextHomeId = useRef(HOMES_TOTAL);  // Start after initial homes

  // --- Display State (shown on screen) ---
  const [displayData, setDisplayData] = useState({});
  const [history, setHistory] = useState([]);

  // --- Refs ---
  const marketResults = useRef({});
  const initialStats = useRef({});
  const nextSeekerId = useRef(0);
  const seededRandom = useRef(createSeededRandom(INITIAL_SEED));
  const cumulativeIncomeGrowth = useRef(1.0);
  const totalLandlordCapital = useRef(0);
  const totalLandlordReturn = useRef(0);

  // --- Utility Functions ---
  function createSeededRandom(seed) {
    let state = seed;
    return function() {
      state = (state * 1664525 + 1013904223) % 2**32;
      return state / 2**32;
    };
  }

  const getPercentChange = (initial, current) => {
    if (initial === 0 || !initial) return 'N/A';
    const change = ((current - initial) / initial) * 100;
    const color = change >= 0 ? 'text-emerald-400' : 'text-rose-400';
    return <span className={`${color} font-mono font-bold`}>{`${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}</span>;
  };
  
  // --- Data Computation for Display ---
  const computeDisplayData = useCallback((stock, seekers, initial, yearStats) => {
    const currentTotals = stock.reduce((acc, home) => {
      if (home.ownerType) acc[home.ownerType] = (acc[home.ownerType] || 0) + 1;
      return acc;
    }, { homeowner: 0, landlord: 0 });

    const prices = stock.map(h => h.price).sort((a,b)=>a-b);
    const medianPrice = prices.length > 0 ? prices[Math.floor(prices.length/2)] : 0;
    
    const rents = stock.filter(h => h.ownerType !== 'homeowner').map(h => h.rent).sort((a,b)=>a-b);
    const medianRent = rents.length > 0 ? rents[Math.floor(rents.length/2)] : 0;

    const vacantRentals = stock.filter(h => h.status === 'Vacant' && h.usage === 'LongTermRental').length;
    const totalRentals = stock.filter(h => h.ownerType !== 'homeowner' && h.usage === 'LongTermRental').length;
    const vacancyRate = totalRentals > 0 ? ((vacantRentals / totalRentals) * 100).toFixed(1) + '%' : 'N/A';
    
    const incomes = seekers.map(s => s.income).sort((a,b)=>a-b);
    const medianIncome = incomes.length > 0 ? incomes[Math.floor(incomes.length/2)] : 0;
    
    const medianRentBurden = (medianIncome > 0 && medianRent > 0)
      ? `${(((medianRent * 12) / medianIncome) * 100).toFixed(1)}%`
      : 'N/A';

    const homeownerIncomes = stock.filter(h => h.ownerType === 'homeowner' && h.ownerIncome).map(h => h.ownerIncome).sort((a, b) => a - b);
    const medianHomeownerIncome = homeownerIncomes.length > 0 ? homeownerIncomes[Math.floor(homeownerIncomes.length / 2)] : 0;

    const housedPopulation = stock.filter(h => 
      h.usage !== 'ShortTermRental' && 
      (h.status === 'OwnerOccupied' ||
        h.status === 'Occupied' ||
        (h.status === 'Unsold' && (h.priorStatus === 'OwnerOccupied' || h.priorStatus === 'Occupied')))
    ).length;
    const totalPopulation = housedPopulation + seekers.length;
    // Calculate affordability based on lowest-priced available homes (using live mortgage rate)
    const availableHomes = stock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew');
    const lowestPrice = availableHomes.length > 0 
      ? Math.min(...availableHomes.map(h => h.price))
      : medianPrice;

    // Count seekers who can qualify under current mortgage rate (or buy cash)
    const activeRate = mortgageRateRef.current;
    const mortgageEligible = seekers.filter(s => canSeekerAffordHome(s, lowestPrice, activeRate)).length;
    const medianMonthlyPITI = medianPrice > 0 ? Math.round(calcMonthlyHousingPayment(medianPrice, activeRate)) : 0;
    
    const shortTermRentals = stock.filter(h => h.usage === 'ShortTermRental').length;

  setDisplayData({
      seekerCount: seekers.length,
      vacantRentals,
      vacancyRate,
      medianIncome,
      medianHomeownerIncome,
      medianPrice,
      medianRent,
      homeowners: currentTotals.homeowner,
      landlords: currentTotals.landlord,
      totalHomes: stock.length,
      pctOwnerOccupied: getPercentChange(initial.ownerOccupied, currentTotals.homeowner),
      pctLandlords: getPercentChange(initial.landlords, currentTotals.landlord),
      pctMedianPrice: getPercentChange(initial.medianPrice, medianPrice),
      pctMedianRent: getPercentChange(initial.medianRent, medianRent),
      pctMedianIncome: getPercentChange(initial.medianIncome, medianIncome),
      pctMedianHomeownerIncome: getPercentChange(initial.medianHomeownerIncome, medianHomeownerIncome),
      medianRentBurden,
      totalPopulation,
      mortgageEligible,
      medianMonthlyPITI,
      shortTermRentals,
      landlordConcentration: yearStats.landlordConcentration,
      approvalRate: yearStats.approvalRate,
      supplyDeficit: yearStats.supplyDeficit,
    });
  }, []);

  // --- Core Simulation Logic ---
  const setupSimulation = useCallback(() => {
    nextSeekerId.current = 0;
    nextHomeId.current = HOMES_TOTAL;
    seededRandom.current = createSeededRandom(INITIAL_SEED);
    cumulativeIncomeGrowth.current = 1.0;
    setYear(1);
    marketResults.current = {
      purchasesByHomeowner: 0, purchasesByLandlord: 0,
      convertedToShortTerm: 0, displacements: 0,
      totalSupplyDeficit: 0,
      pushedToHomelessness: 0,
    };
    totalLandlordCapital.current = 0;
    totalLandlordReturn.current = 0;
    
    const generateTieredIncomes = (count) => {
        const incomes = [];
        const randomInRange = (min, max) => min + seededRandom.current() * (max - min);

        const { INCOME_TIERS } = weights;
        const topCount = Math.floor(count * INCOME_TIERS.top.percent);
        const middleCount = Math.floor(count * INCOME_TIERS.middle.percent);
        const bottomCount = count - topCount - middleCount;

        for (let i = 0; i < topCount; i++) incomes.push(randomInRange(...INCOME_TIERS.top.range));
        for (let i = 0; i < middleCount; i++) incomes.push(randomInRange(...INCOME_TIERS.middle.range));
        for (let i = 0; i < bottomCount; i++) incomes.push(randomInRange(...INCOME_TIERS.bottom.range));

        return incomes.sort((a,b) => a-b);
    };
    
    const generateHomeownerIncomes = (count) => {
        const incomes = [];
        const randomInRange = (min, max) => min + seededRandom.current() * (max - min);
        const { INCOME_TIERS } = weights;
        
        // Calculate exact counts for each tier
        const topCount = Math.floor(count * INCOME_TIERS.top.percent);
        const middleCount = Math.floor(count * INCOME_TIERS.middle.percent);
        const bottomCount = count - topCount - middleCount;
        
        // Generate exact number of incomes for each tier
        for (let i = 0; i < topCount; i++) {
            incomes.push(randomInRange(...INCOME_TIERS.top.range));
        }
        for (let i = 0; i < middleCount; i++) {
            incomes.push(randomInRange(...INCOME_TIERS.middle.range));
        }
        for (let i = 0; i < bottomCount; i++) {
            incomes.push(randomInRange(...INCOME_TIERS.bottom.range));
        }
        
        // Return unsorted incomes to avoid sequential assignment bias
        return incomes;
    };

    const generateRandomData = (count, median, spread) => {
        const data = [];
        for(let i = 0; i < count; i++) {
            // Generate more evenly distributed prices around the median
            const deviation = (seededRandom.current() - 0.5) * 2 * spread;
            data.push(Math.max(median + deviation, median * 0.5)); // Ensure no prices below 50% of median
        }
        return data;
    };

    const initialPrices = generateRandomData(HOMES_TOTAL, 350000, 100000);
    const initialIncomes = generateTieredIncomes(initialSeekersCount);
    
    let adjHomeowners = initialHomeowners;
    let adjLandlords = initialLandlords;
    
    // Shuffle the array of indices to randomly assign properties
    const indices = Array.from({length: HOMES_TOTAL}, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(seededRandom.current() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    
    // Split indices into landlord and homeowner groups
    const landlordIndices = indices.slice(0, adjLandlords);
    const homeownerIndices = indices.slice(adjLandlords);
    if (adjHomeowners + adjLandlords !== HOMES_TOTAL) {
      adjLandlords = HOMES_TOTAL - adjHomeowners;
    }
    
    // Use a different distribution for initial homeowners (40/45/15 split)
    const generateInitialHomeownerIncomes = (count) => {
        const incomes = [];
        const randomInRange = (min, max) => min + seededRandom.current() * (max - min);
        const { INCOME_TIERS } = weights;
        
        // Different percentages for homeowners
        const topCount = Math.floor(count * 0.15);  // 15% high income
        const middleCount = Math.floor(count * 0.45); // 45% middle income
        const bottomCount = count - topCount - middleCount; // 40% lower income
        
        for (let i = 0; i < topCount; i++) incomes.push(randomInRange(...INCOME_TIERS.top.range));
        for (let i = 0; i < middleCount; i++) incomes.push(randomInRange(...INCOME_TIERS.middle.range));
        for (let i = 0; i < bottomCount; i++) incomes.push(randomInRange(...INCOME_TIERS.bottom.range));
        
        return incomes;
    };
    
    const initialHomeownerIncomes = generateInitialHomeownerIncomes(adjHomeowners);

    let homeownerIncomeIndex = 0;

    // Create an array of indices and shuffle it for random assignment of properties
    const shuffledIndices = Array.from({ length: HOMES_TOTAL }, (_, i) => i);
    for (let i = shuffledIndices.length - 1; i > 0; i--) {
        const j = Math.floor(seededRandom.current() * (i + 1));
        [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
    }

    // Use the first adjLandlords indices for landlord properties
    const randomLandlordIndices = shuffledIndices.slice(0, adjLandlords);

    const newHousingStock = Array.from({ length: HOMES_TOTAL }, (_, i) => {
      const isLandlord = randomLandlordIndices.includes(i);
      const ownerType = isLandlord ? 'landlord' : 'homeowner';
      const price = initialPrices[i];
      const usage = (isLandlord && randomLandlordIndices.indexOf(i) < 3) ? 'ShortTermRental' : 'LongTermRental';
      let status;
      let ownerIncome = null;

      if (ownerType === 'homeowner') {
        status = 'OwnerOccupied';
        ownerIncome = initialHomeownerIncomes[homeownerIncomeIndex++];
      } else {
        if (usage === 'ShortTermRental') status = 'Occupied';
        else status = seededRandom.current() < INITIAL_VACANCY_RATE ? 'Vacant' : 'Occupied';
      }
      
      let rent;
      if (usage === 'ShortTermRental') {
        // STR rent calculation:
        // Base nightly rate is roughly 0.1% of home value
        const nightlyRate = price * 0.001;
        // Assume 65% occupancy (typical for STR)
        const avgNightsPerMonth = 19.5; // 65% of 30 days
        rent = nightlyRate * avgNightsPerMonth;
      } else {
        // Regular long-term rental calculation
        const rentSpread = (price / 350000);
        rent = 1800 * rentSpread + (seededRandom.current() - 0.5) * 100;
      }
      
      if (ownerType === 'landlord') {
        totalLandlordCapital.current += price;
      }
      return { 
        id: `h_${i}`, 
        ownerType, 
        usage, 
        price, 
        rent, 
        status, 
        ownerIncome, 
        originalPrice: ownerType === 'landlord' ? price : undefined, 
        cumulativeRent: ownerType === 'landlord' ? 0 : undefined,
        nightlyRate: usage === 'ShortTermRental' ? rent / 19.5 : undefined 
      };
    });
    
    const newSeekerPool = Array.from({ length: initialSeekersCount }, (_, i) => ({
        id: `s_${nextSeekerId.current++}`,
        income: initialIncomes[i]
    }));
    
    const ownerOccupied = newHousingStock.filter(h => h.ownerType === 'homeowner').length;
    const landlords = newHousingStock.filter(h => h.ownerType === 'landlord').length;
    const prices = newHousingStock.map(h => h.price).sort((a,b)=>a-b);
    const medianPrice = prices.length > 0 ? prices[Math.floor(prices.length/2)] : 0;
    const rents = newHousingStock.filter(h => h.ownerType !== 'homeowner').map(h => h.rent).sort((a,b)=>a-b);
    const medianRent = rents.length > 0 ? rents[Math.floor(rents.length/2)] : 0;
    const incomes = newSeekerPool.map(s => s.income).sort((a,b)=>a-b);
    const medianIncome = incomes.length > 0 ? incomes[Math.floor(incomes.length/2)] : 0;
    const homeownerIncomes = newHousingStock.filter(h => h.ownerType === 'homeowner' && h.ownerIncome).map(h => h.ownerIncome).sort((a, b) => a - b);
    const medianHomeownerIncome = homeownerIncomes.length > 0 ? homeownerIncomes[Math.floor(homeownerIncomes.length / 2)] : 0;
    initialStats.current = {
      ownerOccupied, landlords, medianPrice, medianRent, medianIncome, medianHomeownerIncome,
    };

    setHousingStock(sortHouses(newHousingStock, sortBy));
    setSeekerPool(newSeekerPool);
    setHistory([buildHistoryPoint(1, newHousingStock, newSeekerPool, mortgageRateRef.current, false)]);

    const landlordConcentration = newHousingStock.filter(h => h.ownerType === 'landlord').length / newHousingStock.length;
    computeDisplayData(newHousingStock, newSeekerPool, initialStats.current, {
        landlordConcentration,
        approvalRate: 0.8,
        supplyDeficit: 0,
    });
  }, [initialSeekersCount, initialHomeowners, initialLandlords, computeDisplayData, resetNonce]);

  const advanceYear = useCallback(() => {
    const newStock = structuredClone(housingStock);
    let newSeekerPool = structuredClone(seekerPool);
    const randomInRange = (min, max) => min + seededRandom.current() * (max - min);

    let zoningApprovalChance = 0.8;
    let supplyDeficit = 0;
    let actualHomesBuilt = 0;
    const wasCollapseYear = collapseTriggered;

    if (collapseTriggered) {
        const collapseAffordabilityMultiplier = 1.5;
        
        const foreclosedHomes = newStock.filter(h => h.ownerType === 'homeowner' && seededRandom.current() < FORECLOSURE_RATE);

        foreclosedHomes.forEach(home => {
            newSeekerPool.push({ id: `s_${nextSeekerId.current++}`, income: randomInRange(...INCOME_TIERS.bottom.range) });
            const affordableSeekers = newSeekerPool.filter(s => s.income * collapseAffordabilityMultiplier >= home.price);
            const landlordWins = seededRandom.current() < 0.80; 

            if (landlordWins || affordableSeekers.length === 0) {
                home.ownerType = 'landlord';
                home.ownerIncome = null;
                home.usage = 'LongTermRental';
                home.status = 'Vacant';
                marketResults.current.purchasesByLandlord++;
            } else {
                const buyer = affordableSeekers.sort((a,b) => b.income - a.income)[0];
                home.ownerType = 'homeowner';
                home.ownerIncome = buyer.income;
                home.status = 'OwnerOccupied';
                marketResults.current.purchasesByHomeowner++;
                newSeekerPool = newSeekerPool.filter(s => s.id !== buyer.id);
            }
        });
        setCollapseTriggered(false);
    
    } else {
      cumulativeIncomeGrowth.current *= (1 + INCOME_GROWTH_RATE);
      newSeekerPool.forEach(seeker => { seeker.income *= (1 + INCOME_GROWTH_RATE); });
      newStock.forEach(home => { if(home.ownerIncome) home.ownerIncome *= (1 + INCOME_GROWTH_RATE); });
      
      const housedPopulation = newStock.filter(h =>
        h.usage !== 'ShortTermRental' &&
        (h.status === 'OwnerOccupied' ||
          h.status === 'Occupied' ||
          (h.status === 'Unsold' && (h.priorStatus === 'OwnerOccupied' || h.priorStatus === 'Occupied')))
      ).length;
      const newEntrantCount = Math.floor((housedPopulation + newSeekerPool.length) * POPULATION_GROWTH_RATE);

      for (let i = 0; i < newEntrantCount; i++) {
        const roll = seededRandom.current();
        let baseIncome;
        if (roll < INCOME_TIERS.top.percent) baseIncome = randomInRange(...INCOME_TIERS.top.range);
        else if (roll < INCOME_TIERS.top.percent + INCOME_TIERS.middle.percent) baseIncome = randomInRange(...INCOME_TIERS.middle.range);
        else baseIncome = randomInRange(...INCOME_TIERS.bottom.range);
        newSeekerPool.push({ id: nextSeekerId.current++, income: baseIncome * cumulativeIncomeGrowth.current });
      }

      // Always include all unsold homes in the for-sale pool
      const unsoldHomes = newStock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew');
      
      // Calculate homes that could newly enter the market (apply rate lock-in when rates exceed 4.5%)
      const lockInFactor = calcRateLockInFactor(mortgageRate);
      const homesForSaleIndices = new Set();
      const targetListings = Math.floor(newStock.length * (turnoverRate / 100) * lockInFactor);
      const maxAvailableToList = Math.max(0, newStock.length - unsoldHomes.length);
      const newListingsCount = Math.min(targetListings, maxAvailableToList);
      let attempts = 0;
      while (homesForSaleIndices.size < newListingsCount && attempts < newStock.length * 4) {
        attempts++;
        const idx = Math.floor(seededRandom.current() * newStock.length);
        if (!unsoldHomes.includes(newStock[idx])) {
          homesForSaleIndices.add(idx);
        }
      }
      const newListings = Array.from(homesForSaleIndices).map(index => newStock[index]);

      // Calculate current median price for market context
      const currentPrices = [...newStock].map(h => h.price).sort((a,b) => a-b);
      const medianHomePrice = currentPrices[Math.floor(currentPrices.length/2)];

      // Combine new listings with existing unsold inventory
      const allForSale = [...newListings, ...unsoldHomes];

      newStock.forEach(home => {
        if (home.ownerType !== 'homeowner' && home.usage === 'LongTermRental' && home.status === 'Occupied' && seededRandom.current() < RENTAL_TURNOVER_RATE) {
            home.status = 'Vacant';
            if (seededRandom.current() < RE_ENTRANT_RATE) {
              const roll = seededRandom.current();
              let baseIncome;
              if (roll < INCOME_TIERS.top.percent) baseIncome = randomInRange(...INCOME_TIERS.top.range);
              else if (roll < INCOME_TIERS.top.percent + INCOME_TIERS.middle.percent) baseIncome = randomInRange(...INCOME_TIERS.middle.range);
              else baseIncome = randomInRange(...INCOME_TIERS.bottom.range);
              newSeekerPool.push({ id: `s_${nextSeekerId.current++}`, income: baseIncome * cumulativeIncomeGrowth.current });
            }
        }
      });

      // Calculate current market metrics
      const marketPrices = newStock.map(h => h.price).sort((a,b)=>a-b);
      const currentMedianPrice = marketPrices.length > 0 ? marketPrices[Math.floor(marketPrices.length/2)] : 0;
      
      const sellProperty = (home, medianPrice, isProtectedSale = false) => {
        const originalOwnerType = home.ownerType;
        // First, determine who can afford the home under current mortgage rate (or cash-capable bypass)
        const affordableSeekers = newSeekerPool.filter(s => canSeekerAffordHome(s, home.price, mortgageRate));
        
        const seekerInTheRunning = affordableSeekers.length > 0;
        
        const landlordOwnershipRatio = newStock.filter(h => h.ownerType === 'landlord').length / newStock.length;
        const landlordAllowed = landlordOwnershipRatio < (landlordCap / 100);

        // Determine winner based on market conditions
        let winnerType;

        // Always prioritize seeker if they can afford it and landlords are at cap
        if (!landlordAllowed && seekerInTheRunning) {
          winnerType = 'seeker';
        }
        // Protected sales (like foreclosures) strongly favor seekers
        else if (isProtectedSale && seekerInTheRunning) {
          winnerType = 'seeker';
        }
        // If landlords are allowed and home is significantly above median, they have advantage
        else if (landlordAllowed && home.price > currentMedianPrice * 1.2) {
          // But seekers still have a decent chance
          winnerType = seekerInTheRunning && seededRandom.current() > 0.7 ? 'seeker' : 'landlord';
        }
        // If no seekers can afford it and landlords can buy, it goes to landlord
        else if (landlordAllowed && !seekerInTheRunning) {
          winnerType = 'landlord';
        }
        // If landlords are restricted, treat all homes equally in seeker competition
        else if (!landlordAllowed && seekerInTheRunning) {
          winnerType = 'seeker';
        }
        // Normal competitive situation - give seekers better odds
        else if (landlordAllowed && seekerInTheRunning) {
          const CASH_OFFER_ADVANTAGE = 0.4; // Reduced from 0.6 to give seekers much better chance
          // Landlords only have advantage on more expensive homes
          if (seededRandom.current() < CASH_OFFER_ADVANTAGE && home.price > currentMedianPrice) {
            winnerType = 'landlord';
          } else {
            winnerType = 'seeker';
          }
        }
        // If we get here and no winner determined, we can't process the sale
        else {
          return false;
        }

        const processWinner = (type) => {
          if (originalOwnerType === 'landlord' && typeof home.originalPrice === 'number') {
            totalLandlordReturn.current += (home.price - home.originalPrice) + (home.cumulativeRent || 0);
            totalLandlordCapital.current -= home.originalPrice;
          }
          const wasOccupiedRental =
            home.ownerType !== 'homeowner' &&
            (home.status === 'Occupied' || (home.status === 'Unsold' && home.priorStatus === 'Occupied'));
          home.priorStatus = undefined;
          if (type === 'seeker') {
            const buyer = affordableSeekers.sort((a,b) => b.income - a.income)[0];
            home.ownerType = 'homeowner';
            home.usage = 'LongTermRental';
            home.status = 'OwnerOccupied';
            home.ownerIncome = buyer.income;
            home.originalPrice = home.price;
            home.cumulativeRent = 0;
            marketResults.current.purchasesByHomeowner++;
            newSeekerPool = newSeekerPool.filter(s => s.id !== buyer.id);
            if (wasOccupiedRental) {
              const roll = seededRandom.current();
              let baseIncome;
              if (roll < INCOME_TIERS.top.percent) baseIncome = randomInRange(...INCOME_TIERS.top.range);
              else if (roll < INCOME_TIERS.top.percent + INCOME_TIERS.middle.percent) baseIncome = randomInRange(...INCOME_TIERS.middle.range);
              else baseIncome = randomInRange(...INCOME_TIERS.bottom.range);
              newSeekerPool.push({ id: nextSeekerId.current++, income: baseIncome * cumulativeIncomeGrowth.current });
              
              marketResults.current.displacements++;
              const HOMELESSNESS_RISK_FACTOR = 0.15;
              if (seededRandom.current() < HOMELESSNESS_RISK_FACTOR) {
                  marketResults.current.pushedToHomelessness++;
              }
            }
          } else { 
            if(home.ownerType !== type) marketResults.current.purchasesByLandlord++;
            home.ownerType = 'landlord';
            home.ownerIncome = null;
            if (typeof home.price === 'number') {
              totalLandlordCapital.current += home.price;
            }
            home.originalPrice = home.price;
            home.cumulativeRent = 0;
            const strRatio = newStock.filter(h => h.usage === 'ShortTermRental').length / newStock.length;
            if (strRatio < STR_CAP_RATE && seededRandom.current() < STR_CONVERSION_CHANCE) {
              home.usage = 'ShortTermRental';
              marketResults.current.convertedToShortTerm++;
            } else {
              home.usage = 'LongTermRental';
            }
            if (wasOccupiedRental) {
                home.status = 'Occupied';
            } else {
                if (newSeekerPool.length > 0) {
                    home.status = 'Occupied';
                    newSeekerPool.shift();
                } else {
                    home.status = 'Vacant';
                }
            }
          }
              
          if (originalOwnerType === 'homeowner') {
            const sellerIncome = randomInRange(INCOME_TIERS.middle.range[0], INCOME_TIERS.top.range[0]);
            newSeekerPool.unshift({ id: `s_${nextSeekerId.current++}`, income: sellerIncome * cumulativeIncomeGrowth.current });
          }
        };
        processWinner(winnerType);
        return true;
      };
      
      allForSale.forEach(home => {
        const isProtected =
          home.ownerType === 'homeowner' && seededRandom.current() < HOMEOWNER_TO_HOMEOWNER_SALE_CHANCE;
        const sold = sellProperty(home, currentMedianPrice, isProtected);
        if (!sold && home.status !== 'UnsoldNew') {
          if (home.status !== 'Unsold') {
            home.priorStatus = home.status;
          }
          home.status = 'Unsold';
        }
      });

      const landlordOwnershipRatio = newStock.filter(h => h.ownerType === 'landlord').length / newStock.length;
      zoningApprovalChance = 0.80;
      if (landlordOwnershipRatio > 0.30) {
        zoningApprovalChance -= (landlordOwnershipRatio - 0.30) * 2;
      }
      if (zoningApprovalChance < 0.1) zoningApprovalChance = 0.1;

      const preBuildUnsoldRatio =
        newStock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew').length / newStock.length;
      const buildDiscount = preBuildUnsoldRatio > 0.04
        ? Math.min(0.12, (preBuildUnsoldRatio - 0.04) * 0.8)
        : 0;

      for (let i = 0; i < newHomes; i++) {
          if (seededRandom.current() < zoningApprovalChance) {
              actualHomesBuilt++;
              // Price new homes near median, discounted when existing inventory is already elevated
              const newPrice = Math.max(50000, currentMedianPrice * (1 - buildDiscount));
              const newHome = { 
                id: `h_${nextHomeId.current++}`, 
                price: newPrice, 
                rent: newPrice * 0.005, 
                status: 'UnsoldNew',
                ownerType: null,
                ownerIncome: null 
              };
              newStock.push(newHome);
              // If landlords are at cap, treat new homes like protected sales to favor seekers
              const isProtected = landlordOwnershipRatio >= (landlordCap / 100);
              sellProperty(newHome, newPrice, isProtected);
          }
      }
      supplyDeficit = newHomes - actualHomesBuilt;
      marketResults.current.totalSupplyDeficit += supplyDeficit;
    }

    const totalRentals = newStock.filter(h => h.ownerType !== 'homeowner' && h.usage === 'LongTermRental').length;
    const minVacant = Math.ceil(totalRentals * 0.015);
    let vacantUnits = newStock.filter(home => home.status === 'Vacant' && home.usage === 'LongTermRental');
    newSeekerPool.sort(() => seededRandom.current() - 0.5);
    vacantUnits.forEach((unit, idx) => {
      if (newSeekerPool.length > 0 && idx >= minVacant) {
        unit.status = 'Occupied';
        newSeekerPool.shift();
      }
    });

    const unhousedSeekers = newSeekerPool.length;
    const totalHomesCount = Math.max(1, newStock.length);
    const unsoldCount = newStock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew').length;
    const landlordFactor = newStock.filter(h => h.ownerType === 'landlord').length / totalHomesCount;
    const canAddLandlords = landlordFactor < (landlordCap / 100);
    const unsoldRatio = unsoldCount / totalHomesCount;
    const buildRate = actualHomesBuilt / totalHomesCount;
    const seekerCountNow = newSeekerPool.length;
    const seekerRatio = seekerCountNow / totalHomesCount;

    const finalVacantRentals = newStock.filter(h => h.status === 'Vacant' && h.usage === 'LongTermRental').length;
    const rentalVacancyRate = totalRentals > 0 ? finalVacantRentals / totalRentals : 0;

    // Calculate how many seekers can actually afford the median home at current mortgage rate
    const medianHomePrice = [...newStock].sort((a,b) => a.price - b.price)[Math.floor(newStock.length / 2)].price;
    const qualifiedBuyers = newSeekerPool.filter(s => canSeekerAffordHome(s, medianHomePrice, mortgageRate)).length;
    const qualifiedRatio = seekerCountNow > 0 ? qualifiedBuyers / seekerCountNow : 0;

    // Market-wide appreciation / depreciation (comps & supply-demand pressure)
    let marketAppreciation = BASE_APPRECIATION;

    // 1. Upward demand pressure when inventory is tight
    if (qualifiedBuyers > 0 && unsoldRatio < 0.06) {
      if (canAddLandlords) {
        marketAppreciation += qualifiedRatio * 0.04;
        marketAppreciation += Math.min(0.025, seekerRatio * 0.08);
      } else {
        marketAppreciation += qualifiedRatio * 0.025;
      }

      if (unsoldRatio < 0.025) {
        marketAppreciation += 0.03;
      } else if (unsoldRatio < 0.045) {
        marketAppreciation += 0.015;
      }

      const populationGrowth = POPULATION_GROWTH_RATE * cumulativeIncomeGrowth.current;
      marketAppreciation += Math.min(0.015, populationGrowth * 0.35);
    }

    // 2. Downward comps drag when unsold listings pile up above a healthy ~4% equilibrium
    if (unsoldRatio > 0.04) {
      marketAppreciation -= (unsoldRatio - 0.04) * 0.55;
    }

    // 3. Supply dilution when new construction expands stock rapidly (>2% annual growth)
    if (buildRate > 0.02) {
      marketAppreciation -= (buildRate - 0.02) * 1.4;
    }

    // 4. Price discovery when supply exceeds qualified buyer demand
    if (qualifiedBuyers === 0 && (unsoldCount > 0 || buildRate > 0.02)) {
      marketAppreciation -= 0.035;
    } else if (unsoldCount > qualifiedBuyers && unsoldCount > 3) {
      marketAppreciation -= 0.02;
    }

    // 5. Immediate market-wide shock during a mortgage collapse
    if (wasCollapseYear) {
      marketAppreciation -= 0.12;
    }

    // Clamp market-wide annual price movement between -15% and +10%
    marketAppreciation = Math.max(-0.15, Math.min(0.10, marketAppreciation));

    // Active unsold listings cut asking prices faster than occupied comps
    let depreciationRate = Math.min(marketAppreciation - 0.03, -0.05);
    if (!canAddLandlords) {
      depreciationRate = Math.min(depreciationRate, -0.10);
      if (qualifiedBuyers === 0) {
        depreciationRate = Math.min(depreciationRate, -0.15);
      }
    }
    depreciationRate = Math.max(-0.18, depreciationRate);

    // Rents respond to both housing demand and rental vacancy (can soften in gluts)
    let rentIncreaseRate = marketAppreciation * 0.75 + (unhousedSeekers * 0.0008);
    if (rentalVacancyRate > 0.06) {
      rentIncreaseRate -= (rentalVacancyRate - 0.06) * 0.6;
    }
    rentIncreaseRate = Math.max(-0.05, Math.min(MAX_RENT_INCREASE, rentIncreaseRate));

    newStock.forEach(home => {
      if (home.status === 'Unsold' || home.status === 'UnsoldNew') {
        home.price = Math.max(50000, home.price * (1 + depreciationRate));
      } else {
        home.price = Math.max(50000, home.price * (1 + marketAppreciation));
      }

      // Handle rent adjustments
      if (home.ownerType !== 'homeowner') {
        if (home.usage === 'ShortTermRental') {
          const baseNightlyRate = home.price * 0.001;
          const seasonalMultiplier = 1 + (Math.sin(year * Math.PI / 6) * 0.2);
          home.nightlyRate = baseNightlyRate * seasonalMultiplier;
          const baseNights = 19.5;
          const occupancyMultiplier = Math.max(0.8, Math.min(1.2, 1 + (unhousedSeekers / totalHomesCount)));
          const avgNightsPerMonth = baseNights * occupancyMultiplier;
          home.rent = home.nightlyRate * avgNightsPerMonth;
        } else {
          home.rent = Math.max(400, home.rent * (1 + rentIncreaseRate));
        }

        if (typeof home.cumulativeRent === 'number') {
          home.cumulativeRent += home.rent;
        }
      }
    });

    setHousingStock(sortHouses(newStock, sortBy));
    setSeekerPool(newSeekerPool);
    const nextYear = year + 1;
    setYear(nextYear);
    setHistory((prev) => [
      ...prev,
      buildHistoryPoint(nextYear, newStock, newSeekerPool, mortgageRate, wasCollapseYear),
    ]);

    const landlordConcentration = newStock.filter(h => h.ownerType === 'landlord').length / newStock.length;
    computeDisplayData(newStock, newSeekerPool, initialStats.current, {
        landlordConcentration,
        approvalRate: zoningApprovalChance,
        supplyDeficit,
    });
  }, [housingStock, seekerPool, turnoverRate, newHomes, computeDisplayData, collapseTriggered, landlordCap, mortgageRate, year, sortBy, sortHouses]);

  useEffect(() => {
    setupSimulation();
  }, [setupSimulation]);

  // Update Mortgage-Eligible & monthly PITI live when rate changes mid-simulation without resetting Year
  useEffect(() => {
    if (housingStock.length === 0) return;
    const prices = housingStock.map(h => h.price).sort((a, b) => a - b);
    const medianPrice = prices[Math.floor(prices.length / 2)] || 0;
    const availableHomes = housingStock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew');
    const lowestPrice = availableHomes.length > 0
      ? Math.min(...availableHomes.map(h => h.price))
      : medianPrice;
    const mortgageEligible = seekerPool.filter(s => canSeekerAffordHome(s, lowestPrice, mortgageRate)).length;
    const medianMonthlyPITI = medianPrice > 0 ? Math.round(calcMonthlyHousingPayment(medianPrice, mortgageRate)) : 0;
    setDisplayData(prev => ({ ...prev, mortgageEligible, medianMonthlyPITI }));
  }, [mortgageRate, housingStock, seekerPool]);

  useEffect(() => {
    if (!simulationRunning) return;
    const intervalId = setInterval(() => {
      if (year >= yearsToRun) { setSimulationRunning(false); return; }
      advanceYear();
    }, simulationSpeed);
    return () => clearInterval(intervalId);
  }, [simulationRunning, yearsToRun, advanceYear, year, simulationSpeed]);

  const handleRunSimulation = () => setSimulationRunning(prev => !prev);

  const applyPreset = (preset) => {
    setSimulationRunning(false);
    setActivePreset(preset.id);
    setInitialHomeowners(preset.values.initialHomeowners);
    setInitialLandlords(preset.values.initialLandlords);
    setInitialSeekersCount(preset.values.initialSeekersCount);
    setNewHomes(preset.values.newHomes);
    setTurnoverRate(preset.values.turnoverRate);
    setLandlordCap(preset.values.landlordCap);
    setMortgageRate(preset.values.mortgageRate);
    setYearsToRun(preset.values.yearsToRun);
    setCollapseTriggered(Boolean(preset.collapse));
    setResetNonce(n => n + 1);
  };

  const handleReset = () => {
    const preset = SCENARIO_PRESETS.find(p => p.id === activePreset) || SCENARIO_PRESETS[0];
    applyPreset(preset);
  };

  const currentPresetMeta = SCENARIO_PRESETS.find(p => p.id === activePreset);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 bg-slate-900 text-slate-100 rounded-3xl shadow-2xl border border-slate-800 font-sans mt-4">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
        <div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2">
            <span className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </span>
            U.S. Housing Market Simulation
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Agent-based housing market model with scenario presets, mortgage rates, landlord ownership caps, and supply dynamics.
          </p>
        </div>
        
        {/* Status display */}
        <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
          collapseTriggered 
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          {collapseTriggered ? 'Market Crash Mode' : 'Standard Market'}
        </div>
      </div>

      {/* Info link banner */}
      <div className="mb-6 p-4 bg-slate-950/40 border border-slate-800 rounded-2xl text-xs md:text-sm text-slate-400 flex items-center gap-3">
        <svg className="w-5 h-5 text-indigo-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <span>
          To read about the mechanics of this simulation and download the source code, see the article: {' '}
          <a href="/blog/2025-09-14-an-imperfect-model-for-an-imperfect-market/" className="text-indigo-400 hover:text-indigo-300 underline font-semibold">An Imperfect Model for an Imperfect Market</a>.
        </span>
      </div>

      {/* One-Click Scenario Presets */}
      <div className="mb-6 p-4 md:p-5 bg-slate-800/60 border border-slate-800 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <span aria-hidden="true">⚡</span>
            Quick Scenario Presets
          </span>
          <span className="text-xs text-slate-400">
            {currentPresetMeta
              ? currentPresetMeta.description
              : 'Custom parameters active — click any preset to reset and compare.'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SCENARIO_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={isSelected}
                className={`text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-indigo-500/15 border-indigo-400/70 shadow-md ring-1 ring-indigo-400/40'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-600 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-extrabold text-white">{preset.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${preset.badgeClass}`}>
                    {preset.badge}
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-slate-400 m-0">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {/* Statistics section */}
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          Current Market Stats
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-8 w-full">
          <Card label="Total Population" value={displayData.totalPopulation} subValue="Housed & Seeking" />
          <Card label="Seeking Housing" value={displayData.seekerCount} />
          <Card label="Homeowners" value={displayData.homeowners} subValue={displayData.pctOwnerOccupied} />
          <Card label="Landlords" value={displayData.landlords} subValue={displayData.pctLandlords} />
          <Card
            label="Mortgage-Eligible"
            value={displayData.mortgageEligible}
            subValue={displayData.medianMonthlyPITI ? `~$${displayData.medianMonthlyPITI.toLocaleString()}/mo @ ${mortgageRate}%` : 'Cheapest Home Capable'}
          />
          <Card label="Median Price" value={displayData.medianPrice ? `$${Math.round(displayData.medianPrice / 1000)}k` : 'N/A'} subValue={displayData.pctMedianPrice} />
          <Card label="Median Seeker Income" value={displayData.seekerCount > 0 ? `$${Math.round((displayData.medianIncome || 0)/1000)}k` : 'N/A'} subValue={displayData.pctMedianIncome} />
          <Card label="Median Homeowner Income" value={displayData.medianHomeownerIncome > 0 ? `$${Math.round(displayData.medianHomeownerIncome / 1000)}k` : 'N/A'} subValue={displayData.pctMedianHomeownerIncome} />
          <Card label="Median Rent" value={displayData.medianRent ? `$${Math.round(displayData.medianRent)}` : 'N/A'} subValue={displayData.pctMedianRent} />
          <Card label="Median Rent Burden" value={displayData.medianRentBurden} subValue="% of Seeker Income" />
          <Card label="Vacant Rentals" value={displayData.vacantRentals} subValue={`${displayData.vacancyRate} Rental Vacancy`} />
          <Card label="Short-Term Rentals" value={displayData.shortTermRentals} subValue="Total Units" />
        </div>

        {/* Year-by-year SVG trend charts */}
        <TrendChart history={history} landlordCap={landlordCap} yearsToRun={yearsToRun} />

        {/* Visual housing grid */}
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V4zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V4zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          Regional Housing Stock Map
        </h3>
        <div id="housing-visual-grid" className="grid grid-cols-[repeat(40,1fr)] gap-2 p-5 bg-slate-950 rounded-2xl border border-slate-800 shadow-inner overflow-x-auto w-full max-w-none">
          {housingStock.map((home, idx) => {
            let fill = '#64748b'; // default slate-500 gray
            if (home.status === 'OwnerOccupied') fill = '#10b981'; // emerald green
            else if (home.usage === 'LongTermRental' && home.status === 'Occupied') fill = '#3b82f6'; // vibrant blue
            else if (home.usage === 'LongTermRental' && home.status === 'Vacant') fill = '#93c5fd'; // light blue
            else if (home.status === 'UnsoldNew' || home.status === 'Unsold') fill = '#ffbf00'; // yellow
            else if (home.usage === 'ShortTermRental') fill = '#a21caf'; // purple
            
            const formatPrice = (price) => `$${Math.round(price).toLocaleString()}`;
            const getTooltipText = (home) => {
              let text = `ID: ${home.id}\nPrice: ${formatPrice(home.price)}`;
              if (home.status === 'UnsoldNew') {
                text += '\nStatus: Unsold New Build';
              } else if (home.status === 'Unsold') {
                text += `\nStatus: Unsold Listing (${home.ownerType === 'landlord' ? 'Landlord' : 'Homeowner'})`;
              }
              if (home.ownerType === 'landlord' && home.rent) {
                if (home.usage === 'ShortTermRental') {
                  text += `\nNightly Rate: ${formatPrice(home.nightlyRate)}`;
                  text += `\nMonthly Revenue: ${formatPrice(home.rent)}`;
                } else {
                  text += `\nRent: ${formatPrice(home.rent)}/month`;
                }
              }
              return text;
            };
            
            const isTopRow = idx < 40;
            return (
              <div key={home.id} className="group relative transition-transform duration-150 hover:scale-110">
                <svg width="27" height="27" viewBox="0 0 24 24" className="mx-auto cursor-help" style={{height: '1.6875rem', width: '1.6875rem'}}>
                  <rect x="6" y="10" width="12" height="8" rx="1.5" fill={fill} />
                  <polygon points="12,3 4,11 20,11" fill={fill} />
                </svg>
                <div className={`absolute z-20 ${isTopRow ? 'top-full mt-2' : 'bottom-full mb-2'} left-1/2 transform -translate-x-1/2 px-2.5 py-1.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl shadow-xl whitespace-pre opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`}>
                  {getTooltipText(home)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls, Legend & Filters block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* Main Simulation Actions Card */}
          <div className="lg:col-span-8 bg-slate-800/60 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4 w-full">
              <div className="flex flex-wrap gap-3 items-center">
                <button 
                  type="button"
                  onClick={handleRunSimulation} 
                  className={`font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider text-white transition-all shadow-md ${
                    simulationRunning ? 'bg-orange-500 hover:bg-orange-600' : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  {simulationRunning ? 'Pause' : 'Run'}
                </button>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ParamLabel
                    htmlFor="param-years-to-run"
                    label="Years to Run"
                    tooltip="Total simulation cycles to run automatically before pausing."
                  />
                  <input 
                    id="param-years-to-run"
                    type="number" 
                    value={yearsToRun} 
                    onChange={e => { setActivePreset('custom'); setYearsToRun(Math.max(1, Number(e.target.value))); }} 
                    className="w-14 px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-center font-bold text-white text-xs" 
                    min="1"
                  />
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Speed</span>
                  <div className="inline-flex rounded-lg bg-slate-900 border border-slate-700/80 p-0.5" role="group" aria-label="Simulation speed">
                    {SPEED_OPTIONS.map((opt) => {
                      const active = simulationSpeed === opt.ms;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setSimulationSpeed(opt.ms)}
                          aria-pressed={active}
                          className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                            active
                              ? 'bg-indigo-600 text-white shadow'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              <div className="text-sm font-black text-white flex items-center gap-2 ml-auto">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Current Cycle</span>
                <span className="font-mono text-base text-indigo-400">Year {year}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <button 
                type="button"
                onClick={handleReset} 
                disabled={simulationRunning} 
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700/80 px-4 py-2 rounded-xl text-xs text-slate-200 transition-all font-bold disabled:opacity-50"
              >
                Reset
              </button>
              <button 
                type="button"
                onClick={advanceYear} 
                disabled={simulationRunning} 
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700/80 px-4 py-2 rounded-xl text-xs text-slate-200 transition-all font-bold disabled:opacity-50"
              >
                Advance Year
              </button>
              <button 
                type="button"
                onClick={() => setCollapseTriggered(true)} 
                disabled={simulationRunning || collapseTriggered} 
                className="font-bold border border-red-500/30 hover:border-red-500 text-red-400 px-4 py-2 rounded-xl bg-red-950/10 hover:bg-red-950/30 text-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed ml-auto"
              >
                Trigger Mortgage Collapse
              </button>
            </div>
          </div>

          {/* Map Legend Card */}
          <div className="lg:col-span-4 bg-slate-800/60 p-5 rounded-2xl border border-slate-800 flex flex-col justify-center gap-3">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block border-b border-slate-800 pb-2">
              Status Map Legend
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background:'#10b981'}}></div>Owner Occupied</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background:'#3b82f6'}}></div>Rental Occupied</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background:'#93c5fd'}}></div>Rental Vacant</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background:'#a21caf'}}></div>Short-Term Rental</div>
              <div className="flex items-center gap-2 col-span-2"><div className="w-3 h-3 rounded-full" style={{background:'#ffbf00'}}></div>Unsold Homes / Listings</div>
            </div>
          </div>
        </div>

        {/* Sorting controls */}
        <div className="flex items-center gap-4 py-3 px-5 bg-slate-800/60 rounded-2xl border border-slate-800 mt-6 text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider">Sort Map by:</span>
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => {
                setSortBy('color');
                setHousingStock(prev => sortHouses([...prev], 'color'));
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors font-bold uppercase tracking-wider ${
                sortBy === 'color' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              Status Color
            </button>
            <button 
              type="button"
              onClick={() => {
                setSortBy('price');
                setHousingStock(prev => sortHouses([...prev], 'price'));
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors font-bold uppercase tracking-wider ${
                sortBy === 'price' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              Price
            </button>
            <button 
              type="button"
              onClick={() => {
                setSortBy('id');
                setHousingStock(prev => sortHouses([...prev], 'id'));
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors font-bold uppercase tracking-wider ${
                sortBy === 'id' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              Lot ID
            </button>
          </div>
        </div>

        {/* Parameters input grid */}
        <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-800 mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 m-0">
              <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              Simulation Variables
            </h4>
            <span className="text-[11px] text-slate-400">Hover or focus any <strong className="text-slate-300">?</strong> icon for mechanics</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-init-owners"
                label="Init Owners"
                tooltip="Starting owner-occupied homes out of 300 total units. Automatically stays balanced with Init Landlords."
              />
              <input
                id="param-init-owners"
                type="number"
                value={initialHomeowners}
                onChange={e => { setActivePreset('custom'); updateBalancedOwnership('homeowners', Number(e.target.value)); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
                max={HOMES_TOTAL}
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-init-landlords"
                label="Init Landlords"
                tooltip="Starting investor-owned rental properties (including initial short-term rentals). Balances with Init Owners."
              />
              <input
                id="param-init-landlords"
                type="number"
                value={initialLandlords}
                onChange={e => { setActivePreset('custom'); updateBalancedOwnership('landlords', Number(e.target.value)); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
                max={HOMES_TOTAL}
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-seeker-pool"
                label="Seeker Pool"
                tooltip="Households actively looking to rent or buy at Year 1. Larger seeker pools increase price and rent pressure."
              />
              <input
                id="param-seeker-pool"
                type="number"
                value={initialSeekersCount}
                onChange={e => { setActivePreset('custom'); setInitialSeekersCount(Math.max(0, Number(e.target.value))); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-new-homes"
                label="New Homes/Yr"
                tooltip="Target new units proposed each year. High construction rates (>2% of stock/yr) and rising unsold inventory pull down existing home prices via comps."
              />
              <input
                id="param-new-homes"
                type="number"
                value={newHomes}
                onChange={e => { setActivePreset('custom'); setNewHomes(Math.max(0, Number(e.target.value))); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-turnover"
                label="Turnover %"
                tooltip="Base annual percentage of homes listed for sale. High mortgage rates (>4.5%) trigger homeowner lock-in, reducing effective listings."
              />
              <input
                id="param-turnover"
                type="number"
                value={turnoverRate}
                onChange={e => { setActivePreset('custom'); setTurnoverRate(Math.max(0, Number(e.target.value))); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
                max="100"
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-landlord-cap"
                label="Landlord Cap %"
                tooltip="Maximum share of total housing stock investors may own. Once reached, new sales favor prospective homeowners and unsold inventory depreciates faster."
              />
              <input
                id="param-landlord-cap"
                type="number"
                value={landlordCap}
                onChange={e => { setActivePreset('custom'); setLandlordCap(Math.max(0, Math.min(100, Number(e.target.value)))); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
                max="100"
              />
            </div>
            <div className="flex flex-col bg-slate-900/50 p-3 rounded-xl border border-slate-800">
              <ParamLabel
                htmlFor="param-mortgage-rate"
                label="Mortgage %"
                tooltip="30-year fixed mortgage interest rate (20% down, 28% PITI limit). Higher rates squeeze financed buyers and trigger homeowner lock-in above 4.5%, while wealthy cash-capable buyers still transact."
              />
              <input
                id="param-mortgage-rate"
                type="number"
                step="0.25"
                value={mortgageRate}
                onChange={e => { setActivePreset('custom'); setMortgageRate(Math.max(0, Math.min(15, Number(e.target.value)))); }}
                className="mt-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-xs w-full text-center"
                min="0"
                max="15"
              />
            </div>
          </div>
        </div>

        {/* Results section */}
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 mt-8 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Simulation Aggregated Results
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mt-4 mb-4 w-full">
          <Card label="Total Unsold Homes" value={housingStock.filter(h => h.status === 'Unsold' || h.status === 'UnsoldNew').length} />
          <Card label="Homeowner Purchases" value={marketResults.current.purchasesByHomeowner || 0} />
          <Card label="Landlord Purchases" value={marketResults.current.purchasesByLandlord || 0} />
          <Card label="Converted to STR" value={marketResults.current.convertedToShortTerm || 0} />
          <Card label="Displacements" value={marketResults.current.displacements || 0} />
        </div>
      </div>
    </div>
  );
}

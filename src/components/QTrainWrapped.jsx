import React, { useCallback, useEffect, useMemo, useState } from 'react';
import trainLog2026 from '../data/train_log_2026.json';
import { BRIGHTON_STATIONS, MANHATTAN_Q_STATIONS } from '../data/brightonStations.js';

const ROUTE_BULLET_STYLES = {
  Q: 'bg-[#FCCC0A] text-black border border-black/70',
  N: 'bg-[#FCCC0A] text-black border border-black/70',
  R: 'bg-[#FCCC0A] text-black border border-black/70',
  W: 'bg-[#FCCC0A] text-black border border-black/70',
  B: 'bg-[#FF6319] text-white',
  D: 'bg-[#FF6319] text-white',
  F: 'bg-[#FF6319] text-white',
  M: 'bg-[#FF6319] text-white',
  G: 'bg-[#6CBE45] text-white',
  A: 'bg-[#2850AD] text-white',
  C: 'bg-[#2850AD] text-white',
  E: 'bg-[#2850AD] text-white',
};

const ROUTE_NAMES = {
  R: 'R · Broadway / Montague Local',
  N: 'N · Broadway Express / 4th Av',
  W: 'W · Broadway Local',
  D: 'D · 6th Av / 4th Av Express',
  F: 'F · 6th Av / Culver Local',
  B: 'B · Brighton Express',
};

const STATION_LIST = [
  ...BRIGHTON_STATIONS.map((s) => s.name),
  ...MANHATTAN_Q_STATIONS.map((s) => s.name.replace(/\s*\([^)]*\)$/, '')),
  'Lexington Av/63 St',
].filter((name, idx, arr) => arr.indexOf(name) === idx);

const SORTED_STATIONS = [...STATION_LIST].sort((a, b) => b.length - a.length);

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SEASONS = [
  { id: 'winter', label: 'Winter', months: [0, 1, 11], subtitle: 'Jan · Feb · Dec', icon: '❄️' },
  { id: 'spring', label: 'Spring', months: [2, 3, 4], subtitle: 'Mar · Apr · May', icon: '🌱' },
  { id: 'summer', label: 'Summer', months: [5, 6, 7], subtitle: 'Jun · Jul · Aug', icon: '☀️' },
  { id: 'fall', label: 'Fall', months: [8, 9, 10], subtitle: 'Sep · Oct · Nov', icon: '🍂' },
];

const formatNyDate = (isoStr, options) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      ...options,
    }).format(new Date(isoStr));
  } catch {
    return isoStr;
  }
};

const getNyDateKey = (isoStr) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(isoStr));

const formatKeyReadable = (ymd) => {
  if (!ymd) return '—';
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(dt);
};

const formatKeyFull = (ymd) => {
  if (!ymd) return '—';
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getStatusStyle = (status) => {
  switch (status) {
    case 'Good Service':
      return {
        cell: 'bg-emerald-500 hover:bg-emerald-400',
        badge:
          'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
        dot: 'bg-emerald-500',
      };
    case 'Delays':
      return {
        cell: 'bg-amber-400 hover:bg-amber-300',
        badge:
          'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
        dot: 'bg-amber-400',
      };
    case 'Service Change':
      return {
        cell: 'bg-orange-500 hover:bg-orange-400',
        badge:
          'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
        dot: 'bg-orange-500',
      };
    default:
      return {
        cell: 'bg-slate-400 hover:bg-slate-300',
        badge:
          'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        dot: 'bg-slate-400',
      };
  }
};

const renderDetailWithBullets = (text) => {
  const parts = String(text).split(/(<[A-Z0-9]{1,2}>)/g);
  return parts.map((part, idx) => {
    const match = part.match(/^<([A-Z0-9]{1,2})>$/);
    if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
    const route = match[1];
    const bulletClass = ROUTE_BULLET_STYLES[route] || 'bg-slate-600 text-white';
    return (
      <span
        key={idx}
        className={`inline-flex items-center justify-center w-4 h-4 mx-0.5 rounded-full text-[10px] font-black align-text-bottom leading-none ${bulletClass}`}
        aria-label={`${route} train`}
      >
        {route}
      </span>
    );
  });
};

const SubwayBullet = ({ route, size = 'md' }) => {
  const sizeClass =
    size === 'lg'
      ? 'w-11 h-11 text-xl'
      : size === 'sm'
        ? 'w-6 h-6 text-xs'
        : 'w-8 h-8 text-sm';
  const style = ROUTE_BULLET_STYLES[route] || 'bg-slate-600 text-white';
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-black leading-none flex-shrink-0 ${sizeClass} ${style}`}
      aria-label={`${route} train`}
    >
      {route}
    </span>
  );
};

const daysInMonth2026 = (monthIndex) => new Date(Date.UTC(2026, monthIndex + 1, 0)).getUTCDate();

const QTrainWrapped = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [calendarFilter, setCalendarFilter] = useState('All');
  const [selectedDayKey, setSelectedDayKey] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const entries = useMemo(() => {
    if (!Array.isArray(trainLog2026)) return [];
    return [...trainLog2026].sort((a, b) => new Date(a.date) - new Date(b.date));
  }, []);

  const analytics = useMemo(() => {
    const total = entries.length;
    let good = 0;
    let delays = 0;
    let serviceChanges = 0;

    const byDateKey = new Map();
    const monthly = MONTH_NAMES.map((name, idx) => ({
      index: idx,
      name,
      total: 0,
      good: 0,
      delays: 0,
      serviceChanges: 0,
    }));

    const weekdayMap = Object.fromEntries(
      WEEKDAY_ORDER.map((wd) => [wd, { day: wd, total: 0, good: 0, delays: 0, serviceChanges: 0 }])
    );

    const routeCounts = new Map();
    const stationCounts = new Map();
    const waitEvents = [];
    let maxExtraTravel = { mins: 0, entry: null, line: '' };

    let bestGoodStreak = { len: 0, start: null, end: null };
    let curGood = { len: 0, start: null };
    let longestDrought = { len: 0, start: null, end: null, isActive: false };
    let curDrought = { len: 0, start: null };
    let longestChangeStreak = { len: 0, start: null, end: null };
    let curChange = { len: 0, start: null };

    let twoSections = 0;
    let skippingStops = 0;
    let localStops = 0;
    let reroutedVia = 0;
    let northboundDays = 0;
    let southboundDays = 0;

    let waitSum = 0;
    let waitCount = 0;
    let extraWaitSum = 0;
    let extraWaitCount = 0;

    entries.forEach((entry, idx) => {
      const key = getNyDateKey(entry.date);
      const monthIdx = Number(key.slice(5, 7)) - 1;
      const wd = formatNyDate(entry.date, { weekday: 'short' });
      const details = Array.isArray(entry.details) ? entry.details : [];

      let dayPeakWait = 0;
      details.forEach((line) => {
        const wm = line.match(/up to (\d+)\s*mins?(?:,\s*normally every (\d+)\s*mins?)?/i);
        if (wm) {
          const actual = parseInt(wm[1], 10);
          const normal = wm[2] ? parseInt(wm[2], 10) : null;
          if (!Number.isNaN(actual)) {
            if (actual > dayPeakWait) dayPeakWait = actual;
            waitSum += actual;
            waitCount += 1;
            waitEvents.push({
              mins: actual,
              normal,
              dateKey: key,
              date: entry.date,
              status: entry.status,
              line,
            });
            if (normal && actual > normal) {
              extraWaitSum += actual - normal;
              extraWaitCount += 1;
            }
          }
        }
        const em = line.match(/taking (\d+)\s*mins? longer/i);
        if (em) {
          const extra = parseInt(em[1], 10);
          if (!Number.isNaN(extra) && extra > maxExtraTravel.mins) {
            maxExtraTravel = { mins: extra, entry, line, dateKey: key };
          }
        }
      });

      byDateKey.set(key, { ...entry, dateKey: key, dayPeakWait });

      const mBucket = monthly[monthIdx];
      const wBucket = weekdayMap[wd];
      if (mBucket) mBucket.total += 1;
      if (wBucket) wBucket.total += 1;

      if (entry.status === 'Good Service') {
        good += 1;
        if (mBucket) mBucket.good += 1;
        if (wBucket) wBucket.good += 1;

        if (curGood.len === 0) curGood.start = key;
        curGood.len += 1;
        if (curGood.len > bestGoodStreak.len) {
          bestGoodStreak = { len: curGood.len, start: curGood.start, end: key };
        }
        curDrought = { len: 0, start: null };
      } else {
        if (entry.status === 'Delays') {
          delays += 1;
          if (mBucket) mBucket.delays += 1;
          if (wBucket) wBucket.delays += 1;
        } else if (entry.status === 'Service Change') {
          serviceChanges += 1;
          if (mBucket) mBucket.serviceChanges += 1;
          if (wBucket) wBucket.serviceChanges += 1;
        }

        if (curDrought.len === 0) curDrought.start = key;
        curDrought.len += 1;
        if (curDrought.len >= longestDrought.len) {
          longestDrought = {
            len: curDrought.len,
            start: curDrought.start,
            end: key,
            isActive: idx === entries.length - 1,
          };
        }
        curGood = { len: 0, start: null };
      }

      if (entry.status === 'Service Change') {
        if (curChange.len === 0) curChange.start = key;
        curChange.len += 1;
        if (curChange.len > longestChangeStreak.len) {
          longestChangeStreak = { len: curChange.len, start: curChange.start, end: key };
        }
      } else {
        curChange = { len: 0, start: null };
      }

      const combinedText = details.join(' | ');
      if (/running in 2 sections/i.test(combinedText)) twoSections += 1;
      if (/skipping/i.test(combinedText)) skippingStops += 1;
      if (/local stops/i.test(combinedText)) localStops += 1;
      if (/via <[A-Z0-9]{1,2}>/i.test(combinedText)) reroutedVia += 1;
      if (details.some((d) => d.startsWith('Northbound:'))) northboundDays += 1;
      if (details.some((d) => d.startsWith('Southbound:'))) southboundDays += 1;

      const dayRoutes = new Set();
      const dayStations = new Set();

      details.forEach((rawLine) => {
        for (const match of rawLine.matchAll(/<([A-Z0-9]{1,2})>/g)) {
          if (match[1] !== 'Q') dayRoutes.add(match[1]);
        }

        // Mask out directional terminal prefixes so 96 St & Coney Island aren't over-counted
        let masked = rawLine
          .replace(/96 St-bound/gi, 'northbound')
          .replace(/Coney Island - Stillwell Av-bound/gi, 'southbound');

        for (const st of SORTED_STATIONS) {
          const rx = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(st)}(?![A-Za-z0-9])`, 'g');
          if (rx.test(masked)) {
            const canonical = st === 'Lexington Av/63 St' ? 'Lexington Av / 63 St' : st;
            dayStations.add(canonical);
            masked = masked.replace(rx, ' __MASK__ ');
          }
        }
      });

      dayRoutes.forEach((r) => routeCounts.set(r, (routeCounts.get(r) || 0) + 1));
      dayStations.forEach((st) => stationCounts.set(st, (stationCounts.get(st) || 0) + 1));
    });

    // Deduplicate top waits by dateKey (keep worst wait per day)
    const bestWaitByDay = new Map();
    waitEvents.forEach((ev) => {
      const existing = bestWaitByDay.get(ev.dateKey);
      if (!existing || ev.mins > existing.mins) {
        bestWaitByDay.set(ev.dateKey, ev);
      }
    });
    const topWaits = Array.from(bestWaitByDay.values())
      .sort((a, b) => b.mins - a.mins)
      .slice(0, 5);

    const worstWait = topWaits[0] || null;

    const monthlyStats = monthly.map((m) => ({
      ...m,
      goodPct: m.total > 0 ? Math.round((m.good / m.total) * 1000) / 10 : 0,
      delaysPct: m.total > 0 ? Math.round((m.delays / m.total) * 1000) / 10 : 0,
      changesPct: m.total > 0 ? Math.round((m.serviceChanges / m.total) * 1000) / 10 : 0,
    }));

    const fullMonths = monthlyStats.filter((m) => m.total >= 15);
    const bestMonth = [...fullMonths].sort((a, b) => b.goodPct - a.goodPct)[0] || monthlyStats[0];
    const worstMonth = [...fullMonths].sort((a, b) => a.goodPct - b.goodPct || b.total - a.total)[0] || monthlyStats[0];

    const weekdayStats = WEEKDAY_ORDER.map((wd) => {
      const d = weekdayMap[wd];
      return {
        ...d,
        goodPct: d.total > 0 ? Math.round((d.good / d.total) * 1000) / 10 : 0,
        delaysPct: d.total > 0 ? Math.round((d.delays / d.total) * 1000) / 10 : 0,
        changesPct: d.total > 0 ? Math.round((d.serviceChanges / d.total) * 1000) / 10 : 0,
      };
    });

    const bestWeekday = [...weekdayStats].sort((a, b) => b.goodPct - a.goodPct)[0];
    const worstWeekday = [...weekdayStats].sort((a, b) => a.goodPct - b.goodPct)[0];

    const seasonalStats = SEASONS.map((s) => {
      const agg = s.months.reduce(
        (acc, mIdx) => {
          const m = monthly[mIdx];
          acc.total += m.total;
          acc.good += m.good;
          acc.delays += m.delays;
          acc.serviceChanges += m.serviceChanges;
          return acc;
        },
        { total: 0, good: 0, delays: 0, serviceChanges: 0 }
      );
      const goodPct = agg.total > 0 ? Math.round((agg.good / agg.total) * 1000) / 10 : 0;
      const dominant =
        agg.serviceChanges >= agg.delays ? 'Service Changes' : 'Delays';
      return { ...s, ...agg, goodPct, dominant };
    });

    const bestSeason = [...seasonalStats].sort((a, b) => b.goodPct - a.goodPct)[0];
    const worstSeason = [...seasonalStats].sort((a, b) => a.goodPct - b.goodPct)[0];

    const topRoutes = Array.from(routeCounts.entries()).sort((a, b) => b[1] - a[1]);
    const topStations = Array.from(stationCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8);

    const goodPct = total > 0 ? Math.round((good / total) * 1000) / 10 : 0;
    const delaysPct = total > 0 ? Math.round((delays / total) * 1000) / 10 : 0;
    const changesPct = total > 0 ? Math.round((serviceChanges / total) * 1000) / 10 : 0;
    const avgReportedWait = waitCount > 0 ? Math.round((waitSum / waitCount) * 10) / 10 : null;
    const avgExtraWait = extraWaitCount > 0 ? Math.round((extraWaitSum / extraWaitCount) * 10) / 10 : null;

    const firstKey = entries[0] ? getNyDateKey(entries[0].date) : null;
    const lastKey = entries[entries.length - 1] ? getNyDateKey(entries[entries.length - 1].date) : null;

    // Fun commuter archetype derived from the year's numbers
    const archetype =
      goodPct < 15
        ? {
            title: 'The Brighton Line Stoic',
            tagline: `Survived ${delays + serviceChanges} disrupted snapshots with nothing but a MetroCard and quiet resolve.`,
          }
        : goodPct < 35
          ? {
              title: 'The Pragmatic Optimist',
              tagline: 'Still checks the countdown clock even when the platform is packed.',
            }
          : {
              title: 'The Express Whisperer',
              tagline: 'Somehow caught the rare green wave down Flatbush.',
            };

    return {
      total,
      good,
      delays,
      serviceChanges,
      goodPct,
      delaysPct,
      changesPct,
      avgReportedWait,
      avgExtraWait,
      byDateKey,
      monthlyStats,
      bestMonth,
      worstMonth,
      weekdayStats,
      bestWeekday,
      worstWeekday,
      seasonalStats,
      bestSeason,
      worstSeason,
      bestGoodStreak,
      longestDrought,
      longestChangeStreak,
      worstWait,
      topWaits,
      maxExtraTravel,
      topRoutes,
      topStations,
      twoSections,
      skippingStops,
      localStops,
      reroutedVia,
      northboundDays,
      southboundDays,
      firstKey,
      lastKey,
      archetype,
    };
  }, [entries]);

  const totalSlides = 6;
  const goPrev = useCallback(() => setSlideIndex((i) => (i > 0 ? i - 1 : totalSlides - 1)), []);
  const goNext = useCallback(() => setSlideIndex((i) => (i < totalSlides - 1 ? i + 1 : 0)), []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev]);

  const selectedDay = selectedDayKey ? analytics.byDateKey.get(selectedDayKey) : null;

  const copyTextSummary = async () => {
    const lines = [
      `🚇 2026 Q Train Wrapped (${analytics.total} daily snapshots · nextvaldata.com/q-train-wrapped)`,
      `• Good Service: ${analytics.goodPct}% (${analytics.good}/${analytics.total} days)`,
      `• Delays: ${analytics.delays} days · Service Changes: ${analytics.serviceChanges} days`,
      analytics.worstWait
        ? `• Worst Wait of 2026: Up to ${analytics.worstWait.mins} mins on ${formatKeyReadable(analytics.worstWait.dateKey)}`
        : null,
      `• Best Good Service Streak: ${analytics.bestGoodStreak.len} days (${formatKeyReadable(analytics.bestGoodStreak.start)} – ${formatKeyReadable(analytics.bestGoodStreak.end)})`,
      `• Longest Drought without Good Service: ${analytics.longestDrought.len} logged days`,
      `• Best Day: ${analytics.bestWeekday.day} (${analytics.bestWeekday.goodPct}%) · Worst Day: ${analytics.worstWeekday.day} (${analytics.worstWeekday.goodPct}%)`,
      `• Best Season: ${analytics.bestSeason.label} (${analytics.bestSeason.goodPct}%) · Worst Season: ${analytics.worstSeason.label} (${analytics.worstSeason.goodPct}%)`,
      analytics.topRoutes[0]
        ? `• #1 Alter Ego Line: ${analytics.topRoutes[0][0]} train (${analytics.topRoutes[0][1]} days)`
        : null,
      analytics.topStations[0]
        ? `• #1 Bottleneck Station: ${analytics.topStations[0][0]} (${analytics.topStations[0][1]} days)`
        : null,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  const downloadSummaryCard = () => {
    const canvas = document.createElement('canvas');
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(0.55, '#111827');
    bgGrad.addColorStop(1, '#1a1408');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Top MTA Vignelli accent bar
    ctx.fillStyle = '#FCCC0A';
    ctx.fillRect(0, 0, width, 18);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 60; x < width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Q Bullet
    ctx.beginPath();
    ctx.arc(118, 126, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#FCCC0A';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#000000';
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '900 58px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Q', 118, 129);

    // Header text
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FCCC0A';
    ctx.font = '800 26px Helvetica, Arial, sans-serif';
    ctx.fillText('BMT BRIGHTON LINE · YEAR IN REVIEW', 194, 108);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 56px Helvetica, Arial, sans-serif';
    ctx.fillText('2026 Q Train Wrapped', 194, 166);

    // Hero stat card
    const drawCard = (x, y, w, h, border = 'rgba(255,255,255,0.12)', fill = 'rgba(255,255,255,0.05)') => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 24);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    drawCard(70, 224, 940, 220, 'rgba(252,204,10,0.45)', 'rgba(252,204,10,0.08)');
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 22px Helvetica, Arial, sans-serif';
    ctx.fillText(`GOOD SERVICE RATE ACROSS ${analytics.total} LOGGED DAYS`, 110, 278);
    ctx.fillStyle = '#FCCC0A';
    ctx.font = '900 108px Helvetica, Arial, sans-serif';
    ctx.fillText(`${analytics.goodPct}%`, 110, 388);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 28px Helvetica, Arial, sans-serif';
    ctx.fillText(`${analytics.good} Good Service days`, 470, 326);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText(`${analytics.delays} Delay days`, 470, 368);
    ctx.fillStyle = '#FB923C';
    ctx.fillText(`${analytics.serviceChanges} Service Change days`, 470, 410);

    // 2x2 highlight cards
    const cards = [
      {
        label: 'WORST WAIT OF 2026',
        value: analytics.worstWait ? `${analytics.worstWait.mins} min` : '—',
        sub: analytics.worstWait
          ? `${formatKeyReadable(analytics.worstWait.dateKey)} (normally ${analytics.worstWait.normal || '?'}m)`
          : 'No wait spikes logged',
        color: '#FB7185',
      },
      {
        label: 'BEST GOOD STREAK',
        value: `${analytics.bestGoodStreak.len} days`,
        sub: `${formatKeyReadable(analytics.bestGoodStreak.start)} – ${formatKeyReadable(analytics.bestGoodStreak.end)}`,
        color: '#34D399',
      },
      {
        label: 'LONGEST DISRUPTION DROUGHT',
        value: `${analytics.longestDrought.len} days`,
        sub: `${formatKeyReadable(analytics.longestDrought.start)} – ${formatKeyReadable(analytics.longestDrought.end)}`,
        color: '#FB923C',
      },
      {
        label: 'BEST VS. WORST DAY',
        value: `${analytics.bestWeekday.day} vs ${analytics.worstWeekday.day}`,
        sub: `${analytics.bestWeekday.goodPct}% Good vs ${analytics.worstWeekday.goodPct}% Good`,
        color: '#60A5FA',
      },
    ];

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 70 + col * 485;
      const y = 478 + row * 218;
      drawCard(x, y, 455, 190);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 20px Helvetica, Arial, sans-serif';
      ctx.fillText(c.label, x + 32, y + 50);
      ctx.fillStyle = c.color;
      ctx.font = '900 56px Helvetica, Arial, sans-serif';
      ctx.fillText(c.value, x + 32, y + 122);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 22px Helvetica, Arial, sans-serif';
      ctx.fillText(c.sub, x + 32, y + 162);
    });

    // Bottom season & alter-ego summary card
    drawCard(70, 920, 940, 290);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 22px Helvetica, Arial, sans-serif';
    ctx.fillText('2026 ARCHETYPE & HIGHLIGHTS', 110, 972);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px Helvetica, Arial, sans-serif';
    ctx.fillText(analytics.archetype.title, 110, 1028);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 25px Helvetica, Arial, sans-serif';
    ctx.fillText(
      `Best Season: ${analytics.bestSeason.label} (${analytics.bestSeason.goodPct}% Good)   ·   Worst: ${analytics.worstSeason.label} (${analytics.worstSeason.goodPct}%)`,
      110,
      1088
    );
    ctx.fillText(
      `#1 Bottleneck: ${analytics.topStations[0]?.[0] || '—'} (${analytics.topStations[0]?.[1] || 0} days)   ·   #1 Alter Ego: ${analytics.topRoutes[0]?.[0] || '—'} train (${analytics.topRoutes[0]?.[1] || 0}×)`,
      110,
      1136
    );
    ctx.fillStyle = '#FCCC0A';
    ctx.fillText(
      `${analytics.localStops} local-stop days · ${analytics.skippingStops} skipped-stop days · ${analytics.twoSections} split-in-2-sections days`,
      110,
      1182
    );

    // Footer
    ctx.fillStyle = '#64748B';
    ctx.font = '700 22px Helvetica, Arial, sans-serif';
    ctx.fillText('nextvaldata.com/q-train-wrapped', 70, 1288);
    ctx.textAlign = 'right';
    ctx.fillText(`${formatKeyReadable(analytics.firstKey)} – ${formatKeyReadable(analytics.lastKey)}, 2026`, 1010, 1288);

    const link = document.createElement('a');
    link.download = '2026-q-train-wrapped.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (entries.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
        <p className="text-slate-500 dark:text-slate-400">No 2026 Q train snapshots found yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-10">
      {/* Top Breadcrumb Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 text-sm">
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href="/q-train"
            className="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span aria-hidden="true">&larr;</span> Live Brighton Board
          </a>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <a
            href="/q-train-history"
            className="font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
          >
            30-Day Scorecard
          </a>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#FCCC0A]/20 text-amber-900 dark:text-[#FCCC0A] border border-[#FCCC0A]/50">
          <span className="w-2 h-2 rounded-full bg-[#FCCC0A]" />
          {analytics.total} Snapshots · {formatKeyReadable(analytics.firstKey)} – {formatKeyReadable(analytics.lastKey)}, 2026
        </span>
      </div>

      {/* ================================================================= */}
      {/* 1. INTERACTIVE WRAPPED STORY DECK                                 */}
      {/* ================================================================= */}
      <section
        aria-label="2026 Q Train Wrapped interactive story slides"
        className="relative rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-800 shadow-2xl"
      >
        {/* Top MTA Yellow Stripe */}
        <div className="h-2 w-full bg-gradient-to-r from-[#FCCC0A] via-[#FF6319] to-[#FCCC0A]" />

        {/* Story Progress Bars */}
        <div className="px-5 sm:px-8 pt-5">
          <div className="grid grid-cols-6 gap-1.5" role="tablist" aria-label="Wrapped slides">
            {[
              'Verdict',
              'Worst Day',
              'Streaks',
              'Weekdays',
              'Seasons',
              'Alter Egos',
            ].map((label, idx) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={slideIndex === idx}
                onClick={() => setSlideIndex(idx)}
                className="group flex flex-col gap-1.5 text-left focus:outline-none cursor-pointer"
              >
                <span
                  className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                    idx === slideIndex
                      ? 'bg-[#FCCC0A]'
                      : idx < slideIndex
                        ? 'bg-white/60'
                        : 'bg-white/20 group-hover:bg-white/35'
                  }`}
                />
                <span
                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate transition-colors ${
                    idx === slideIndex ? 'text-[#FCCC0A]' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {idx + 1}. {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Active Slide Stage */}
        <div className="px-5 sm:px-10 py-8 sm:py-10 min-h-[370px] sm:min-h-[400px] flex flex-col justify-between relative">
          {/* Decorative Ambient Glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20 blur-3xl"
            style={{
              background:
                slideIndex === 1
                  ? '#f43f5e'
                  : slideIndex === 2
                    ? '#fb923c'
                    : slideIndex === 4
                      ? '#34d399'
                      : '#FCCC0A',
            }}
          />

          {/* SLIDE 0: THE VERDICT */}
          {slideIndex === 0 && (
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3.5">
                <SubwayBullet route="Q" size="lg" />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FCCC0A] m-0">
                    2026 Year in Review
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white m-0">
                    The Q Train&rsquo;s 2026 Report Card
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-6 p-5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Good Service Rate
                  </div>
                  <div className="text-6xl sm:text-7xl font-black text-[#FCCC0A] tabular-nums leading-none mt-2">
                    {analytics.goodPct}%
                  </div>
                  <p className="text-sm text-slate-300 mt-3 mb-0 leading-relaxed">
                    Out of <strong className="text-white">{analytics.total}</strong> automated daily snapshots, the Q ran with Good Service{' '}
                    <strong className="text-emerald-400">{analytics.good} times</strong>—leaving{' '}
                    <strong className="text-amber-300">{analytics.delays + analytics.serviceChanges}</strong> days of delays or reroutes.
                  </p>
                </div>

                <div className="sm:col-span-6 space-y-3">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FCCC0A]/15 to-[#FF6319]/10 border border-[#FCCC0A]/30">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FCCC0A]">
                      2026 Commuter Archetype
                    </div>
                    <div className="text-xl font-black text-white mt-1">
                      {analytics.archetype.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 mb-0">
                      {analytics.archetype.tagline}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                      <div className="text-xl font-black text-emerald-400 tabular-nums">{analytics.good}</div>
                      <div className="text-[11px] font-bold text-slate-300">Good</div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/25">
                      <div className="text-xl font-black text-amber-300 tabular-nums">{analytics.delays}</div>
                      <div className="text-[11px] font-bold text-slate-300">Delays</div>
                    </div>
                    <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/25">
                      <div className="text-xl font-black text-orange-400 tabular-nums">{analytics.serviceChanges}</div>
                      <div className="text-[11px] font-bold text-slate-300">Changes</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 1: WORST DAY OF 2026 */}
          {slideIndex === 1 && (
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-rose-400 m-0">
                  Hall of Infamy
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1 mb-0">
                  The Longest Wait of 2026
                </h2>
              </div>

              {analytics.worstWait && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
                  <div className="sm:col-span-5 p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                        {formatKeyFull(analytics.worstWait.dateKey)}
                      </div>
                      <div className="text-6xl sm:text-7xl font-black text-rose-400 tabular-nums leading-none mt-2">
                        {analytics.worstWait.mins}
                        <span className="text-2xl font-extrabold text-rose-300 ml-1">min</span>
                      </div>
                      {analytics.worstWait.normal && (
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-200">
                          {(analytics.worstWait.mins / analytics.worstWait.normal).toFixed(1)}× normal {analytics.worstWait.normal}m headway
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-4 mb-0">
                      Avg reported delay wait in 2026:{' '}
                      <strong className="text-white">{analytics.avgReportedWait} min</strong>
                      {analytics.avgExtraWait ? ` (+${analytics.avgExtraWait} min above normal)` : ''}
                    </p>
                  </div>

                  <div className="sm:col-span-7 flex flex-col justify-between gap-3">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        The Official Alert That Day
                      </div>
                      <p className="text-sm sm:text-base text-slate-100 leading-relaxed m-0">
                        &ldquo;{renderDetailWithBullets(analytics.worstWait.line)}&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {analytics.topWaits[1] && (
                        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                            Runner-Up Wait
                          </div>
                          <div className="text-lg font-black text-white mt-0.5 tabular-nums">
                            {analytics.topWaits[1].mins} mins · {formatKeyReadable(analytics.topWaits[1].dateKey)}
                          </div>
                        </div>
                      )}
                      {analytics.maxExtraTravel.mins > 0 && (
                        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                            Slowest Trip Penalty
                          </div>
                          <div className="text-lg font-black text-white mt-0.5 tabular-nums">
                            +{analytics.maxExtraTravel.mins} mins · {formatKeyReadable(analytics.maxExtraTravel.dateKey)}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SLIDE 2: STREAKS & DROUGHTS */}
          {slideIndex === 2 && (
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-400 m-0">
                  Streaks &amp; Droughts
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1 mb-0">
                  Brief Bliss, Endless Chaos
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Best Good Service Streak
                  </div>
                  <div className="text-5xl font-black text-emerald-400 tabular-nums">
                    {analytics.bestGoodStreak.len}
                    <span className="text-lg font-bold text-emerald-300 ml-1.5">days</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-300">
                    {formatKeyReadable(analytics.bestGoodStreak.start)} – {formatKeyReadable(analytics.bestGoodStreak.end)}
                  </div>
                  <p className="text-xs text-slate-400 m-0 pt-1">
                    Three golden days in a row—the longest uninterrupted stretch of Good Service all year.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                      Longest Disruption Drought
                    </span>
                    {analytics.longestDrought.isActive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500 text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-5xl font-black text-rose-400 tabular-nums">
                    {analytics.longestDrought.len}
                    <span className="text-lg font-bold text-rose-300 ml-1.5">days</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-300">
                    {formatKeyReadable(analytics.longestDrought.start)} – {formatKeyReadable(analytics.longestDrought.end)}
                  </div>
                  <p className="text-xs text-slate-400 m-0 pt-1">
                    Consecutive logged snapshots with zero Good Service.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-orange-500/10 border border-orange-500/30 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-orange-300">
                    Longest Service Change Run
                  </div>
                  <div className="text-5xl font-black text-orange-400 tabular-nums">
                    {analytics.longestChangeStreak.len}
                    <span className="text-lg font-bold text-orange-300 ml-1.5">days</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-300">
                    {formatKeyReadable(analytics.longestChangeStreak.start)} – {formatKeyReadable(analytics.longestChangeStreak.end)}
                  </div>
                  <p className="text-xs text-slate-400 m-0 pt-1">
                    Back-to-back days of planned reroutes, skipped stops, or local track detours.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: DAY OF WEEK SURVIVAL GUIDE */}
          {slideIndex === 3 && (
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-400 m-0">
                  Day-of-Week Reliability
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1 mb-0">
                  Trust {analytics.bestWeekday.day}s. Fear {analytics.worstWeekday.day}s.
                </h2>
              </div>

              <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4">
                {analytics.weekdayStats.map((d) => {
                  const maxGood = Math.max(...analytics.weekdayStats.map((w) => w.goodPct), 1);
                  const barHeight = Math.max(12, Math.round((d.goodPct / maxGood) * 100));
                  const isBest = d.day === analytics.bestWeekday.day;
                  const isWorst = d.day === analytics.worstWeekday.day;
                  return (
                    <div key={d.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <span
                        className={`text-xs sm:text-sm font-black tabular-nums ${
                          isBest
                            ? 'text-emerald-400'
                            : isWorst
                              ? 'text-rose-400'
                              : 'text-slate-200'
                        }`}
                      >
                        {d.goodPct}%
                      </span>
                      <div className="w-full max-w-[52px] h-28 bg-white/5 rounded-xl flex items-end overflow-hidden border border-white/10">
                        <div
                          className={`w-full rounded-t-lg transition-all duration-500 ${
                            isBest
                              ? 'bg-emerald-400'
                              : isWorst
                                ? 'bg-rose-500'
                                : 'bg-[#FCCC0A]'
                          }`}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <span className="text-xs font-extrabold text-white">{d.day}</span>
                      <span className="text-[10px] text-slate-400 tabular-nums">n={d.total}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 m-0">
                <strong className="text-emerald-400">{analytics.bestWeekday.day}s</strong> delivered{' '}
                {analytics.bestWeekday.goodPct}% Good Service ({analytics.bestWeekday.good}/{analytics.bestWeekday.total}), while{' '}
                <strong className="text-rose-400">{analytics.worstWeekday.day}s</strong> hit just{' '}
                {analytics.worstWeekday.goodPct}% ({analytics.worstWeekday.good}/{analytics.worstWeekday.total}).
              </p>
            </div>
          )}

          {/* SLIDE 4: SEASONAL PATTERNS */}
          {slideIndex === 4 && (
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-400 m-0">
                  Seasonal Patterns
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1 mb-0">
                  {analytics.bestSeason.label} Peak, {analytics.worstSeason.label} Slump
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {analytics.seasonalStats.map((s) => {
                  const isBest = s.id === analytics.bestSeason.id;
                  const isWorst = s.id === analytics.worstSeason.id;
                  return (
                    <div
                      key={s.id}
                      className={`p-4 rounded-2xl border space-y-2 ${
                        isBest
                          ? 'bg-emerald-500/15 border-emerald-400/40'
                          : isWorst
                            ? 'bg-rose-500/15 border-rose-400/40'
                            : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg" aria-hidden="true">{s.icon}</span>
                        <span className="text-[10px] font-bold uppercase text-slate-400">{s.subtitle}</span>
                      </div>
                      <div className="text-base font-black text-white">{s.label}</div>
                      <div
                        className={`text-3xl font-black tabular-nums ${
                          isBest ? 'text-emerald-400' : isWorst ? 'text-rose-400' : 'text-[#FCCC0A]'
                        }`}
                      >
                        {s.goodPct}%
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {s.good} good / {s.total} days
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 m-0">
                Best full month: <strong className="text-emerald-400">{analytics.bestMonth.name}</strong> ({analytics.bestMonth.goodPct}% Good Service).
                Toughest full month: <strong className="text-rose-400">{analytics.worstMonth.name}</strong> ({analytics.worstMonth.goodPct}% — {analytics.worstMonth.good} of {analytics.worstMonth.total} days).
              </p>
            </div>
          )}

          {/* SLIDE 5: ALTER EGOS & BOTTLENECKS */}
          {slideIndex === 5 && (
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FCCC0A] m-0">
                  Identity Crisis &amp; Hotspots
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mt-1 mb-0">
                  When the Q Pretended to Be Another Train
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Top Reroute / Borrowed Tracks
                  </div>
                  <div className="space-y-2.5">
                    {analytics.topRoutes.slice(0, 4).map(([route, count]) => (
                      <div key={route} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SubwayBullet route={route} size="sm" />
                          <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                            {ROUTE_NAMES[route] || `${route} Line`}
                          </span>
                        </div>
                        <span className="text-sm font-black text-[#FCCC0A] tabular-nums flex-shrink-0">
                          {count}×
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    2026 Disruption Moves
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-white/5">
                      <div className="text-2xl font-black text-white tabular-nums">{analytics.localStops}</div>
                      <div className="text-[11px] text-slate-300">Days making local stops</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5">
                      <div className="text-2xl font-black text-white tabular-nums">{analytics.skippingStops}</div>
                      <div className="text-[11px] text-slate-300">Days skipping stations</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5">
                      <div className="text-2xl font-black text-white tabular-nums">{analytics.reroutedVia}</div>
                      <div className="text-[11px] text-slate-300">Days rerouted via other lines</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5">
                      <div className="text-2xl font-black text-white tabular-nums">{analytics.twoSections}</div>
                      <div className="text-[11px] text-slate-300">Days split into 2 sections</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Slide Navigation Footer */}
          <div className="flex items-center justify-between gap-3 pt-6 mt-4 border-t border-white/10 relative z-10">
            <button
              type="button"
              onClick={goPrev}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              &larr; Previous
            </button>
            <div className="text-xs font-semibold text-slate-400 hidden sm:block">
              Slide {slideIndex + 1} of {totalSlides} · Use &larr; / &rarr; keys
            </div>
            <button
              type="button"
              onClick={goNext}
              className="px-4 py-2 rounded-xl bg-[#FCCC0A] hover:bg-yellow-300 text-black text-xs sm:text-sm font-black transition-colors cursor-pointer"
            >
              {slideIndex === totalSlides - 1 ? 'Replay ↺' : 'Next →'}
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. SHARE & EXPORT ACTION BAR                                      */}
      {/* ================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <SubwayBullet route="Q" size="md" />
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Share 2026 Q Train Wrapped
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Download an MTA-styled PNG scorecard or copy a plain-text summary.
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyTextSummary}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {copiedSummary ? '✓ Copied Summary' : 'Copy Text Summary'}
          </button>
          <button
            type="button"
            onClick={downloadSummaryCard}
            className="px-3.5 py-2 rounded-xl text-xs font-black bg-[#FCCC0A] hover:bg-yellow-300 text-black border border-black/20 shadow-sm transition-colors cursor-pointer"
          >
            Download PNG Card
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. INTERACTIVE 2026 YEAR-IN-PIXELS CALENDAR HEATMAP               */}
      {/* ================================================================= */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white m-0">
              2026 Year in Pixels
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 mb-0">
              Every logged day of 2026 across all 12 months. Click any square to inspect that day&rsquo;s exact MTA alert.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Highlight days on 2026 calendar">
            {[
              { id: 'All', label: 'All Days' },
              { id: 'Good Service', label: `Good (${analytics.good})` },
              { id: 'Delays', label: `Delays (${analytics.delays})` },
              { id: 'Service Change', label: `Changes (${analytics.serviceChanges})` },
              { id: 'LongWait', label: 'Wait ≥ 20m' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCalendarFilter(opt.id)}
                aria-pressed={calendarFilter === opt.id}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  calendarFilter === opt.id
                    ? 'bg-slate-900 dark:bg-[#FCCC0A] text-white dark:text-black border-slate-900 dark:border-[#FCCC0A]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 12-Month Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {MONTH_NAMES.map((mName, mIdx) => {
            const totalDays = daysInMonth2026(mIdx);
            const mStat = analytics.monthlyStats[mIdx];
            const firstDow = new Date(Date.UTC(2026, mIdx, 1)).getUTCDay(); // 0=Sun
            const leadingBlanks = (firstDow + 6) % 7; // Mon-first

            return (
              <div
                key={mName}
                className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    {mName}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-slate-500 dark:text-slate-400">
                    {mStat.total > 0 ? `${mStat.goodPct}% good` : '—'}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: leadingBlanks }).map((_, i) => (
                    <span key={`b-${i}`} className="aspect-square" />
                  ))}
                  {Array.from({ length: totalDays }).map((_, dIdx) => {
                    const dayNum = dIdx + 1;
                    const key = `2026-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                    const rec = analytics.byDateKey.get(key);
                    const isSelected = selectedDayKey === key;

                    if (!rec) {
                      return (
                        <span
                          key={key}
                          title={`${mName} ${dayNum} — No snapshot`}
                          className="aspect-square rounded-[3px] bg-slate-200/70 dark:bg-slate-800/70"
                        />
                      );
                    }

                    const matchesFilter =
                      calendarFilter === 'All' ||
                      (calendarFilter === 'LongWait'
                        ? rec.dayPeakWait >= 20
                        : rec.status === calendarFilter);

                    const st = getStatusStyle(rec.status);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedDayKey((prev) => (prev === key ? null : key))}
                        aria-label={`${mName} ${dayNum}, 2026: ${rec.status}${rec.dayPeakWait ? `, peak wait ${rec.dayPeakWait} min` : ''}`}
                        aria-pressed={isSelected}
                        title={`${mName} ${dayNum} — ${rec.status}${rec.dayPeakWait ? ` (up to ${rec.dayPeakWait}m)` : ''}`}
                        className={`aspect-square rounded-[3px] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${st.cell} ${
                          isSelected
                            ? 'ring-2 ring-slate-900 dark:ring-white scale-125 z-10'
                            : matchesFilter
                              ? 'opacity-95 hover:scale-110'
                              : 'opacity-15 hover:opacity-50'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-500" /> Good Service
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-400" /> Delays
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-orange-500" /> Service Change
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-800" /> No Snapshot
            </span>
          </div>
          <span>Mon → Sun columns</span>
        </div>

        {/* Selected Day Inspector */}
        {selectedDay && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                {formatKeyFull(selectedDay.dateKey)}{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  · {formatNyDate(selectedDay.date, { hour: 'numeric', minute: '2-digit' })} ET
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold uppercase ${getStatusStyle(selectedDay.status).badge}`}
                >
                  {selectedDay.status}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDayKey(null)}
                  aria-label="Close day details"
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer px-1"
                >
                  ✕
                </button>
              </div>
            </div>

            {selectedDay.details && selectedDay.details.length > 0 ? (
              <ul className="list-disc list-inside text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1 m-0">
                {selectedDay.details.map((d, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {renderDetailWithBullets(d)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 font-medium m-0">
                Clean run—no delays or service changes logged at snapshot time.
              </p>
            )}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 4. MONTHLY RELIABILITY & DAY-OF-WEEK BREAKDOWN                    */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Stacked Breakdown */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
              Month-by-Month Reliability
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-0">
              Share of Good Service, Delays, and Service Changes per month
            </p>
          </div>

          <div className="space-y-2.5">
            {analytics.monthlyStats.map((m) => (
              <div key={m.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-2 font-extrabold text-slate-700 dark:text-slate-200">
                  {m.name}
                </span>
                <div className="col-span-7 h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  {m.goodPct > 0 && (
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${m.goodPct}%` }}
                      title={`${m.name} Good Service: ${m.good} (${m.goodPct}%)`}
                    />
                  )}
                  {m.delaysPct > 0 && (
                    <div
                      className="bg-amber-400 h-full"
                      style={{ width: `${m.delaysPct}%` }}
                      title={`${m.name} Delays: ${m.delays} (${m.delaysPct}%)`}
                    />
                  )}
                  {m.changesPct > 0 && (
                    <div
                      className="bg-orange-500 h-full"
                      style={{ width: `${m.changesPct}%` }}
                      title={`${m.name} Service Change: ${m.serviceChanges} (${m.changesPct}%)`}
                    />
                  )}
                </div>
                <span className="col-span-3 text-right font-bold tabular-nums text-slate-600 dark:text-slate-300">
                  {m.goodPct}%{' '}
                  <span className="font-normal text-slate-400">({m.good}/{m.total})</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Day-of-Week Breakdown */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
              Day-of-Week Reliability
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-0">
              Good Service rate and disruption mix from Monday through Sunday
            </p>
          </div>

          <div className="space-y-3">
            {analytics.weekdayStats.map((d) => (
              <div key={d.day} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    {d.day}
                    {d.day === analytics.bestWeekday.day && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                        BEST
                      </span>
                    )}
                    {d.day === analytics.worstWeekday.day && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-black">
                        WORST
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-300 font-bold">
                    {d.goodPct}% good{' '}
                    <span className="font-normal text-slate-400">
                      ({d.good}g · {d.delays}d · {d.serviceChanges}c)
                    </span>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  {d.goodPct > 0 && (
                    <div className="bg-emerald-500 h-full" style={{ width: `${d.goodPct}%` }} />
                  )}
                  {d.delaysPct > 0 && (
                    <div className="bg-amber-400 h-full" style={{ width: `${d.delaysPct}%` }} />
                  )}
                  {d.changesPct > 0 && (
                    <div className="bg-orange-500 h-full" style={{ width: `${d.changesPct}%` }} />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Northbound alerts: <strong className="text-slate-800 dark:text-slate-200">{analytics.northboundDays}</strong> days</span>
            <span>Southbound alerts: <strong className="text-slate-800 dark:text-slate-200">{analytics.southboundDays}</strong> days</span>
          </div>
        </section>
      </div>

      {/* ================================================================= */}
      {/* 5. TOP 5 LONGEST WAITS & MOST CITED BOTTLENECK STATIONS           */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Longest Waits */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
              Top 5 Longest Waits of 2026
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-0">
              Peak headway gaps logged in official goodservice.io snapshots
            </p>
          </div>

          <ol className="space-y-3 list-none p-0 m-0">
            {analytics.topWaits.map((w, idx) => (
              <li
                key={w.dateKey}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-900 dark:bg-[#FCCC0A] text-white dark:text-black text-xs font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDayKey(w.dateKey)}
                      className="text-sm font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 hover:underline cursor-pointer"
                    >
                      {formatKeyFull(w.dateKey)}
                    </button>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black tabular-nums bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
                    Up to {w.mins} min
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 m-0 leading-relaxed">
                  {renderDetailWithBullets(w.line)}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Top Bottleneck Stations */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">
              Most Cited Bottleneck Stations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-0">
              Stations named inside disruption segments (excluding terminal direction labels)
            </p>
          </div>

          <div className="space-y-3">
            {analytics.topStations.map(([station, count], idx) => {
              const maxCount = analytics.topStations[0]?.[1] || 1;
              const widthPct = Math.max(12, Math.round((count / maxCount) * 100));
              return (
                <div key={station} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-bold text-slate-800 dark:text-slate-100 truncate pr-2">
                      <span className="text-slate-400 dark:text-slate-500 font-black mr-2 tabular-nums">
                        #{idx + 1}
                      </span>
                      {station}
                    </span>
                    <span className="font-extrabold text-slate-600 dark:text-slate-300 tabular-nums flex-shrink-0">
                      {count} days
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FCCC0A] to-[#FF6319]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <footer className="text-center text-xs text-slate-400 dark:text-slate-500 pt-2">
        Built from {analytics.total} automated daily goodservice.io snapshots archived in git across 2026 · All dates normalized to America/New_York (ET)
      </footer>
    </div>
  );
};

export default QTrainWrapped;

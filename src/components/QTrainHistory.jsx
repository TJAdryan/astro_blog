import React, { useMemo, useState } from 'react';
import trainLog from '../data/train_log.json';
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

const KNOWN_Q_STATIONS = [
  ...BRIGHTON_STATIONS.map((s) => s.name),
  ...MANHATTAN_Q_STATIONS.map((s) => s.name.replace(/\s*\([^)]*\)$/, '')),
].filter((name, idx, arr) => arr.indexOf(name) === idx);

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

const isNyWeekend = (isoStr) => {
  const wd = formatNyDate(isoStr, { weekday: 'short' });
  return wd === 'Sat' || wd === 'Sun';
};

const getStatusMeta = (status) => {
  switch (status) {
    case 'Good Service':
      return {
        barClass: 'bg-emerald-500 hover:bg-emerald-400',
        dotClass: 'bg-emerald-500',
        badgeClass:
          'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
      };
    case 'Delays':
      return {
        barClass: 'bg-amber-400 hover:bg-amber-300',
        dotClass: 'bg-amber-400',
        badgeClass:
          'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
      };
    case 'Service Change':
      return {
        barClass: 'bg-orange-500 hover:bg-orange-400',
        dotClass: 'bg-orange-500',
        badgeClass:
          'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
      };
    default:
      return {
        barClass: 'bg-slate-400 hover:bg-slate-300',
        dotClass: 'bg-slate-400',
        badgeClass:
          'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      };
  }
};

// Render MTA inline route tokens like <R>, <F>, <B>, <N> as authentic subway bullets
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

const QTrainHistory = () => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedIndex, setSelectedIndex] = useState(null);

  const entries = useMemo(() => (Array.isArray(trainLog) ? trainLog : []), []);

  const stats = useMemo(() => {
    const total = entries.length;
    let good = 0;
    let delays = 0;
    let serviceChanges = 0;
    let peakWaitMin = 0;
    let waitDeltaSum = 0;
    let waitDeltaCount = 0;

    const split = {
      weekday: { total: 0, good: 0, delays: 0, changes: 0 },
      weekend: { total: 0, good: 0, delays: 0, changes: 0 },
    };

    const stationCounts = new Map();

    entries.forEach((entry) => {
      const bucket = isNyWeekend(entry.date) ? split.weekend : split.weekday;
      bucket.total += 1;

      if (entry.status === 'Good Service') {
        good += 1;
        bucket.good += 1;
      } else if (entry.status === 'Delays') {
        delays += 1;
        bucket.delays += 1;
      } else if (entry.status === 'Service Change') {
        serviceChanges += 1;
        bucket.changes += 1;
      }

      const detailLines = Array.isArray(entry.details) ? entry.details : [];
      const mentionedToday = new Set();

      detailLines.forEach((line) => {
        const waitMatch = line.match(/up to (\d+)\s*mins?(?:,\s*normally every (\d+)\s*mins?)?/i);
        if (waitMatch) {
          const actual = parseInt(waitMatch[1], 10);
          const normal = waitMatch[2] ? parseInt(waitMatch[2], 10) : null;
          if (!Number.isNaN(actual) && actual > peakWaitMin) {
            peakWaitMin = actual;
          }
          if (normal && !Number.isNaN(actual) && actual > normal) {
            waitDeltaSum += actual - normal;
            waitDeltaCount += 1;
          }
        }

        KNOWN_Q_STATIONS.forEach((stationName) => {
          if (line.includes(stationName)) {
            mentionedToday.add(stationName);
          }
        });
      });

      mentionedToday.forEach((st) => {
        stationCounts.set(st, (stationCounts.get(st) || 0) + 1);
      });
    });

    const topStations = Array.from(stationCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6);

    const goodPct = total > 0 ? Math.round((good / total) * 100) : 0;
    const avgExtraWait = waitDeltaCount > 0 ? Math.round(waitDeltaSum / waitDeltaCount) : null;

    return {
      total,
      good,
      delays,
      serviceChanges,
      goodPct,
      peakWaitMin,
      avgExtraWait,
      split,
      topStations,
    };
  }, [entries]);

  // Chronological oldest -> newest for the status-page uptime strip
  const chronologicalEntries = useMemo(
    () =>
      entries
        .map((entry, originalIndex) => ({ entry, originalIndex }))
        .reverse(),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    if (statusFilter === 'All') return entries.map((entry, idx) => ({ entry, originalIndex: idx }));
    return entries
      .map((entry, idx) => ({ entry, originalIndex: idx }))
      .filter(({ entry }) => entry.status === statusFilter);
  }, [entries, statusFilter]);

  const selectedEntry = selectedIndex !== null ? entries[selectedIndex] : null;

  const goodPctColor =
    stats.goodPct >= 75
      ? 'text-emerald-600 dark:text-emerald-400'
      : stats.goodPct >= 40
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-orange-600 dark:text-orange-400';

  if (entries.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-4">
        <p className="text-slate-500 dark:text-slate-400 italic">No service history logged yet.</p>
        <a
          href="/q-train"
          className="inline-flex items-center text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
        >
          &larr; Back to Live Brighton Line Status
        </a>
      </div>
    );
  }

  const oldestDate = chronologicalEntries[0]?.entry.date;
  const newestDate = chronologicalEntries[chronologicalEntries.length - 1]?.entry.date;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Top Action Link */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <a
          href="/q-train"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <span aria-hidden="true">&larr;</span> Back to Live Station Board
        </a>
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href="/q-train-wrapped"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#FCCC0A] text-black hover:bg-yellow-300 transition-colors shadow-sm"
          >
            2026 Q Train Wrapped &rarr;
          </a>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Rolling {stats.total}-snapshot window
          </span>
        </div>
      </div>

      {/* 1. KPI Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Good Service
          </div>
          <div className={`text-2xl sm:text-3xl font-black mt-1 tabular-nums ${goodPctColor}`}>
            {stats.goodPct}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {stats.good} of {stats.total} days
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Delays
          </div>
          <div className="text-2xl sm:text-3xl font-black mt-1 tabular-nums text-amber-600 dark:text-amber-400">
            {stats.delays}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {stats.avgExtraWait ? `Avg +${stats.avgExtraWait}m wait` : 'Long headways'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Service Changes
          </div>
          <div className="text-2xl sm:text-3xl font-black mt-1 tabular-nums text-orange-600 dark:text-orange-400">
            {stats.serviceChanges}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Reroutes &amp; skips
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Peak Wait
          </div>
          <div className="text-2xl sm:text-3xl font-black mt-1 tabular-nums text-slate-900 dark:text-white">
            {stats.peakWaitMin > 0 ? `${stats.peakWaitMin}m` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Longest gap logged
          </div>
        </div>
      </div>

      {/* 2. Status-Page 30-Day Uptime Bar */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[#FCCC0A] text-black font-black text-sm flex items-center justify-center border-2 border-black">
              Q
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight m-0">
                30-Day Reliability Strip
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                Click any bar to inspect that day&apos;s snapshot
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Good
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Delays
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> Change
            </span>
          </div>
        </div>

        {/* Interactive vertical status bars */}
        <div
          className="flex items-end gap-1 sm:gap-1.5 h-14 pt-1"
          role="group"
          aria-label="Daily Q train service reliability bars"
        >
          {chronologicalEntries.map(({ entry, originalIndex }) => {
            const meta = getStatusMeta(entry.status);
            const isSelected = selectedIndex === originalIndex;
            const dateShort = formatNyDate(entry.date, { month: 'short', day: 'numeric' });
            return (
              <button
                key={entry.date}
                type="button"
                onClick={() =>
                  setSelectedIndex((prev) => (prev === originalIndex ? null : originalIndex))
                }
                aria-pressed={isSelected}
                aria-label={`${dateShort}: ${entry.status}`}
                title={`${dateShort} — ${entry.status}`}
                className={`flex-1 h-full rounded-sm transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${meta.barClass} ${
                  isSelected
                    ? 'ring-2 ring-slate-900 dark:ring-white scale-y-110 opacity-100'
                    : selectedIndex !== null
                      ? 'opacity-45 hover:opacity-90'
                      : 'opacity-90 hover:opacity-100'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500">
          <span>{oldestDate ? formatNyDate(oldestDate, { month: 'short', day: 'numeric' }) : ''}</span>
          <span>Oldest &rarr; Latest</span>
          <span>{newestDate ? formatNyDate(newestDate, { month: 'short', day: 'numeric' }) : ''}</span>
        </div>

        {/* Selected Bar Detail Callout */}
        {selectedEntry && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {formatNyDate(selectedEntry.date, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
                  · {formatNyDate(selectedEntry.date, { hour: 'numeric', minute: '2-digit' })} ET
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold uppercase ${getStatusMeta(selectedEntry.status).badgeClass}`}
                >
                  {selectedEntry.status}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Clear selected day"
                >
                  ✕
                </button>
              </div>
            </div>
            {selectedEntry.details && selectedEntry.details.length > 0 ? (
              <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1 m-0">
                {selectedEntry.details.map((detail, i) => (
                  <li key={i}>{renderDetailWithBullets(detail)}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                No disruptions logged during this snapshot.
              </p>
            )}
          </div>
        )}
      </section>

      {/* 3. Weekday vs. Weekend & Top Disruption Hotspots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weekday vs Weekend split */}
        <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 m-0">
            Weekday vs. Weekend
          </h3>
          {[
            { label: 'Weekdays', data: stats.split.weekday },
            { label: 'Weekends', data: stats.split.weekend },
          ].map(({ label, data }) => {
            const denom = Math.max(data.total, 1);
            const goodW = (data.good / denom) * 100;
            const delayW = (data.delays / denom) * 100;
            const changeW = (data.changes / denom) * 100;
            return (
              <div key={label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-100">{label}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {data.total} {data.total === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex">
                  {goodW > 0 && (
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${goodW}%` }}
                      title={`Good Service: ${data.good}`}
                    />
                  )}
                  {delayW > 0 && (
                    <div
                      className="bg-amber-400 h-full"
                      style={{ width: `${delayW}%` }}
                      title={`Delays: ${data.delays}`}
                    />
                  )}
                  {changeW > 0 && (
                    <div
                      className="bg-orange-500 h-full"
                      style={{ width: `${changeW}%` }}
                      title={`Service Change: ${data.changes}`}
                    />
                  )}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{data.good} good</span>
                  <span>·</span>
                  <span>{data.delays} delays</span>
                  <span>·</span>
                  <span>{data.changes} changes</span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Frequently Mentioned Stations */}
        <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 m-0">
            Most Cited Disruption Hotspots
          </h3>
          {stats.topStations.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic m-0">
              No station-specific disruptions in this window.
            </p>
          ) : (
            <div className="space-y-2.5">
              {stats.topStations.map(([stationName, count]) => {
                const maxCount = stats.topStations[0][1] || 1;
                const pct = Math.max(12, Math.round((count / maxCount) * 100));
                return (
                  <div key={stationName} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-100 truncate pr-2">
                        {stationName}
                      </span>
                      <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums flex-shrink-0">
                        {count} {count === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FCCC0A] to-[#FF6319]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 4. Filterable Daily Snapshot Log */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white m-0">
            Daily Service Log
          </h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter log by status">
            {[
              { id: 'All', label: `All (${stats.total})` },
              { id: 'Good Service', label: `Good (${stats.good})` },
              { id: 'Delays', label: `Delays (${stats.delays})` },
              { id: 'Service Change', label: `Changes (${stats.serviceChanges})` },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                aria-pressed={statusFilter === opt.id}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                  statusFilter === opt.id
                    ? 'bg-slate-900 dark:bg-[#FCCC0A] text-white dark:text-black border-slate-900 dark:border-[#FCCC0A]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 italic py-4 text-center m-0">
            No days with &ldquo;{statusFilter}&rdquo; in this 30-day window.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredEntries.map(({ entry, originalIndex }) => {
              const meta = getStatusMeta(entry.status);
              const isHighlighted = selectedIndex === originalIndex;
              return (
                <article
                  key={entry.date}
                  className={`py-3.5 first:pt-0 last:pb-0 transition-colors rounded-lg ${
                    isHighlighted ? 'bg-amber-50/70 dark:bg-amber-950/25 px-3 -mx-3' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 dark:text-white text-base">
                        {formatNyDate(entry.date, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        {formatNyDate(entry.date, { hour: 'numeric', minute: '2-digit' })} ET
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold uppercase tracking-wide ${meta.badgeClass}`}
                    >
                      {entry.status}
                    </span>
                  </div>
                  {entry.details && entry.details.length > 0 ? (
                    <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300 space-y-1 pl-1 m-0">
                      {entry.details.map((detail, i) => (
                        <li key={i} className="leading-relaxed">
                          {renderDetailWithBullets(detail)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 m-0">
                      Normal service reported at snapshot time.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="text-center text-xs text-slate-400 dark:text-slate-500">
        Automated daily snapshots logged from goodservice.io · All times shown in New York (ET)
      </div>
    </div>
  );
};

export default QTrainHistory;

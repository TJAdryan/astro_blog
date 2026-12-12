import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const getNyDateKey = (isoStr) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(isoStr));

const extract2026TrainLog = () => {
  const commits = execSync('git log --format=%H -- src/data/train_log.json', {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter(Boolean);

  const byIsoDate = new Map();

  for (const sha of commits) {
    try {
      const raw = execSync(`git show ${sha}:src/data/train_log.json`, {
        encoding: 'utf8',
      });
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (entry && entry.date && !byIsoDate.has(entry.date)) {
          byIsoDate.set(entry.date, {
            date: entry.date,
            status: entry.status,
            details: Array.isArray(entry.details) ? entry.details : [],
          });
        }
      }
    } catch {
      // Skip commits with unparseable snapshots
    }
  }

  // Also include any uncommitted entries currently in src/data/train_log.json
  const currentLogPath = path.join(process.cwd(), 'src', 'data', 'train_log.json');
  if (fs.existsSync(currentLogPath)) {
    const current = JSON.parse(fs.readFileSync(currentLogPath, 'utf8'));
    if (Array.isArray(current)) {
      for (const entry of current) {
        if (entry && entry.date && !byIsoDate.has(entry.date)) {
          byIsoDate.set(entry.date, {
            date: entry.date,
            status: entry.status,
            details: Array.isArray(entry.details) ? entry.details : [],
          });
        }
      }
    }
  }

  const entries2026 = Array.from(byIsoDate.values())
    .filter((entry) => getNyDateKey(entry.date).startsWith('2026-'))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const outPath = path.join(process.cwd(), 'src', 'data', 'train_log_2026.json');
  fs.writeFileSync(outPath, JSON.stringify(entries2026, null, 2) + '\n');
  console.log(`Wrote ${entries2026.length} 2026 snapshots to ${outPath}`);
};

extract2026TrainLog();

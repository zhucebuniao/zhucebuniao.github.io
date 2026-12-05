#!/usr/bin/env node
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const USERNAME = process.env.GITHUB_USERNAME || 'zhucebuniao';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT_PATH = resolve(process.cwd(), 'src/data/github.json');
const DAYS = 84; // 12 weeks x 7 days

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'zhucebuniao-wp-os-sync',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function fetchRepos() {
  const res = await fetch(
    `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=30&type=owner`,
    { headers },
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch repos: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  return data
    .filter((r) => !r.private && !r.fork)
    .map((r) => ({
      name: r.name,
      description: r.description || '',
      language: r.language || 'Other',
      url: r.html_url,
      homepage: r.homepage || '',
      stars: r.stargazers_count || 0,
      updatedAt: r.updated_at,
    }));
}

async function fetchHeatmapGraphQL() {
  if (!TOKEN) return null;
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal?.weeks) return null;

  const allDays = cal.weeks.flatMap((w) => w.contributionDays);
  const recent = allDays.slice(-DAYS).map((d) => ({
    date: d.date,
    count: d.contributionCount,
  }));
  const recentTotal = recent.reduce((sum, d) => sum + d.count, 0);
  return {
    totalYear: cal.totalContributions,
    recentTotal,
    days: recent,
  };
}

async function fetchHeatmapFallback() {
  const res = await fetch(
    `https://api.github.com/users/${USERNAME}/events/public?per_page=100`,
    { headers },
  );
  const countMap = new Map();
  if (res.ok) {
    const events = await res.json();
    for (const ev of events) {
      if (!ev.created_at) continue;
      const day = ev.created_at.slice(0, 10);
      const weight =
        ev.type === 'PushEvent' ? Math.max(1, ev.payload?.commits?.length || 1) : 1;
      countMap.set(day, (countMap.get(day) || 0) + weight);
    }
  }

  const days = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: countMap.get(key) || 0 });
  }
  const recentTotal = days.reduce((sum, d) => sum + d.count, 0);
  return {
    totalYear: recentTotal,
    recentTotal,
    days,
  };
}

async function main() {
  const repos = await fetchRepos();
  const heatmap = (await fetchHeatmapGraphQL()) || (await fetchHeatmapFallback());

  const payload = {
    username: USERNAME,
    syncedAt: new Date().toISOString(),
    publicRepos: repos.length,
    totalYear: heatmap.totalYear,
    recentTotal: heatmap.recentTotal,
    latestRepo: repos[0] || null,
    days: heatmap.days,
    repos,
  };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Synced GitHub data for ${USERNAME}: ${repos.length} repos, ${heatmap.recentTotal} recent contributions.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

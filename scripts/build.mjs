// Builds the profile README and its SVG cards.
//   GITHUB_TOKEN=... node scripts/build.mjs   -> live data from the GitHub API
//   node scripts/build.mjs --sample           -> sample data from scripts/seed.json (for previews)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './render.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFile(path.join(root, p));
const cfg = JSON.parse(await read('config.json'));
const fonts = {
  latin: (await read('assets/fonts/dg-latin.woff2')).toString('base64'),
  jp: (await read('assets/fonts/dg-jp.woff2')).toString('base64'),
};

// ------------------------------------------------------------------ GitHub API
const token = process.env.GITHUB_TOKEN;
const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': `${cfg.login}-profile-readme` };

async function rest(url) {
  const res = await fetch(url.startsWith('http') ? url : `https://api.github.com${url}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}`);
  return res.json();
}

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL: ${JSON.stringify(json.errors || res.status)}`);
  return json.data;
}

async function fetchData(login) {
  const user = await rest(`/users/${login}`);
  const repos = (await rest(`/users/${login}/repos?per_page=100&type=owner&sort=pushed`)).filter((r) => !r.fork && !r.archived);
  const stars = repos.reduce((n, r) => n + r.stargazers_count, 0);

  // languages, by bytes of code across my repos
  const bytes = {};
  for (const repo of repos) {
    if (repo.name === login) continue;
    try {
      for (const [lang, n] of Object.entries(await rest(repo.languages_url))) bytes[lang] = (bytes[lang] || 0) + n;
    } catch (e) { console.warn(e.message); }
  }
  const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([name, n]) => ({ name, pct: Math.max(1, Math.round((n / total) * 100)) }));

  // latest commits from the repos I pushed to most recently
  let commits = [];
  for (const repo of repos.filter((r) => r.name !== login).slice(0, 6)) {
    try {
      const list = await rest(`/repos/${login}/${repo.name}/commits?per_page=8&author=${login}`);
      commits.push(...list.map((c) => ({ repo: repo.name, message: c.commit.message.split('\n')[0], date: c.commit.author?.date || c.commit.committer?.date })));
    } catch (e) { console.warn(e.message); }   // empty repos answer 409
  }
  commits = commits.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 10);

  // contribution calendar for the last year, and totals for this year
  const now = new Date();
  const yearAgo = new Date(now.getTime() - 364 * 864e5);
  const jan1 = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  let contributions = { days: [], total_year: 0, commits_year: 0 };
  try {
    const q = `query($login:String!,$from:DateTime!,$jan:DateTime!,$to:DateTime!){user(login:$login){
      last:contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}
      year:contributionsCollection(from:$jan,to:$to){totalCommitContributions restrictedContributionsCount contributionCalendar{totalContributions}}}}`;
    const d = await graphql(q, { login, from: yearAgo.toISOString(), jan: jan1.toISOString(), to: now.toISOString() });
    contributions = {
      days: d.user.last.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((x) => ({ date: x.date, count: x.contributionCount })),
      total_year: d.user.year.contributionCalendar.totalContributions,
      commits_year: d.user.year.totalCommitContributions,
    };
  } catch (e) { console.warn('Contribution calendar unavailable:', e.message); }

  const repoInfo = Object.fromEntries(repos.map((r) => [r.name, { stars: r.stargazers_count, language: r.language, url: r.html_url }]));
  return {
    generated_at: now.toISOString(),
    user: { followers: user.followers, public_repos: user.public_repos, stars },
    languages, commits, contributions, repos: repoInfo,
  };
}

// ------------------------------------------------------------------ build
const sample = !token || process.argv.includes('--sample');
const data = sample ? JSON.parse(await read('scripts/seed.json')) : await fetchData(cfg.login);
// if a part of the API failed this run, keep what the last run drew instead of showing zeros
const prev = await read('assets/data.json').then((b) => JSON.parse(b)).catch(() => null);
if (!sample && prev) {
  if (!data.contributions.days.length && prev.contributions?.days?.length) data.contributions = prev.contributions;
  if (!data.commits.length && prev.commits?.length) data.commits = prev.commits;
  if (!data.languages.length && prev.languages?.length) data.languages = prev.languages;
}
if (sample) console.log('Drawing with sample data from scripts/seed.json');

const snapshot = JSON.stringify(data, null, 1);

// show project titles instead of long repo names on the menu board
const titles = { ...(cfg.boardNames || {}), ...Object.fromEntries(cfg.projects.map((p) => [p.repo, p.title])) };
data.commits = (data.commits || []).map((c) => ({ ...c, repo: titles[c.repo] || c.repo }));

const out = {};
out['assets/stall.svg'] = R.renderStall(data, fonts);
out['assets/about.svg'] = R.renderAbout(cfg, data, fonts);
out['assets/stats.svg'] = R.renderStats(data, fonts);
out['assets/header-projects.svg'] = R.renderHeader('PROJECTS', 'プロジェクト', fonts);
for (const p of cfg.projects) out[`assets/project-${p.repo}.svg`] = R.renderProject(p, data.repos?.[p.repo], fonts);
out['assets/activity.svg'] = R.renderActivity(data, fonts);

const site = cfg.site, li = cfg.linkedin;
const projectLinks = cfg.projects.map((p) =>
  `<a href="${data.repos?.[p.repo]?.url || `https://github.com/${cfg.login}/${p.repo}`}"><img src="assets/project-${p.repo}.svg" width="49%" alt="${R.esc(p.title)}: ${R.esc(p.description)}"></a>`);
const rows = [];
for (let i = 0; i < projectLinks.length; i += 2) rows.push(`<p align="center">\n  ${projectLinks.slice(i, i + 2).join('\n  ')}\n</p>`);

out['README.md'] = `<!-- Generated by scripts/build.mjs. Edit config.json, not this file. -->
<p align="center">
  <a href="${site}"><img src="assets/stall.svg" width="100%" alt="Menya Arif: a pixel ramen stall under an Osaka train line. The menu board scrolls my latest commits and the ticket machine has a button for each language I write."></a>
</p>
<p align="center"><sub>The menu board scrolls my latest commits. The ticket machine has a button for each language I write.</sub></p>
<p align="center">
  <a href="${site}"><b>Portfolio · ${site.replace(/^https?:\/\/(www\.)?/, '')}</b></a> &nbsp;·&nbsp; <a href="${li}">LinkedIn</a>
</p>

<img src="assets/about.svg" width="100%" alt="About ${R.esc(cfg.name)}: ${R.esc(cfg.about.join(' '))}">

<img src="assets/stats.svg" width="100%" alt="GitHub stats as meal tickets">

<img src="assets/header-projects.svg" width="100%" alt="Projects">

${rows.join('\n\n')}

<img src="assets/activity.svg" width="100%" alt="Contribution activity">

<p align="center"><sub>Redrawn every 6 hours by a GitHub Action in this repo · Font: DotGothic16 (SIL Open Font License)</sub></p>
`;

if (!sample) out['assets/data.json'] = snapshot + '\n';
for (const [file, content] of Object.entries(out)) {
  await fs.mkdir(path.dirname(path.join(root, file)), { recursive: true });
  await fs.writeFile(path.join(root, file), content);
}
console.log(`Wrote ${Object.keys(out).length} files (${data.commits?.length ?? 0} commits, ${data.languages?.length ?? 0} languages)`);

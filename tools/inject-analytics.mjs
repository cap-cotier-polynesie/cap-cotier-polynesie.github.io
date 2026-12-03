/* tools/inject-analytics.mjs - inject Tidesight tracker if configured via repository variable.
 *
 * Runs during CI deployment on GitHub Pages when TIDESIGHT_SITE_ID is set.
 * Forks without the repository variable keep clean, tracker-free builds.
 *
 * Every HTML page published from app/ is tagged. A page without </head> fails
 * the deployment instead of going out untracked; a small redirect page is left
 * alone (the page it leads to is counted).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const siteId = process.env.TIDESIGHT_SITE_ID;
const url = process.env.TIDESIGHT_URL;

function* pages(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    else if (/^google[0-9a-f]+\.html$/.test(entry.name)) continue; // Search Console verification file, not a page
    else if (entry.name.endsWith('.html')) yield path;
  }
}

if (siteId && url) {
  const ROOT = fileURLToPath(new URL('../app', import.meta.url));
  const tag = `  <script async src="${url}" data-site="${siteId}"></script>\n`;
  const redirect = /http-equiv=["']?refresh|location\.replace\(/i;
  const tagged = [], redirects = [], missing = [];
  for (const file of [...pages(ROOT)].sort()) {
    const name = relative(ROOT, file).replaceAll('\\', '/');
    const html = readFileSync(file, 'utf8');
    if (html.includes(url)) { tagged.push(name); continue; }
    if (redirect.test(html) && html.length < 4000) { redirects.push(name); continue; }
    const head = html.search(/<\/head\s*>/i);
    if (head < 0) { missing.push(name); continue; }
    writeFileSync(file, html.slice(0, head) + tag + html.slice(head), 'utf8');
    tagged.push(name);
  }
  console.log(`Analytics tracker (site: ${siteId}) in:\n  ${tagged.join('\n  ')}`);
  if (redirects.length) console.log(`Redirect pages, not tagged:\n  ${redirects.join('\n  ')}`);
  if (missing.length) { console.error(`::error::No </head> to tag in: ${missing.join(', ')}`); process.exit(1); }
  if (!tagged.length) { console.error('::error::No page was tagged under app/'); process.exit(1); }
} else {
  console.log('Analytics variables not provided, skipping injection.');
}

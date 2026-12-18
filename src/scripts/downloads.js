import { API, parseRelease } from './release.js';

// Every link already points at the latest release page in the HTML, so any
// failure here leaves a working page.
const all = (selector) => document.querySelectorAll(selector);

try {
  const response = await fetch(API, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  const release = parseRelease(await response.json());

  for (const kind of ['setup', 'portable']) {
    const file = release[kind];
    if (!file) continue;
    for (const link of all(`[data-download="${kind}"]`)) link.href = file.url;
    for (const el of all(`[data-file="${kind}"]`)) el.textContent = `${file.name}, ${Math.round(file.size / 1e6)} MB`;
    if (file.sha256) for (const el of all(`[data-hash="${kind}"]`)) el.textContent = file.sha256;
  }
  for (const link of all('[data-notes]')) link.href = release.notesUrl;
  for (const el of all('[data-version]')) el.textContent = release.version;
  for (const el of all('[data-date]')) {
    el.textContent = new Date(release.date).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  if (release.highlights.length) {
    for (const list of all('[data-highlights]')) {
      list.replaceChildren(...release.highlights.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
    }
  }
  if (release.setup?.sha256 && release.portable?.sha256) for (const el of all('[data-hashes]')) el.hidden = false;
} catch (error) {
  console.warn('Using the latest release page for downloads.', error);
  for (const el of all('[data-offline]')) el.hidden = false;
}

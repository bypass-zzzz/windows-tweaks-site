export const REPO = 'https://github.com/bypass-zzzz/windows-tweaks';
export const LATEST = `${REPO}/releases/latest`;
export const API = 'https://api.github.com/repos/bypass-zzzz/windows-tweaks/releases/latest';

const isOurs = (url) => typeof url === 'string' && url.startsWith(`${REPO}/releases/`);

/** Turn a GitHub release into what the page shows. A missing file comes back as null. */
export function parseRelease(release) {
  const find = (pattern) => {
    const asset = release.assets?.find((a) => pattern.test(a.name) && isOurs(a.browser_download_url));
    return asset
      ? { url: asset.browser_download_url, name: asset.name, size: asset.size, sha256: asset.digest?.replace(/^sha256:/, '') }
      : null;
  };
  return {
    version: release.tag_name,
    date: release.published_at,
    notesUrl: isOurs(release.html_url) ? release.html_url : LATEST,
    highlights: (release.body ?? '')
      .split(/\r?\n/)
      .filter((line) => /^[-*] /.test(line))
      .slice(0, 4)
      .map((line) => line.slice(2).replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')),
    setup: find(/setup.*\.exe$/i),
    portable: find(/portable.*\.exe$/i),
  };
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRelease, LATEST, REPO } from './release.js';

const asset = (name, host = REPO) => ({ name, size: 1, digest: 'sha256:abc', browser_download_url: `${host}/releases/download/v9.0.0/${name}` });

test('picks the installer and portable files, whatever the version', () => {
  const r = parseRelease({
    tag_name: 'v9.0.0',
    html_url: `${REPO}/releases/tag/v9.0.0`,
    body: '## Title\r\n\r\n- Use **Bold** and `code` and [a link](https://x.test)\r\n- Two',
    assets: ['latest.yml', 'Windows-Tweaks-Setup-9.0.0.exe.blockmap', 'Windows-Tweaks-Setup-9.0.0.exe', 'WindowsTweaks-Portable.exe'].map((n) => asset(n)),
  });
  assert.equal(r.setup.name, 'Windows-Tweaks-Setup-9.0.0.exe');
  assert.equal(r.portable.name, 'WindowsTweaks-Portable.exe');
  assert.equal(r.setup.sha256, 'abc');
  assert.deepEqual(r.highlights, ['Use Bold and code and a link', 'Two']);
});

test('missing files and foreign addresses fall back', () => {
  const r = parseRelease({ tag_name: 'v9', html_url: 'https://evil.test', assets: [asset('Setup.exe', 'https://evil.test')] });
  assert.equal(r.setup, null);
  assert.equal(r.portable, null);
  assert.equal(r.notesUrl, LATEST);
});

import settings from '../settings.json';

const input = document.querySelector('[data-search]');
const list = document.querySelector('[data-results]');
const count = document.querySelector('[data-count]');
const SHOWN = 6;

function search() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = settings.filter(([label, category]) => words.every((w) => `${label} ${category}`.toLowerCase().includes(w)));
  list.replaceChildren(
    ...found.slice(0, SHOWN).map(([label, category]) => {
      const row = document.createElement('li');
      row.append(label, Object.assign(document.createElement('span'), { textContent: category }));
      return row;
    }),
  );
  const more = found.length > SHOWN ? `, showing the first ${SHOWN}` : '';
  count.textContent = found.length ? `${found.length} of ${settings.length} settings${more}` : 'No match. Try “game”, “taskbar” or “privacy”.';
}
input.disabled = false;
input.addEventListener('input', search);
search();

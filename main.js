import { categories, loadProblems } from './data.js?v=2';

const columns = { contest: 'コンテスト', title: '問題名', rating: 'おすすめ度', diff: '推定diff' };
const collator = new Intl.Collator('ja', { numeric: true, sensitivity: 'base' });
const sections = ['programming', 'omc', 'other'];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function stars(value) {
  const group = element('span', 'stars');
  group.setAttribute('aria-label', 'おすすめ度 ' + value);
  group.setAttribute('role', 'img');
  group.title = 'おすすめ度 ' + value;
  const display = element('span', 'star-scale', '★'.repeat(value));
  display.append(element('span', 'empty', '★'.repeat(Math.max(0, 5 - value))));
  group.append(display, element('span', 'mobile-score', value));
  return group;
}

// AtCoder Problems light palette and Topcoder-style difficulty circles.
const colors = ['#808080', '#804000', '#008000', '#00C0C0', '#0000FF', '#C0C000', '#FF8000', '#FF0000'];
function difficulty(value) {
  if (value == null) return element('span', 'missing', '—');
  const label = element('span', 'difficulty', value);
  const circle = element('span', 'level');
  circle.setAttribute('aria-hidden', 'true');
  label.style.color = colors[Math.min(Math.floor(value / 400), colors.length - 1)];
  if (value < 3200) {
    circle.style.setProperty('--progress', (value % 400) / 4 + '%');
  } else {
    circle.classList.add(value < 3600 ? 'bronze' : value < 4000 ? 'silver' : 'gold');
  }
  label.prepend(circle);
  return label;
}

function row(problem) {
  const tr = element('tr');
  const badge = element('span', 'contest', problem.contest);
  badge.dataset.name = problem.contest;
  tr.insertCell().append(badge);
  const link = element('a', 'problem', problem.title);
  link.href = problem.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  tr.insertCell().append(link);
  tr.insertCell().append(stars(problem.rating));
  tr.insertCell().append(difficulty(problem.diff));
  return tr;
}

function sectionFor(category, index, problems) {
  const id = sections[index];
  const section = element('section');
  section.id = id;
  const heading = element('div', 'section-heading');
  const title = element('h2', '', category);
  title.id = id + '-heading';
  const reset = element('button', 'reset', '元の順に戻す');
  heading.append(title, element('span', 'count', problems.length + '問'), reset);
  section.append(heading);

  const table = element('table');
  table.setAttribute('aria-labelledby', title.id);
  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  const entries = problems.map(p => ({ problem: p, tr: row(p) }));
  let active = null;
  let direction = 1;

  function update() {
    for (const cell of header.cells) {
      const selected = cell.dataset.key === active;
      if (selected) cell.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
      else cell.removeAttribute('aria-sort');
    }
    reset.hidden = !active;
    const ordered = [...entries];
    if (active) ordered.sort((a, b) => {
      const left = a.problem[active], right = b.problem[active];
      if (left == null || right == null) return Number(left == null) - Number(right == null);
      return direction * (typeof left === 'number' ? left - right : collator.compare(left, right));
    });
    body.replaceChildren(...ordered.map(entry => entry.tr));
  }

  for (const [key, label] of Object.entries(columns)) {
    const th = element('th');
    th.scope = 'col';
    th.dataset.key = key;
    const button = element('button', '', label);
    button.addEventListener('click', () => {
      direction = active === key ? -direction : key === 'rating' ? -1 : 1;
      active = key;
      update();
    });
    th.append(button);
    header.append(th);
  }
  reset.onclick = () => {
    const previous = header.querySelector('[aria-sort] button');
    active = null;
    update();
    previous.focus({ preventScroll: true });
  };
  update();
  section.append(table);
  if (!problems.length) section.append(element('p', 'notice', 'まだ問題はありません。'));
  return section;
}

const list = document.getElementById('list');
try {
  const problems = await loadProblems();
  categories.forEach((category, i) => {
    list.append(sectionFor(category, i, problems.filter(p => p.category === category)));
  });
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
} catch (error) {
  const link = element('a', '', 'GitHub で問題表を開く');
  link.href = 'https://github.com/toriitakuto/problem-shelf/blob/main/problems.csv';
  list.replaceChildren(element('p', 'notice', error.message), link);
}

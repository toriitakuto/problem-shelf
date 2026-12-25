import { categories, loadProblems } from './data.js';

const columns = { contest: 'コンテスト', title: '問題名', rating: 'おすすめ度', diff: '推定diff' };
const collator = new Intl.Collator('ja', { numeric: true, sensitivity: 'base' });
const sections = [['programming', 'code'], ['omc', 'math'], ['other', 'puzzle']];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
}

function stars(value) {
  const group = element('span', 'stars');
  group.setAttribute('role', 'img');
  group.setAttribute('aria-label', 'おすすめ度 ' + value);
  group.title = 'おすすめ度 ' + value;
  for (let i = 1; i <= Math.max(5, value); i++) {
    const star = icon('star');
    if (i > value) star.classList.add('empty');
    group.append(star);
  }
  group.append(element('span', 'mobile-score', value));
  return group;
}

function difficulty(value) {
  if (value == null) return element('span', 'missing', '—');
  const label = element('span', 'difficulty', value);
  // Each 400-point band has a color. The circle shows progress within that band.
  const colors = ['#6c7482', '#985123', '#148243', '#00858e', '#334fc2', '#b38300', '#dc6806', '#d54148'];
  const level = element('span', 'level');
  level.setAttribute('aria-hidden', 'true');
  label.style.color = colors[Math.min(Math.floor(value / 400), colors.length - 1)];
  level.style.setProperty('--progress', value >= 3200 ? '100%' : (value % 400) / 4 + '%');
  label.prepend(level);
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
  link.append(icon('arrow'));
  tr.insertCell().append(link);
  tr.insertCell().append(stars(problem.rating));
  tr.insertCell().append(difficulty(problem.diff));
  return tr;
}

function sectionFor(category, index, problems) {
  const [id, symbol] = sections[index];
  const section = element('section');
  section.id = id;
  const heading = element('div', 'section-heading');
  const title = element('h2', '', category);
  title.id = id + '-heading';
  title.prepend(icon(symbol));
  const reset = element('button', 'reset', '元の順に戻す');
  reset.prepend(icon('reset'));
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
      cell.querySelector('svg').replaceWith(icon(selected ? 'sorted' : 'sort'));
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
    button.append(icon('sort'));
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
  const total = document.getElementById('total');
  total.replaceChildren('全', element('strong', '', problems.length), '問');
  categories.forEach((category, i) => {
    list.append(sectionFor(category, i, problems.filter(p => p.category === category)));
  });
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
} catch (error) {
  const link = element('a', '', 'GitHub で問題表を開く');
  link.href = 'https://github.com/toriitakuto/problem-shelf/blob/main/problems.csv';
  list.replaceChildren(element('p', 'notice', error.message), link);
}

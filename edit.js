import { categories, loadProblems, parseCSV, toCSV } from './data.js';

const $ = id => document.getElementById(id);
const draftKey = 'problem-shelf:editor:v1';
const undo = [];
let source, problems, editing;

// Check main directly so a recent commit doesn't get lost while Pages is rebuilding.
async function latest() {
  if (location.hostname === 'toriitakuto.github.io') {
    try {
      const url = 'https://api.github.com/repos/toriitakuto/problem-shelf/contents/problems.csv?ref=main';
      const response = await fetch(url, {
        headers: { Accept: 'application/vnd.github.raw+json' },
        cache: 'no-store', signal: AbortSignal.timeout(5000)
      });
      if (response.ok) return { rows: parseCSV(await response.text()), verified: true };
    } catch { /* Fall back to the copy on Pages. */ }
  }
  return { rows: await loadProblems(), verified: false };
}

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey));
    if (draft) return { source: toCSV(parseCSV(draft.source)), rows: parseCSV(draft.csv) };
  } catch {
    $('storage-warning').hidden = false;
  }
}

function row(p, index) {
  const tr = document.createElement('tr');
  tr.insertCell().textContent = p.category;
  tr.insertCell().textContent = p.contest;
  const link = document.createElement('a');
  link.href = p.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = p.title;
  tr.insertCell().append(link);
  tr.insertCell().textContent = '★ ' + p.rating;
  tr.insertCell().textContent = p.diff ?? '—';
  const controls = tr.insertCell();
  for (const label of ['編集', '削除']) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-label', p.title + ' を' + label);
    button.className = label === '編集' ? 'plain' : 'plain danger';
    button.onclick = () => {
      if (label === '編集') return openForm(index);
      commit(problems.filter((_, i) => i !== index), p.title + ' を下書きから削除しました。');
      $('undo').focus({ preventScroll: true });
    };
    controls.append(button);
  }
  return tr;
}

function render(message = '') {
  const csv = toCSV(problems);
  const dirty = csv !== source;
  try {
    if (dirty) localStorage.setItem(draftKey, JSON.stringify({ source, csv }));
    else localStorage.removeItem(draftKey);
  } catch {
    $('storage-warning').hidden = false;
  }
  $('rows').replaceChildren(...problems.map(row));
  $('count').textContent = '全 ' + problems.length + ' 問' + (dirty ? '　下書き' : '');
  $('message').textContent = message;
  $('reset').hidden = $('publish').disabled = !dirty;
  $('undo').disabled = !undo.length;
  $('empty').hidden = problems.length > 0;
  $('editor').hidden = false;
}

function commit(next, message) {
  if (toCSV(problems) === toCSV(next)) return;
  undo.push(problems);
  problems = next;
  render(message);
}

function openForm(index) {
  editing = index;
  const form = $('details');
  form.reset();
  const contests = [...new Set(problems.map(p => p.contest))];
  $('contests').replaceChildren(...contests.map(name => new Option(name, name)));
  $('error').textContent = '';
  $('item-title').textContent = index == null ? '問題を追加' : '問題を編集';
  $('apply').textContent = index == null ? '追加する' : '変更する';
  for (const [name, value] of Object.entries(problems[index] ?? {})) {
    form.elements.namedItem(name).value = value ?? '';
  }
  $('item').showModal();
}

$('details').onsubmit = event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  let item;
  try {
    [item] = parseCSV(toCSV([data]));
  } catch (error) {
    $('error').textContent = error.message.replace(/^2 行目　/, '');
    return;
  }
  const next = problems.slice();
  if (next[editing]?.category === item.category) {
    next[editing] = item;
  } else {
    if (editing != null) next.splice(editing, 1);
    const group = categories.indexOf(item.category);
    const after = next.findIndex(p => categories.indexOf(p.category) > group);
    next.splice(after === -1 ? next.length : after, 0, item);
  }
  $('item').close();
  commit(next, item.title + (editing == null ? ' を追加しました。' : ' を変更しました。'));
  const changed = $('rows').rows[next.indexOf(item)];
  changed.classList.add('highlight');
  changed.scrollIntoView({ block: 'center' });
  changed.querySelector('button').focus({ preventScroll: true });
};

$('add').onclick = () => openForm();
$('undo').onclick = () => {
  problems = undo.pop();
  render('直前の操作を取り消しました。');
};
$('reset').onclick = () => {
  if (!confirm('このブラウザの下書きを破棄し、公開データを読み直しますか？')) return;
  try { localStorage.removeItem(draftKey); } catch { /* Storage is unavailable. */ }
  location.reload();
};
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function markSaved(csv) {
  source = csv;
  undo.length = 0;
  render('保存を確認しました。');
  $('save').close();
}

$('github').onclick = () => {
  const submitted = $('csv').value;
  window.addEventListener('focus', async () => {
    try {
      const { rows } = await latest();
      if (toCSV(rows) === submitted && toCSV(problems) === submitted) markSaved(submitted);
    } catch { /* Keep the draft until the next manual check. */ }
  }, { once: true });
};

$('publish').onclick = async () => {
  const csv = toCSV(problems);
  $('csv').value = csv;
  $('preview').open = false;
  $('steps').hidden = true;
  $('copy').textContent = 'CSV をコピー';
  $('check').textContent = '最新のデータを確認しています…';
  $('save').showModal();
  try {
    const { rows, verified } = await latest();
    if (!$('save').open || toCSV(problems) !== csv) return;
    const remote = toCSV(rows);
    if (remote === csv) return markSaved(csv);
    if (remote !== source) {
      $('check').textContent = '編集中に元の CSV が更新されました。下の CSV を手元に控え、下書きを破棄して最新版に変更を加え直してください。';
      $('preview').open = true;
      return;
    }
    $('check').textContent = verified ? 'コミットするまで変更は公開されません。'
      : 'GitHub の最新版は未確認です。貼り付ける前に他の変更がないか確認してください。';
    $('steps').hidden = false;
  } catch {
    $('check').textContent = 'データの確認に失敗しました。接続を確認してもう一度お試しください。';
  }
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('csv').value);
    $('copy').textContent = 'コピーしました';
  } catch {
    $('preview').open = true;
    $('csv').focus();
    $('csv').select();
    $('check').textContent = '自動コピーができませんでした。選択中の CSV を手動でコピーしてください。';
  }
};

try {
  const { rows } = await latest();
  const draft = readDraft();
  source = toCSV(rows);
  problems = rows;
  if (draft && toCSV(draft.rows) !== source) {
    problems = draft.rows;
    const conflict = draft.source !== source;
    source = draft.source;
    render(conflict ? '前回の下書きを復元しました。元の CSV が更新されています。' : '前回の下書きを復元しました。');
  } else {
    render();
  }
} catch (error) {
  $('message').className = 'warning';
  $('message').textContent = error.message;
}

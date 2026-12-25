const columns = ['カテゴリ', 'コンテスト', '問題名', 'リンク', 'おすすめ度', '推定diff'];
export const categories = ['競プロ', 'OMC', 'その他'];

// One record per line. Quoted fields may contain commas and doubled quotes.
function fields(line, fail) {
  const values = [];
  const field = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
  for (;;) {
    const match = field.exec(line);
    if (!match) fail('引用符の位置を確認してください。');
    values.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    if (!match[3]) return values;
  }
}

function isValidURL(url) {
  try { return Boolean(new URL(url).hostname); } catch { return false; }
}

export function parseCSV(text) {
  const [header, ...lines] = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
  const badHeader = () => { throw new Error('problems.csv の列名と順序を確認してください。'); };
  const names = fields(header, badHeader);
  if (names.length !== columns.length || names.some((name, i) => name !== columns[i])) badHeader();
  const rows = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const fail = reason => { throw new Error((index + 2) + ' 行目　' + reason); };
    const row = fields(line, fail);
    if (row.length !== 6) fail('列が6つ必要です。カンマを含む項目は " で囲みます。');
    const [category, contest, title, url, rating, diff] = row;
    if (!categories.includes(category)) fail('カテゴリは競プロ、OMC、その他のいずれかです。');
    if (!contest || !title) fail('コンテストと問題名を入力してください。');
    if (!/^https?:\/\/[^\s]+$/i.test(url) || !isValidURL(url)) fail('リンクの形式を確認してください。');
    if (!/^[1-6]$/.test(rating)) fail('おすすめ度は1〜6の整数です。');
    if (diff && (!/^\d+$/.test(diff) || !Number.isSafeInteger(Number(diff)))) {
      fail('推定diffは0以上の整数か空欄にしてください。');
    }
    rows.push({ category, contest, title, url, rating: Number(rating), diff: diff === '' ? null : Number(diff) });
  });
  return rows;
}

function escapeField(value) {
  const str = String(value ?? '');
  if (/[\r\n]/.test(str)) throw new Error('項目内の改行は使えません。');
  return /[",]/.test(str) ? '"' + str.replaceAll('"', '""') + '"' : str;
}

export function toCSV(rows) {
  const values = rows.map(p => [p.category, p.contest, p.title, p.url, p.rating, p.diff]);
  return [columns, ...values].map(row => row.map(escapeField).join(',')).join('\n') + '\n';
}

export async function loadProblems() {
  let text;
  try {
    const response = await fetch('./problems.csv', { cache: 'no-cache' });
    if (!response.ok) throw new Error();
    text = await response.text();
  } catch {
    throw new Error('問題一覧を読み込めませんでした。通信状況を確認して再読み込みしてください。');
  }
  return parseCSV(text);
}

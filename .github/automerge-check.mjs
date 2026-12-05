// 自動マージしてよいかを決める（.github/workflows/automerge.yml から呼ぶ。docs/AUTOMERGE.md）。
// プルリクエストで変わったファイルの中に、手でマージするもの（.github/automerge-manual.txt）が1つでもあれば自動ではマージしない。
// automerge.yml は workflow_run で動くので、このファイルと一覧は main の版が使われる（プルリクエストの側で書き換えても効かない）。
//
//   node .github/automerge-check.mjs <ファイル一覧.jsonl> <変わったファイルの数>
//   一覧の1行は {"f": ファイル名, "p": 名前を変える前の名前（なければ null）, "s": added・modified・removed・renamed など}
//   一覧の書き方：1行に1つ。/ で終わるものはその中すべて、* は / を含まない任意の文字列、# から後ろはコメント。
//     頭に「-」を付けた行は、そのファイルを消す・名前を変えるときだけ手でマージする（足す・書き換えるのは自動）。
//   終わりのコード 0 = 自動でマージしてよい / 3 = 手でマージする / それ以外 = 判定できなかった
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 一覧の1行をパスの形にする（頭の「-」は取り除いてから） */
export function patternOf(line) {
  const p = line.replace(/#.*$/, '').trim().replace(/^-\s*/, '');
  if (!p) return null;
  const body = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
  return new RegExp('^' + body + (p.endsWith('/') ? '' : '$'));
}

function rulesOf(listText) {
  const always = [];
  const onRemove = [];
  for (const line of listText.split('\n')) {
    const re = patternOf(line);
    if (!re) continue;
    (line.trim().startsWith('-') ? onRemove : always).push(re);
  }
  return { always, onRemove };
}

/** 手でマージするファイル。rows は {f, p, s} の配列（s がなければ書き換えとみなす） */
export function manualFiles(rows, listText) {
  const { always, onRemove } = rulesOf(listText);
  const hit = new Set();
  for (const r of rows) {
    const names = [r.f, r.p].filter(Boolean);
    for (const n of names) if (always.some((re) => re.test(n))) hit.add(n);
    const gone = r.s === 'removed' ? [r.f] : r.s === 'renamed' && r.p ? [r.p] : [];
    for (const n of gone) if (onRemove.some((re) => re.test(n))) hit.add(n + '（消す・名前を変える）');
  }
  return [...hit];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [listFile, countArg] = process.argv.slice(2);
  const rows = readFileSync(listFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const count = Number(countArg);
  const n = new Set(rows.map((r) => r.f)).size;
  if (!Number.isInteger(count) || count !== n) {
    console.log(`変わったファイルの一覧を全部は取れませんでした（${n} / ${countArg}）。手でマージしてください。`);
    process.exit(3);
  }
  const hit = manualFiles(rows, readFileSync(new URL('./automerge-manual.txt', import.meta.url), 'utf8'));
  if (hit.length) {
    console.log('手でマージするファイルが入っているので、自動ではマージしません：');
    for (const f of hit) console.log('- `' + f + '`');
    process.exit(3);
  }
  console.log(`変わったファイル ${count} 個は、どれも自動でマージしてよいものです。`);
}

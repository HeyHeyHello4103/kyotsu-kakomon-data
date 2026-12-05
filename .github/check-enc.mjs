// 置き場に平文を置かないための確かめ（.github/workflows/automerge-test.yml から呼ぶ）。
// このリポジトリは公開なので、enc/ の外には README.md・index.html・.github/ しか置かない。
// enc/ の中は、どれも本体の鍵で暗号化したファイル（名前が .bin で終わり、頭が KKE1）でなければならない。
import { closeSync, openSync, readSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALLOW = new Set(['README.md', 'index.html', 'LICENSE']);
const bad = [];
let n = 0;

function head4(p) {
  const fd = openSync(p, 'r');
  const b = Buffer.alloc(4);
  readSync(fd, b, 0, 4, 0);
  closeSync(fd);
  return b.toString('latin1');
}
function walk(dir) {
  for (const name of readdirSync(dir || '.')) {
    const p = dir ? join(dir, name) : name;
    if (p === '.git' || p === '.github') continue;
    if (statSync(p).isDirectory()) {
      walk(p);
      continue;
    }
    if (!dir && ALLOW.has(name)) continue;
    if (!p.startsWith('enc/')) {
      bad.push(p + '（enc/ の外のファイル）');
      continue;
    }
    n++;
    if (!p.endsWith('.bin')) bad.push(p + '（名前が .bin で終わっていない）');
    else if (head4(p) !== 'KKE1') bad.push(p + '（暗号化されていない）');
  }
}
walk('');
if (bad.length) {
  console.log('置き場に置けないファイルがあります：\n' + bad.map((b) => '- ' + b).join('\n'));
  process.exit(1);
}
console.log(`enc/ の ${n} 個は、どれも暗号化したファイルです。`);

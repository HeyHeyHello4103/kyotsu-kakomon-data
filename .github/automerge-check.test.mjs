// 自動マージの判定（automerge-check.mjs）のテスト。node --test .github/automerge-check.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { manualFiles, patternOf } from './automerge-check.mjs';

const LIST = readFileSync(new URL('./automerge-manual.txt', import.meta.url), 'utf8');

test('一覧の書き方', () => {
  assert.equal(patternOf('# コメントだけ'), null);
  assert.equal(patternOf('   '), null);
  assert.ok(patternOf('.github/').test('.github/workflows/deploy.yml'));
  assert.ok(!patternOf('.github/').test('x.github/a'));
  assert.ok(patternOf('enc/*.bin').test('enc/a.bin'));
  assert.ok(!patternOf('enc/*.bin').test('enc/audio/a.bin'));
  assert.ok(patternOf('-enc/  # 消すとき').test('enc/audio/a.bin'));
});

test('音声を足す・同じ名前で差し替える・README を直すのは自動', () => {
  assert.deepEqual(
    manualFiles(
      [
        { f: 'enc/audio/l2027m.mp3.bin', s: 'added' },
        { f: 'enc/audio/l2006m.mp3.bin', s: 'modified' },
        { f: 'README.md', s: 'modified' },
        { f: 'index.html' },
      ],
      LIST,
    ),
    [],
  );
});

test('enc/ のファイルを消す・名前を変えるのは手で', () => {
  assert.deepEqual(manualFiles([{ f: 'enc/audio/l2006m.mp3.bin', s: 'removed' }], LIST).length, 1);
  assert.deepEqual(
    manualFiles([{ f: 'enc/audio/new.mp3.bin', p: 'enc/audio/l2006m.mp3.bin', s: 'renamed' }], LIST).length,
    1,
  );
  // 外から enc/ に名前を変えて入れるのは、足すのと同じ
  assert.deepEqual(manualFiles([{ f: 'enc/a.bin', p: 'tmp/a.bin', s: 'renamed' }], LIST), []);
});

test('.github/ は何をしても手で', () => {
  for (const s of ['added', 'modified', 'removed']) {
    assert.deepEqual(manualFiles([{ f: '.github/workflows/deploy.yml', s }], LIST), ['.github/workflows/deploy.yml']);
  }
  assert.equal(manualFiles([{ f: 'x.yml', p: '.github/automerge-manual.txt', s: 'renamed' }], LIST).length, 1);
});

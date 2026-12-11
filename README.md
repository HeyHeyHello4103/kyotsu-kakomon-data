# kyotsu-kakomon-data

[共通テスト過去問演習](https://github.com/HeyHeyHello4103/kyotsu-kakomon)（サイト：https://heyheyhello4103.github.io/kyotsu-kakomon/ ）の、大きなデータの置き場です。

GitHub Pages は1つのサイトが 1GB までなので、本体に入りきらない大きなデータをここに置き、本体の画面がこのサイトから読みます。使う人から見ると、本体の1つのサイトのままです。

## 中身

| データ | 場所 | サイトでの場所 |
|---|---|---|
| 英語リスニングの音声（本試・追試 2006〜2026年の42回） | `enc/audio/<回>.mp3.bin` | `/kyotsu-kakomon-data/enc/audio/<回>.mp3.bin` |
| 東大リスニングの音声（東大 第3問 2001〜2025年の75本。勉強ホームのサイト anki-cards の `listen/` が読む。キムタツ2冊は 2026-12-11 から anki-cards の `listen/admin/` に管理者の鍵で置く） | `enc/listen/audio/<名前>.mp3.bin`（`2001-3A` など） | `/kyotsu-kakomon-data/enc/listen/audio/<名前>.mp3.bin` |

- どのファイルも本体と同じ鍵で **暗号化** してあり、そのままでは開けません。鍵はこのリポジトリにはありません（本体の README の「問題データの守り方」）
- 回の id（`l2026m` など）は本体の `data/q.json` と同じです
- どのデータをこのサイトから読むかは、本体の `src/data-sites.js` に書いてあります
- 東大リスニングの音声は、勉強ホームのサイト（anki-cards）の `tools/listen-data.mjs audio` が暗号化して `enc/listen/audio/` に書きます（anki-cards の docs/LISTEN.md）

## 更新のしかた

暗号化は本体のリポジトリでします。本体の隣のフォルダにこのリポジトリをクローンしておくと、本体の `npm run encrypt` が `enc/audio/` に書きます。書いたらこのリポジトリでもコミットして push します（`main` に入ると GitHub Actions で公開）。

- ファイルを消したり名前を変えたりしない（本体の画面が読めなくなる）。差し替えは同じ名前で
- 新しいデータの置き場を足したときは、**このサイトに公開されてから** 本体の変更をマージする

## 公開の設定

Settings → Pages → Build and deployment の Source は **GitHub Actions**。`main` に push すると `.github/workflows/deploy.yml` が `enc/` と `index.html` を公開します。

## 自動マージ

持ち主がこのリポジトリのブランチから出した `main` へのプルリクエストは、テストが通れば自動でマージされ、公開まで進みます（本体・勉強ホームと同じしくみ）。

1. 「自動マージのテスト」（`.github/workflows/automerge-test.yml`）が確かめる
   - `enc/` の外に `README.md`・`index.html`・`.github/` 以外のファイルがない
   - `enc/` の中がどれも暗号化したファイル（名前が `.bin` で終わり、頭が `KKE1`）
2. 通ったら「自動マージ」（`.github/workflows/automerge.yml`）がマージして、公開（`deploy.yml`）を呼ぶ

次のものを含むプルリクエストは自動ではマージせず、理由をコメントに書いて止まります。持ち主が中身を見て手でマージします（一覧は `.github/automerge-manual.txt`）。

- `.github/` の中（この仕組みと公開の設定）
- `enc/` のファイルを **消す・名前を変える** もの（本体の画面が読めなくなる）。足す・同じ名前で差し替えるのは自動

自動マージで公開が早く済むので、「このサイトに公開されてから本体の変更をマージする」順番は守りやすくなります。本体の変更をマージする前に、このリポジトリの Actions で公開が終わったことを確かめてください。

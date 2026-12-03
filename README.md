# kyotsu-kakomon-data

[共通テスト過去問演習](https://github.com/HeyHeyHello4103/kyotsu-kakomon)（サイト：https://heyheyhello4103.github.io/kyotsu-kakomon/ ）の、大きなデータの置き場です。

GitHub Pages は1つのサイトが 1GB までなので、本体に入りきらない大きなデータをここに置き、本体の画面がこのサイトから読みます。使う人から見ると、本体の1つのサイトのままです。

## 中身

| データ | 場所 | サイトでの場所 |
|---|---|---|
| 英語リスニングの音声（本試・追試 2006〜2026年の42回） | `enc/audio/<回>.mp3.bin` | `/kyotsu-kakomon-data/enc/audio/<回>.mp3.bin` |

- どのファイルも本体と同じ鍵で **暗号化** してあり、そのままでは開けません。鍵はこのリポジトリにはありません（本体の README の「問題データの守り方」）
- 回の id（`l2026m` など）は本体の `data/q.json` と同じです
- どのデータをこのサイトから読むかは、本体の `src/data-sites.js` に書いてあります

## 更新のしかた

暗号化は本体のリポジトリでします。本体の隣のフォルダにこのリポジトリをクローンしておくと、本体の `npm run encrypt` が `enc/audio/` に書きます。書いたらこのリポジトリでもコミットして push します（`main` に入ると GitHub Actions で公開）。

- ファイルを消したり名前を変えたりしない（本体の画面が読めなくなる）。差し替えは同じ名前で
- 新しいデータの置き場を足したときは、**このサイトに公開されてから** 本体の変更をマージする

## 公開の設定

Settings → Pages → Build and deployment の Source は **GitHub Actions**。`main` に push すると `.github/workflows/deploy.yml` が `enc/` と `index.html` を公開します。

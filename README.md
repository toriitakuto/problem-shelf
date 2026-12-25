# おすすめ作問集

[公開ページ](https://toriitakuto.github.io/problem-shelf/)

各表の見出しを押すと並び順が切り替わります。「元の順に戻す」で CSV の順序に戻ります。

## 問題の更新

[problems.csv](./problems.csv) の先頭行を残して、1問につき1行を追加・変更・削除します。カテゴリ内の初期表示はファイルの行順です。

```csv
カテゴリ,コンテスト,問題名,リンク,おすすめ度,推定diff
競プロ,AGC,Hamiltonian Path Inversion,https://atcoder.jp/contests/agc077/tasks/agc077_e,6,3944
OMC,OMC,007D,https://onlinemathcontest.com/contests/omc007/tasks/49,4,1488
その他,Daily Akari,2025 年 8 月 31 日分,https://dailyakari.com/archive/238,5,
```

- カテゴリは `競プロ`、`OMC`、`その他` のいずれかです。
- リンクには https または http の URL を使います。
- おすすめ度は 1〜6 の整数です。推定diff は 0 以上の整数で、不明なら最後のカンマを残して空欄にします。
- 文字コードは UTF-8 です。カンマを含む値は `"A, B"` のように囲み、値の中の `"` は `""` と書きます。

## ローカルで確認する

リポジトリのルートで次のコマンドを実行し、[ローカルの一覧](http://127.0.0.1:8000/) を開きます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

GitHub Pages は `main` ブランチのルートから配信します。更新した `problems.csv` をコミットして push すると公開内容が変わります。

推定diff の配色と円の塗り方は [AtCoder Problems](https://github.com/kenkoooo/AtCoderProblems/tree/main/atcoder-problems-frontend/src) に合わせています。

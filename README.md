# Problem Shelf

[おすすめ問題集](https://toriitakuto.github.io/problem-shelf/)　·　[問題を編集](https://toriitakuto.github.io/problem-shelf/edit.html)　·　[CSV を直接編集](https://github.com/toriitakuto/problem-shelf/edit/main/problems.csv)

競プロ、OMC、その他の問題をまとめています。問題名から出題ページを開けます。各表の見出しを押すとその表の並び順が切り替わり、「元の順に戻す」で CSV の順序に戻ります。

## 問題を追加・編集・削除する

1. [編集画面](https://toriitakuto.github.io/problem-shelf/edit.html) で「＋ 問題を追加」または各行の「編集」「削除」を選びます。「元に戻す」で取り消せます。
2. 「GitHub で保存」→「CSV をコピー」→「GitHub の編集画面を開く」と進みます。
3. GitHub でファイルの中をクリックし、Ctrl+A、Ctrl+V で内容全体を置き換えます。差分を確認し、「Commit changes…」から `main` にコミットします。

編集画面の下書きはそのブラウザに保存されます。公開にはリポジトリへの書き込み権限が必要です。GitHub Pages が更新されるまで数分かかることがあります。

## CSV を直接更新する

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

HTML、CSS、JavaScript と CSV で動作します。ビルドは不要です。GitHub Pages は `main` のルートから配信します。Web で編集した後は、ローカルでも `git pull --ff-only` で更新を取り込んでください。

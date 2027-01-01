<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>ツケがきく店のためのレジ。</strong></p>
  <p>店にあるスマホだけで、販売、ツケの管理、レジ締めができます。ネットも月額料金も不要。旧名は Checkout。</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Hoysí を開く</a> ·
    <a href="https://hoysipro.web.app/demo">デモを試す</a> ·
    <a href="#機能">機能</a> ·
    <a href="#インストール">インストール</a> ·
    <a href="#使い方">使い方</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · 日本語 · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Hoysí を選ぶ理由

ラテンアメリカの町の小さな店では、常連にツケで売り、ノートに書きとめます。誰がいくら借りているかの計算は手間がかかり、振込は画面の写真だけで信じることになります。Hoysí は両方を計算し、お金が届いたかどうかを知らせます。

| | Hoysí | ノート | レジスター |
| --- | --- | --- | --- |
| 客ごとの未払い額と支払い済みの額がわかる | **はい** | 自分で足し算すれば | いいえ |
| 振込が届いたかどうかがわかる | **はい（銀行がメールで通知する場合）** | いいえ | いいえ |
| どの紙幣を返すかを教える | **はい** | いいえ | 金額だけ |
| ネットなしで使える | はい（初回アクセス後） | **はい** | はい |
| 電子請求書を発行する | いいえ | いいえ | 一部の機種 |
| スマホも電気もいらない | いいえ | **はい** | いいえ |
| 月額費用 | **$0** | $0 | メーカーによる |

<sub>それぞれにできることの比較で、特定の製品の比較ではありません。</sub>

## 目次

- [Hoysí を選ぶ理由](#hoysí-を選ぶ理由)
- [機能](#機能)
- [デモ](#デモ)
- [スクリーンショット](#スクリーンショット)
- [ログイン](#ログイン)
- [インストール](#インストール)
- [使い方](#使い方)
- [ソースから動かす](#ソースから動かす)
- [ブランド](#ブランド)
- [注意点](#注意点)
- [貢献](#貢献)
- [ライセンス](#ライセンス)
- [謝辞](#謝辞)
- [スター履歴](#スター履歴)

## 機能

**店を切り盛りする人に**
- **今日：**支払い方法別の売上をまとめた締めのレシート、直近7日間、当月の付加価値税、利益、残り少ない商品。
- **商品：**税込価格、バーコード、写真、原価、在庫、在庫不足の警告。量り売りにも対応。
- **カタログ：**ラテンアメリカの商品 51,950 点がバーコード付きで登録済み。価格を入れるだけです。
- **レジ：**開始時の現金、入出金、締めの差額を、紙幣と硬貨の1枚単位で確認できます。
- **チーム：**各自が6桁の PIN で入り、2分間使わないと再入力。どの販売にも担当者が残ります。
- **アクセス：**Google 利用時は、ログインごとの端末、ネットワーク、時刻を確認し、新しい端末の承認やブロックができます。[仕組み](docs/ACCESO.md)。
- **記録：**販売は取り消せますが、削除はされません。CSV 出力、完全バックアップ、復元に対応。

**売る人に**
- **販売：**カメラ、USB や Bluetooth のバーコードリーダー、または検索で。複数の会計を同時に開いておけます。
- **会計：**現金、カード、振込、ツケ、またはその組み合わせ。受け取った紙幣をタップすると、返す紙幣を教えます。
- **振込：**銀行が店主に送る通知メールの金額、銀行、送金者、番号が店頭に表示されます。同じ控えで2回支払うことはできません。[設定方法](docs/PAGOS.md)。
- **レシート：**58 mm と 80 mm の Bluetooth サーマルプリンター、システム印刷、PDF、WhatsApp。
- **ツケ：**残高、一部入金、約束の日、WhatsApp での催促。客の横の *í* は、支払った分だけ満ちていきます。

## デモ

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26秒、英語音声。最初は消音なので、音を出してご覧ください。[ウェブサイト](https://eyver.top/hoysi/#film)でも見られます。</sub>

## スクリーンショット

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="ツケ：支払った分だけ í が満ちる" width="100%"><br>ツケ：支払った分だけ í が満ちる</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="1日のまとめと締めのレシート" width="100%"><br>1日のまとめと締めのレシート</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="販売画面、右側に会計" width="100%"><br>販売画面、右側に会計</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="ダークモードのレジ" width="100%"><br>ダークモードのレジ</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="販売画面、右側に会計" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="ツケ：支払った分だけ í が満ちる" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="印刷や送信ができるレシート" width="32%">
</p>

## ログイン

- **Google を使う場合：**店主が店を作り、どの端末でも開けます。店員は自分のアカウントと招待で参加し、招待は1回限り、1日で期限切れになります。自分用に動かすには [Firebase を設定](docs/GOOGLE.md)してください。
- **アカウントなしの場合：**店のデータは端末に残り、復元コードが一度だけ表示されます。店主は店員を追加・削除でき、店員は販売の取り消し、価格変更、設定の表示ができません。
- **PIN** は PBKDF2-SHA256（60万回、個別のソルト）で保存し、平文でもバックアップでも残しません。5回間違えると待ち時間が始まり、倍々に延びます。PIN はシフトを分けるもので端末を暗号化しないため、画面ロックも使ってください。

## インストール

<details open>
<summary><b>スマホの場合</b></summary>

1. Chrome か Safari で [hoysipro.web.app](https://hoysipro.web.app/) を開きます。
2. ブラウザのメニューで**ホーム画面に追加**を選びます。以後は普通のアプリのように、ネットなしでも開けます。

</details>

<details>
<summary><b>パソコンの場合</b></summary>

同じアドレスを Chrome か Edge で開き、アドレスバーのインストールアイコンを押します。USB リーダーは設定なしで使えます。

</details>

## 使い方

| やりたいこと | 操作 |
| --- | --- |
| **販売する** | **Vender** で商品をタップまたはスキャンし、**Cobrar** を押す。 |
| **ツケにする** | 会計時に **Fiado** と客を選ぶ。 |
| **一部入金を受ける** | **Fiado** で客を開き、受け取った額を記録する。 |
| **振込を確認する** | 会計時に **Transferencia** を選び、一致する入金をタップする。 |
| **1日を締める** | **Caja** で紙幣と硬貨を数えて照合する。 |
| **まず見てみる** | [デモ](https://hoysipro.web.app/demo)を開く。アカウント不要で、何も保存しません。 |

アプリはスペイン語なので、上の名前がそのまま画面に出ます。その他は[ガイド](docs/GUIA.md)をご覧ください。

## ソースから動かす

ビルドは不要です。[Python 3](https://www.python.org) があれば `http://127.0.0.1:8080` で開きます。Windows では `start.bat` でも同じです。

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

テストには Node.js 22 以降と Chrome、画像の生成には ffmpeg が必要です。残りは[貢献](CONTRIBUTING.md)にあります。

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>しくみ</b></summary>

- **アプリ：**HTML、CSS、JavaScript モジュール。フレームワークもパッケージも使いません。
- **データ：**端末の `localStorage` と IndexedDB（[データ仕様](docs/DATOS.md)）。
- **クラウド（任意）：**Firebase Authentication と Firestore、それに Cloudflare Workers 上の小さな[アクセスサービス](docs/ACCESO.md)。
- **機器：**カメラは BarcodeDetector または zxing-wasm、プリンターは Web Bluetooth（ESC/POS）、PDF は Web Share。

</details>

## ブランド

ラテンアメリカの店には *Hoy no fío, mañana sí*（今日はツケお断り、明日ならいいよ）という札がかかっています。真ん中を取ると名前が残ります。*Hoysí*、「今日はいいよ」。

- **シンボル：**名前の *í*。自分の勘定を中に持つ人の姿です。上まで満ちれば支払い完了。[SVG ファイル](marca)。
- **色：**端から端まで青 `#1B2CFF`、文字は白。数えるものには淡い青 `#D3D8FF`。ダークモードは濃紺です。
- **書体：**名前と数字は Dela Gothic One、それ以外は Atkinson Hyperlegible Next。どちらもアプリに同梱しています。

## 注意点

- アプリはスペイン語のみで、通貨と税率はコロンビアのものです。サイトはスペイン語と英語です。
- レシートは DIAN の電子請求書では**ありません**。
- Bluetooth 印刷には Android かパソコンの Chrome と、Bluetooth Low Energy 対応プリンターが必要です。Safari では使えません。
- 振込の通知は目安で、支払いの証明ではありません。迷ったら銀行口座を確認してください。
- 実物のプリンター、リーダー、銀行メール、スマホではまだ試していません。Safari と Firefox も未確認です。
- 商品写真は提供元の店のものなので、このリポジトリには含まれません。写真がない場合、商品の種類の絵が表示されます。

## 貢献

アイデアや修正を歓迎します。方法は[貢献](CONTRIBUTING.md)に、脆弱性を非公開で報告する方法は[セキュリティポリシー](SECURITY.md)にあります。

## ライセンス

コードは [MIT](LICENSE) ライセンスです。カタログ `app/catalogo/latam.tsv` は派生データベースで、[Open Database License](https://opendatacommons.org/licenses/odbl/1-0/) に従います。

## 謝辞

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) と [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) はオープンフォント（SIL OFL）です。
- バーコードの読み取りは zxing-wasm（[MIT](app/zxing/LICENSE-zxing-wasm.txt)）と、その基の zxing-cpp（[Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)）です。
- カタログのデータ：[Open Food Facts](https://world.openfoodfacts.org)、Open Beauty Facts、Open Products Facts。[写真ごとの出典](docs/fotos-tiendas.tsv)を記録しており、どれでも取り下げられます。
- 映像の音楽：[Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) の “No Frills Cumbia”。短く編集し、声と効果音を重ねました。ナレーションは ElevenLabs で作成しました。

## スター履歴

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>

<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>给愿意赊账的小店用的收银台。</strong></p>
  <p>用店里现有的手机卖货、记赊账、对账，不用联网，也没有月费。原名 Checkout。</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">打开 Hoysí</a> ·
    <a href="https://hoysipro.web.app/demo">试用演示</a> ·
    <a href="#功能">功能</a> ·
    <a href="#安装">安装</a> ·
    <a href="#使用">使用</a>
  </p>

  <p><sub><a href="README.md">English</a> · 简体中文 · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## 为什么选择 Hoysí

拉丁美洲的街坊小店都让熟客赊账，账记在本子上。算清谁欠多少很费时间，而转账往往只凭一张截图就当收到了。Hoysí 把两笔账都算好，并告诉你钱到底到了没有。

| | Hoysí | 记账本 | 收银机 |
| --- | --- | --- | --- |
| 告诉你每位顾客欠多少、已还多少 | **是** | 得自己加 | 否 |
| 告诉你转账是否到账 | **是，前提是银行会发邮件通知** | 否 | 否 |
| 告诉你该找哪几张钞票 | **是** | 否 | 只有金额 |
| 没有网络也能用 | 是，首次打开之后 | **是** | 是 |
| 开具电子发票 | 否 | 否 | 部分型号 |
| 不需要手机，也不需要电 | 否 | **是** | 否 |
| 每月费用 | **$0** | $0 | 视品牌而定 |

<sub>比较的是各自能做什么，不针对具体产品。</sub>

## 目录

- [为什么选择 Hoysí](#为什么选择-hoysí)
- [功能](#功能)
- [演示](#演示)
- [截图](#截图)
- [登录](#登录)
- [安装](#安装)
- [使用](#使用)
- [从源码构建](#从源码构建)
- [品牌](#品牌)
- [说明](#说明)
- [参与贡献](#参与贡献)
- [许可证](#许可证)
- [致谢](#致谢)
- [星标历史](#星标历史)

## 功能

**给管店的人**
- **今天：**按付款方式列出销售额的结账小票、最近 7 天、当月增值税、利润，以及快卖完的商品。
- **商品：**含税价格、条形码、照片、成本、库存和低库存提醒。也可按重量卖。
- **商品目录：**51,950 种拉丁美洲商品已录好条形码，你只需填价格。
- **钱箱：**开箱清点、现金进出，以及结账时的差额，精确到每张钞票和每枚硬币。
- **团队：**每个人用 6 位 PIN 登录，2 分钟不用会再次要求输入；每笔销售都记录经手人。
- **访问记录：**使用 Google 登录时，可查看每次登录的设备、网络和时间，批准或封锁设备。[工作原理](docs/ACCESO.md)。
- **记录：**销售只能作废，不会删除。可导出 CSV、完整备份和恢复。

**给卖货的人**
- **卖货：**用摄像头、USB 或蓝牙扫码枪，或者直接搜索。可以同时开着几张单。
- **收款：**现金、刷卡、转账、赊账或混合付款。点一下收到的钞票，它会告诉你该找哪几张。
- **转账：**银行发到店主邮箱的通知会显示在柜台上，包括金额、银行、付款人和编号。同一张凭证不能付两笔账。[设置方法](docs/PAGOS.md)。
- **小票：**58 和 80 毫米蓝牙热敏打印机、系统打印、PDF 和 WhatsApp。
- **赊账：**余额、部分还款、约定日期和 WhatsApp 提醒。每位顾客旁边的 *í* 会随着还款慢慢填满。

## 演示

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>时长 26 秒，英语配音。默认静音播放，请打开声音。也可在[网站上](https://eyver.top/hoysi/#film)观看。</sub>

## 截图

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="赊账：每人还了多少，í 就填满多少" width="100%"><br>赊账：每人还了多少，í 就填满多少</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="当日汇总和结账小票" width="100%"><br>当日汇总和结账小票</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="卖货，右侧是账单" width="100%"><br>卖货，右侧是账单</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="深色模式下的钱箱" width="100%"><br>深色模式下的钱箱</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="卖货，右侧是账单" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="赊账：每人还了多少，í 就填满多少" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="可打印或发送的小票" width="32%">
</p>

## 登录

- **使用 Google：**店主创建店铺，可在任何设备上打开。店员用自己的账号和邀请加入，邀请只能用一次，一天后失效。想部署自己的版本，请[设置 Firebase](docs/GOOGLE.md)。
- **不用账号：**店铺保存在设备上，并给出只显示一次的恢复码。店主可添加或移除店员；店员不能作废销售、改价或打开设置。
- **PIN** 以 PBKDF2-SHA256 保存（600,000 轮，各有盐值），绝不以明文保存，也不进入备份。输错五次后开始等待，且时间逐次加倍。PIN 用来区分班次，并不加密设备，所以请同时设置锁屏。

## 安装

<details open>
<summary><b>在手机上</b></summary>

1. 用 Chrome 或 Safari 打开 [hoysipro.web.app](https://hoysipro.web.app/)。
2. 在浏览器菜单中选择**添加到主屏幕**。之后就像普通应用一样打开，没有网络也行。

</details>

<details>
<summary><b>在电脑上</b></summary>

用 Chrome 或 Edge 打开同一地址，点击地址栏里的安装图标。USB 扫码枪无需设置即可使用。

</details>

## 使用

| 想要… | 这样做 |
| --- | --- |
| **卖货** | **Vender**，点选或扫描商品，然后点 **Cobrar**。 |
| **赊账** | 收款时选择 **Fiado** 和顾客。 |
| **收部分还款** | **Fiado**，打开顾客并记下还款金额。 |
| **核对转账** | 收款时选择 **Transferencia**，点选对应的付款。 |
| **当日结账** | **Caja**，清点钞票和硬币并核对。 |
| **先看看** | 打开[演示](https://hoysipro.web.app/demo)。不需要账号，也不保存任何内容。 |

应用界面是西班牙语，上面的名称就是你会看到的文字。其余内容见[指南](docs/GUIA.md)。

## 从源码构建

无需构建。装好 [Python 3](https://www.python.org) 后，在 `http://127.0.0.1:8080` 打开；在 Windows 上，`start.bat` 效果相同。

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

测试需要 Node.js 22 或更新版本和 Chrome，生成图片还需要 ffmpeg。其余测试见[参与贡献](CONTRIBUTING.md)。

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>技术构成</b></summary>

- **应用：**HTML、CSS 和 JavaScript 模块，没有框架，也没有依赖包。
- **数据：**设备上的 `localStorage` 和 IndexedDB（[数据格式](docs/DATOS.md)）。
- **云端（可选）：**Firebase Authentication 和 Firestore，外加运行在 Cloudflare Workers 上的小型[访问服务](docs/ACCESO.md)。
- **设备：**摄像头用 BarcodeDetector 或 zxing-wasm，打印机用 Web Bluetooth（ESC/POS），PDF 用 Web Share。

</details>

## 品牌

拉丁美洲的小店常挂一块牌子：*Hoy no fío, mañana sí*，意思是“今天不赊账，明天可以”。去掉中间，就剩下名字：*Hoysí*，“今天可以”。

- **标志：**名字里的 *í*，一个人，身体里装着他的账。填满到顶，就是全还清了。[SVG 文件](marca)。
- **颜色：**一整片蓝色 `#1B2CFF`，上面用白字；需要清点的内容用浅蓝 `#D3D8FF`。深色模式为深海军蓝。
- **字体：**名称和数字用 Dela Gothic One，其余用 Atkinson Hyperlegible Next。两种字体都随应用提供。

## 说明

- 应用只有西班牙语，使用哥伦比亚比索和当地增值税率。网站有西班牙语和英语。
- 小票**不是** DIAN 电子发票。
- 蓝牙打印需要 Android 或电脑上的 Chrome，以及低功耗蓝牙打印机。Safari 不支持。
- 转账通知只是帮助，不是付款证明。有疑问时，请查看银行账户。
- 尚未用真实的打印机、扫码枪、银行邮件或手机测试，也未在 Safari 或 Firefox 中测试。
- 商品照片归其来源商店所有，因此不在本仓库中。没有照片时，应用会显示该类商品的图画。

## 参与贡献

欢迎提出想法和修复。[参与贡献](CONTRIBUTING.md)说明做法，[安全政策](SECURITY.md)说明如何私下报告漏洞。

## 许可证

代码采用 [MIT](LICENSE) 许可证。商品目录 `app/catalogo/latam.tsv` 是衍生数据库，采用 [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/)。

## 致谢

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) 和 [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) 是开放字体（SIL OFL）。
- 条形码识别使用 zxing-wasm（[MIT](app/zxing/LICENSE-zxing-wasm.txt)），基于 zxing-cpp（[Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)）。
- 目录数据：[Open Food Facts](https://world.openfoodfacts.org)、Open Beauty Facts 和 Open Products Facts。[每张照片的来源](docs/fotos-tiendas.tsv)都有记录，便于撤下任何一张。
- 影片音乐：[Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 的 “No Frills Cumbia”，经剪短并与旁白和音效混合。旁白由 ElevenLabs 制作。

## 星标历史

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>

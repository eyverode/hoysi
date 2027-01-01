<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>외상을 주는 가게를 위한 계산대.</strong></p>
  <p>가게에 이미 있는 휴대폰으로 팔고, 외상을 적고, 마감까지 맞추세요. 인터넷도 월 요금도 필요 없습니다. 이전 이름은 Checkout입니다.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Hoysí 열기</a> ·
    <a href="https://hoysipro.web.app/demo">데모 써 보기</a> ·
    <a href="#기능">기능</a> ·
    <a href="#설치">설치</a> ·
    <a href="#사용법">사용법</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · 한국어 · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## 왜 Hoysí인가

라틴 아메리카의 동네 가게는 단골에게 외상을 주고 공책에 적습니다. 누가 얼마를 갚아야 하는지 더하는 데 시간이 걸리고, 송금은 캡처 화면만 보고 믿게 됩니다. Hoysí는 두 가지를 모두 계산하고 돈이 들어왔는지 알려 줍니다.

| | Hoysí | 공책 | 금전 등록기 |
| --- | --- | --- | --- |
| 손님마다 남은 외상과 갚은 금액을 알려 준다 | **예** | 직접 더하면 | 아니요 |
| 송금이 들어왔는지 알려 준다 | **예, 은행이 이메일로 알림을 보내면** | 아니요 | 아니요 |
| 어떤 지폐를 거슬러 줄지 알려 준다 | **예** | 아니요 | 금액만 |
| 인터넷 없이 작동한다 | 예, 첫 방문 이후 | **예** | 예 |
| 전자 세금계산서를 발행한다 | 아니요 | 아니요 | 일부 모델 |
| 휴대폰도 전기도 필요 없다 | 아니요 | **예** | 아니요 |
| 월 비용 | **$0** | $0 | 브랜드에 따라 다름 |

<sub>각각이 하는 일을 비교한 것이며, 특정 제품을 비교한 것이 아닙니다.</sub>

## 목차

- [왜 Hoysí인가](#왜-hoysí인가)
- [기능](#기능)
- [데모](#데모)
- [스크린샷](#스크린샷)
- [로그인](#로그인)
- [설치](#설치)
- [사용법](#사용법)
- [소스에서 실행하기](#소스에서-실행하기)
- [브랜드](#브랜드)
- [참고](#참고)
- [기여하기](#기여하기)
- [라이선스](#라이선스)
- [감사의 말](#감사의-말)
- [스타 기록](#스타-기록)

## 기능

**가게를 운영하는 사람에게**
- **오늘:** 결제 방법별 매출이 적힌 마감 영수증, 최근 7일, 이달의 부가세, 이익, 곧 떨어질 상품.
- **상품:** 부가세 포함 가격, 바코드, 사진, 원가, 재고, 재고 부족 알림. 무게로도 팝니다.
- **카탈로그:** 라틴 아메리카 상품 51,950개가 바코드와 함께 이미 등록되어 있습니다. 가격만 넣으면 됩니다.
- **금고:** 시작 금액, 현금 입출금, 마감 차액을 지폐와 동전 하나하나까지 확인합니다.
- **팀:** 각자 6자리 PIN으로 들어오고, 2분 동안 쓰지 않으면 다시 묻습니다. 모든 판매에 담당자가 남습니다.
- **접속:** Google을 쓰면 접속마다 기기, 네트워크, 시간을 보고 새 기기를 승인하거나 차단할 수 있습니다. [작동 방식](docs/ACCESO.md).
- **기록:** 판매는 취소할 수 있지만 삭제되지 않습니다. CSV 내보내기, 전체 백업과 복원.

**파는 사람에게**
- **판매:** 카메라, USB 또는 블루투스 바코드 스캐너, 검색으로. 계산서를 여러 개 열어 둘 수 있습니다.
- **계산:** 현금, 카드, 송금, 외상 또는 섞어서. 받은 지폐를 누르면 어떤 지폐를 돌려줄지 알려 줍니다.
- **송금:** 은행이 주인에게 보낸 이메일 알림이 금액, 은행, 보낸 사람, 번호와 함께 계산대에 나타납니다. 같은 영수증으로 두 번 결제할 수 없습니다. [설정](docs/PAGOS.md).
- **영수증:** 58mm와 80mm 블루투스 감열 프린터, 시스템 인쇄, PDF, WhatsApp.
- **외상:** 잔액, 일부 상환, 약속한 날짜, WhatsApp 알림. 손님 옆의 *í*는 갚은 만큼 채워집니다.

## 데모

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26초, 영어 음성. 처음에는 음소거 상태이니 소리를 켜세요. [웹사이트](https://eyver.top/hoysi/#film)에서도 볼 수 있습니다.</sub>

## 스크린샷

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="외상: 갚은 만큼 í가 채워집니다" width="100%"><br>외상: 갚은 만큼 í가 채워집니다</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="마감 영수증이 있는 하루 요약" width="100%"><br>마감 영수증이 있는 하루 요약</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="오른쪽에 계산서가 있는 판매 화면" width="100%"><br>오른쪽에 계산서가 있는 판매 화면</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="다크 모드의 금고" width="100%"><br>다크 모드의 금고</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="오른쪽에 계산서가 있는 판매 화면" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="외상: 갚은 만큼 í가 채워집니다" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="인쇄하거나 보낼 수 있는 영수증" width="32%">
</p>

## 로그인

- **Google 사용:** 주인이 가게를 만들고 어느 기기에서나 엽니다. 직원은 자기 계정과 초대로 들어오며, 초대는 한 번만 쓸 수 있고 하루 뒤 만료됩니다. 직접 운영하려면 [Firebase를 설정](docs/GOOGLE.md)하세요.
- **계정 없이:** 가게는 기기에 저장되고 복구 코드를 한 번만 보여 줍니다. 주인은 직원을 추가하고 뺄 수 있으며, 직원은 판매 취소, 가격 변경, 설정 열기를 할 수 없습니다.
- **PIN**은 PBKDF2-SHA256(60만 회, 각각의 솔트)으로 저장되며 평문이나 백업에는 절대 남지 않습니다. 다섯 번 틀리면 대기 시간이 시작되고 두 배씩 늘어납니다. PIN은 근무를 나누는 용도이고 기기를 암호화하지 않으므로 화면 잠금도 쓰세요.

## 설치

<details open>
<summary><b>휴대폰에서</b></summary>

1. Chrome이나 Safari에서 [hoysipro.web.app](https://hoysipro.web.app/)을 엽니다.
2. 브라우저 메뉴에서 **홈 화면에 추가**를 고릅니다. 그다음부터는 인터넷이 없어도 다른 앱처럼 열립니다.

</details>

<details>
<summary><b>컴퓨터에서</b></summary>

같은 주소를 Chrome이나 Edge에서 열고 주소창의 설치 아이콘을 누릅니다. USB 스캐너는 설정 없이 작동합니다.

</details>

## 사용법

| 하려는 일 | 방법 |
| --- | --- |
| **팔기** | **Vender**에서 상품을 누르거나 스캔한 뒤 **Cobrar**를 누릅니다. |
| **외상 주기** | 계산할 때 **Fiado**와 손님을 고릅니다. |
| **일부 상환 받기** | **Fiado**에서 손님을 열고 받은 금액을 적습니다. |
| **송금 확인하기** | 계산할 때 **Transferencia**를 고르고 맞는 입금을 누릅니다. |
| **하루 마감하기** | **Caja**에서 지폐와 동전을 세어 비교합니다. |
| **먼저 둘러보기** | [데모](https://hoysipro.web.app/demo)를 엽니다. 계정이 필요 없고 아무것도 저장하지 않습니다. |

앱은 스페인어로 되어 있어 위의 이름이 그대로 보입니다. 나머지는 [안내서](docs/GUIA.md)에 있습니다.

## 소스에서 실행하기

빌드 과정이 없습니다. [Python 3](https://www.python.org)이 있으면 `http://127.0.0.1:8080`에서 열리고, Windows에서는 `start.bat`이 같은 일을 합니다.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

검사에는 Node.js 22 이상과 Chrome이, 이미지에는 ffmpeg가 필요합니다. 나머지는 [기여하기](CONTRIBUTING.md)에 있습니다.

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>만든 방식</b></summary>

- **앱:** HTML, CSS, JavaScript 모듈. 프레임워크도 패키지도 없습니다.
- **데이터:** 기기의 `localStorage`와 IndexedDB([데이터 규격](docs/DATOS.md)).
- **클라우드(선택):** Firebase Authentication과 Firestore, 그리고 Cloudflare Workers의 작은 [접속 서비스](docs/ACCESO.md).
- **장치:** 카메라는 BarcodeDetector 또는 zxing-wasm, 프린터는 Web Bluetooth(ESC/POS), PDF는 Web Share.

</details>

## 브랜드

라틴 아메리카 가게에는 *Hoy no fío, mañana sí*, “오늘은 외상 안 됩니다, 내일은 됩니다”라는 팻말이 걸려 있습니다. 가운데를 빼면 이름이 남습니다. *Hoysí*, “오늘은 됩니다”.

- **심벌:** 이름의 *í*, 자기 외상을 안에 담은 사람입니다. 끝까지 차면 다 갚은 것입니다. [SVG 파일](marca).
- **색:** 끝에서 끝까지 파랑 `#1B2CFF`에 흰 글자, 세는 것에는 옅은 파랑 `#D3D8FF`. 다크 모드는 짙은 남색입니다.
- **글꼴:** 이름과 숫자는 Dela Gothic One, 나머지는 Atkinson Hyperlegible Next. 둘 다 앱에 들어 있습니다.

## 참고

- 앱은 스페인어만 지원하며 콜롬비아 페소와 부가세율을 씁니다. 웹사이트는 스페인어와 영어입니다.
- 영수증은 DIAN 전자 세금계산서가 **아닙니다**.
- 블루투스 인쇄에는 Android나 컴퓨터의 Chrome과 저전력 블루투스 프린터가 필요합니다. Safari는 지원하지 않습니다.
- 송금 알림은 도움일 뿐 결제 증명이 아닙니다. 의심스러우면 은행 계좌를 확인하세요.
- 실제 프린터, 스캐너, 은행 이메일, 휴대폰으로는 아직 시험하지 않았고 Safari와 Firefox도 마찬가지입니다.
- 상품 사진은 출처 매장의 것이므로 이 저장소에 없습니다. 사진이 없으면 앱이 상품 종류별 그림을 보여 줍니다.

## 기여하기

아이디어와 수정을 환영합니다. [기여하기](CONTRIBUTING.md)에 방법이, [보안 정책](SECURITY.md)에 취약점을 비공개로 알리는 방법이 있습니다.

## 라이선스

코드는 [MIT](LICENSE) 라이선스입니다. 카탈로그 `app/catalogo/latam.tsv`는 파생 데이터베이스로 [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/)를 따릅니다.

## 감사의 말

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt)과 [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt)는 공개 글꼴(SIL OFL)입니다.
- 바코드 판독기는 zxing-cpp([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)) 기반의 zxing-wasm([MIT](app/zxing/LICENSE-zxing-wasm.txt))입니다.
- 카탈로그 데이터: [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts, Open Products Facts. [사진마다 출처](docs/fotos-tiendas.tsv)를 기록해 두어 언제든 내릴 수 있습니다.
- 영상 음악: [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)의 “No Frills Cumbia”. 길이를 줄이고 음성 및 효과음과 섞었습니다. 내레이션은 ElevenLabs로 만들었습니다.

## 스타 기록

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>

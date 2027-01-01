<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>O caixa da loja que vende fiado.</strong></p>
  <p>Venda, anote o fiado e feche o caixa pelo celular que a loja já tem, sem internet e sem mensalidade. Antes se chamava Checkout.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Abrir o Hoysí</a> ·
    <a href="https://hoysipro.web.app/demo">Testar a demonstração</a> ·
    <a href="#recursos">Recursos</a> ·
    <a href="#instalação">Instalação</a> ·
    <a href="#uso">Uso</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · Português · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Por que o Hoysí

As lojas de bairro de toda a América Latina vendem fiado e anotam num caderno. Somar quem deve o quê leva tempo, e uma transferência é aceita só com um print. O Hoysí faz as duas contas e diz se o dinheiro chegou.

| | Hoysí | O caderno | Uma caixa registradora |
| --- | --- | --- | --- |
| Diz quanto cada cliente deve e quanto já pagou | **Sim** | Se você somar | Não |
| Diz se a transferência chegou | **Sim, se o seu banco avisar por e-mail** | Não | Não |
| Diz quais notas devolver | **Sim** | Não | Só o valor |
| Funciona sem internet | Sim, depois da primeira visita | **Sim** | Sim |
| Emite nota fiscal eletrônica | Não | Não | Alguns modelos |
| Não precisa de celular nem de energia | Não | **Sim** | Não |
| Custo mensal | **$0** | $0 | Depende da marca |

<sub>Compara o que cada coisa faz, não produtos específicos.</sub>

## Conteúdo

- [Por que o Hoysí](#por-que-o-hoysí)
- [Recursos](#recursos)
- [Demonstração](#demonstração)
- [Capturas de tela](#capturas-de-tela)
- [Acesso](#acesso)
- [Instalação](#instalação)
- [Uso](#uso)
- [Compilar a partir do código](#compilar-a-partir-do-código)
- [Marca](#marca)
- [Notas](#notas)
- [Contribuir](#contribuir)
- [Licença](#licença)
- [Agradecimentos](#agradecimentos)
- [Histórico de estrelas](#histórico-de-estrelas)

## Recursos

**Para quem cuida da loja**
- **Hoje:** vendas por forma de pagamento numa fita de fechamento, os últimos 7 dias, o IVA do mês, o lucro e o que está acabando.
- **Produtos:** preço com IVA incluído, código de barras, foto, custo, estoque e aviso de estoque baixo. Também por peso.
- **Catálogo:** 51.950 produtos da América Latina já cadastrados com o código. Você só coloca o preço.
- **Caixa:** contagem inicial, entradas e saídas de dinheiro e a diferença no fechamento, nota por nota e moeda por moeda.
- **Equipe:** cada pessoa entra com um PIN de 6 dígitos, pedido de novo após 2 minutos sem uso, e cada venda registra quem a fez.
- **Acessos:** com o Google, veja cada entrada com aparelho, rede e hora, aprove aparelhos novos e bloqueie-os. [Como funciona](docs/ACCESO.md).
- **Registros:** vendas são anuladas, nunca apagadas. Exportação em CSV, cópia completa e restauração.

**Para quem vende**
- **Vender:** com a câmera, um leitor de códigos USB ou Bluetooth, ou pela busca. Várias contas podem ficar abertas ao mesmo tempo.
- **Cobrar:** dinheiro, cartão, transferência, fiado ou misto. Toque nas notas recebidas e ele diz quais devolver.
- **Transferências:** o aviso que o banco envia ao e-mail do dono aparece no balcão com valor, banco, pagador e referência. O mesmo comprovante não paga duas vendas. [Como configurar](docs/PAGOS.md).
- **Recibos:** impressoras térmicas Bluetooth de 58 e 80 mm, impressão do sistema, PDF e WhatsApp.
- **Fiado:** saldo, pagamentos parciais, a data prometida e um lembrete por WhatsApp. O *í* ao lado de cada cliente se enche com o que ele já pagou.

## Demonstração

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26 segundos, em inglês. Começa sem som: ative-o. Também no [site](https://eyver.top/hoysi/#film).</sub>

## Capturas de tela

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="O fiado: o í se enche com o que cada um já pagou" width="100%"><br>O fiado: o í se enche com o que cada um já pagou</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="O resumo do dia com a fita de fechamento" width="100%"><br>O resumo do dia com a fita de fechamento</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="Vender, com a conta à direita" width="100%"><br>Vender, com a conta à direita</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="O caixa no modo escuro" width="100%"><br>O caixa no modo escuro</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="Vender, com a conta à direita" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="O fiado: o í se enche com o que cada um já pagou" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="Recibo pronto para imprimir ou enviar" width="32%">
</p>

## Acesso

- **Com o Google:** o dono cria a loja e a abre em qualquer aparelho. Quem vende entra com a própria conta e um convite que vale uma vez e expira em um dia. Para a sua própria cópia, [configure o Firebase](docs/GOOGLE.md).
- **Sem conta:** a loja fica no aparelho e gera um código de recuperação mostrado uma única vez. O dono adiciona e remove vendedores, que não podem anular vendas, mudar preços nem abrir os ajustes.
- **Os PINs** são guardados com PBKDF2-SHA256 (600.000 iterações, um sal para cada um), nunca em texto puro nem nas cópias. Cinco erros iniciam uma espera que dobra. Eles separam turnos; não criptografam o aparelho, então use também o bloqueio de tela.

## Instalação

<details open>
<summary><b>No celular</b></summary>

1. Abra [hoysipro.web.app](https://hoysipro.web.app/) no Chrome ou no Safari.
2. Escolha **Adicionar à tela inicial** no menu do navegador. A partir daí, abre como qualquer app, também sem internet.

</details>

<details>
<summary><b>No computador</b></summary>

Abra o mesmo endereço no Chrome ou no Edge e clique no ícone de instalar da barra de endereço. Um leitor USB funciona sem configurar nada.

</details>

## Uso

| Para… | Faça isto |
| --- | --- |
| **Vender** | **Vender**, toque ou escaneie os produtos e depois **Cobrar**. |
| **Vender fiado** | Ao cobrar, escolha **Fiado** e o cliente. |
| **Receber uma parte** | **Fiado**, abra o cliente e anote o que ele paga. |
| **Conferir uma transferência** | Ao cobrar, escolha **Transferencia** e toque no pagamento correspondente. |
| **Fechar o dia** | **Caja**, conte notas e moedas e compare. |
| **Dar uma olhada antes** | Abra a [demonstração](https://hoysipro.web.app/demo). Não pede conta e não salva nada. |

O app está em espanhol: os nomes acima são os que você verá. O [guia](docs/GUIA.md) explica o resto.

## Compilar a partir do código

Não há etapa de compilação. Com [Python 3](https://www.python.org), abre em `http://127.0.0.1:8080`; no Windows, `start.bat` faz o mesmo.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

Os testes precisam de Node.js 22 ou mais novo, Chrome e, para as imagens, ffmpeg. Em [Contribuir](CONTRIBUTING.md) estão os demais.

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>Como é feito</b></summary>

- **App:** HTML, CSS e módulos JavaScript, sem framework nem pacotes.
- **Dados:** `localStorage` e IndexedDB no aparelho ([contrato de dados](docs/DATOS.md)).
- **Nuvem, opcional:** Firebase Authentication e Firestore, mais um pequeno [serviço de acesso](docs/ACCESO.md) no Cloudflare Workers.
- **Aparelhos:** BarcodeDetector ou zxing-wasm para a câmera, Web Bluetooth (ESC/POS) para a impressora e Web Share para o PDF.

</details>

## Marca

Em lojas de toda a América Latina há uma placa: *Hoy no fío, mañana sí*, “hoje não vendo fiado, amanhã sim”. Tire o meio e fica o nome: *Hoysí*, “hoje sim”.

- **Símbolo:** o *í* do nome, uma pessoa com a sua conta dentro. Cheio até em cima, está tudo pago. [Arquivos em SVG](marca).
- **Cor:** um azul de ponta a ponta, `#1B2CFF`, com branco por cima; azul-claro `#D3D8FF` para o que se conta. No modo escuro, azul-marinho.
- **Letra:** Dela Gothic One para nomes e números, Atkinson Hyperlegible Next para o resto. As duas vão junto com o app.

## Notas

- O app está só em espanhol, com pesos e IVA da Colômbia. O site está em espanhol e inglês.
- O recibo **não** é uma nota fiscal eletrônica da DIAN.
- Imprimir por Bluetooth exige Chrome no Android ou no computador e uma impressora Bluetooth Low Energy. O Safari não permite.
- O aviso de transferência ajuda, mas não é prova de pagamento. Na dúvida, confira a conta do banco.
- Ainda não testado com impressora, leitor, e-mails de banco ou celular reais, nem no Safari ou no Firefox.
- As fotos dos produtos são das lojas de onde vieram, por isso não estão neste repositório. Sem elas, o app mostra um desenho de cada tipo de produto.

## Contribuir

Ideias e correções são bem-vindas. [Contribuir](CONTRIBUTING.md) explica como, e a [política de segurança](SECURITY.md), como relatar uma vulnerabilidade em particular.

## Licença

O código está sob a licença [MIT](LICENSE). O catálogo, `app/catalogo/latam.tsv`, é um banco de dados derivado sob a [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

## Agradecimentos

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) e [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) são fontes abertas (SIL OFL).
- O leitor de códigos é o zxing-wasm ([MIT](app/zxing/LICENSE-zxing-wasm.txt)) sobre o zxing-cpp ([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)).
- Dados do catálogo: [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts e Open Products Facts. [A origem de cada foto](docs/fotos-tiendas.tsv) está registrada, para que qualquer uma possa ser retirada.
- Música do filme: “No Frills Cumbia”, de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), encurtada e mixada com voz e efeitos. Narração feita com ElevenLabs.

## Histórico de estrelas

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>

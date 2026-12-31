# Pagos por transferencia sin capturas

[English](PAGOS.md)

Cuando el banco avisa al correo que llegó plata, Hoysí lo muestra: quién, cuánto, banco, hora y número. Quien vende toca el pago al cobrar; no hace falta pedir captura.

## Dos modos
| | Lector del dueño (recomendado) | Rápido, en este equipo |
|---|---|---|
| Qué es | Un Apps Script en la cuenta de quien administra | La app lee Gmail con un permiso temporal |
| Permiso del correo | Queda en su script; Hoysí no lo recibe | Lo recibe el navegador, una hora |
| Su celular | Puede estar apagado | La app debe estar abierta y a la vista |

En ambos, el permiso de Google abre **todo** el buzón en lectura (no hay uno por remitente); el código filtra por los bancos elegidos.

## Configurar el lector
1. **Ajustes → Transferencias al instante:** marque sus bancos y guarde.
2. **Copiar código**, abra [script.google.com](https://script.google.com/home/projects/create) con la cuenta que recibe los avisos y péguelo.
3. En Configuración del proyecto, muestre `appsscript.json`, y pegue ahí el manifiesto que da **Copiar manifiesto**.
4. **Implementar → Nueva implementación → Aplicación web.** Ejecutar como: **Yo**. Acceso: **Cualquier usuario**. Autorice.
5. Pegue la URL que termina en `/exec` y toque **Probar lector**.

Si cambia bancos o cuenta, copie el código otra vez y publique una versión nueva; hasta entonces la app dice que no está mirando. No comparta el código: lleva la clave. La app no la guarda en ningún celular; queda en el [servicio de accesos](ACCESO-ES.md), que entrega solo los pagos de ayer y hoy a personas, equipos y redes aprobados. Para quitarlo, borre el proyecto.

## Qué dice la app
| Respuesta | Qué significa |
|---|---|
| Sí llegó | Valor y número coinciden y nadie lo ha usado |
| Ya usado | Ese pago está en otra venta (captura repetida) |
| Otro valor | El número existe, pero por otra cantidad |
| Dudoso | El aviso llegó reenviado o para otro correo |
| No ha llegado | Se está mirando y no está: no entregue |
| No estoy mirando | No se puede saber: confirme en la app del banco |

Por valor se busca escribiendo `$2000`; unas cifras a secas son el final de un comprobante.

## Límites
- Pide haber entrado con Google: sin cuenta no hay transferencias.
- Es un aviso, no el extracto: ante la duda, revise la cuenta. Si el banco no envía correo, no aparece nada.
- Un equipo sin sincronizar no sabe qué pagos usó otro.
- Cuenta de Google gratuita: 20.000 lecturas de correo al día.

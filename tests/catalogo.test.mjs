import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { demo } from '../app/demo.js';
import { ic } from '../app/iconos.js';
import { buscar, cuantos, deCodigo, fotoSegura, leer, leerFila, tipoDe } from '../app/catalogo.js';

test('una fila se vuelve ficha sin repetir marca ni contenido', () => {
  assert.equal(leerFila('7701\tpapas limón\tMargarita\t105 g\t').nombre, 'Papas limón Margarita 105 g');
  assert.equal(leerFila('7701\tPapas Margarita 105 g\tMargarita\t105 g\t').nombre, 'Papas Margarita 105 g');
});
test('busca sin tildes, en cualquier orden, y por código', () => {
  leer('7702011110794\tGalletas limón\tTosh\t\tf.es.9\n7501000000001\tAgua\tCiel\t1 l\t\n');
  assert.equal(cuantos(), 2);
  assert.equal(buscar('LIMON galletas')[0].codigo, '7702011110794');
  assert.equal(buscar('', 24, new Set(['7702011110794'])).length, 1);
  assert.equal(deCodigo('7702011110794').foto, ''); // las fotos caseras ya no se muestran
  assert.equal(deCodigo('1'), null);
  leer('7702011110794\tGalletas limón\tTosh\t\tw\n');
  assert.equal(deCodigo('7702011110794').foto, '/catalogo/fotos/7702011110794.webp');
});
test('solo se muestran fotos del catálogo o propias', () => {
  for (const mala of ['javascript:alert(1)', 'https://otro.com/a.jpg', 'https://images.openfoodfacts.org/x/front_es.9.200.jpg', 'https://images.openfoodfacts.org/a" onerror="x', 'data:image/svg+xml;base64,AA==', undefined]) assert.equal(fotoSegura(mala), '');
  assert.equal(fotoSegura('data:image/jpeg;base64,AA=='), 'data:image/jpeg;base64,AA==');
  assert.equal(fotoSegura('/catalogo/fotos/7702011110794.webp'), '/catalogo/fotos/7702011110794.webp');
  for (const mala of ['/catalogo/fotos/../app.js', '/catalogo/fotos/1.webp?x', '//otro.com/catalogo/fotos/1.webp']) assert.equal(fotoSegura(mala), '');
});
// Las fotos no van en el repositorio (ver .gitignore): en un clon limpio esta prueba se salta y lo dice.
const sinFotos = !existsSync(new URL('../app/catalogo/fotos/', import.meta.url)) && 'faltan las fotos de app/catalogo/fotos';
test('cada foto anunciada existe, y las de la tienda de ejemplo también', { skip: sinFotos }, () => {
  const ruta = c => new URL(`../app/catalogo/fotos/${c}.webp`, import.meta.url);
  const con = readFileSync(new URL('../app/catalogo/latam.tsv', import.meta.url), 'utf8').split(/\r?\n/).map(l => l.split('\t')).filter(f => f[4]);
  assert.ok(con.length > 2800);
  assert.equal(con.find(f => f[4] !== 'w' || !existsSync(ruta(f[0])))?.[0], undefined);
  for (const p of demo().productos.filter(p => !p.peso)) assert.ok(existsSync(new URL('../app' + p.foto, import.meta.url)), p.nombre);
});
test('sin foto, el dibujo sale del nombre', () => {
  for (const [nombre, tipo] of Object.entries({ 'Galletas de leche': 'galleta', 'LECHE entera': 'lacteo', 'Aceite de girasol': 'botella', 'Té helado': 'botella', 'Jabón': 'aseo', 'Mantequilla de maní': 'queso', 'Xyz': 'productos', '': 'productos' })) assert.equal(tipoDe(nombre), tipo, nombre);
  assert.doesNotMatch(ic(tipoDe('Pan')), /undefined/);
});

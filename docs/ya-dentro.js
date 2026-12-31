// Antes de pintar, para que no se vea el otro idioma. `lang` es la clave del portfolio, que comparte dominio.
document.documentElement.lang = localStorage.getItem('lang') || (navigator.language.startsWith('es') ? 'es' : 'en');

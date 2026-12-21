# Portada estacional automática de Home Repair JJ

Usa la fecha de Europe/Madrid. Se elige una de cinco fotos decorativas, generadas a partir de la foto corporativa original. El original sigue disponible e intacto en hero-original.css. Las fechas son fijas, orientativas, y se repiten cada año.

- Navidad: 1 diciembre – 6 enero inclusive (árbol, regalos, cascanueces trabajador, gorro, montañas nevadas y nieve animada).
- Invierno: 7 enero – 19 marzo (bufanda, ramas de pino y ambiente fresco).
- Primavera: 20 marzo – 20 junio (flores y pétalos).
- Verano: 21 junio – 22 septiembre (luz mediterránea y sombrero de verano).
- Otoño: 23 septiembre – 30 noviembre (tonos otoñales y hojas).

La portada mantiene los mismos textos, botones, enlaces, estructura y contenido. Durante Navidad los copos caen de manera continua dentro de la portada, sin controles públicos ni interacción con las decoraciones. El pequeño gorro ilustrado de JJ se muestra exclusivamente en Navidad en la esquina superior izquierda del panel abierto; desaparece al minimizarlo. No hay guirnaldas añadidas ni decoración extra fuera de la portada. Las demás animaciones duran menos de 5 segundos. Todas las animaciones se desactivan automáticamente si la persona prefiere reducir el movimiento. No usan cookies, datos de clientes ni llamadas de red a terceros. Se solicita únicamente la foto de la temporada actual; si falla la nueva foto navideña se conserva la primera portada de Navidad, y si también falla esa imagen se vuelve a la original. Con JavaScript deshabilitado se conserva el original. La hora se comprueba al entrar y al volver a una pestaña abierta.

## Cambiar manualmente

En hero-season.mjs, cambiar MANUAL_THEME de 'auto' a 'christmas', 'winter', 'spring', 'summer', 'autumn' u 'original'. Volver a 'auto' para reactivar el calendario. No es un control público, no crea cookies ni introduce parámetros de URL.

## Pruebas

node --test tests/hero-season.test.mjs

El flujo Verificar web en navegador prueba también el calendario, carga de fotos, enlaces visibles, ausencia de desbordamiento, reducción de movimiento y fallback. Las capturas son de la web local de pruebas sin contactar con terceros.

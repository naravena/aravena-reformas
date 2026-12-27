# Aravena Reformas · sitio estático

## Desarrollo local

Desde la raíz, con Bun 1.4.5, Git, Rust estable con Cargo y Node.js 22 para Playwright:

```sh
bun install --frozen-lockfile
bunx --no-install playwright install chromium
bun run release
bun run preview
```

Abrir http://localhost:4173. Tras editar, ejecutar `bun run build` y recargar; reiniciar la vista previa si cambia el inventario de rutas.

- `bun run test`: estáticas y Playwright. Solo navegador: `bun run test:e2e`; filtrar con `bun run test:e2e --grep ADS-02`. Bun lanza el Playwright local mediante bunx, respetando su runtime Node. Sin servidor activo, Playwright compila y arranca la vista previa.
- `bun run scan` y `bun run matrix`: requieren la vista previa en 4173. Evidencias locales ignoradas en qa/.
- `bun run release`: genera dist/ con [Bun](./tools/build.mjs) y ejecuta el [verificador Rust](./tools/verify.rs) sin crates externos. Compara los archivos con sus originales y comprueba el inventario público de Git. Añadir a Git los nuevos recursos antes de verificar. No despliega.
- [Vercel](./vercel.json) solo genera y sirve dist/ sin dependencias de desarrollo ni compilación Rust. La comprobación Rust se ejecuta en CI y localmente. No publicar la raíz del proyecto.

## Edición

- [Generador](./build.cjs): catálogo ES/EN, teléfono, correo, menú, pie, tarifas de calculadora, tabla y resumen de portada. Mantener el orden de las cinco filas. Revisar también los ejemplos numéricos, textos editoriales, metadatos y datos estructurados cuando cambien los datos comerciales. Regenerar y revisar el diff antes de confirmar. El generador escribe en los HTML: no editar a mano la cabecera ni el bloque del pie hasta el cierre de body.
- El contenido específico está en el main de cada HTML, no en un servidor de aplicaciones. Mantener las rutas, los identificadores y los atributos de traducción. Para nuevas páginas, actualizar el inventario del generador, sitemap y pruebas. Los cambios de fecha del sitemap se comprueban con fechas exactas.
- [Estilos](./style.css): paleta, Montserrat local, componentes, portada y páginas interiores. Menú compacto hasta 1150 px, barra inferior hasta 800 px. [Galería](./proyectos/gallery.css) para la colección completa.
- [Idioma](./i18n.js), [textos de fotos](./proyectos/gallery-i18n.js), [tema](./theme.js), [navegación](./assets/site.js) y [galería y calculadora](./assets/homepage.js). El mensaje solo se prepara; el visitante decide si enviarlo. Sin medición publicitaria ni analítica.
- En producción se sirven los HTML generados y sus recursos estáticos. No se requiere Node en el alojamiento. No publicar la carpeta local de QA.

## Navegación e inventario

Inicio → Servicios (sección de portada y desplegable por categorías) → Trabajos realizados → Precios → Guías → Contacto. Presupuesto abre el asistente opcional de portada. El móvil muestra directamente las once rutas al abrir el menú. El gotelé se trata en alisado, sin duplicar la ruta.

| Área | Rutas |
| --- | --- |
| Portada | / |
| Pintura | /pintura-malaga/ · /pintura-airless-malaga/ · /pintar-techos-malaga/ · /pintar-puertas-malaga/ · /pintar-muebles-cocina-malaga/ |
| Preparación | /alisado-paredes-malaga/ · /reparacion-paredes-malaga/ |
| Reformas | /reformas-malaga/ · /pladur-malaga/ · /tabiques-pladur-malaga/ · /falsos-techos-pladur-malaga/ |
| Galería y contacto | /proyectos/ · /contacto/ |
| Precios e índice | /cuanto-cuesta-pintar-piso-malaga/ · /guias-pintura-reformas-malaga/ |
| Artículos | /tipos-pintura-paredes-techos/ · /preparar-paredes-antes-de-pintar/ · /tipos-placas-pladur-malaga/ |
| Privacidad | /privacidad.html |
| Fuera del circuito comercial | /proyectos/plantilla/ (modelo interno noindex) · /qr/tarjeta/ (redirección noindex a la portada del mismo host) |

## Validación local · 26 de diciembre de 2026

Inicio: 15 pruebas Node correctas; Playwright 35 correctas, 6 fallidas y 1 omitida. Doble enlace de Airless, traducciones de tarjetas y contraste de contacto fallaban en ambos perfiles. El rastreo inicial tampoco encontró destinos internos rotos.

Resultado: 17 pruebas Node y 48 Playwright correctas, sin fallos. Una prueba solo móvil se omite en escritorio. El rastreo desde inicio comprobó 985 enlaces y redirecciones internos, sin anclas rotas ni páginas públicas huérfanas. Las 70 acciones externas se inventarían sin enviar mensajes ni probar la entrega. Capturas completas a 390 y 1440 px para 21 documentos; QR comprobado por destino.

Matriz Chromium: 21 documentos × ES/EN × claro/oscuro × 9 tamaños (320×568, 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080). Sin desbordamiento de documento ni errores JS o HTTP observados. Axe en 390 y 1440: 168 análisis sin hallazgos graves o críticos. No equivale a certificar WCAG 2.2 AA ni sustituye pruebas con lectores de pantalla y dispositivos físicos.

Pendientes: completar titular o razón social, NIF y domicilio en privacidad. Las fotos son las disponibles en el repositorio; las de contexto enlazan al portfolio y no acreditan un procedimiento concreto. Sin parejas verificadas para un comparador antes/después. No se ha desplegado ni se han comprobado las reglas Apache en producción.

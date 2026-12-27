# ChatGPT Ads · Aravena Reformas · 1 de enero de 2027

Revisión de 27/12/2026, rama v0/aravena-homepage-redesign, base d1f0962. **GO para revisión del cambio local; NO-GO para activar con la versión publicada.** No se ha desplegado ni modificado Ads. La versión pública conserva las UTM pero falla la comprobación específica de contacto en los cuatro destinos.

## Destinos para los anuncios

Usar cada URL completa una sola vez, sin otra plantilla que duplique sus parámetros. El mensaje es editable; estas son las intenciones iniciales, no mensajes enviados.

| Anuncio | Destino HTTPS definitivo | Borrador ES / EN |
|---|---|---|
| Pintura y confianza | https://www.aravenareformas.es/pintura-malaga/?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=pintura_confianza | Pintar mi vivienda en Málaga / Painting my home in Málaga |
| Precio | https://www.aravenareformas.es/cuanto-cuesta-pintar-piso-malaga/?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=pintura_precio | Pintura blanca desde 9 €/m² + IVA / White paintwork from €9/m² + VAT |
| Gotelé | https://www.aravenareformas.es/alisado-paredes-malaga/?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=alisado_gotele | Quitar gotelé y alisar / Remove textured finish and smooth walls |
| General | https://www.aravenareformas.es/?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=general | Presupuesto en Málaga / Quote in Málaga |

Para reproducir en local sustituir solo el origen por http://localhost:4173. Las cuatro variantes locales se probaron en navegador.

## Integración y límites

- [Generador](../build.cjs): cabecera, pie y barra, teléfono, tarifas y oferta inicial ES/EN. Los HTML incluyen contacto básico incluso sin JavaScript. No editar las partes regeneradas a mano.
- [Idioma y contacto](../i18n.js): JavaScript nativo, cuatro claves obligatorias y únicas. Valores: utm_source=chatgpt, utm_medium=paid, utm_campaign=enero_2027 y utm_content igual a pintura_confianza, pintura_precio, alisado_gotele o general. Minúsculas y recorte exterior de valores. Una UTM desconocida, duplicada, incompleta o inválida deja la visita sin atribución. No se copian otros parámetros, incluido oppref. No se escribe la entrada en HTML.
- Solo se etiquetan enlaces de páginas internas del mismo origen sin consulta previa, respetando fragmentos. No se modifica la dirección de entrada, la canonical, el sitemap, el QR ni los enlaces de terceros. Las variantes apuntan al mismo contenido canónico. Los enlaces compartidos pueden conservar la atribución; no verifica el origen y no identifica personas. La URL puede figurar en historial o registros del alojamiento: nunca poner datos personales en las UTM.
- La página actual determina el servicio. Solo una campaña reconocida añade «he visto vuestro anuncio en ChatGPT» o «I saw your ad on ChatGPT». WhatsApp recibe únicamente el borrador codificado en text al abrir https://wa.me/34613112148. No hay envío automático. Las llamadas no llevan atribución.
- [Asistente](../assets/homepage.js): solo calcula con superficie real de pared o techo válida. Desde 9/11/10/21/24 €/m² + IVA para blanca, color/lavable, techos, alisado con pintura y gotelé con alisado y pintura. Superficie útil, medidas desconocidas u otros trabajos: valoración individual. Estado, mobiliario, localidad, detalles y fechas no aplican recargos automáticos. Un borrador editado prevalece al volver o traducir: revisar manualmente si cambian las respuestas. Reiniciar borra el borrador y su enlace.
- [Privacidad](../privacidad.html): únicamente idioma y tema como preferencias locales. Sin analítica, Pixel, CAPI, identificadores propios, cookies publicitarias, lectura de conversaciones ni medición oculta. La visita, la apertura, el borrador y la llamada **no son conversiones confirmadas**. Los 37 clics y cero contactos previos no demuestran una causa. Contrastar contactos realmente recibidos con el gasto de forma agregada; si se elimina la mención, no se puede atribuir con certeza.

## Referencias oficiales consultadas

[Ads](https://developers.openai.com/ads/) · [Campañas](https://developers.openai.com/ads/campaign-management) · [Conversiones](https://developers.openai.com/ads/conversion-tracking) · [Pixel](https://developers.openai.com/ads/measurement-pixel) · [Eventos](https://developers.openai.com/ads/supported-events).

La documentación de campañas exige destino HTTP(S) de hasta 2.048 caracteres accesible a los rastreadores de anuncios y describe query_string_template. Aquí no se usan macros ni se configura la plataforma. Los cuatro destinos son HTTPS públicos, cortos y sin autenticación. HTTP 200 y robots permisivo no certifican la revisión de OpenAI. El Pixel puede capturar oppref y usar una cookie propia; no se instala. Que exista lead_created para solicitudes de contacto no convierte un clic en un lead.

## Verificación y evidencias

- Sin AGENTS.md en el árbol. Fetch: 0/0, sin cambios iniciales. npm ci y build correctos. Base: Node 17, Playwright 51, una omisión. Primera ejecución E2E bloqueada por un servidor antiguo sin respuesta, repetida con servidor operativo.
- ADS-01…20: antes 16 fallos y 18 pases en los dos perfiles; después 34 pases. Una regresión de espacios codificados como + en vez de %20 se corrigió sin relajar las pruebas.
- Final: npm run test:static 17/17; npm run test:e2e -- --workers=4: 95 correctas, 0 fallos, 1 omisión prevista en escritorio (menú solo móvil). Pixel 5 e iPhone 13 emulados en Chromium. Ejecución adicional WebKit móvil: 17/17 de publicidad. Sin llamadas ni mensajes. Playwright 1.55.1 corrige GHSA-7mvr-c777-76hp; npm audit sin vulnerabilidades detectadas.
- npm run scan: 985 destinos internos correctos, 71 acciones externas inventariadas, sin errores. npm run matrix: 21 documentos × ES/EN × claro/oscuro × 9 tamaños = 756 comprobaciones, 0 fallos. 320×568, 360×800, 390×844, 412×915, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080. Axe a 390 y 1440: 168 análisis, sin incidencias graves/críticas; no certifica WCAG.
- Evidencias locales ignoradas: qa/despues/ (capturas y rutas), qa/views.jpg, qa/desktop.jpg, qa/view4.jpg y qa/view5.jpg (menú inglés oscuro vertical y horizontal), qa/before*.json y qa/result*.json. Se adelantaron tarifa y WhatsApp en precios y se acortaron las aperturas de pintura y alisado. Teclado virtual físico y entrega real no probados.

## Lighthouse móvil local

Lighthouse 12.8.2, Chrome headless, simulación móvil, servidor Python en 127.0.0.1:4173 sin compresión HTTP. Una muestra por página y fase, no percentiles ni datos de campo. Accesibilidad, buenas prácticas y SEO: **100/100/100 antes y después** en las cuatro.

| Página | Rendimiento | LCP (s) | CLS | Transferencia (kB) |
|---|---:|---:|---:|---:|
| Inicio | 56 → 89 | 13,46 → 3,68 | 0,033 → 0,033 | 2525 → 505 |
| Pintura | 57 → 93 | 9,98 → 3,16 | 0,018 → 0,043 | 1743 → 381 |
| Precios | 57 → 95 | 9,23 → 2,78 | 0,013 → 0,033 | 1574 → 293 |
| Alisado | 57 → 93 | 10,43 → 3,15 | 0,026 → <0,001 | 1750 → 374 |

Montserrat local WOFF2 con subconjunto latino y swap, WebP de 480 y 768 px con original de respaldo, tamaños adaptativos, prioridad alta de fotos iniciales y carga diferida en galería. Sin dependencias nuevas en producción. CLS dentro del objetivo; inicio no llega a 90 y ningún LCP llega a 2,5 s. Revisar compresión, caché y carga del diccionario bilingüe en el despliegue. **INP sin datos reales suficientes**.

## Producción y decisión

Vercel identificado por cabeceras públicas. La configuración local [vercel.json](../vercel.json) prepara dist/ y aún no se ha desplegado; [.htaccess](../.htaccess) es para Apache, no demuestra el comportamiento de Vercel. No se ha cambiado el alojamiento. La URL de pintura sin barra también respondió 200; usar siempre la variante canónica con barra. Ruta inexistente: 404. Las 16 combinaciones de las cuatro rutas con HTTP/HTTPS y con/sin www terminaron en HTTPS www con 200 y las cuatro UTM intactas (0–2 saltos). Smoke general publicado correcto. La versión pública no incluye la barra esperada en ninguno de los cuatro destinos; esto no implica ausencia de otros enlaces de contacto.

Desde la raíz, PowerShell, Bun 1.4.5, Node 22 y servidor local activo para la primera prueba:

```powershell
bun install --frozen-lockfile
bunx --no-install playwright install chromium
$env:BASE_URL = 'http://localhost:4173'
bun run test:ads
Remove-Item Env:BASE_URL
# Después del despliegue autorizado, sin BASE_URL:
bun run test:production
bun run test:ads
```

[Smoke de campaña](../tests/ads-smoke.mjs): solo lectura; código de salida distinto de cero ante errores en redirecciones, HTTP, canonical, número, mensaje o propagación. No pulsa enviar.

- [x] Compilación, rutas, metadatos locales, accesibilidad automatizada, mensajes y cálculo verificados.
- [x] URL públicas y preservación de parámetros comprobadas; sin cambios de campañas ni presupuesto.
- [ ] Desplegar únicamente con autorización y repetir ambos smoke en producción; exigir cuatro mensajes correctos y sin errores.
- [ ] Revisar en Android/iOS físicos el teclado, apertura de WhatsApp, destinatario y llamada sin efectuarla. Confirmar operatividad comercial del canal.
- [ ] Completar titular o razón social, NIF y domicilio en privacidad ES/EN con datos reales.
- [ ] Repetir Lighthouse sobre producción, revisar recursos, caché y acceso del rastreador; confirmar que Ads no añade UTM duplicadas.


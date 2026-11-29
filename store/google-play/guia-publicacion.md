# Publicar PDF_CHAGES en Google Play: guía paso a paso

Cuenta: la de Técnica Edificatoria en Google Play Console (la misma de chages).
Identificador del paquete: `com.tecnicaedificatoria.pdfchages`.

## 1. Crear la aplicación

1. Entra en https://play.google.com/console y pulsa **Crear aplicación**.
2. Nombre: `PDF_CHAGES`. Idioma predeterminado: Español (España).
3. Tipo: **Aplicación**. Gratis o de pago: **Gratis**.
4. Marca las dos declaraciones (políticas del programa y leyes de exportación de EE. UU.) y pulsa **Crear aplicación**.

## 2. Subir la primera versión (prueba interna)

La primera versión hay que subirla a mano; las siguientes se pueden subir automáticamente.

1. Menú izquierdo: **Probar y publicar > Pruebas > Prueba interna**.
2. Pestaña **Testers**: crea una lista de correos (por ejemplo, el tuyo) y guárdala.
3. **Crear versión**. Si pregunta por la firma de apps de Google Play, acepta la opción recomendada (Google gestiona la clave de firma).
4. En **App bundles**, sube el archivo `.aab` de la build de producción.
5. Nombre de la versión: `1.0.0`. Notas de la versión: «Primera versión».
6. **Siguiente > Guardar y publicar**. Al rato podrás instalarla desde el enlace de testers.

## 3. Ficha de Play Store

Menú: **Hacer crecer los usuarios > Presencia en Google Play > Ficha principal**.
Copia los textos de `ficha.md`: nombre, descripción breve y descripción completa.

Recursos gráficos:
- Icono de la aplicación: `icono-512.png`
- Gráfico de funciones: `grafico-funciones.png`
- Capturas de pantalla del teléfono: `capturas/captura-1.png`, `captura-2.png`, `captura-3.png`

## 4. Contenido de la aplicación

Menú: **Política y programas > Contenido de la aplicación**. Rellena cada apartado con las respuestas de `ficha.md`:
- Política de privacidad (URL)
- Anuncios: No
- Acceso a la aplicación: todo disponible sin restricciones
- Clasificación de contenido (cuestionario)
- Público objetivo: 18 años o más
- Seguridad de los datos: no se recogen ni comparten datos
- Aplicación gubernamental, financiera, sanitaria o de noticias: No

En **Ajustes de la tienda**: categoría **Productividad** y correo de contacto `soporte@chages.es`.

## 5. Pasar a producción

1. Menú: **Probar y publicar > Producción > Crear versión**.
2. **Añadir desde la biblioteca** y elige la versión que ya subiste a prueba interna.
3. Países: los que quieras (por ejemplo, España o todos).
4. **Enviar a revisión**. Google tarda normalmente entre unas horas y unos días en aprobarla.

## 6. Versiones siguientes (automático)

Para que las próximas versiones se suban solas con EAS:
1. **Usuarios y permisos** en Play Console: da a la cuenta de servicio de chages acceso también a PDF_CHAGES (permiso para publicar en canales de prueba).
2. Después se configura `submit.android` en `eas.json` apuntando a esa clave, que se guarda fuera del repositorio.

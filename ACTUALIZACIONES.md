# Cómo llevar un cambio de PDF_CHAGES a los móviles

## Casi siempre: actualización por internet (1-2 minutos)

Pantallas, textos, botones, colores, arreglos… todo lo que es código JavaScript:

```bash
npm run actualizar-app-pruebas -- "Qué cambia, en una frase"   # APK de pruebas (canal preview)
npm run actualizar-app -- "Qué cambia, en una frase"           # Google Play (canal production)
```

La app la descarga al abrirse y la aplica en el siguiente arranque (cerrar y volver a abrir).
Solo llega a las builds con la misma `runtimeVersion` de app.json. No pasa por la revisión de Google Play.

Antes: `npx expo lint` y `npx tsc --noEmit`.

## Pocas veces: build nueva

Solo si cambia algo nativo: permisos, plugins de app.json, el icono, una librería con código nativo
o el módulo `modules/document-scanner`.

1. Subir `runtimeVersion` en app.json (por ejemplo de "1" a "2").
2. APK de pruebas: `npx eas-cli@latest build --profile preview --platform android`
3. Google Play: `npm run compilar-app-play` (compila y sube a Prueba interna).

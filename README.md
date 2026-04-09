# Opoquiz PWA

App de estudio para oposiciones con repetición espaciada. Funciona en iOS, Android y cualquier navegador moderno.

## Instalación en móvil

### iPhone (iOS)
1. Abre el enlace en **Safari**
2. Pulsa el botón de compartir (cuadrado con flecha)
3. Selecciona **"Añadir a pantalla de inicio"**
4. Ya tienes el icono como si fuera una app

### Android
1. Abre el enlace en **Chrome**
2. Pulsa los tres puntos → **"Añadir a pantalla de inicio"**
3. O acepta el banner de instalación que aparece automáticamente

---

## Desarrollo local

```bash
npm install
npm run dev
```

## Deploy en GitHub Pages

### Primera vez:
1. Crea un repositorio en GitHub llamado `opoquiz-pwa`
2. Sube el código:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TU_USUARIO/opoquiz-pwa.git
git push -u origin main
```
3. En el `vite.config.js`, cambia el `base` por tu usuario:
```js
base: '/opoquiz-pwa/',
```
4. Instala gh-pages y despliega:
```bash
npm install
npm run deploy
```
5. Ve a Settings → Pages en tu repo → Source: `gh-pages` branch

### Siguientes veces (actualizar la app):
```bash
npm run deploy
```

La app estará disponible en:
`https://TU_USUARIO.github.io/opoquiz-pwa/`

---

## Formato JSON de temarios

```json
{
  "total": 100,
  "fuentes": ["Nombre del temario"],
  "preguntas": [
    {
      "id": 1,
      "fuente": "Nombre del temario",
      "pregunta": "¿Texto de la pregunta?",
      "opciones": {
        "a": "Opción A",
        "b": "Opción B",
        "c": "Opción C",
        "d": "Opción D"
      },
      "respuesta_correcta": "a"
    }
  ]
}
```

## Tecnología

- **React 18** + **Vite**
- **PWA** con service worker (funciona offline)
- **localStorage** para persistencia (cada usuario guarda su propio progreso)
- **Algoritmo simple weighting**: peso = 1 + (fallos × 2) − aciertos

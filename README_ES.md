# Timer Keeper por dony.

[![English](https://img.shields.io/badge/Language-English-blue.svg)](README.md)
[![Español](https://img.shields.io/badge/Idioma-Español-red.svg)](README_ES.md)
[![Versión](https://img.shields.io/badge/versión-4.3.0-white.svg)](CHANGELOG_ES.md)
[![After Effects](https://img.shields.io/badge/After%20Effects-2022%2B-9999ff.svg)](#compatibilidad)
[![CEP](https://img.shields.io/badge/CEP-11-555.svg)](#compatibilidad)
[![Stack](https://img.shields.io/badge/React%2019%20·%20TypeScript%20·%20Vite-1e1e1e.svg)](#stack-tecnológico)
[![Licencia](https://img.shields.io/badge/licencia-ver%20LICENSE-lightgrey.svg)](LICENSE)

> **[Read in English](README.md) | Leer en Español**

Timer Keeper es un panel de After Effects que registra cuánto tiempo trabajas en cada proyecto. Sigue el proyecto que tienes abierto, guarda un total y un registro por día de cada uno, y muestra en un dashboard en qué se fue el tiempo.

Hasta la versión 3 se llamaba «AE TimerKeeper». La versión 4 la reconstruyó desde cero como Timer Keeper.

## Versión actual
**v4.3.0** - Presupuesto de tiempo por proyecto, el estado de la versión en el pie, iconos nuevos y la ayuda reescrita. Ver [CHANGELOG_ES.md](CHANGELOG_ES.md).

## Novedades en v4.3.0
- **Añadido:** presupuesto de tiempo por proyecto. Dale horas al proyecto abierto y una barra muestra lo que queda. Al agotarse, After Effects muestra un aviso aunque el panel esté oculto, y puede guardar el proyecto.
- **Añadido:** el pie muestra siempre la versión instalada y si está al día. La ayuda empieza con el mismo estado y un botón **Check now**.
- **Cambiado:** iconos Lucide, una ayuda más corta, listas vacías que dicen qué hacer, un resumen del Dashboard que cabe en paneles estrechos y textos secundarios más claros y legibles.
- **Corregido:** cerrar una notificación ya no cierra el diálogo de debajo, y el Total ya no se corta en paneles estrechos.

## Funciones

### Timer
- **Start** y **Pause** cronometran el proyecto abierto en After Effects. Un proyecto sin título no se registra hasta que lo guardas, y tampoco uno que After Effects está convirtiendo desde una versión anterior.
- Al abrir otro proyecto, el timer pausa el anterior. Sigue contando si el nuevo ya tiene tiempo, y espera a **Start** si no.
- **Presupuesto de tiempo:** bajo el nombre del proyecto, **Set time budget** le da al proyecto abierto un número de horas, ya sea para el proyecto entero (**Whole project**, el tiempo registrado cuenta) o para sumar a lo registrado (**Add to tracked**). Una barra muestra lo que queda. Al agotarse, After Effects muestra un aviso aunque el panel esté oculto detrás de otra pestaña, y el menú del panel puede además guardar el proyecto en ese momento.
- **Auto-pause when idle**, en el menú del panel: tras 5, 10, 15 o 30 minutos sin teclado ni ratón, el timer se pausa y descuenta ese tiempo. Se reanuda cuando vuelves al mismo proyecto. Viene desactivada.
- Las flechas junto al reloj cambian entre `HH:MM:SS` y una duración escrita.

### Proyectos
- Búsqueda por nombre. Doble clic en un proyecto, o Enter sobre él, para abrirlo en After Effects.
- Selecciona un proyecto para ponerlo a cero con **Reset** o borrarlo con el icono de la papelera. Las dos cosas piden pausar el timer, piden confirmación y no se pueden deshacer.
- El icono de actualizar pausa el timer y vuelve a cargar tus datos del disco.

### Dashboard
- **Total**, **Today** (empieza de nuevo a medianoche) y el número de proyectos.
- El tiempo por proyecto en una dona o en barras, de los 5 primeros o de todos. Haz clic en el cuadradito de un proyecto en la leyenda de la dona para darle un color.

### Actualizaciones y ayuda
- El pie muestra la versión instalada. Timer Keeper consulta GitHub Releases como máximo una vez al día, y la versión se convierte en un botón **Update vX.Y.Z** cuando hay una más nueva. Si esa consulta diaria no puede conectarse, el panel no muestra nada. Para comprobarlo al momento, haz clic en la versión, usa **Check now** en la ayuda o **Check for Updates** en el menú del panel; una comprobación manual sí te avisa si no pudo conectarse.
- El icono de ayuda abre el estado de la versión, una guía corta, un acceso a la carpeta de tus datos y la documentación en línea.
- **Refresh Timer Keeper**, en el menú del panel, recarga el panel.

## Instalación

### Para usuarios: instalación rápida (recomendada)
Cada [release](https://github.com/dony-aep/timer-keeper/releases/latest) incluye un `.zxp` firmado. No necesita modo debug ni claves de registro.

1. Descarga e instala el [ZXP/UXP Installer de aescripts + aeplugins](https://aescripts.com/learn/zxp-installer/), gratuito, para Windows y macOS.
2. Descarga `timer-keeper-vX.Y.Z.zxp` de la última release.
3. Cierra After Effects y abre el `.zxp` en el instalador: arrástralo a la ventana o usa **File > Open**.
4. Abre After Effects y ve a **Ventana > Extensiones > Timer Keeper**.

> Si el instalador dice que no encontró ninguna aplicación compatible y marca After Effects con «Action required», es porque el instalador de Adobe necesita la app de escritorio de Creative Cloud abierta y con la sesión iniciada. Puedes instalar sin ella: pulsa **Install Anyway**. Si eso falla, abre los ajustes del instalador (icono del engranaje), activa **Install for current user only** e instala de nuevo.

### Para usuarios: instalación manual (zip)
1. Localiza la carpeta de extensiones CEP de After Effects:
   - **Windows:** `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions` (o, por usuario: `%APPDATA%\Adobe\CEP\extensions`)
   - **macOS:** `/Library/Application Support/Adobe/CEP/extensions` (o, por usuario: `~/Library/Application Support/Adobe/CEP/extensions`)
2. Descomprime el zip de la release y copia en ese directorio la carpeta `com.donyaep.TimerKeeper` que viene dentro.
3. Inicia After Effects y abre la extensión desde **Ventana > Extensiones > Timer Keeper**.

> Si tenías instalada «AE TimerKeeper» (`com.dony.aetimerkeeper`), elimínala de ambas carpetas de extensiones CEP: la nueva extensión usa un ID distinto y se trata como una instalación separada. Tu tiempo registrado no se pierde: vive en `Documents/Adobe/TimerData/` y se migra automáticamente en la primera carga.

> Las builds de desarrollo sin firmar requieren activar el modo debug de CEP una vez. En Windows, haz doble clic en `Add Keys.reg`, que viene en el zip de la release, o ejecuta:
> ```
> reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
> ```
> En macOS, desde Terminal:
> ```
> defaults write com.adobe.CSXS.11 PlayerDebugMode 1 && killall cfprefsd
> ```

## Tus datos
Tu tiempo se guarda en `Documents/Adobe/TimerData/timerData.json`: cada 30 segundos mientras el timer cuenta, y cada vez que pausas, cambias de proyecto o cierras el panel. Cada guardado escribe antes un archivo temporal y conserva la versión anterior como `timerData.bak.json`, que el panel carga si el principal falta o está dañado. Los archivos de versiones anteriores se migran la primera vez que abres el panel, con una copia de respaldo escrita antes de la migración.

## Compatibilidad
| Requisito | Mínimo |
|---|---|
| After Effects | 2022 (22.0) |
| Runtime CEP | 11 (Chromium 88) |

> Probada en Windows 11 con After Effects 2026. Las versiones 4.x anteriores también se probaron en macOS 12 Monterey con After Effects 2022.

## Para desarrolladores
Requiere **Node.js 20.19+ o 22.12+** (requisito de Vite 8).

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo de Vite (vista previa en navegador; lee tu timerData.json real sin escribirlo)
npm run build      # chequeo de tipos + build de producción a dist/
npm run deploy     # build + copia a %APPDATA%\Adobe\CEP\extensions (instalación local)
npm run package    # build + zip de dist/ en releases/ para distribución
npm run sign       # build + .zxp firmado en releases/ (requiere ZXPSignCmd y un certificado)
```

Tras `npm run deploy`, recarga el panel con **Refresh Timer Keeper** en su menú. Reinicia After Effects si cambió `public/jsx/hostscript.jsx` o el manifest: recargar el panel no vuelve a cargar el script del host.

### Stack tecnológico
- UI en **React 19** + **TypeScript**, compilada con **Vite** (`build.target: chrome88`).
- **react-aria-components** para controles accesibles y navegables por teclado.
- **CSS Modules** + tokens de diseño (sin Tailwind), tema monocromático «de instrumento».
- Fuentes e iconos empaquetados localmente (Google Sans Flex + iconos Lucide como SVG en línea), así el panel funciona sin conexión.
- Lógica host en **ExtendScript** (`public/jsx/hostscript.jsx`, bajo el namespace `$.global.TimerKeeper`) conectada a la UI vía `CSInterface.evalScript`.

## Historial de cambios
Los cambios de cada versión están en [CHANGELOG_ES.md](CHANGELOG_ES.md).

## Soporte
Para ayuda o comentarios: [https://donyaep.vercel.app/](https://donyaep.vercel.app/)

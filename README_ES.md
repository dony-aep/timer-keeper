# Timer Keeper por dony.

[![English](https://img.shields.io/badge/Language-English-blue.svg)](README.md)
[![Español](https://img.shields.io/badge/Idioma-Español-red.svg)](README_ES.md)
[![Versión](https://img.shields.io/badge/versión-4.2.2-white.svg)](CHANGELOG_ES.md)
[![After Effects](https://img.shields.io/badge/After%20Effects-2022%2B-9999ff.svg)](#compatibilidad)
[![CEP](https://img.shields.io/badge/CEP-11-555.svg)](#compatibilidad)
[![Stack](https://img.shields.io/badge/React%2019%20·%20TypeScript%20·%20Vite-1e1e1e.svg)](#stack-tecnológico)
[![Licencia](https://img.shields.io/badge/licencia-ver%20LICENSE-lightgrey.svg)](LICENSE)

> **[Read in English](README.md) | Leer en Español**

## Descripción
Timer Keeper es una extensión para Adobe After Effects que rastrea el tiempo que dedicas a cada proyecto. Detecta qué proyecto está abierto, mantiene un registro de tiempo acumulado por proyecto (y por día), y te ofrece un dashboard monocromático para ver realmente en qué se fueron tus horas — sin cronómetro manual, sin hojas de cálculo.

Antes distribuida como "AE TimerKeeper", la extensión fue reconstruida desde cero como **Timer Keeper**.

## Versión Actual
**v4.2.2** - El texto y los iconos se ven bien con el panel instalado para todos los usuarios. Ver [CHANGELOG_ES.md](CHANGELOG_ES.md).

## Novedades en v4.2.2
- **Corregido:** instalado para todos los usuarios, en `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions` (donde lo puede poner el ZXP Installer de aescripts), el panel no cargaba ninguna de sus fuentes: el texto salía en serif y cada icono mostraba su nombre, como `play_arrow`.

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

> Si tenías instalada "AE TimerKeeper" (`com.dony.aetimerkeeper`), elimínala de ambas carpetas de extensiones CEP — la nueva extensión usa un ID distinto y se trata como una instalación separada. Tu tiempo registrado no se pierde: vive en `Documents/Adobe/TimerData/` y se migra automáticamente en la primera carga.

> Las builds de desarrollo sin firmar requieren activar el modo debug de CEP una vez. En Windows, haz doble clic en `Add Keys.reg`, que viene en el zip de la release, o ejecuta:
> ```
> reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
> ```
> En macOS, desde Terminal:
> ```
> defaults write com.adobe.CSXS.11 PlayerDebugMode 1 && killall cfprefsd
> ```

### Para desarrolladores (compilar desde el código fuente)
Requiere **Node.js 20.19+ o 22.12+** (requisito de Vite 8).

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo de Vite (vista previa en navegador; lee tu timerData.json real sin escribirlo)
npm run build      # chequeo de tipos + build de producción a dist/
npm run deploy     # build + copia a %APPDATA%\Adobe\CEP\extensions (instalación local)
npm run package    # build + zip de dist/ en releases/ para distribución
npm run sign       # build + .zxp firmado en releases/ (requiere ZXPSignCmd y un certificado)
```

Tras `npm run deploy`, reinicia After Effects para cargar el panel actualizado.

## Stack Tecnológico
- UI en **React 19** + **TypeScript**, compilada con **Vite** (`build.target: chrome88`).
- **react-aria-components** para controles accesibles y navegables por teclado.
- **CSS Modules** + tokens de diseño (sin Tailwind), tema monocromático "de instrumento".
- Fuentes e iconos empaquetados localmente (Google Sans Flex + iconos Lucide como SVG en línea) — offline, sin CDN.
- Lógica host en **ExtendScript** (`public/jsx/hostscript.jsx`, bajo el namespace `$.global.TimerKeeper`) conectada a la UI vía `CSInterface.evalScript`.

## Compatibilidad
| Requisito | Mínimo |
|---|---|
| After Effects | 2022 (22.0) |
| Runtime CEP | 11 (Chromium 88) |

> El piso se elevó a After Effects 22.0 para alinearse con el resto de la línea actual de extensiones y su stack de UI moderno.

> Probada en Windows 11 con After Effects 2026 y en macOS 12 Monterey con After Effects 2022.

## Características Principales
- **Seguimiento en tiempo real:** inicia/pausa el timer para el proyecto actual con un clic; el tiempo se guarda mientras corre (cada 30 s, y cada vez que pausas, cambias de proyecto o cierras el panel).
- **Detección automática de proyecto:** pausa el proyecto anterior y auto-inicia el recién abierto si ya tiene tiempo registrado; pausa preventiva para proyectos sin guardar o en conversión de versión.
- **Lista de proyectos:** búsqueda por nombre, doble clic para abrir un proyecto (e iniciar su cronometraje), eliminar un proyecto y sus datos, actualizar desde disco.
- **Reiniciar:** borra el tiempo acumulado del proyecto seleccionado (con confirmación).
- **Presupuesto de tiempo:** las horas que piensas dedicar a un proyecto, contadas contra su total. Una barra muestra lo que queda y, al agotarse, After Effects muestra un aviso (y puede guardar el proyecto) aunque el panel esté oculto.
- **Pausa automática por inactividad:** opcional y desactivada por defecto. Pausa el timer tras 5 a 30 minutos sin teclado ni ratón, descuenta ese tiempo y reanuda cuando vuelves al mismo proyecto.
- **Alternador de formato de tiempo:** cambia entre `HH:MM:SS` y un formato de duración descriptivo.
- **Dashboard:** tiempo total registrado, tiempo de hoy (real, por día calendario), número de proyectos, y una distribución en dona o en barras horizontales con alternador Top 5 / Todos. Cada proyecto puede tener su propio color.
- **Modal de ayuda:** guía de uso, atajo "Abrir Ubicación de Datos", y enlace de contacto/documentación.
- **Notificaciones toast** para advertencias (p. ej. "pausa antes de reiniciar") y confirmaciones.
- **Notificaciones de actualización:** consulta GitHub Releases (como máximo una vez al día). El pie muestra siempre la versión instalada y se convierte en un botón **Update vX.Y.Z** cuando hay una más nueva; hacer clic en la versión, en **Check now** dentro de la ayuda o en "Check for Updates" del menú flyout lo comprueba al momento. Totalmente silencioso sin conexión.
- **Menú flyout:** refrescar, buscar actualizaciones y abrir documentación, directamente desde el menú del panel.

## Uso
1. Abre Adobe After Effects.
2. Ve a **Ventana > Extensiones > Timer Keeper**.
3. **Pestaña Timer:**
   - Haz clic en **Start** para comenzar a rastrear el proyecto actualmente abierto, **Pause** para detenerlo.
   - Selecciona un proyecto en la lista y haz clic en **Reset** para borrar su tiempo, o **Delete** para eliminarlo (ambos requieren pausar el timer primero).
   - Usa el campo de búsqueda para filtrar la lista de proyectos; haz doble clic (o presiona Enter) en un proyecto para abrirlo en After Effects e iniciar su cronometraje.
   - Haz clic en el icono de intercambio junto al display de tiempo para alternar entre `HH:MM:SS` y un formato descriptivo.
   - Haz clic en **Set time budget** bajo el nombre del proyecto para darle al proyecto abierto un total de horas, ya sea para el proyecto entero (**Whole project**, el tiempo registrado cuenta) o para sumar horas a lo registrado (**Add to tracked**).
4. **Pestaña Dashboard:**
   - Revisa el tiempo total registrado, el tiempo de hoy, y el número de proyectos rastreados.
   - Alterna entre **Top 5** y **Todos** los proyectos en la vista de distribución.
   - Haz clic en el cuadradito de un proyecto en la leyenda de la dona para elegir su color, o en **Automatic** para volver al gris.
5. **Ayuda:** haz clic en el icono de ayuda en el pie para ver el estado de la versión, una guía de uso, acceso rápido a la carpeta de tu archivo de datos y la documentación en línea.
6. **Menú flyout:** abre el menú del panel (arriba a la derecha) para actualizar la lista de proyectos, activar **Auto-pause when idle**, elegir qué pasa **When the time budget runs out** o abrir la documentación en línea.

## Datos
Los datos del temporizador se guardan como JSON en `Documents/Adobe/TimerData/timerData.json`, escrito por el panel a través de un archivo temporal, conservando la versión anterior como `timerData.bak.json`. Los formatos antiguos de versiones anteriores se detectan y migran automáticamente la primera vez que abres la extensión, con una copia de respaldo escrita antes de la migración.

## Historial de Versiones
Para el historial detallado de versiones y registro de cambios, consulta [CHANGELOG_ES.md](CHANGELOG_ES.md).

## Soporte
Si necesitas ayuda o quieres proporcionar retroalimentación, puedes contactarme aquí:
[https://donyaep.vercel.app/](https://donyaep.vercel.app/)

¡Disfruta la extensión y mantente al tanto del tiempo de tus proyectos!

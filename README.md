# uvoluntapp-mobile

App móvil de Uvoluntapp (React Native CLI + TypeScript, sin Expo; Android primero).
Reglas del repositorio: ver `AGENTS.md`.

## Comandos
| Comando | Uso |
| --- | --- |
| `npm run android` | Compila y ejecuta en dispositivo/emulador |
| `npm run lint` · `npm run typecheck` · `npm test` | Verificaciones (también en pre-commit/CI) |
| `npm run gen:api` | Copia `contracts/openapi.yaml` del backend y regenera `src/shared/api/generated` (no editar a mano) |
| `npm run android:release` | APK release → `android/app/build/outputs/apk/release/` |

## APK de prueba firmado
Define (variables de entorno o `~/.gradle/gradle.properties`, nunca en el repo):
`UVOLUNTAPP_STORE_FILE`, `UVOLUNTAPP_STORE_PASSWORD`, `UVOLUNTAPP_KEY_ALIAS`, `UVOLUNTAPP_KEY_PASSWORD`.
Sin ellas, release se firma con el keystore debug (solo desarrollo).
Verificar: `apksigner verify --print-certs app-release.apk`.

## Estructura
`src/app` (navegación, providers) · `src/ui` (tokens y componentes) · `src/shared` (cliente HTTP, sesión, almacenamiento seguro) · `src/features/<módulo>`.

## Sesión y conectividad
- Tokens en Android Keystore (`react-native-keychain`), nunca en texto plano; `allowBackup=false`.
- Renovación automática (previa al vencimiento y ante 401, una sola en vuelo). Refresh rechazado ⇒ sesión borrada y vuelta a inicio de sesión. Fallo de red durante refresh ⇒ se conserva la sesión.
- Sin conexión: `OfflineError` ("la operación no se realizó"); no hay colas ni reintentos diferidos.
- Errores del servidor / versión incompatible: mensajes genéricos en `src/shared/api/errors.ts`, sin detalles técnicos.

## Pruebas, hooks y pipelines

- Pruebas de componentes por módulo: `npm test` (todas) o `npm run test:module -- M1` (también `M2` y `Core`).
- Hooks de Git: pre-commit corre ESLint, Prettier y la comprobación de tipos; commit-msg exige `tipo(PUCB-n): descripción`; pre-push corre typecheck y pruebas.
- CI (`.github/workflows/ci.yml`) en pull requests hacia `develop` y `main`: setup, lint, build (bundle de Android), audit, test-unit, contract (cliente generado frente al contrato vigente de la API) y ci-gate.
- CD (`.github/workflows/cd.yml`): al fusionar en `develop` publica un APK de prueba como artefacto; con una etiqueta `v*` compila el AAB firmado con el keystore de los secretos (`UVOLUNTAPP_KEYSTORE_BASE64`, `UVOLUNTAPP_STORE_PASSWORD`, `UVOLUNTAPP_KEY_ALIAS`, `UVOLUNTAPP_KEY_PASSWORD`) y crea la versión en GitHub.

## Compilar en un teléfono por USB

Java 17 se gestiona con asdf (`.tool-versions`). La configuración va en `.env` (copia de `.env.example`, no se versiona): `API_BASE_URL` y `GOOGLE_WEB_CLIENT_ID`. La API local corre en Docker Compose desde `uvoluntapp-backend`.

Con el teléfono conectado y la depuración USB autorizada:

```bash
adb reverse tcp:5207 tcp:5207   # la app llega a la API local en localhost:5207
adb reverse tcp:8081 tcp:8081   # Metro, para el APK de depuración
npm start                       # en otra terminal: npm run android
```

Por wifi, en lugar de `adb reverse` pon en `API_BASE_URL` la IP del equipo en la red local (por ejemplo `http://192.168.1.50:5207/api/v1`). Después de cambiar `.env`, reinicia Metro con `npm start -- --reset-cache`.

En la CD, el APK toma `API_BASE_URL` y `GOOGLE_WEB_CLIENT_ID` de las variables del repositorio (Settings → Variables).

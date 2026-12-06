# Instalación de FALCÓN revisado

Guía para PowerShell con Git, Node 24, npm 11 y Expo SDK 57. Verifique con `node --version` y `npm --version`. El repositorio nuevo y el anterior son copias independientes. No comparta `.env`, contraseñas, JWT ni URLs de conexión con credenciales.

## 1. Primera instalación

Desde la carpeta donde quiera guardar el proyecto:

```powershell
git clone https://github.com/Tackless/falcon-app-revisado.git
Set-Location falcon-app-revisado
git status --short --branch
git log -1 --oneline
Set-Location frontend
npm ci
```

En instalaciones posteriores abra `falcon-app-revisado\frontend`; no repita `npm ci` salvo que cambie el lockfile o falten dependencias. Antes de actualizar código, revise `git status` y preserve sus cambios. No haga pull entre repositorios distintos.

## 2. Expo con API HTTPS de Render

Confirme con el responsable que el servicio y su base son compatibles con el código revisado, incluyendo 006. El estado de Render y la aplicación de 006 no se verificaron en esta auditoría. La URL siguiente es pública, no una credencial. Desde `frontend`:

```powershell
$env:EXPO_PUBLIC_API_URL = 'https://falcon-api-demo.onrender.com'
npx expo start --web --clear
```

Para Android o iOS detenga ese proceso con `Ctrl+C` y, desde `frontend`, ejecute:

```powershell
$env:EXPO_PUBLIC_API_URL = 'https://falcon-api-demo.onrender.com'
npx expo start --clear
```

Escanee el QR con Expo Go compatible con SDK 57; la PC y el teléfono deben poder alcanzar Metro. La API es independiente del servidor Expo. En Web se requiere conexión y CORS autorizado; la sesión se mantiene en memoria. La validación física de esta versión permanece pendiente. Render puede tardar al despertar. Para comprobar salud sin credenciales:

```powershell
curl.exe -i https://falcon-api-demo.onrender.com/health
curl.exe -i https://falcon-api-demo.onrender.com/health/db
```

## 3. Docker con PostgreSQL aislado

Desde la raíz y con Docker Desktop operativo, establezca secretos únicamente en la sesión. Una contraseña estable es necesaria para volver a usar el volumen. La API no ejecuta migraciones o seed al arrancar.

```powershell
function Read-FalconSecret([string]$prompt) {
  $secure = Read-Host $prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
$env:FALCON_DOCKER_DB_PASSWORD = Read-FalconSecret 'Contraseña PostgreSQL Docker'
$env:FALCON_DOCKER_JWT_SECRET = Read-FalconSecret 'JWT_SECRET de al menos 64 caracteres'
docker compose config --quiet
docker compose up -d --build
docker compose ps
curl.exe -i http://127.0.0.1:3000/health
docker compose logs --tail 100 api
```

Para detener sin borrar el volumen: `docker compose stop`. El esquema debe prepararse de forma explícita sólo en un destino sintético autorizado; consulte [demo y Docker](../README_DEMO_FALCON.md). No ejecute migraciones ni seed sobre bases compartidas. El ejemplo de Render utiliza el Dockerfile, no Compose.

## 4. API Docker con PostgreSQL local existente

Esta alternativa conecta mediante `host.docker.internal:5432` a `falcon_db`; la accesibilidad depende de la configuración local. No cambie firewall, `pg_hba.conf` ni la escucha de PostgreSQL sin autorización. Desde la raíz y tras definir la función `Read-FalconSecret` del paso anterior en la misma consola:

```powershell
$env:FALCON_DOCKER_DB_PASSWORD = 'no-utilizada-en-este-modo'
$env:FALCON_DOCKER_JWT_SECRET = Read-FalconSecret 'JWT_SECRET de al menos 64 caracteres'
$env:FALCON_LOCAL_DB_PASSWORD = Read-FalconSecret 'Contraseña PostgreSQL local'
$env:FALCON_LOCAL_DB_USER = 'postgres'
docker compose -f compose.yaml -f compose.local-postgres.yaml config --quiet
docker compose -f compose.yaml -f compose.local-postgres.yaml up -d --no-deps api
docker compose -f compose.yaml -f compose.local-postgres.yaml ps
curl.exe -i http://127.0.0.1:3000/health
curl.exe -i http://127.0.0.1:3000/health/db
docker compose -f compose.yaml -f compose.local-postgres.yaml logs --tail 100 api
```

No se aplican migraciones ni seed automáticamente. Para detener sólo la API: `docker compose -f compose.yaml -f compose.local-postgres.yaml stop api`. No use `down -v`.

## 5. Pruebas automatizadas

Desde la raíz, en PowerShell:

```powershell
Set-Location backend
npm ci
npm run typecheck
npm run lint
npm run build
npm test
Set-Location ..\frontend
npm ci
npm run typecheck
npm run lint
npm test
```

No habilite las pruebas de PostgreSQL real sin una base temporal autorizada. Los tests omitidos no son aprobados. Consulte la [auditoría](AUDITORIA_REPOSITORIO_REVISADO.md) y el [plan de usuario](PLAN_PRUEBAS_USUARIO_REVISADO.md).

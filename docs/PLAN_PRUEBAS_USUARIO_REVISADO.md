# Plan de pruebas de usuario: repositorio revisado

Preparado para `a2129dd`; **no ejecutado**. Antes de escribir reportes, categorías o noticias, acuerde una base sintética aislada y autorización. No realice escrituras en Render compartido por el solo hecho de seguir este plan. No anote contraseñas ni tokens.

| Actor sintético | Rol de ejemplo | Alcance |
| --- | --- | --- |
| TI001 | administrador | Dashboard, gestión de colaboradores y bandeja de reportes/PDF. |
| TI002 | colaborador | Perfil, directorio, noticias y reportes propios. |
| TI006 | auditor, etiqueta Administrador Técnico (TI) | Panel técnico de categorías y bitácora filtrada; debe recibir 403 en funciones administrativas de reportes. |
| TI005 | editor_noticias | Consulta y gestión editorial de noticias. |

Las cuentas, roles y contraseñas reales de cada entorno deben confirmarse con su responsable.

## Android mediante Expo Go

1. En un entorno de prueba autorizado, inicie sesión con cada perfil y verifique Inicio, perfil, directorio y Noticias; registre también logout y sesión vencida.
2. Con TI002 cree un reporte sintético, conserve el folio, consulte sus casos y compruebe que no pueda acceder a otro usuario. Con TI001 confirme bandeja, actualización y PDF autenticado.
3. Con TI006 consulte el panel técnico y pruebe categorías sintéticas y respuestas 403 de bandeja, dashboard y PDF. Verifique que TI001 pueda listar categorías, pero no crearlas o modificarlas salvo que posea también `auditor`.
4. Con TI005 compruebe publicación, edición y baja de noticias ficticias. Reinicie la app, revise la sesión y datos persistidos; corte y recupere conexión, observando sólo operaciones offline admitidas y bajas sincronizadas.

## Web

Repita login/logout, perfil, directorio, lectura de noticias, reportes, gestión por roles, panel técnico y PDF en un navegador. Compruebe los rechazos HTTP 403 en backend. Web funciona en línea y mantiene la sesión en memoria: al recargar debe volver a autenticarse. No atribuya a Web la cola SQLite nativa.

## Registro de evidencia

Para cada escenario anote plataforma, fecha, versión exacta, entorno, rol, pasos, resultado esperado y observado, y captura sin credenciales ni datos privados. Marque `PASS`, `FAIL` o `PENDING`; registre el error y la limitación de red o dispositivo cuando corresponda. Las 38 comprobaciones manuales anunciadas no se consideran aprobadas sin evidencia individual.

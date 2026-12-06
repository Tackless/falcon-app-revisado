# Auditoría del repositorio revisado

Esta revisión corresponde a `Tackless/falcon-app-revisado`, `main` en `a2129dd1e1c1b584a9d98ac5715797280342aa78`. Se comparó el contenido rastreado con la copia anterior en `c399e48685af092c088397d73c632e1ba745d7ec`; ese commit no está disponible en el historial del clon nuevo, por lo que la comparación no demuestra ascendencia entre repositorios.

## Alcance y hallazgos

En la comparación de archivos rastreados no se identificaron archivos de backend o frontend eliminados: backend tiene 42 iguales, 23 cambiados y tres nuevos; frontend, 48 iguales, 33 cambiados y 18 nuevos. Los números dependen de ambas copias comparadas y no garantizan equivalencia funcional.

| Área | Estado observado | Límites |
| --- | --- | --- |
| Autenticación, directorio, perfiles y sesiones | Código conservado y modificado; login e interfaz rediseñados | Prueba física y compatibilidad con despliegue compartido pendientes. Web mantiene sesión en memoria y la pierde al recargar. |
| Noticias y sincronización | Código para lectura, edición autorizada, baja y `removedNewsIds`; SQLite y outbox nativos | Persistencia, reconexión y prueba A/B/C físicas pendientes. Web usa memoria y requiere conexión. |
| Reportes, folios y PDF | Existen rutas identificadas, seguimiento por titular y PDF autenticado | No se verificaron datos ni contraseñas de Render. La política empresarial y los flujos de escalamiento requieren decisión. |
| Dashboard y plazo | Dashboard agregado y cálculo provisional de 72 horas hábiles | No se acredita un SLA. No hay fecha verificable de primera respuesta ni calendario empresarial aprobado; el cálculo recorre días de manera síncrona. |
| Catálogos técnicos | Nuevas rutas y pantalla técnica; migración 006 | La migración cambia la etiqueta visible del rol `auditor`; no crea otro rol. La aplicación en Render es desconocida. |
| Docker y Render | Dockerfile, Compose y blueprint presentes | El blueprint usa `DB_SSL_MODE=disable` para la conexión interna; no se presenta como TLS verificado. Rama, despliegue y versión de la base remota requieren confirmación. |

## Actores y autorización

El seed sintético relaciona TI001 con `administrador`, TI002 con `colaborador`, TI005 con `editor_noticias` y TI006 con `auditor`. Son datos de ejemplo, no prueba de cuentas en Render. Además existen los códigos históricos `capital_humano`, `responsable_quejas` y `director`; los tres actores de la presentación no reemplazan los siete códigos físicos. Un puesto o área de TI no confiere permisos automáticamente.

`GET /admin/complaint-categories` acepta `auditor` o `administrador`; `POST` y `PATCH` requieren `auditor`. El dashboard y la bandeja/PDF de administración requieren `administrador`. La bitácora técnica para `auditor` tiene un alcance filtrado; mantener la separación y probar HTTP 403 con sesiones vigentes. La reutilización de `auditor` para gestionar categorías amplía su función histórica y requiere aprobación funcional del equipo.

## Documentos académicos

Se inspeccionó el texto disponible de los dos Word y las 13 diapositivas suministradas, sin editarlos. Coinciden en identificar TI006 con `auditor` y gestión de categorías; ello describe fixtures, no verifica cuentas desplegadas. La presentación menciona atención en 72 horas y un registro inmutable de transiciones: el indicador en código es provisional y no registra una primera respuesta verificable; no se acreditó un historial completo e inmutable de actuaciones. Son fuentes de requisitos y presentación, no evidencia automática de pruebas o de despliegue. Las cantidades de 91 pruebas automáticas y 38 manuales deben contrastarse con resultados ejecutados y registros manuales; no se consideran aprobadas por aparecer en un documento.

## Pendientes de validación

- Ejecutar PostgreSQL sólo en una base temporal expresamente autorizada; sin ella, registrar las integraciones como omitidas.
- Confirmar con el responsable la rama activa de Render, configuración, migración 006 y compatibilidad de clientes antes de desplegar.
- Realizar las pruebas Android y Web del [plan de usuario](PLAN_PRUEBAS_USUARIO_REVISADO.md), sin escribir en datos compartidos sin autorización.
- Revisar el archivo `frontend/AGENTS.md`: describe Expo Router, pero el frontend observado usa `App.tsx` y navegación propia. Esta diferencia es documental; no implica que se haya migrado el enrutamiento.
- Revisar la exposición y conservación del contenido de auditoría y el rendimiento del cálculo de horas antes de uso empresarial.

La evidencia y atribuciones históricas del equipo se conservan en [integración](../README_INTEGRACION_FALCON.md). No se modificaron Word, PowerPoint, bases ni servicios para esta revisión.

## Resultados de esta revisión

- Backend: typecheck, lint y build aprobados; 59 pruebas aprobadas, 0 fallidas y 7 omitidas. Las siete omisiones incluyen integraciones PostgreSQL reales y no son PASS.
- Frontend: 91 pruebas aprobadas, 0 fallidas y 0 omitidas. Typecheck y lint aprobados.
- `docker compose config --quiet` pasó para ambas modalidades con valores ficticios, sin iniciar contenedores ni conectarse a bases.
- Las migraciones 001–005 tienen el mismo texto que en la copia anterior, normalizando finales de línea; 006 está añadida. El ejecutor registra nombres, no checksums. No se ejecutó ninguna migración.
- `npm ci` terminó en ambos proyectos; npm avisó de scripts de instalación pendientes de autorización. No se aprobaron scripts ni se cambiaron dependencias.

## Seguimiento incremental de Emiliano

Las referencias remotas consultadas mantienen `main` de Tackless en `a2129dd`. El repositorio anterior avanzó con `354bea284ffa7a8f14ba236086d1660e3ea3b72c` (gráfica por área) y `47c4a5a9a5341854de809ea078419fd7054ac7fd` (catálogos y rol técnico), integrados en `7ed0f69aa884acb2d0f4e0eb3b0259beb70547a7`; en Tackless están presentes con adaptaciones de interfaz. `feature/noticias-frontend-oficial` avanzó a `8d73cceb8c22927fc157c77afc58c1b9bac36595` mediante merge de PR #8, cuyo commit funcional `bcae9b4` ya se auditó. La solución de descarga por ticket público de esa fuente está superada por el PDF autenticado. El detalle de archivos y trazabilidad figura en [integración](../README_INTEGRACION_FALCON.md#integración-de-contribuciones-recientes-de-emiliano).

Validación puntual: backend 5 PASS / 0 FAIL y frontend 6 PASS / 0 FAIL con dobles de prueba; no sustituye PostgreSQL real ni pruebas físicas. El campo `byArea.active` no incluye `RESOLVED`, aunque la agrupación visual de estados presenta `RESOLVED` dentro de «En revisión»; confirmar la semántica antes de usar ambas cifras como equivalentes.

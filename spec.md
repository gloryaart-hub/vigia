# Vigía · spec técnica

Documento para Claude Code o un desarrollador: qué hace Vigía y qué hay que programar.

**Fuentes de verdad complementarias**
- `design.md`: reglas visuales, componentes y accesibilidad. Aquí no se repiten.
- `tokens.css`: tokens de diseño. Los componentes solo usan tokens de la capa Mapped (`--surface-*`, `--text-*`, `--icon-*`, `--border-*`), nunca hex ni primitivas.

**Convenciones.** Identificadores de código, campos y componentes en inglés. Textos de interfaz en español (es-ES), en lenguaje llano. Cada decisión lleva su estado: **Decidido** (acordado), **Propuesta** (recomendación a validar) o **Hipótesis** (supuesto sin datos que lo respalden).

---

## 1. Qué es Vigía

Vigía es un panel que vigila, desde fuera, los dominios y webs de los clientes de una agencia de marketing: si cada web responde, si su certificado SSL se renueva, cuándo caduca cada dominio, y si las redirecciones y landings siguen funcionando. Avisa por los canales que se configuren y, cuando algo falla, propone un diagnóstico rápido en lenguaje llano.

**Usuarios** (Hipótesis, apoyada en la experiencia de la autora):
- **Gestor de cuentas** (no técnico): recibe avisos, sabe qué cliente afecta y asigna.
- **Técnico o webmaster**: abre la ficha para renovar o diagnosticar.

**Lo que lo distingue** (Decidido). Avisar de caídas, SSL y dominio ya lo hacen otras herramientas. Lo propio de Vigía es:
1. Un modelo **Cliente → dominios con rol** (principal, redirección, landing, subdominio, defensivo), con dependencias entre ellos.
2. Una **ficha de renovación**: qué certificado usa cada web, dónde está el dominio y los DNS, quién renueva y dónde.
3. Un **diagnóstico con evidencias**, honesto sobre sus límites.
4. Avisos de certificado según la **vida del certificado**, no con plazos fijos.

## 2. Alcance

**Dentro** (Decidido)
- Avisos de caídas, caducidad de certificados y de dominios, redirecciones rotas.
- Clientes con varios dominios y roles.
- Ficha de renovación y responsables.
- Alertas configurables por canal.
- Diagnóstico de caídas con IA.
- Importación de dominios y onboarding.

**Fuera, por ahora** (Decidido)
- Línea de tiempo de cambios, agrupar por servidor, resumen semanal.
- Conexión de lectura con Cloudflare u otros proveedores.
- Acceso al servidor (SSH, plugins), rendimiento tipo PageSpeed, informes para clientes.
- Facturación y planes.
- Tema claro (ver `design.md`, sección 16).

**Dos niveles de entrega**

| Nivel | Qué es | Para qué |
|---|---|---|
| **A · Demo funcional** | Front en HTML, Tailwind y JavaScript con datos de ejemplo en JSON, desplegable como sitio estático | Portfolio. Es la prioridad |
| **B · Backend real mínimo** | Servicio que ejecuta las comprobaciones de verdad y envía avisos | Solo si sobra tiempo. Todo lo de la sección 4 a 6 es el contrato que debe cumplir |

La demo debe indicar en pantalla que usa **datos de ejemplo**.

## 3. Modelo de dominio

| Entidad | Campos principales |
|---|---|
| `Workspace` | `id`, `name`, `createdAt` |
| `User` | `id`, `workspaceId`, `name`, `email`, `role` (`admin` \| `member`) |
| `Client` | `id`, `workspaceId`, `name`, `notes` |
| `Domain` | `id`, `clientId`, `hostname`, `role`, `parentDomainId?`, `expectedRedirectTo?`, `renewalOwner` (`agency` \| `client` \| `third_party`), `registrar`, `dnsProvider`, `renewalMode` (`auto` \| `manual` \| `unknown`), `renewalNotes`, `responsibleUserId?`, `substituteUserId?`, `monitoringEnabled` |
| `CheckResult` | `id`, `domainId`, `type`, `at`, `ok`, `status`, `durationMs`, `details` (JSON) |
| `CertificateSnapshot` | `domainId`, `at`, `issuer`, `notBefore`, `notAfter`, `subjectAltNames[]`, `isEdge` |
| `RegistrationSnapshot` | `domainId`, `at`, `expiresAt?`, `registrar?`, `source` (`rdap` \| `manual` \| `unknown`) |
| `DnsSnapshot` | `domainId`, `at`, `ns[]`, `a[]`, `aaaa[]`, `cname?`, `mx[]` |
| `Incident` | `id`, `domainIds[]`, `kind`, `state` (`open` \| `resolved`), `startedAt`, `resolvedAt?`, `diagnosisId?` |
| `Diagnosis` | `id`, `incidentId`, ver sección 6 |
| `Channel` | `id`, `type` (`email` \| `slack` \| `webhook`), `target`, `verifiedAt?` |
| `AlertRule` | ver sección 5 |
| `NotificationLog` | `id`, `ruleId`, `channelId`, `incidentId?`, `sentAt`, `status` |

Los campos `registrar` y `dnsProvider` guardan `{ value, source: 'inferred' | 'declared' }`: lo inferido se puede corregir a mano y lo declarado nunca se sobrescribe.

### Roles de dominio (Decidido)

| `role` | Ejemplo | Qué se comprueba |
|---|---|---|
| `primary` | cliente.es | Disponibilidad, certificado, dominio, DNS |
| `redirect` | cliente.com → cliente.es | Que redirige al destino esperado (`expectedRedirectTo`), certificado, dominio |
| `landing` | promo-cliente.com | Disponibilidad, certificado, dominio |
| `subdomain` | promo.cliente.es | Disponibilidad, certificado, DNS propio. El **registro depende del dominio registrable** (`parentDomainId`) |
| `defensive` | nombrefuerte.com | **Solo** caducidad del dominio. Sin comprobar disponibilidad |

**Dependencias** (Decidido): si caduca o falla el registro de un dominio registrable, se marcan como afectados sus subdominios y las redirecciones que apunten a él. La interfaz lo muestra ("1 dominio caduca y afecta a 4 webs").

## 4. Motor de comprobaciones

### 4.1 Tipos de comprobación

| Tipo | Qué hace | Frecuencia por defecto (Propuesta) |
|---|---|---|
| `http` | Petición GET a `https://hostname/` con tiempo máximo de 10 s. Registra código, tiempo y cabeceras relevantes (`server`, `cf-ray`) | Cada 5 min |
| `redirect` | Sigue la cadena de redirecciones sin seguirlas automáticamente, hasta 5 saltos. Registra cada salto y su código. Compara el destino final con `expectedRedirectTo` | Cada 15 min |
| `tls` | Conexión TLS con SNI, lee el certificado (emisor, `notBefore`, `notAfter`, SAN) | Cada 6 h |
| `registration` | Consulta RDAP del dominio registrable; si el TLD no lo admite, `unknown` con fecha manual opcional | Cada 24 h |
| `dns` | Resuelve NS, A, AAAA, CNAME y MX | Cada 6 h |

**Implementación sugerida (Propuesta).** Node con `node:tls` para leer el certificado (un entorno sin sockets TLS no sirve). El servicio RDAP correcto de cada TLD se obtiene del fichero de bootstrap de la IANA. El dominio registrable se calcula con la Public Suffix List (`tldts` o `psl`).

### 4.2 Estados

Cada comprobación produce un estado. Los estados de la interfaz son siete (Decidido):

| Estado | Significado | Indicador (`StatusIndicator`) |
|---|---|---|
| `operational` | Todo bien | Success |
| `verifying` | Un fallo reciente, pendiente de confirmar | Information |
| `down_confirmed` | Caída confirmada tras reintentos | Error, con pulso |
| `degraded` | Lenta o con aviso (ver abajo) | Warning |
| `unknown` | No se puede evaluar (por ejemplo TLD sin RDAP) | Neutral |
| `paused` | Pausada a mano | Neutral |
| `not_applicable` | La comprobación no aplica (por ejemplo subdominio de una plataforma) | Neutral |

La etiqueta es **obligatoria** en todo indicador (`design.md`, 14.3). Los tres estados neutros se distinguen por su texto.

**Transiciones de disponibilidad** (Propuesta, parámetros configurables)
- `operational` → `verifying` en el primer fallo.
- `verifying` → `down_confirmed` tras `confirmFailures` fallos seguidos (por defecto 3), reintentando cada `retryIntervalSeconds` (por defecto 60). Un éxito vuelve a `operational`.
- `down_confirmed` → `operational` tras `recoverSuccesses` éxitos seguidos (por defecto 2).
- `degraded` por tiempo de respuesta mayor que `slowThresholdMs` (por defecto 3000) en 3 comprobaciones seguidas, o por cualquier aviso abierto (ver 4.3 a 4.5).

**Solo las transiciones confirmadas generan avisos.** Esto resuelve el problema de las microcaídas: un fallo aislado nunca avisa.

**Estado global de una web:** el peor entre sus comprobaciones aplicables, con este orden: `down_confirmed` > `degraded` > `verifying` > `unknown` > `operational`. `paused` y `not_applicable` no cuentan.

**Subdominios de plataformas** (Decidido): si el sufijo del hostname está en la sección privada de la Public Suffix List (`netlify.app`, `vercel.app`, `github.io`...), las comprobaciones `registration` y `dns` pasan a `not_applicable`, porque el usuario no controla ese registro. Sin esto, la ficha mostraría rojo por un dominio que no es suyo.

### 4.3 Certificado: avisos según la vida del certificado (Propuesta)

Motivo: los certificados se acortan (200 días desde marzo de 2026, 100 en 2027, 47 en 2029; Let's Encrypt pasa a 64 días por defecto en febrero de 2027). Un aviso fijo a 30 días deja de tener sentido.

Con `renewalMode = auto`:
- `lifetime = notAfter - notBefore`
- `expectedRenewalAt = notBefore + lifetime × 2/3`
- `degraded` ("renovación atrasada") si `now > expectedRenewalAt + lifetime × 0.10`
- Crítico si `daysLeft < max(3, lifetime × 0.10)`

Ejemplos de lo que producen estas fórmulas: con 90 días, atrasada a partir del día 69 (quedan 21); con 47 días, a partir del día 36 (quedan 11).

Con `renewalMode = manual` o `unknown`: plazos fijos 30, 14, 7 y 1 días antes de caducar (configurables).

`renewalMode` se **infiere** del emisor (por ejemplo Let's Encrypt, Google Trust Services o certificados de Cloudflare se tratan como `auto`) y se puede corregir a mano. Los porcentajes de arriba son una propuesta a validar.

**Detrás de Cloudflare** solo se ve el certificado del borde (`isEdge: true`). El de origen no es visible: la ficha debe decirlo y mostrar "origen oculto".

### 4.4 Dominio

- Aviso a 60, 30, 14, 7 y 1 días de la caducidad (configurable).
- Si RDAP no está disponible para el TLD: `unknown`, con enlace a "añadir fecha a mano" (`source: manual`).
- Comprobar antes de prometerlo qué TLD concretos admiten RDAP (en especial `.es`): Hipótesis abierta.

### 4.5 Redirecciones

Para `role = redirect`, `degraded` o error si: la cadena no termina en `expectedRedirectTo`, el destino responde con error, hay un bucle, o se usa 302 donde se esperaba 301 (aviso, no error).

### 4.6 Inferencias para la ficha de renovación (Propuesta)

| Dato | Cómo se infiere |
|---|---|
| `dnsProvider` | Sufijo de los NS (por ejemplo `*.ns.cloudflare.com` → Cloudflare). Tabla ampliable |
| Proveedor de correo | Registros MX (Google Workspace, Microsoft 365...) |
| Detrás de CDN | Cabecera `cf-ray` o IP dentro de los rangos publicados por Cloudflare |
| Registrador | RDAP |
| `renewalMode` | Emisor del certificado (ver 4.3) |

Con estos datos se genera el bloque **"Dónde se renueva"**: texto con plantillas, por ejemplo "El certificado lo renueva Cloudflare. Si falla, revisa SSL/TLS y la validación DNS en Cloudflare, no en el servidor". Son heurísticas, y la interfaz debe permitir corregirlas.

### 4.7 Seguridad (Decidido, obligatoria en el nivel B)

Como el servicio hace peticiones a dominios que escribe el usuario, hay que impedir el abuso:
- Resolver el nombre y **rechazar IP privadas, locales y de enlace** (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, 169.254.0.0/16, ::1, fc00::/7). Repetir la comprobación en **cada salto** de redirección.
- Solo puertos 80 y 443. Máximo 5 redirecciones, tiempo máximo y tamaño máximo de respuesta.
- Límite de dominios por espacio de trabajo y límite de peticiones. Cuenta con email verificado.
- Nunca guardar credenciales ni enviar al modelo de IA nada más que los datos de la comprobación.

## 5. Alertas

**Canales** (Decidido): email, Slack (webhook entrante) y webhook genérico. Cada canal tiene botón **"Enviar aviso de prueba"** y no se considera verificado hasta que se envía.

**`AlertRule`**: `id`, `name`, `events[]`, `scope` (`workspace` \| `client` \| `domain` \| `role`), `scopeId?`, `recipients[]` (usuario, `responsible` o `substitute`), `channelIds[]`, `quietHours?` (con excepción de críticos), `groupingWindowMinutes`, `reminderEveryMinutes?`.

**Eventos**: `down_confirmed`, `recovered`, `certificate_renewal_overdue`, `certificate_expiring`, `domain_expiring`, `redirect_broken`.

**Comportamiento** (Decidido)
- Un único aviso por incidencia, más recordatorios opcionales y un aviso de recuperación.
- Avisos agrupados dentro de `groupingWindowMinutes`: si cae un servidor con 12 webs, un mensaje y no doce.
- Si el responsable no existe o está sin canal verificado, se avisa al sustituto; si tampoco, al administrador.
- La pantalla de reglas muestra una **vista previa**: "Con esta regla habrías recibido N avisos esta semana" (en la demo, con datos de ejemplo).

## 6. Diagnóstico con IA

**Entrada**: solo datos de las comprobaciones (códigos HTTP, tiempos, cadena de redirecciones, DNS, certificado, cabeceras, historial reciente de estados). **Salida** (JSON validado):

```json
{
  "summary": "Texto llano de 1 o 2 frases",
  "probableCause": "dns_not_resolving | certificate_expired | certificate_mismatch | origin_error_5xx | timeout | cdn_cannot_reach_origin | redirect_loop | unknown",
  "confidence": "low | medium | high",
  "evidence": [{ "signal": "string", "value": "string" }],
  "suggestedChecks": ["string"],
  "limitations": "Texto fijo: solo veo lo que se ve desde fuera, no el servidor"
}
```

**Reglas (Propuesta)**
- Primero reglas deterministas generan las causas candidatas; el modelo solo redacta el resumen y ordena los pasos. Si el modelo falla, se muestran las reglas.
- Cada afirmación debe apoyarse en una `evidence` presente. Sin evidencia, `unknown`.
- `confidence` no pasa de `medium` si solo hay señales externas. Nunca se afirma una causa de servidor.

| Señal externa | Causa probable | Qué comprobar |
|---|---|---|
| El dominio no resuelve | Dominio caducado o servidores de nombres mal | Registrador y fecha de caducidad |
| Certificado caducado o que no coincide | Renovación fallida | Dónde se emite el certificado |
| Error 5xx | Fallo de la aplicación o del servidor | Registros del servidor |
| Tiempo de espera agotado | Servidor saturado o cortafuegos | Carga y bloqueos |
| Error 52x con Cloudflare (hasta donde sé) | Cloudflare no llega al origen | Estado del servidor de origen |

**Requisitos de interfaz.** Mostrar causa, nivel de confianza, las señales usadas y qué comprobar. Incluir siempre "Esto es lo que veo desde fuera: no tengo acceso a tu servidor". Botón para volver a diagnosticar. Estado de carga con `Skeleton` y estado de error propio.

En el nivel A, los diagnósticos son textos preparados sobre incidencias de ejemplo, y la interfaz lo indica.

## 7. Pantallas

Mapa:
```
Onboarding: 1 Importar → 2 Agrupar por cliente → 3 Canal de avisos → 4 Primer resultado
App:
  ├─ Dashboard
  ├─ Cliente
  │    └─ Ficha de dominio
  │         └─ Incidencia (con diagnóstico)
  └─ Alertas (canales y reglas)
```

Prioridad de diseño y código: **Dashboard**, después Ficha de dominio, Onboarding, Incidencia, Cliente y Alertas.

### 7.1 Dashboard (pantalla principal)

Objetivo: ver de un vistazo si hay caídas o renovaciones próximas.

- **Cabecera**: buscador, botón principal "Añadir web" (abre `Modal` o `Drawer`), menú de usuario.
- **Widget de estado** (protagonista): un compuesto nuevo `StatusHero` (Propuesta; construirlo con `Card` + `StatusIndicator` + `MetricCard` y añadirlo a `design.md`). Muestra el estado global ("Todo en orden" o "3 webs necesitan atención") y el momento de la última comprobación.
- **Tres `MetricCard`**: caídas confirmadas, renovaciones en 30 días, webs vigiladas. El color de la variación depende de `Intent`, no de la dirección.
- **Requiere acción**: lista ordenada por gravedad, con qué pasa, qué cliente afecta, responsable y botón de acción. Los elementos son `Alert` (Error o Warning) con icono distinto por estado.
- **Clientes**: tabla o lista con el peor estado de cada cliente, nº de dominios y próxima caducidad. Búsqueda, filtros por estado y vencimiento, ordenación y paginación.
- **Estados**: vacío (`EmptyState` con "Añade tu primera web"), cargando (`Skeleton`), error (`Alert` con reintento), y "todo en orden", que es un estado positivo y también se diseña.

### 7.2 Cliente
Lista de sus dominios con rol, estado y vencimientos, y dependencias visibles ("1 dominio caduca y afecta a 4 webs"). Acciones: añadir dominio, cambiar rol, asignar responsable.

### 7.3 Ficha de dominio
- Tarjetas por elemento: web, certificado, dominio, DNS. Cada una con estado y fecha.
- Bloque **"Dónde se renueva"** (4.6) con pasos, titular de la renovación (`renewalOwner`) y responsable y sustituto.
- Campos inferidos y declarados, con marca de procedencia y opción de corregir.
- Historial reciente de disponibilidad.
- Acciones: "Comprobar ahora", "Pausar", "Editar".
- Estados: pausado, sin comprobar aún (`verifying` inicial), `unknown` y `not_applicable` con su explicación.

### 7.4 Incidencia
Cabecera (estado, duración, webs afectadas), línea de caída (primer fallo, reintentos, confirmación, recuperación) y el diagnóstico de la sección 6. Acción "Marcar como resuelta" y enlace a la ficha.

### 7.5 Onboarding
1. **Importar**: pegar lista o subir CSV. Se normaliza (minúsculas, sin protocolo ni ruta, punycode), se valida y se eliminan duplicados, con vista previa y errores marcados antes de confirmar.
2. **Agrupar por cliente**: sugerencias automáticas (mismo nombre en distintos TLD, redirecciones detectadas que proponen `role = redirect`). Todo es una sugerencia que la persona confirma.
3. **Canal de avisos**: elegir canal y enviar un aviso de prueba.
4. **Primer resultado**: el Dashboard con las primeras comprobaciones, sin configurar nada más.

### 7.6 Alertas
Dos pestañas (`Tab bar`): **Canales** (alta, prueba, verificación) y **Reglas** (tipo de aviso, ámbito, destinatarios, horario, agrupación, vista previa).

## 8. Interfaz y design system

- Tema oscuro único, un solo color de acento (Teal / `--primary-*`). Success, Error, Warning e Information solo comunican estado.
- Estado nunca solo con color: etiqueta obligatoria en `StatusIndicator`, icono distinto en `Alert`.
- Los componentes de `design.md` secciones 14 y 15 están **especificados pero no creados en Figma**: implementarlos directamente desde `design.md` y `tokens.css`.
- No usar `Text/success/default`, `Text/warning/default` ni `Text/information/default` con los valores antiguos de Figma sobre tarjetas; `tokens.css` ya trae los valores corregidos.
- Accesibilidad AA, foco visible, objetivo táctil de 44 px en móvil, `prefers-reduced-motion` respetado.
- Responsive: ver `design.md`, sección 10.
- Tailwind: mapear los tokens de `tokens.css` en la configuración del tema (`theme.extend` en la v3 o `@theme` en la v4) sin duplicar valores.

## 9. API (nivel B)

REST con JSON. Autenticación por enlace mágico por email (Propuesta).

| Método y ruta | Qué hace |
|---|---|
| `GET /api/overview` | Estado global, métricas y elementos que requieren acción |
| `GET/POST /api/clients` · `GET/PATCH/DELETE /api/clients/:id` | Clientes |
| `GET/POST /api/domains` · `GET/PATCH/DELETE /api/domains/:id` | Dominios |
| `POST /api/domains/import?dryRun=true` | Valida una lista y devuelve errores, duplicados y sugerencias de agrupación |
| `POST /api/domains/:id/check` | Comprobar ahora |
| `POST /api/domains/:id/pause` | Pausar o reanudar |
| `GET /api/incidents` · `GET /api/incidents/:id` | Incidencias |
| `POST /api/incidents/:id/diagnose` | Volver a diagnosticar |
| `GET/POST/PATCH/DELETE /api/channels` · `POST /api/channels/:id/test` | Canales y aviso de prueba |
| `GET/POST/PATCH/DELETE /api/alert-rules` · `GET /api/alert-rules/:id/preview` | Reglas y vista previa |

## 10. Datos de demo (nivel A)

Archivo JSON con unos 30 dominios en 6 a 8 clientes. Debe incluir casos que muestren cada estado y rol:
- Un cliente con web principal, dos dominios con redirección 301 y una landing en otro dominio.
- Un cliente con la landing en un subdominio.
- Un dominio **defensivo** que solo muestra caducidad.
- Una **redirección rota** (apunta a un destino con error).
- Un certificado con **renovación atrasada** y otro con caducidad manual próxima.
- Un dominio con fecha **desconocida** (TLD sin RDAP) y otro con fecha añadida a mano.
- Un subdominio de plataforma con registro y DNS `not_applicable`.
- Una **caída confirmada** con diagnóstico y un dominio en `verifying`.
- Una web detrás de Cloudflare con "origen oculto".

Un conmutador de "demo" para forzar los estados vacío, cargando y error.

## 11. Analítica

Eventos (Propuesta): `signup_completed`, `import_started`, `import_completed`, `domains_grouped`, `channel_added`, `channel_verified`, `first_report_viewed`, `incident_viewed`, `diagnosis_viewed`.

**Métrica de activación** (Hipótesis): una cuenta que importa 5 o más dominios y verifica un canal de avisos en 7 días. Secundaria: porcentaje de renovaciones con responsable asignado. Experimento posible: importar antes de invitar al equipo, o al revés. En el nivel A los eventos se simulan para el plan de medición del caso de estudio.

## 12. Requisitos no funcionales

- **Accesibilidad**: AA. Estado con más de un canal. Navegación completa por teclado.
- **Rendimiento**: lista de 50 a 200 filas fluida, con paginación o virtualización si hace falta.
- **Privacidad**: solo se guardan datos públicos de los dominios y los avisos enviados. Sin credenciales de registradores ni de servidores.
- **Fiabilidad**: los avisos deben ser idempotentes (la misma incidencia no se avisa dos veces).

## 13. Fases y criterios de aceptación

**Fase 1 · Demo (nivel A)**
1. Tokens y Tailwind configurados, componentes base.
2. Dashboard con datos de ejemplo, filtros y estados.
3. Ficha de dominio y Cliente navegables.
4. Onboarding con importación y sugerencias simuladas.
5. Incidencia con diagnóstico de ejemplo y pantalla de alertas.

*Criterios*: todo navega sin errores; los 7 estados se ven distintos; vacío, cargando y error existen; contraste AA verificado; el aviso de "datos de ejemplo" es visible.

**Fase 2 · Backend mínimo (nivel B, opcional)**
1. Comprobaciones `http`, `tls` y `registration` reales con protección SSRF.
2. Máquina de estados con confirmación y canal de email.
3. Diagnóstico por reglas con redacción del modelo.

*Criterios*: una caída simulada genera **un solo** aviso tras confirmarse; un certificado con renovación atrasada avisa; un dominio sin RDAP queda `unknown`; las IP privadas se rechazan.

## 14. Puntos abiertos

- ¿Qué TLD (`.es`, `.com`...) permiten leer la caducidad con RDAP? Probar con dominios reales.
- Los umbrales de la sección 4.3 y los parámetros de confirmación son propuestas: ajustar con pruebas.
- "5 a 50 webs por agencia" y "las landings pierden dinero si caen" son hipótesis sin dato propio.
- Posicionamiento frente a WP Umbrella o MainWP: responder en el caso de estudio.
- Qué hace el agrupado de UptimeRobot ("Show groups") frente al modelo Cliente → dominios con rol: comprobarlo antes de afirmar la diferencia.

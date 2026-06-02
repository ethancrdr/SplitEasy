# FASE 3: Invite System - Design Specification

## Fecha
2026-06-01

## Contexto

SplitEasy necesita un sistema de invitaciones para permitir a owners agregar miembros a sus trips via links compartibles. El flujo actual de membresía requiere que usuarios sean agregados manualmente en la BD.

## Decisiones de Diseño

### Database Schema

Tabla `invites`:
```sql
create table invites (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade,
  email text,
  token text unique not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz default now()
);
```

Índices:
- `idx_invites_token` on `token` for quick lookup
- `idx_invites_trip_id` on `trip_id` for cleanup queries

### Token Generation

- Usar `crypto.randomUUID()` o similar para token único
- 32 caracteres alfanuméricos
- Expira en 7 días desde creación

### Invite Flow

**Generar Link (Owner):**
1. Owner está en Trip Settings
2. Click "Copy invite link"
3. Server genera token, guarda en `invites` con `expires_at = now() + 7 days`
4. Link copiado: `spliteasy.app/invite/[token]`
5. Toast confirmation: "Link copied!"

**Usar Link (Invitado):**
1. Invitado abre `/invite/[token]`
2. Validar token existe, no expirado, no usado
3. Si logueado:
   - Mostrar info del trip (nombre, owner)
   - Botón "Join trip" → inserta en `trip_members` → redirect a `/trips/[id]`
4. Si no logueado:
   - Guardar token en localStorage
   - Redirect a `/login?redirect=/invite/[token]` o `/signup?redirect=/invite/[token]`
   - Post-auth, leer localStorage, auto-join, redirect a trip

**Post-Join:**
- Borrar invite después de usar (o marcar `used_at`)
- No permitir re-uso del mismo token

### Seguridad

- Solo owner o admins pueden generar invites
- Tokens son de un solo uso
- Expira en 7 días
- Invalidar si el trip se elimina (cascade delete)

### API Design

**Create Invite:**
```
POST /api/invites
Body: { tripId: string }
Response: { token: string, inviteUrl: string }
```

**Join via Invite:**
```
POST /api/invites/join
Body: { token: string }
Response: { tripId: string } | error
```

### UI Components

1. **TripSettingsClient.tsx** (ya existe):
   - Agregar sección "Invite Members"
   - Botón "Copy invite link"
   - Mostrar lista de invites activos (con estado expire/used)

2. **Invite Page** (`/invite/[token]`):
   - Ya existe como placeholder
   - Actualizar para mostrar trip info y handle join flow
   - Si token inválido/expirado: mensaje de error apropiada

3. **Auth Hook:**
   - Crear `useInviteRedirect` hook para manejar token post-login
   - Leer localStorage, hacer join, limpiar storage

## Archivos a Crear/Modificar

### Crear:
- `supabase/migrations/00009_invites.sql` - database migration
- `src/app/api/invites/create/route.ts` - create invite API
- `src/app/api/invites/join/route.ts` - join via invite API
- `src/lib/hooks/useInviteRedirect.ts` - handle post-auth invite join

### Modificar:
- `src/app/(protected)/trips/[id]/settings/TripSettingsClient.tsx` - agregar UI de invites
- `src/app/invite/[token]/page.tsx` - implementar flujo completo
- `src/app/(auth)/login/page.tsx` - agregar redirect param handling
- `src/app/(auth)/signup/page.tsx` - agregar redirect param handling

## Edge Cases

1. **Token expirado**: Mostrar "Este enlace ha expirado. Pide uno nuevo al owner del trip."
2. **Token ya usado**: Mostrar "Este enlace ya fue usado."
3. **Usuario ya es miembro**: No dejar unirse dos veces, redirect al trip
4. **Trip no existe**: Mostrar error 404
5. **Invitado logueado con cuenta diferente**: Funciona igual, se une con la cuenta logueada

## No Included (YAGNI)

- Invite por email directo (solo link compartido)
- Invite con mensaje personalizado
- Permisos de invite (solo owner genera, cualquier email puede unirse)
- Revocar invites activos
- Reenviar invite
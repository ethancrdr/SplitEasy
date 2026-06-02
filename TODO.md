# SplitEasy - Plan de Desarrollo

## Estado Actual

### Lo que esta hecho:
- Landing page completa con animaciones scroll (FadeInSection, BentoCard, ParallaxImage)
- Autenticacion con Supabase (email/password + Google OAuth)
- Database schema completo (profiles, trips, trip_members, expenses, expense_splits, settlements, notifications, subscriptions)
- Dashboard con lista de trips
- Trip Detail con expenses y balances
- Add Expense modal con split modes (equal/percentage/exact/shares)
- Settle modal (parcial - necesita fix)
- Create Trip modal
- Balances page
- Activity page
- Profile page
- Settings page
- Billing page (UI, sin integration de pago)

### Lo que falta:

## FASE 1: Legalidad (2-3 dias)

### 1.1 Terminos y Privacidad
- [ ] Crear `/src/app/(marketing)/terms/page.tsx`
- [ ] Crear `/src/app/(marketing)/privacy/page.tsx`
- [ ] Usar templates standard de Terms/Privacy para SAAS
- [ ] Links en footer y durante signup flow
- [ ] Links en `/src/app/page.tsx` lines 612-620 ya existen

## FASE 2: CRUD Core (4-5 dias)

### 2.1 Edit Expense
- [ ] Agregar boton de edit en cada expense row en `TripDetailClient.tsx`
- [ ] Crear modal de edit con form pre-populated
- [ ] Validacion y recalculo de balances post-update

### 2.2 Delete Expense
- [ ] Agregar boton de delete en cada expense row
- [ ] Confirmation dialog antes de eliminar
- [ ] Recalcular balances post-delete

### 2.3 Remove Member from Trip
- [ ] En trip settings, agregar lista de miembros con boton remove
- [ ] Solo admins pueden remover miembros
- [ ] Owner no puede removerse a si mismo
- [ ] Recalcular balances post-remove

### 2.4 Delete Trip
- [ ] Confirmation que requiere typing del nombre del trip
- [ ] Elimina trip + expenses + settlements + notifications
- [ ] Redirect a dashboard post-delete

### 2.5 Edit Trip
- [ ] Form para actualizar name, description, currency
- [ ] Funciona en `trips/[id]/settings/page.tsx` (actualmente no graba)

## FASE 3: Invite System (2-3 dias)

### 3.1 Database
- [ ] Crear table `invites` en Supabase:
  ```sql
  create table invites (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid references trips(id) on delete cascade,
    email text,
    token text unique not null,
    expires_at timestamptz,
    created_at timestamptz default now()
  );
  ```

### 3.2 Generate Invite Link
- [ ] En trip settings, boton "Copy invite link"
- [ ] Genera token unico
- [ ] Guardar invite en BD

### 3.3 Invite Page Funcional
- [ ] `/src/app/invite/[token]/page.tsx` - currently placeholder
- [ ] Validar token existe y no ha expirado
- [ ] Si logueado -> agregar a trip_members automaticamente
- [ ] Si no logueado -> guardar token en localStorage, signup/login, luego auto-join

## FASE 4: PayPal Integration (3-4 dias)

### 4.1 Setup
- [ ] Crear cuenta PayPal Business (usuario ya tiene)
- [ ] Obtener Client ID y Secret
- [ ] Configurar Webhook en PayPal Dashboard

### 4.2 API Routes
- [ ] `/src/app/api/paypal/create-order/route.ts` - crear orden de suscripcion
- [ ] `/src/app/api/paypal/capture-order/route.ts` - capturar pago
- [ ] `/src/app/api/paypal/webhook/route.ts` - manejar webhooks

### 4.3 Subscription Management
- [ ] Crear Product en PayPal: "SplitEasy Pro"
- [ ] Crear Plan: $4.99/month
- [ ] Store paypal_subscription_id en subscriptions table

### 4.4 Frontend Integration
- [ ] Boton de upgrade en billing page
- [ ] Checkout flow con PayPal JS SDK
- [ ] Success/Cancel pages post-checkout
- [ ] Mostrar status de subscription en billing

### 4.5 Enforce Limits
- [ ] Check: si usuario tiene > 3 trips y no es Pro -> mostrar modal de upgrade
- [ ] Check: si trip tiene > 5 members y no es Pro -> mostrar modal de upgrade
- [ ] Bloquear creacion de trips/expenses si no es Pro y ya reacheo limite

## FASE 5: Polish y UX (2-3 dias)

### 5.1 Toast Notifications
- [ ] Crear toast context/provider
- [ ] Integrar en todas las acciones (create, update, delete, errors)
- [ ] Usar现有的 toast o crear custom con `sonner`

### 5.2 Loading Skeletons
- [ ] Reemplazar spinners con skeletons en:
  - Dashboard (trip list)
  - Trip Detail (expenses list)
  - Balances page

### 5.3 Empty States
- [ ] Dashboard: "No trips yet" con CTA para crear primero
- [ ] Trip Detail: "No expenses" con CTA para agregar
- [ ] Activity: "No activity yet"

### 5.4 Search Trips
- [ ] Search bar en dashboard
- [ ] Filter por status (active/archived)

## Fixes Conocidos

### Settlements no funcionan bien
- En `settle/page.tsx`, el trip_id esta hardcodeado como empty string
- Necesita fix para usar el trip_id correcto de la URL
- Despues de settlement, necesita recalcular balances

### Session Timeout
- No hay handling de session expiration
- Middleware podria verificar session validity

---

## Tech Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind, shadcn/ui
- **Animations:** motion/react
- **Backend:** Supabase (Auth + Database + Storage)
- **Payments:** PayPal (para Costa Rica - alternativa a Stripe)

## Database Schema Actual

```
profiles (id, email, full_name, avatar_url, created_at)
trips (id, name, description, currency, owner_id, is_archived, created_at)
trip_members (id, trip_id, user_id, role, joined_at)
expenses (id, trip_id, description, amount, currency, paid_by, category, date, receipt_url, created_at)
expense_splits (id, expense_id, user_id, amount, type, value)
settlements (id, trip_id, from_user_id, to_user_id, amount, note, settled_at)
notifications (id, user_id, type, message, read, created_at)
subscriptions (id, user_id, plan, status, paypal_subscription_id, current_period_end)
```

## Monetizacion

- **Free:** 3 trips max, 5 members por trip
- **Pro:** $4.99/month, unlimited trips y members

## Notas Importantes

1. **NO hacer open source** - Closed source, el usuario vende el hosting/servicio
2. **PayPal no Stripe** - Stripe no funciona bien en Costa Rica
3. **Objetivo:** Portfolio/demo para atraer clientes, no venta de codigo

---

## Archivos Clave

| Archivo | Proposito |
|---------|-----------|
| `src/app/page.tsx` | Landing page con animaciones |
| `src/app/(protected)/dashboard/` | Dashboard con trips |
| `src/app/(protected)/trips/[id]/TripDetailClient.tsx` | Trip detail con expenses |
| `src/app/(protected)/settings/billing/page.tsx` | Billing page (UI nada mas) |
| `src/app/(protected)/trips/[id]/settle/page.tsx` | Settlement flow (broken) |
| `src/app/invite/[token]/page.tsx` | Invite page (placeholder) |
| `supabase/migrations/` | Database schema |
| `src/components/ui/wireframe.tsx` | Custom UI components |
| `src/lib/balance.ts` | Balance calculation logic |

---

## Siguiente Sesion - Empezar por:

Recomendacion: **FASE 2: CRUD Core** (lo mas util para demo funcional)

Comenzar con:
1. Delete Expense (mas simple)
2. Edit Expense
3. Fix Settlements
4. Remove Member

O si preferis algo mas rapido de ver: **FASE 1** (Terms/Privacy pages)

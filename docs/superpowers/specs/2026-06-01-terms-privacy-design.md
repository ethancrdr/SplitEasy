# SplitEasy - Terms y Privacy Pages

## Fecha
2026-06-01

## Contexto

El proyecto SplitEasy necesita páginas de Terms of Service y Privacy Policy para cumplir requisitos legales. El footer de la landing page ya tiene links a `/terms` y `/privacy`, y el signup flow también linkea ambas. Actualmente las rutas no existen.

## Decisiones de Diseño

### Ubicación
- `/src/app/(marketing)/terms/page.tsx`
- `/src/app/(marketing)/privacy/page.tsx`
- Layout compartido: `/src/app/(marketing)/layout.tsx`

### Stack
- Usar el estilo de la landing page existente (font-display, colores neutros #1E2B28, #F6F8F7)
- shadcn/ui para componentes base si es necesario
- Tailwind para estilos

### Estructura
Ambas páginas comparten:
- Header con logo y link a home
- Contenedor centrado con max-width
- Footer simple con copyright
- Navigation links (Terms / Privacy / Contact)

## Secciones - Terms of Service

1. **Aceptación de términos** - Al usar el servicio, aceptás los términos
2. **Descripción del servicio** - SplitEasy: plataforma para división de gastos entre grupos
3. **Cuentas de usuario** - Requisitos de registro, responsabilidad de credenciales
4. **Conducta** - Normas de uso, actividades prohibidas
5. **Propiedad intelectual** - Derechos sobre el contenido
6. **Suscripciones y pagos** - PayPal, $4.99/mes Pro, renovación automática, reembolso
7. **Limitación de responsabilidad** - En la medida máxima permitida por ley
8. **Indemnización** - Mantener indemne a SplitEasy
9. **Terminación** - Derecho a terminar cuentas
10. **Cambios a los términos** - Notificación con 30 días de anticipación
11. **Ley aplicable** - Leyes de Costa Rica
12. **Contacto** - Email de contacto

## Secciones - Privacy Policy

1. **Introducción** - Cómo SplitEasy protege tu privacidad
2. **Información que recolectamos**
   - Info de cuenta (email, nombre, avatar)
   - Datos de uso (trips, expenses, settlements)
   - Cookies y tracking
3. **Cómo usamos la información** - Operar el servicio, mejorar, comunicaciones
4. **Compartir información** - No vendemos datos, sólo compartimos con proveedores (Supabase, PayPal)
5. **Seguridad** - Encriptación, medidas técnicas
6. **Retención de datos** - Mientras tengas cuenta + 2 años después
7. **Tus derechos** - Acceso, corrección, eliminación, exportación
8. **Cookies** - Tipos de cookies, cómo gestionarlas
9. **Privacidad de niños** - No para menores de 13/16
10. **Transferencias internacionales** - Datos almacenados en EE.UU. (Supabase)
11. **Cambios a la política** - Notificación por email
12. **Contacto** - Email del responsable

## Implementación

1. Crear `/src/app/(marketing)/layout.tsx` con header/footer compartidos
2. Crear `/src/app/(marketing)/terms/page.tsx`
3. Crear `/src/app/(marketing)/privacy/page.tsx`
4. Verificar que links en footer y signup funcionen

## Técnico

- No requiere cambios en database
- No requiere API routes
- Solo páginas estáticas con layouts compartidos
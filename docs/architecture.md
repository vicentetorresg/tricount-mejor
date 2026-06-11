# Arquitectura

## Diagrama general

```
+-------------------+     +-------------------+
|   Mobile App      |     |   Admin Panel     |
|  (React Native)   |     |   (Next.js)       |
|  Expo + Router    |     |                   |
+--------+----------+     +--------+----------+
         |                          |
         |  Supabase Client         |  Supabase Service Role
         |  (anon key + JWT)        |  (service role key)
         v                          v
+------------------------------------------------+
|              Supabase                          |
|                                                |
|  +------------------+  +-------------------+   |
|  | Auth (Google)     |  | Realtime          |  |
|  +------------------+  +-------------------+   |
|                                                |
|  +------------------+  +-------------------+   |
|  | PostgreSQL + RLS  |  | Edge Functions    |  |
|  +------------------+  +-------------------+   |
|                                                |
|  +------------------+                          |
|  | pg_cron (tareas)  |                         |
|  +------------------+                          |
+------------------------------------------------+
         |
         v
+-------------------+
| Payment Provider  |
| (Mock / Transbank)|
+-------------------+
```

## Flujo de datos

1. Usuario se autentica con Google via Supabase Auth
2. Operaciones CRUD van directo al PostgreSQL (protegidas por RLS)
3. Operaciones financieras pasan por Edge Functions (service role)
4. Tareas programadas ejecutan liquidaciones y recalculos
5. Notificaciones push via Expo Notifications

## Paquetes compartidos

- `@tricount-mejor/types` - Tipos TypeScript
- `@tricount-mejor/validation` - Schemas Zod
- `@tricount-mejor/financial-core` - Calculos de fees, splits, balances
- `@tricount-mejor/debt-simplification` - Algoritmo de simplificacion
- `@tricount-mejor/payment-provider` - Interface + Mock

## Seguridad

- RLS en todas las tablas
- Edge Functions para operaciones financieras
- Idempotencia via claves unicas
- Ledger inmutable (solo INSERT)
- No se almacenan datos de tarjeta (solo tokens)
- Validacion en backend antes de cualquier cobro

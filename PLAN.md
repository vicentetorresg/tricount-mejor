# PLAN.md - Tricount Mejor

## Vision General

Aplicacion movil iOS/Android para dividir gastos entre grupos, con dos modalidades de liquidacion: transferencia manual y cobro con tarjeta (con autorizacion individual).

## Stack

- React Native + Expo + TypeScript (strict)
- Expo Router (navegacion)
- Supabase (DB, Auth, Edge Functions, Realtime, RLS)
- TanStack Query (datos remotos)
- Zustand (estado local)
- React Hook Form + Zod (formularios/validacion)
- Jest (pruebas)
- Expo Notifications (push)
- Next.js (panel admin)

## Arquitectura

```
apps/
  mobile/          # React Native + Expo
  admin/           # Next.js panel administrativo

packages/
  types/           # Tipos compartidos TypeScript
  validation/      # Schemas Zod compartidos
  financial-core/  # Calculos financieros, comisiones, fees
  debt-simplification/  # Algoritmo de simplificacion de deudas
  payment-provider/     # Interface + Mock de pagos
  ui/              # Componentes reutilizables React Native
  notifications/   # Tipos y helpers de notificaciones
  database/        # Cliente Supabase compartido

supabase/
  migrations/      # SQL migrations
  functions/       # Edge functions
  seed.sql         # Datos de ejemplo

docs/
  architecture.md
  data-model.md
  payment-flow.md
  settlement-flow.md
  authorization-flow.md
  production-checklist.md
```

## Modelo de Datos

### Tablas principales

1. **profiles** - Usuarios (extend Supabase auth)
2. **groups** - Grupos de gastos
3. **group_members** - Miembros de cada grupo
4. **group_invitations** - Invitaciones pendientes
5. **bank_accounts** - Datos bancarios para transferencias
6. **payment_methods** - Tarjetas tokenizadas
7. **expenses** - Gastos registrados
8. **expense_participants** - Quien participa en cada gasto
9. **expense_splits** - Division especifica por participante
10. **ledger_entries** - Libro mayor inmutable
11. **settlement_schedules** - Configuracion de frecuencia
12. **settlements** - Liquidaciones generadas
13. **settlement_items** - Items de cada liquidacion
14. **payment_obligations** - Obligaciones de pago simplificadas
15. **payment_authorizations** - Autorizaciones individuales
16. **authorization_events** - Eventos de cada autorizacion
17. **payment_attempts** - Intentos de cobro
18. **manual_payment_confirmations** - Confirmaciones de transferencia
19. **disputes** - Disputas de gastos
20. **refunds** - Reembolsos
21. **notifications** - Notificaciones del sistema
22. **push_notification_deliveries** - Entregas de push
23. **audit_logs** - Auditoria
24. **terms_acceptances** - Aceptacion de terminos

### Maquina de estados

#### Gasto (expense)
DRAFT -> REGISTERED -> PENDING_SETTLEMENT -> INCLUDED_IN_SETTLEMENT -> PARTIALLY_SETTLED -> SETTLED
                                                                                          -> DISPUTED
                                                                                          -> CANCELLED

#### Obligacion de pago (payment_obligation)
OPEN -> PENDING_AUTHORIZATION -> AUTHORIZED -> PAID
                              -> NOT_PAID -> SUPERSEDED (recalculo)
                              -> DISPUTED
                              -> CANCELLED

#### Autorizacion (payment_authorization)
PENDING -> AUTHORIZED -> CHARGE_PROCESSING -> PAID
                      -> CHARGE_FAILED
        -> NOT_PAID
        -> EXPIRED
        -> REJECTED
        -> DISPUTED
        -> CANCELLED

#### Liquidacion (settlement)
DRAFT -> CALCULATED -> AUTHORIZATION_PENDING -> PARTIALLY_AUTHORIZED -> AUTHORIZED -> PARTIALLY_PAID -> PAID
                                             -> NOT_PAID
                                             -> PARTIALLY_NOT_PAID
                                             -> PARTIALLY_FAILED
                                             -> DISPUTED
                                             -> CANCELLED
                                             -> CLOSED

#### Pago manual
PENDING -> MARKED_AS_PAID -> CONFIRMED
                          -> REJECTED
        -> CANCELLED

### Flujo de liquidacion con tarjeta

1. Cron/manual trigger -> Edge Function `generate-settlement`
2. Obtener gastos REGISTERED no liquidados
3. Excluir disputados, anulados, incompletos
4. Calcular saldos netos por usuario
5. Simplificar deudas (algoritmo greedy)
6. Crear settlement + settlement_items
7. Crear payment_obligations
8. Crear payment_authorizations (status=PENDING)
9. Calcular comisiones (plataforma + procesamiento)
10. Enviar push notifications
11. Esperar autorizacion del usuario

### Flujo de autorizacion

1. Usuario recibe push -> abre detalle
2. Ve desglose: monto base + comision plataforma + IVA + procesamiento + IVA = total
3. Puede: autorizar, disputar, no pagar, cambiar tarjeta
4. Si autoriza -> verificar vigencia (mismo dia) -> ejecutar cobro mock
5. Si no autoriza -> NOT_PAID al final del dia
6. Si cobro falla -> CHARGE_FAILED -> puede reintentar mismo dia

### Recalculo diario

1. Proceso B (23:59): cerrar autorizaciones PENDING -> NOT_PAID
2. Proceso C (dia siguiente):
   - Recuperar obligaciones NOT_PAID
   - Incorporar nuevos movimientos (gastos, pagos, ajustes)
   - Recalcular saldo neto
   - Crear nueva obligacion (supersedes la anterior)
   - Crear nueva autorizacion
   - Enviar push
   - NO duplicar deuda ni comisiones

### Comisiones

- Plataforma: 2% neto + 19% IVA = 2.38% bruto
- Procesamiento: 2.5% neto + 19% IVA = 2.975% bruto
- Total sobre $100.000: $100.000 + $2.380 + $2.975 = $105.355

### Regla de redondeo en division igualitaria

Cuando monto % participantes != 0:
- base = floor(monto / participantes)
- resto = monto - (base * participantes)
- Los primeros `resto` participantes (ordenados por user_id ASC) reciben base + 1
- Los demas reciben base

### Supuestos

1. CLP sin decimales (enteros)
2. Zona horaria inicial: America/Santiago
3. Una sola moneda por grupo (CLP en MVP)
4. Mock payment provider (no Transbank real)
5. Google Sign-In como unico metodo de auth
6. No conversion de monedas

### Riesgos

1. IPv6 Supabase puede complicar conexiones directas
2. Edge Functions cold start puede afectar UX
3. Google Sign-In en Expo requiere configuracion OAuth especifica
4. Push notifications requieren configuracion EAS

## Hitos

### Hito 1: Foundation (ACTUAL)
- [x] PLAN.md
- [x] Estructura monorepo
- [x] Tipos compartidos
- [x] financial-core (comisiones, fees)
- [x] debt-simplification (algoritmo + tests)
- [x] Validaciones Zod
- [ ] SQL migrations
- [ ] RLS policies

### Hito 2: Auth + Grupos
- [ ] Supabase Auth config
- [ ] Google Sign-In
- [ ] Profiles
- [ ] Grupos CRUD
- [ ] Miembros + invitaciones
- [ ] Roles

### Hito 3: Gastos
- [ ] Registro de gastos
- [ ] Seleccion de participantes
- [ ] Division (iguales, montos, porcentajes)
- [ ] Calculo de saldos
- [ ] Ledger entries

### Hito 4: Transferencias manuales
- [ ] Datos bancarios
- [ ] Marcar como pagado
- [ ] Confirmar recepcion
- [ ] Estados de pago manual

### Hito 5: Liquidaciones + Autorizaciones
- [ ] Settlement schedule
- [ ] Generacion de liquidaciones
- [ ] Obligaciones de pago
- [ ] Autorizaciones
- [ ] Comisiones
- [ ] Mock payment provider

### Hito 6: Procesos automaticos
- [ ] Proceso A: liquidacion periodica
- [ ] Proceso B: cierre diario
- [ ] Proceso C: recalculo diario
- [ ] Idempotencia

### Hito 7: Notificaciones
- [ ] Expo Notifications setup
- [ ] Push para autorizaciones
- [ ] Recordatorios
- [ ] Deep linking

### Hito 8: Pantallas mobile
- [ ] Auth screens
- [ ] Group screens
- [ ] Expense screens
- [ ] Settlement screens
- [ ] Authorization screens
- [ ] Profile screens

### Hito 9: Panel admin
- [ ] Next.js setup
- [ ] Dashboard
- [ ] Busqueda usuarios/grupos
- [ ] Vista liquidaciones
- [ ] Vista disputas

### Hito 10: Seeds + Demo
- [ ] Seed data
- [ ] Demo mode
- [ ] Documentacion final

# Modelo de Datos

## Diagrama ER (simplificado)

```
profiles 1--* group_members *--1 groups
profiles 1--* expenses
profiles 1--* payment_methods
profiles 1--* bank_accounts
profiles 1--* notifications

groups 1--* expenses
groups 1--* settlements
groups 1--* payment_obligations
groups 1--* ledger_entries
groups 1--1 settlement_schedules

expenses 1--* expense_participants
expenses 1--* expense_splits
expenses 1--* disputes

settlements 1--* settlement_items
settlements 1--* payment_authorizations

payment_obligations 1--* payment_authorizations
payment_authorizations 1--* authorization_events
payment_authorizations 1--* payment_attempts
payment_attempts 1--* refunds
```

## Tablas (24)

| Tabla | Descripcion |
|-------|-------------|
| profiles | Usuarios del sistema |
| groups | Grupos de gastos |
| group_members | Miembros de cada grupo |
| group_invitations | Invitaciones pendientes |
| bank_accounts | Datos bancarios para transferencias |
| payment_methods | Tarjetas tokenizadas |
| expenses | Gastos registrados |
| expense_participants | Participantes de cada gasto |
| expense_splits | Division de montos por participante |
| ledger_entries | Libro mayor inmutable |
| settlement_schedules | Configuracion de frecuencia |
| settlements | Liquidaciones generadas |
| settlement_items | Gastos incluidos en liquidacion |
| payment_obligations | Deudas simplificadas |
| payment_authorizations | Autorizaciones de cobro |
| authorization_events | Eventos de cada autorizacion |
| payment_attempts | Intentos de cobro |
| manual_payment_confirmations | Confirmaciones de transferencia |
| disputes | Disputas de gastos |
| refunds | Reembolsos |
| notifications | Notificaciones del sistema |
| push_notification_deliveries | Entregas de push |
| audit_logs | Auditoria |
| terms_acceptances | Aceptacion de terminos |

## Montos

- Todos los montos son BIGINT (enteros en CLP)
- No se usan decimales
- Formato visual: $100.000

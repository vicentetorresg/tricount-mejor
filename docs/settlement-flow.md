# Flujo de Liquidacion

## Proceso A: Liquidacion periodica

Ejecuta segun settlement_frequency_days del grupo.

```
1. Verificar next_execution_at <= NOW()
2. Obtener gastos con status = 'REGISTERED' del grupo
3. Excluir gastos DISPUTED, CANCELLED, DRAFT
4. Si no hay gastos -> skip
5. Calcular saldos netos (calculateBalances)
6. Simplificar deudas (simplifyDebts)
7. Crear settlement (CALCULATED)
8. Crear settlement_items (enlazar gastos)
9. Actualizar gastos a INCLUDED_IN_SETTLEMENT
10. Crear payment_obligations (OPEN -> PENDING_AUTHORIZATION)
11. Para CARD_CHARGE:
    a. Calcular fees (calculateFees)
    b. Crear payment_authorizations (PENDING)
    c. Enviar push notifications
12. Para MANUAL_TRANSFER:
    a. Crear obligaciones con datos bancarios
    b. Notificar deudores
13. Actualizar settlement a AUTHORIZATION_PENDING
14. Actualizar next_execution_at
15. Registrar en ledger
```

## Proceso B: Cierre diario (23:59 hora del grupo)

```
1. Buscar autorizaciones con status = 'PENDING' y valid_on_date = HOY
2. Para cada una:
   a. Cambiar status a NOT_PAID
   b. Registrar not_paid_reason = USER_DID_NOT_AUTHORIZE
   c. Crear authorization_event
   d. Registrar en ledger
   e. Enviar push PAYMENT_NOT_PAID
3. Actualizar obligation a NOT_PAID
```

## Proceso C: Recalculo diario (dia siguiente)

```
1. Buscar obligations con status = NOT_PAID
2. Para cada grupo con obligaciones no pagadas:
   a. Obtener todos los movimientos recientes:
      - Nuevos gastos
      - Pagos exitosos de otros
      - Transferencias confirmadas
      - Ajustes
      - Disputas
   b. Recalcular saldos netos completos
   c. Simplificar deudas
   d. Para cada obligacion NOT_PAID:
      - Marcar como SUPERSEDED
      - Crear nueva obligacion (referencia original_obligation_id)
      - Calcular nuevas fees sobre nuevo monto base
      - Crear nueva autorizacion (supersedes_authorization_id)
      - Enviar push PAYMENT_RECALCULATED
   e. Registrar en ledger
```

## Idempotencia

- Cada autorizacion tiene un idempotency_key unico
- Cada intento de cobro tiene un idempotency_key unico
- Los procesos verifican si ya se ejecutaron para el periodo
- settlement_schedules.last_execution_at previene doble ejecucion

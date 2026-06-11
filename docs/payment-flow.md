# Flujo de Pagos con Tarjeta

## Flujo completo

```
1. Cron/Admin trigger
   |
   v
2. Edge Function: generate-settlement
   - Obtiene gastos REGISTERED no liquidados
   - Excluye disputados/anulados
   - Calcula saldos netos
   - Simplifica deudas
   - Crea settlement + items
   - Crea payment_obligations
   |
   v
3. Crea payment_authorizations (PENDING)
   - Calcula fees por cada obligacion
   - Genera idempotency_key
   - Establece valid_on_date y expires_at
   |
   v
4. Envia push notification
   "Tienes un cobro pendiente de $X en grupo Y"
   |
   v
5. Usuario abre detalle
   - Ve desglose completo de fees
   - Puede disputar, cambiar tarjeta, o no pagar
   |
   v
6a. AUTORIZA
    |
    v
    Verificar: vigencia, mismo dia, monto no cambio, tarjeta valida
    |
    v
    Ejecutar cobro via PaymentProvider.chargePaymentMethod()
    |
    +-- SUCCESS --> PAID, actualizar ledger, notificar
    |
    +-- FAILED --> CHARGE_FAILED, notificar, permitir reintentar

6b. NO PAGA / NO AUTORIZA
    |
    v
    23:59 cierre diario --> NOT_PAID
    |
    v
    Dia siguiente: recalculo --> nueva autorizacion
```

## Fees

Para un monto base de $X:

| Concepto | Calculo | Ejemplo ($100,000) |
|----------|---------|---------------------|
| Plataforma neta | X * 2% | $2,000 |
| IVA plataforma | neta * 19% | $380 |
| Plataforma bruta | neta + IVA | $2,380 |
| Procesamiento neto | X * 2.5% | $2,500 |
| IVA procesamiento | neto * 19% | $475 |
| Procesamiento bruto | neto + IVA | $2,975 |
| **Total** | X + plat. bruta + proc. bruto | **$105,355** |

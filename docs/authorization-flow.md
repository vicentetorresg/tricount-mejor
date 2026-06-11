# Flujo de Autorizacion

## Estados

```
PENDING -----> AUTHORIZED -----> CHARGE_PROCESSING -----> PAID
   |               |
   |               +-----> CHARGE_FAILED (puede reintentar mismo dia)
   |
   +-----> NOT_PAID (cierre diario o usuario elige no pagar)
   +-----> EXPIRED (autorizacion vencida)
   +-----> REJECTED (usuario rechaza)
   +-----> DISPUTED (usuario disputa gastos)
   +-----> CANCELLED (admin cancela)
```

## Vigencia

- La autorizacion es valida SOLO el dia en que se genera
- Expira a las 23:59:59 hora del grupo (timezone)
- No se puede reutilizar una autorizacion del dia anterior

## Pantalla de autorizacion

El usuario ve:
1. Nombre del grupo
2. Periodo de liquidacion
3. Lista de gastos incluidos
4. Monto base adeudado
5. Comision plataforma (neta + IVA)
6. Comision procesamiento (neta + IVA)
7. Total final
8. Tarjeta seleccionada (ultimos 4 digitos)
9. Fecha limite

## Acciones disponibles

- **Autorizar**: confirma el cobro
- **Revisar gastos**: ve detalle de cada gasto
- **Disputar**: marca gastos especificos como disputados
- **Cambiar tarjeta**: selecciona otra tarjeta
- **No pagar ahora**: cierra sin pagar (deuda se recalcula manana)
- **Pagar por transferencia**: si el grupo lo permite

## Confirmacion

Antes de ejecutar el cobro, mostrar:
"Autorizas un cobro total de $X en tu tarjeta terminada en XXXX"

## Post-autorizacion

Si el monto cambia entre autorizacion y cobro:
1. Invalidar autorizacion
2. No cobrar
3. Recalcular
4. Generar nueva solicitud

NUNCA cobrar un monto superior al autorizado.

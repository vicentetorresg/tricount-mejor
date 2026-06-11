# Pendientes para Produccion

## Payment Provider
- [ ] Reemplazar MockPaymentProvider con proveedor real (Transbank, Stripe, etc.)
- [ ] Implementar verificacion de webhooks con firma del proveedor
- [ ] Configurar HTTPS para endpoints de webhook
- [ ] Implementar retry logic para cobros fallidos por timeout
- [ ] Registrar empresa como comercio en el proveedor

## Seguridad
- [ ] Auditar politicas RLS con herramienta automatizada
- [ ] Implementar rate limiting en Edge Functions
- [ ] Configurar CORS correctamente
- [ ] Revisar que no se expongan datos sensibles en logs
- [ ] Implementar rotacion de secrets
- [ ] Configurar Content Security Policy

## Auth
- [ ] Configurar Google OAuth credentials para produccion
- [ ] Configurar deep links para OAuth callback
- [ ] Implementar refresh token rotation

## Notificaciones
- [ ] Configurar FCM (Firebase Cloud Messaging) para Android
- [ ] Configurar APNs para iOS
- [ ] Configurar EAS para builds de produccion
- [ ] Implementar manejo de tokens expirados

## Infraestructura
- [ ] Configurar Supabase project para produccion
- [ ] Configurar backups automaticos
- [ ] Monitoreo de Edge Functions (errores, latencia)
- [ ] Alertas para procesos programados fallidos
- [ ] CDN para assets estaticos

## Legal
- [ ] Redactar terminos y condiciones
- [ ] Redactar politica de privacidad
- [ ] Cumplimiento ley de proteccion de datos (Chile)
- [ ] Contrato con proveedor de pagos

## Mobile
- [ ] App Store submission
- [ ] Google Play submission
- [ ] Configurar app signing
- [ ] Configurar EAS Build
- [ ] Testing en dispositivos reales

## Como reemplazar el Mock Payment Provider

1. Crear nueva clase que implemente `PaymentProvider` de `@tricount-mejor/types`
2. Implementar todos los metodos de la interface
3. Configurar credenciales del proveedor en variables de entorno
4. Actualizar la Edge Function que instancia el provider
5. Implementar verificacion de firma en `processWebhook()`
6. Crear endpoint para recibir webhooks del proveedor
7. Probar con tarjetas de prueba del proveedor
8. Migrar a credenciales de produccion

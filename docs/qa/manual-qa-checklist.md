# Checklist QA Manual de KUBO

## Recomendación de uso

Ejecutar este checklist antes de modificar áreas sensibles del POS:

- [ ] `salePayments`
- [ ] impresión
- [ ] beneficios del cliente
- [ ] caja
- [ ] inventario
- [ ] fiscal

## 1. Login Terminal

- [ ] Entrar a la pantalla de login.
- [ ] Seleccionar modo `Terminal`.
- [ ] Iniciar sesión con un usuario vendedor/cajero.
- [ ] Confirmar que abre directamente la Terminal POS.
- [ ] Confirmar que no aparece el sidebar administrativo.
- [ ] Probar credenciales inválidas y validar mensaje de error.

## 2. Login Admin

- [ ] Seleccionar modo `Admin`.
- [ ] Iniciar sesión con usuario administrador.
- [ ] Confirmar que abre el Dashboard.
- [ ] Confirmar que aparece sidebar/header administrativo.
- [ ] Probar usuario sin permisos admin, si existe, y validar bloqueo o acceso limitado esperado.
- [ ] Confirmar logout y retorno al login.

## 3. Terminal POS

- [ ] Buscar producto por nombre.
- [ ] Buscar producto por SKU/código de barras.
- [ ] Agregar producto al carrito.
- [ ] Aumentar cantidad de producto en el carrito.
- [ ] Disminuir cantidad de producto en el carrito.
- [ ] Quitar producto del carrito.
- [ ] Confirmar subtotal, ITBIS y total.
- [ ] Cobrar solo en efectivo.
- [ ] Cobrar solo con tarjeta.
- [ ] Buscar beneficiario por código.
- [ ] Buscar beneficiario por nombre.
- [ ] Seleccionar beneficiario desde sugerencias.
- [ ] Validar que muestra subsidio y crédito disponibles.
- [ ] Cobrar con subsidio solamente.
- [ ] Cobrar con crédito solamente.
- [ ] Cobrar con subsidio y crédito.
- [ ] Cobrar con subsidio, crédito y efectivo.
- [ ] Cobrar con subsidio, crédito y tarjeta.
- [ ] Confirmar que `Cobrar e imprimir` genera venta.
- [ ] Confirmar que se dispara impresión.
- [ ] Confirmar que el comprobante muestra productos, totales y pagos.
- [ ] Confirmar reset después de venta: carrito vacío, búsqueda limpia, beneficiario limpio y beneficios desmarcados.

## 4. Dashboard

- [ ] Confirmar carga de métricas.
- [ ] Confirmar que los valores coinciden con datos recientes.
- [ ] Probar refresh global.
- [ ] Validar estados de carga.
- [ ] Validar comportamiento si la API está caída.
- [ ] Validar comportamiento si la sesión está expirada.

## 5. Productos / Inventario / Compras

- [ ] Crear producto rápido.
- [ ] Confirmar que aparece en catálogo.
- [ ] Confirmar que inventario muestra stock actual.
- [ ] Registrar movimiento manual si la vista lo permite.
- [ ] Registrar compra.
- [ ] Confirmar que compra actualiza inventario.
- [ ] Probar importación/OCR si hay flujo visible.
- [ ] Validar errores de campos requeridos.

## 6. Reportes

- [ ] Revisar ventas recientes.
- [ ] Revisar movimientos de caja.
- [ ] Confirmar montos de efectivo.
- [ ] Confirmar montos de tarjeta.
- [ ] Confirmar montos de subsidio.
- [ ] Confirmar montos de crédito.
- [ ] Confirmar que ventas nuevas aparecen tras refresh.
- [ ] Confirmar que caja refleja pagos en efectivo.

## 7. Fiscal

- [ ] Confirmar visualización de NCF/secuencias.
- [ ] Revisar datos DGII disponibles.
- [ ] Validar reportes 606/607 si ya están visibles.
- [ ] Confirmar que no se rompen fechas.
- [ ] Confirmar que no se rompen RNC.
- [ ] Confirmar que no se rompen NCF.
- [ ] Confirmar que no se rompen totales fiscales.

## 8. Configuración

- [ ] Revisar estado de API/backend.
- [ ] Revisar readiness de base de datos.
- [ ] Revisar readiness de Redis.
- [ ] Confirmar datos básicos de organización.
- [ ] Probar refresh.
- [ ] Confirmar logout desde esta zona.

## 9. Estados de error esperados

- [ ] Login con credenciales incorrectas.
- [ ] API apagada o URL incorrecta.
- [ ] Sesión expirada.
- [ ] Producto sin stock o stock insuficiente, si backend ya lo valida.
- [ ] Venta sin productos.
- [ ] Beneficiario inexistente.
- [ ] Beneficiario sin saldo de subsidio.
- [ ] Beneficiario sin saldo de crédito.
- [ ] Monto restante sin método efectivo/tarjeta válido.
- [ ] Error al crear venta.
- [ ] Error al imprimir, si el navegador lo bloquea.
- [ ] Error de inventario al registrar compra/movimiento.
- [ ] Error fiscal por NCF no disponible, si aplica.

## 10. Datos de prueba necesarios

- [ ] Usuario administrador.
- [ ] Usuario vendedor/cajero.
- [ ] Una sucursal activa.
- [ ] Una caja/sesión de caja abierta.
- [ ] Productos activos con stock suficiente.
- [ ] Producto con bajo stock.
- [ ] Producto sin stock.
- [ ] Beneficiario con subsidio suficiente.
- [ ] Beneficiario con crédito suficiente.
- [ ] Beneficiario con subsidio parcial y crédito parcial.
- [ ] Beneficiario sin saldo.
- [ ] Secuencia NCF activa.
- [ ] Proveedor con RNC para compras.
- [ ] Compra de prueba con ITBIS.
- [ ] Ventas previas para validar Dashboard y Reportes.

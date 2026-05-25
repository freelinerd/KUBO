# Arquitectura Frontend Modular de KUBO

## Visión general

El frontend de KUBO Backoffice está organizado para separar la orquestación de la aplicación, las capacidades comunes del POS, los módulos verticales, los componentes reutilizables y la infraestructura de comunicación.

La meta es mantener una sola experiencia de producto para KUBO, evitando sistemas separados para tienda, restaurante y servicios. El frontend debe crecer como una plataforma modular:

- **KUBO Core**: funciones comunes del POS.
- **Modules**: capacidades específicas por tipo de negocio o flujo especializado.
- **Shared**: UI, utilidades y piezas reutilizables.
- **Infrastructure**: API, autenticación, estado remoto y configuración técnica.

## `app`

Contiene la composición general de la aplicación.

Responsabilidades actuales:

- `App.tsx`: orquesta sesión, modo Terminal/Admin, carga de datos protegidos, métricas superiores y render condicional de vistas.
- `AppShell.tsx`: contiene sidebar, header, navegación móvil, refresh y logout.
- `navigation.tsx`: define `ViewId`, navegación, roles administrativos y helpers.
- `LoginScreen.tsx`: acceso inicial y selección de herramienta.
- `SettingsView.tsx`: configuración/readiness y datos básicos de organización.

`app` no debe contener lógica de dominio profunda ni llamadas API directas, salvo composición de infraestructura existente.

## `core`

Contiene funcionalidades universales del POS que aplican a cualquier tipo de negocio.

Actualmente incluye:

- `core/terminal/PosTerminal.tsx`: terminal de ventas.
- `core/dashboard/DashboardView.tsx`: vista de control operativo.
- `core/inventory/ProductsInventoryView.tsx`: productos, inventario y compras operativas.
- `core/reports/ReportsView.tsx`: informes de ventas y caja.
- `core/fiscal/FiscalView.tsx`: NCF/DGII.

KUBO Core debe mantenerse reutilizable para Store, Restaurant y Services.

## `modules`

Contiene funcionalidades específicas por vertical o por flujo que no debe vivir dentro del núcleo universal.

Estructura actual y esperada:

```txt
modules/
  customer-benefits/
  store/
  restaurant/
  services/
```

Uso previsto:

- **Customer Benefits**: búsqueda de beneficiario, selección de subsidio/crédito y cálculo visual de beneficios del cliente.
- **Store**: flujos específicos de tienda/cafetería cuando no sean universales.
- **Restaurant**: mesas, comandas y cocina.
- **Services**: órdenes de trabajo, diagnóstico, repuestos y mano de obra.

## `modules/customer-benefits`

Este módulo agrupa la experiencia frontend de beneficios asociados a una cuenta cliente.

Lenguaje visual aprobado:

- **Cliente**: entidad comercial o institucional que tiene una cuenta.
- **Cuenta cliente**: cuenta bajo la cual se administran beneficios.
- **Beneficiario**: persona autorizada a consumir bajo una cuenta cliente.
- **Beneficios del cliente**: subsidio, crédito u otros beneficios futuros.
- **Subsidio**: monto disponible para cubrir parte del consumo.
- **Crédito**: monto disponible para consumo financiado.

Archivos actuales:

```txt
modules/customer-benefits/
  customer-benefit-payment.ts
  CustomerBeneficiaryLookup.tsx
  CustomerBenefitSettlementPanel.tsx
```

Responsabilidades:

- `customer-benefit-payment.ts`: cálculo puro de subsidio, crédito y monto restante, manteniendo el orden actual de aplicación: subsidio primero, crédito después.
- `CustomerBeneficiaryLookup.tsx`: UI de búsqueda, sugerencias, selección de beneficiario y visualización de saldos disponibles.
- `CustomerBenefitSettlementPanel.tsx`: UI de selección de beneficios y resumen de subsidio, crédito y restante por efectivo/tarjeta.

Compatibilidad temporal:

- El backend todavía usa naming `Employee` y `Workforce`.
- Los payloads de venta todavía envían `employeeId`.
- Los pagos siguen usando `VOUCHER` para subsidio y `CREDIT` para crédito.
- Las referencias de venta todavía usan el formato `EMPLOYEE:...`.

Esta compatibilidad se mantiene para evitar cambios de DTOs, endpoints, base de datos o lógica de cobro mientras el producto migra conceptualmente hacia Customer Beneficiary.

## `shared`

Contiene piezas reutilizables que no conocen dominio ni infraestructura.

Actualmente incluye:

```txt
shared/
  components/
    ui.tsx
  lib/
    format.ts
```

Responsabilidades:

- Componentes base del KUBO UI System.
- Utilidades de formato como moneda, fecha, porcentaje y números.
- Piezas que pueden usarse desde `app`, `core`, `modules` o `infrastructure` sin depender de ellas.

## `infrastructure`

Contiene integración técnica con servicios externos o estado remoto.

Actualmente incluye:

```txt
infrastructure/
  api/
    api.ts
  auth/
    auth-store.ts
  query/
    use-kubo-data.ts
```

Responsabilidades:

- Cliente API.
- Tipos DTO/API.
- Store de autenticación.
- Hooks de carga de datos.
- Configuración de comunicación con backend.

`infrastructure` no debe contener reglas de negocio visuales ni decisiones de UI.

## Estructura actual

```txt
frontend/backoffice/src/
  app/
    AppShell.tsx
    LoginScreen.tsx
    SettingsView.tsx
    navigation.tsx

  core/
    dashboard/
      DashboardView.tsx
    fiscal/
      FiscalView.tsx
    inventory/
      ProductsInventoryView.tsx
    reports/
      ReportsView.tsx
    terminal/
      PosTerminal.tsx

  modules/
    customer-benefits/
      customer-benefit-payment.ts
      CustomerBeneficiaryLookup.tsx
      CustomerBenefitSettlementPanel.tsx

  shared/
    components/
      ui.tsx
    lib/
      format.ts

  infrastructure/
    api/
      api.ts
    auth/
      auth-store.ts
    query/
      use-kubo-data.ts

  App.tsx
  main.tsx
  styles.css
```

## Responsabilidades actuales de `App.tsx`

`App.tsx` funciona como orquestador principal.

Responsabilidades actuales:

- Leer sesión desde `useAuthStore`.
- Determinar modo Terminal/Admin.
- Detectar rol administrativo.
- Cargar datos con `useProtectedData`.
- Manejar expiración o invalidez de sesión.
- Definir vista activa.
- Calcular métricas superiores.
- Ejecutar refresh global.
- Renderizar `AppShell`.
- Renderizar vistas según `view`.

`App.tsx` ya no contiene vistas administrativas internas.

## Responsabilidades actuales de `PosTerminal`

`PosTerminal` sigue siendo la pantalla principal de venta del KUBO Core.

Responsabilidades actuales:

- Mantener el carrito.
- Buscar productos.
- Calcular subtotal, ITBIS, total y totales visibles.
- Controlar el estado de beneficiario seleccionado.
- Usar `modules/customer-benefits` para búsqueda visual y selección de beneficios.
- Construir `salePayments`, incluyendo `CASH`, `CARD`, `VOUCHER` y `CREDIT`.
- Enviar la venta con `api.createSale`.
- Mantener impresión con `PrintableReceipt` y `window.print()`.

La construcción de `salePayments` permanece en `PosTerminal` para proteger el flujo de cobro mientras se estabiliza el módulo de beneficios del cliente.

## Vistas extraídas

Actualmente las vistas principales están separadas así:

- `DashboardView` -> `core/dashboard/DashboardView.tsx`
- `ProductsInventoryView` -> `core/inventory/ProductsInventoryView.tsx`
- `ReportsView` -> `core/reports/ReportsView.tsx`
- `FiscalView` -> `core/fiscal/FiscalView.tsx`
- `SettingsView` -> `app/SettingsView.tsx`
- `Terminal POS` -> `core/terminal/PosTerminal.tsx`

## Re-exports temporales

Los re-exports temporales fueron eliminados después de verificar que no quedaban imports antiguos.

Ya no existen:

- `components/ui.tsx`
- `components/LoginScreen.tsx`
- `components/PosTerminal.tsx`
- `hooks/use-kubo-data.ts`
- `lib/api.ts`
- `lib/format.ts`
- `store/auth-store.ts`

Los imports deben apuntar directamente a las capas actuales: `app`, `core`, `modules`, `shared` o `infrastructure`.

## Reglas de dependencia

- `app` puede componer `core`, `modules`, `shared` e `infrastructure`.
- `core` puede usar `shared` e `infrastructure`.
- `modules` puede usar `core`, `shared` e `infrastructure`.
- `shared` no debe depender de `app`, `core`, `modules` ni `infrastructure`.
- `infrastructure` no debe depender de vistas ni reglas de UI.
- `core` no debe depender de módulos verticales específicos.
- La lógica específica de tienda, restaurante o servicios debe salir de `core` hacia `modules`.

## Deudas técnicas conocidas

- El backend todavía usa naming `Employee` y `Workforce` para beneficiarios.
- Los DTOs y payloads de venta todavía usan `employeeId`.
- Las referencias de venta todavía usan `EMPLOYEE:...`.
- Los pagos de beneficios siguen usando `VOUCHER` y `CREDIT`.
- `PosTerminal` todavía construye `salePayments`.
- `api.ts` sigue agrupando múltiples dominios y puede dividirse cuando crezca más.
- La migración completa hacia Customer Beneficiary debe planificarse sin romper endpoints, Prisma ni reportes.

## Próximas etapas recomendadas

- Agregar pruebas unitarias para `calculateCustomerBenefitSettlement`.
- Ejecutar QA manual del flujo Terminal: efectivo, tarjeta, subsidio, crédito y combinaciones.
- Rediseñar vistas Admin progresivamente usando KUBO UI System.
- Evaluar una extracción futura de construcción de pagos desde `PosTerminal` cuando el flujo esté estabilizado.
- Separar cliente API por dominios cuando `api.ts` crezca demasiado.
- Crear módulos `Restaurant` y `Services` solo después de estabilizar KUBO Core y Customer Benefits.

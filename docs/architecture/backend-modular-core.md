# KUBO Backend Modular Core

## Visión General

KUBO es una plataforma POS modular. El objetivo no es crear sistemas separados para tienda, restaurante y servicios, sino mantener un núcleo común reutilizable y activar módulos verticales según el tipo de negocio.

La arquitectura se organiza en cuatro capas conceptuales:

- **Core**: funcionalidad común del POS.
- **Modules**: funcionalidad específica por vertical de negocio.
- **Shared**: utilidades, DTOs y tipos reutilizables sin reglas de negocio verticales.
- **Infrastructure**: base de datos, Redis, autenticación, sincronización, OCR, integraciones y transporte.

## KUBO Core

KUBO Core contiene capacidades universales del POS. Debe servir como base para tienda, restaurante y servicios.

Actualmente está representado por:

```txt
backend/src/core/kubo
backend/src/application/sales
backend/src/application/cash
backend/src/application/inventory
backend/src/application/catalog
backend/src/application/parties
backend/src/application/fiscal
```

## Módulos En KUBO Core

`KuboCoreModule` agrupa actualmente:

- `SalesModule`
- `CashModule`
- `InventoryModule`
- `CatalogModule`
- `PartiesModule`
- `FiscalModule`
- `KuboInventoryLedgerModule`
- `KuboCashSettlementModule`

También existen utilidades core:

- `InventoryLedgerService`: fuente única para movimientos y stock.
- `CashSettlementService`: registra impacto de pagos en efectivo sobre caja.
- `line-calculation.util.ts`: calcula líneas, ITBIS, descuentos y totales.

## SalesService Actual

`SalesService` funciona como orquestador de venta.

Responsabilidades actuales:

- Listar ventas.
- Crear ventas.
- Validar que el total pagado coincida con el total de la venta.
- Crear `Sale`, `SaleLine` y `SalePayment`.
- Coordinar efectos secundarios dentro de la misma transacción.
- Generar número de recibo simple.

## Responsabilidades Extraídas De SalesService

Las siguientes responsabilidades ya no viven directamente en `SalesService`:

- Cálculo monetario de líneas y totales: `line-calculation.util.ts`.
- Movimiento de inventario por venta: `InventoryLedgerService`.
- Registro de pago en efectivo en caja: `CashSettlementService`.
- Validación y descuento de subsidio/crédito corporativo: `CorporateBenefitSettlementService`.

## Fuera De KUBO Core

Quedan fuera de KUBO Core:

- `AuthModule`
- `OrganizationsModule`
- `SyncModule`
- `OcrModule`
- `PurchasesModule`
- `StoreCorporateBenefitsModule`
- `CorporateBenefitSettlementModule`
- `WorkforceModule`
- `DatabaseModule`
- `RedisModule`
- `HealthModule`

No todo debe entrar al Core. Core debe mantenerse pequeño, estable y común.

## Store Corporate Benefits

`backend/src/modules/store/corporate-benefits` contiene funcionalidad específica de tienda/cafetería corporativa.

Esta vertical maneja:

- Empleados como consumidores.
- Subsidio empresarial.
- Crédito interno.
- Liquidación de pagos `VOUCHER` y `CREDIT`.

### StoreCorporateBenefitsModule

`StoreCorporateBenefitsModule` es una capa puente temporal.

Su función actual es mantener registrado `WorkforceModule` y conservar funcionando las rutas existentes:

```txt
/api/v1/workforce/...
```

No debe mezclar servicios internos de liquidación de ventas.

### CorporateBenefitSettlementModule

`CorporateBenefitSettlementModule` expone `CorporateBenefitSettlementService`.

Este servicio:

- Calcula montos `VOUCHER` y `CREDIT`.
- Valida empleado activo y balances suficientes.
- Descuenta `subsidyBalance` y `creditBalance`.
- Trabaja dentro del mismo `tx` de la venta.

No importa `SalesModule` ni `WorkforceModule`.

## Reglas De Dependencia

- Core no debería depender de módulos verticales.
- Modules pueden depender de Core.
- Infrastructure no debe conocer reglas de negocio.
- Shared no debe depender de Core, Modules ni Infrastructure.
- Controllers deben mantenerse como capa HTTP, delegando a servicios de aplicación.
- Los servicios que afectan una venta deben recibir y reutilizar el mismo `tx` cuando participen en la transacción.

## Deudas Técnicas Conocidas

- `SalesModule` aún importa `CorporateBenefitSettlementModule`, lo que hace que ventas conozca una regla vertical de tienda. A futuro debe reemplazarse por una abstracción de extensiones o settlements.
- `WorkforceModule` sigue físicamente en `application/workforce`, aunque conceptualmente pertenece a `modules/store/corporate-benefits`.
- `PurchasesModule` permanece fuera de Core, aunque alimenta inventario mediante `InventoryLedgerService`.
- `FiscalService` contiene generación de reportes DGII; si crecen reportes operativos, conviene crear un módulo de reportes separado.
- `CashService.recordMovement` aún contiene lógica propia de signo para movimientos manuales de caja.
- El recibo en `SalesService` usa una generación simple basada en timestamp.

## Próximas Etapas Recomendadas

1. Dividir frontend en capas: `core`, `modules`, `shared` e `infrastructure`.
2. Separar la terminal POS como experiencia Core.
3. Mover beneficios corporativos del frontend a un módulo Store.
4. Analizar una abstracción futura para settlements de venta, evitando que Core dependa directamente de módulos verticales.
5. Evaluar si `PurchasesModule` debe convertirse en `KuboProcurementModule`.
6. Crear módulos futuros:
   - `modules/restaurant`
   - `modules/services`

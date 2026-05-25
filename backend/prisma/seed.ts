import * as argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

function loadEnvFile(): void {
  const envPath = path.join(__dirname, '..', '.env');

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

    if (!match) {
      continue;
    }

    const key = match[1];
    const rawValue = match[2];

    if (!key || rawValue === undefined) {
      continue;
    }

    process.env[key] = rawValue.replace(/^"|"$/g, '');
  }
}

loadEnvFile();

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'freeline-demo' },
    update: {},
    create: {
      name: 'FREELINE Demo',
      slug: 'freeline-demo',
    },
  });

  const company = await prisma.company.upsert({
    where: {
      tenantId_rnc: {
        tenantId: tenant.id,
        rnc: '101001127',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      legalName: 'FREELINE Demo SRL',
      tradeName: 'Kubo Demo',
      rnc: '101001127',
    },
  });

  const branch = await prisma.branch.upsert({
    where: {
      companyId_code: {
        companyId: company.id,
        code: 'MAIN',
      },
    },
    update: {},
    create: {
      companyId: company.id,
      name: 'Sucursal Principal',
      code: 'MAIN',
    },
  });

  const warehouse = await prisma.warehouse.upsert({
    where: {
      branchId_code: {
        branchId: branch.id,
        code: 'MAIN-WH',
      },
    },
    update: {},
    create: {
      branchId: branch.id,
      name: 'Almacen Principal',
      code: 'MAIN-WH',
    },
  });

  await prisma.posDevice.upsert({
    where: {
      branchId_deviceCode: {
        branchId: branch.id,
        deviceCode: 'POS-MAIN-01',
      },
    },
    update: {
      displayName: 'Caja Principal',
      platform: 'flutter-desktop',
      status: 'ACTIVE',
      lastSeenAt: new Date(),
    },
    create: {
      branchId: branch.id,
      deviceCode: 'POS-MAIN-01',
      displayName: 'Caja Principal',
      platform: 'flutter-desktop',
      lastSeenAt: new Date(),
    },
  });

  const category = await prisma.category.upsert({
    where: {
      tenantId_slug: {
        tenantId: tenant.id,
        slug: 'bebidas',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Bebidas',
      slug: 'bebidas',
      description: 'Productos demo para validar inventario y ventas POS.',
    },
  });

  const product = await prisma.product.upsert({
    where: {
      tenantId_sku: {
        tenantId: tenant.id,
        sku: 'DEMO-CAFE-001',
      },
    },
    update: {
      categoryId: category.id,
      name: 'Cafe Dominicano 12oz',
      price: '125.00',
      cost: '65.00',
      taxRate: '18.00',
      isActive: true,
    },
    create: {
      tenantId: tenant.id,
      categoryId: category.id,
      sku: 'DEMO-CAFE-001',
      barcode: '7460000000010',
      name: 'Cafe Dominicano 12oz',
      description: 'Producto demo para flujo de venta POS.',
      unit: 'UND',
      cost: '65.00',
      price: '125.00',
      taxRate: '18.00',
    },
  });

  await prisma.stockLevel.upsert({
    where: {
      warehouseId_productId: {
        warehouseId: warehouse.id,
        productId: product.id,
      },
    },
    update: {
      quantity: '100.0000',
      minQuantity: '10.0000',
    },
    create: {
      branchId: branch.id,
      warehouseId: warehouse.id,
      productId: product.id,
      quantity: '100.0000',
      minQuantity: '10.0000',
    },
  });

  await prisma.customer.upsert({
    where: {
      companyId_rnc: {
        companyId: company.id,
        rnc: '999999992',
      },
    },
    update: {
      name: 'Consumidor Final Demo',
    },
    create: {
      companyId: company.id,
      name: 'Consumidor Final Demo',
      rnc: '999999992',
      email: 'cliente.demo@freeline.local',
    },
  });

  await prisma.supplier.upsert({
    where: {
      companyId_rnc: {
        companyId: company.id,
        rnc: '130123454',
      },
    },
    update: {
      name: 'Proveedor Demo SRL',
    },
    create: {
      companyId: company.id,
      name: 'Proveedor Demo SRL',
      rnc: '130123454',
      email: 'proveedor.demo@freeline.local',
    },
  });

  await prisma.employee.upsert({
    where: {
      companyId_employeeNumber: {
        companyId: company.id,
        employeeNumber: '004215',
      },
    },
    update: {
      fullName: 'Ana Martinez',
      department: 'Operaciones',
      subsidyBalance: '500.00',
      creditBalance: '1000.00',
      isActive: true,
    },
    create: {
      companyId: company.id,
      employeeNumber: '004215',
      fullName: 'Ana Martinez',
      department: 'Operaciones',
      subsidyBalance: '500.00',
      creditBalance: '1000.00',
      isActive: true,
    },
  });

  await prisma.ncfSequence.upsert({
    where: {
      companyId_documentType_prefix: {
        companyId: company.id,
        documentType: 'B01',
        prefix: 'B01',
      },
    },
    update: {
      isActive: true,
    },
    create: {
      companyId: company.id,
      documentType: 'B01',
      prefix: 'B01',
      nextNumber: 1,
      endNumber: 100000,
      isActive: true,
    },
  });

  const pepper = process.env.PASSWORD_PEPPER ?? 'seed-password-pepper-with-at-least-32-characters';
  const passwordHash = await argon2.hash(`Admin12345!${pepper}`);
  const cashierPasswordHash = await argon2.hash(`Cashier12345!${pepper}`);

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {
      description: 'Acceso administrativo completo a Kubo POS.',
    },
    create: {
      name: 'ADMIN',
      description: 'Acceso administrativo completo a Kubo POS.',
    },
  });

  const cashierRole = await prisma.role.upsert({
    where: { name: 'CASHIER' },
    update: {
      description: 'Acceso operativo a terminal de venta.',
    },
    create: {
      name: 'CASHIER',
      description: 'Acceso operativo a terminal de venta.',
    },
  });

  const user = await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: 'admin@freeline.local',
      },
    },
    update: {
      fullName: 'Kubo Admin',
      passwordHash,
      status: 'ACTIVE',
    },
    create: {
      tenantId: tenant.id,
      email: 'admin@freeline.local',
      fullName: 'Kubo Admin',
      passwordHash,
      status: 'ACTIVE',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: user.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      roleId: adminRole.id,
    },
  });

  const cashier = await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: 'cashier@freeline.local',
      },
    },
    update: {
      fullName: 'Kubo Cajero',
      passwordHash: cashierPasswordHash,
      status: 'ACTIVE',
    },
    create: {
      tenantId: tenant.id,
      email: 'cashier@freeline.local',
      fullName: 'Kubo Cajero',
      passwordHash: cashierPasswordHash,
      status: 'ACTIVE',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: cashier.id,
        roleId: cashierRole.id,
      },
    },
    update: {},
    create: {
      userId: cashier.id,
      roleId: cashierRole.id,
    },
  });

  await prisma.branchUser.upsert({
    where: {
      branchId_userId: {
        branchId: branch.id,
        userId: user.id,
      },
    },
    update: {},
    create: {
      branchId: branch.id,
      userId: user.id,
    },
  });

  await prisma.branchUser.upsert({
    where: {
      branchId_userId: {
        branchId: branch.id,
        userId: cashier.id,
      },
    },
    update: {},
    create: {
      branchId: branch.id,
      userId: cashier.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

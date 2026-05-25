const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    process.env[key] = rawValue.replace(/^"|"$/g, '');
  }
}

async function main() {
  loadEnvFile(path.join(__dirname, '..', '.env'));

  const prisma = new PrismaClient();
  const tenantCount = await prisma.tenant.count();

  console.log(`Database connection OK. tenant_count=${tenantCount}`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error.message);
  process.exitCode = 1;
});

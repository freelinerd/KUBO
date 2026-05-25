const baseUrl = process.env.SMOKE_BASE_URL ?? 'http://localhost:3000/api/v1';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(options.headers ?? {}),
    },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  return { response, body };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  const health = await request('/health');
  assert(health.response.status === 200, `Expected /health 200, got ${health.response.status}`);
  assert(health.body.status === 'ok', 'Expected health status ok');

  const swagger = await request('/docs-json');
  assert(swagger.response.status === 200, `Expected Swagger JSON 200, got ${swagger.response.status}`);
  assert(swagger.body.openapi, 'Expected Swagger OpenAPI payload');

  const unauthorizedProducts = await request('/catalog/products');
  assert(
    unauthorizedProducts.response.status === 401,
    `Expected protected catalog endpoint 401, got ${unauthorizedProducts.response.status}`,
  );

  const login = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      tenantSlug: 'freeline-demo',
      email: 'admin@freeline.local',
      password: 'Admin12345!',
    }),
  });
  assert(login.response.status === 201, `Expected login 201, got ${login.response.status}`);
  assert(login.body.accessToken, 'Expected login access token');

  const products = await request('/catalog/products', {
    headers: {
      authorization: `Bearer ${login.body.accessToken}`,
    },
  });
  assert(products.response.status === 200, `Expected products 200, got ${products.response.status}`);
  assert(Array.isArray(products.body), 'Expected products array');
  assert(products.body.length >= 1, 'Expected at least one seeded product');

  const readiness = await request('/health/ready');
  assert(
    readiness.response.status === 200,
    `Expected /health/ready 200, got ${readiness.response.status}`,
  );
  assert(readiness.body.checks.database === 'ok', 'Expected database readiness ok');

  console.log(
    `Smoke OK. products=${products.body.length}, readiness=${readiness.body.status}, redis=${readiness.body.checks.redis}, swagger=${swagger.body.openapi}`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

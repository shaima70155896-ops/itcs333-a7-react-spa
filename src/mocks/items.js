export function mockItemsApi() {
  const items = [
    { id: 1, name: 'Notebook', price: 3.5 },
    { id: 2, name: 'Pen', price: 1.25 }
  ];

  return {
    name: 'mock-items-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/items', async (request, response) => {
        response.setHeader('Content-Type', 'application/json');

        if (request.method === 'GET') {
          response.end(JSON.stringify(items));
          return;
        }

        if (request.method !== 'POST') {
          response.statusCode = 405;
          response.setHeader('Allow', 'GET, POST');
          response.end(JSON.stringify({ error: 'Method not allowed.' }));
          return;
        }

        try {
          let body = '';
          for await (const chunk of request) body += chunk;
          const name = JSON.parse(body)?.name;
          if (typeof name !== 'string' || !name.trim()) {
            throw new Error('Missing item name');
          }

          const item = { id: items.length + 1, name: name.trim() };
          items.push(item);
          response.statusCode = 201;
          response.end(JSON.stringify(item));
        } catch {
          response.statusCode = 400;
          response.end(JSON.stringify({ error: 'Enter a valid item name.' }));
        }
      });
    }
  };
}

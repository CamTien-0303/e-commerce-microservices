const http = require('http');

const req = http.request({
  hostname: 'localhost',
  port: 8900,
  path: '/api/shop/cart?productId=1&quantity=1',
  method: 'POST',
  headers: {
    'X-Cart-Id': '123'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => require('fs').writeFileSync('out.txt', data));
});
req.on('error', e => require('fs').writeFileSync('out.txt', String(e)));
req.end();

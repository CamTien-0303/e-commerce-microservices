const http = require('http');

http.get('http://localhost:8900/api/shop/orders', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => require('fs').writeFileSync('d:\\java-projects\\e-commerce-microservices\\orders_error.txt', data));
}).on('error', err => require('fs').writeFileSync('d:\\java-projects\\e-commerce-microservices\\orders_error.txt', err.toString()));

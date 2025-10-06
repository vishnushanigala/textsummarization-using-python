const http = require('http');
require('dotenv').config();
const { connectToDatabase } = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 4000;

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

(async () => {
  await connectToDatabase();

  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`AgroEase backend running on port ${PORT}`);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
  });
})();

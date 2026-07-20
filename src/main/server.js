require('dotenv').config();

const { createApplication } = require('./app');

async function startServer() {
  try {
    const app = await createApplication();

    const host = process.env.APP_HOST || '0.0.0.0';
    const port = Number(process.env.APP_PORT || 5000);

    const server = app.listen(port, host, () => {
      console.log(
        `${process.env.APP_NAME || 'ZanyShop'} API đang chạy tại http://${host}:${port}`
      );
    });

    const shutdown = async (signal) => {
      console.log(`Nhận tín hiệu ${signal}. Đang tắt server...`);

      server.close(() => {
        console.log('HTTP server đã dừng.');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Không thể tắt server an toàn. Buộc dừng.');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Không thể khởi động server:', error);
    process.exit(1);
  }
}

startServer();

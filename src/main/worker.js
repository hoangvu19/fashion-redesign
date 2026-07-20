require('dotenv').config();

async function startWorker() {
  try {
    console.log('ZanyShop worker đang khởi động...');

    // Đăng ký BullMQ workers tại đây.

    console.log('ZanyShop worker đã sẵn sàng.');
  } catch (error) {
    console.error('Không thể khởi động worker:', error);
    process.exit(1);
  }
}

startWorker();

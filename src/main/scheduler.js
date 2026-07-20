require('dotenv').config();

async function startScheduler() {
  try {
    console.log('ZanyShop scheduler đang khởi động...');

    // Đăng ký cron job và distributed lock tại đây.

    console.log('ZanyShop scheduler đã sẵn sàng.');
  } catch (error) {
    console.error('Không thể khởi động scheduler:', error);
    process.exit(1);
  }
}

startScheduler();

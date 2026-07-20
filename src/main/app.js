const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

async function createApplication() {
  const app = express();

  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors());
  app.use(compression());
  app.use(cookieParser());

  app.use(
    express.json({
      limit: '1mb'
    })
  );

  app.use(
    express.urlencoded({
      extended: true,
      limit: '1mb'
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
  }

  app.get('/health', (_request, response) => {
    response.status(200).json({
      success: true,
      service: process.env.APP_NAME || 'ZanyShop',
      status: 'UP',
      timestamp: new Date().toISOString()
    });
  });

  app.use((_request, response) => {
    response.status(404).json({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Không tìm thấy API được yêu cầu.'
      }
    });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);

    response.status(error.statusCode || 500).json({
      success: false,
      error: {
        code: error.code || 'INTERNAL_SERVER_ERROR',
        message:
          process.env.NODE_ENV === 'production'
            ? 'Đã xảy ra lỗi hệ thống.'
            : error.message
      }
    });
  });

  return app;
}

module.exports = {
  createApplication
};

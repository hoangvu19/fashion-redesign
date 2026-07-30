function notFoundMiddleware(
  request,
  response
) {
  return response
    .status(404)
    .json({
      success: false,

      error: {
        code:
          'ROUTE_NOT_FOUND',

        message:
          `Không tìm thấy API ${request.method} ${request.originalUrl}.`,

        details:
          null
      }
    });
}

module.exports =
  notFoundMiddleware;

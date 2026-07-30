const SmtpEmailService = require(
  './SmtpEmailService'
);

function createEmailService(config) {
  const driver =
    String(
      config?.driver || ''
    )
      .trim()
      .toLowerCase();

  switch (driver) {
    case 'smtp':
      return new SmtpEmailService(
        config
      );

    default:
      throw new Error(
        `MAIL_DRIVER không được hỗ trợ: ${driver}`
      );
  }
}

module.exports =
  createEmailService;

const {
  mail: mailConfig
} = require('../config');

const {
  createEmailService
} = require(
  '../shared/infrastructure/email'
);

async function bootstrapEmail(
  container
) {
  if (!container) {
    throw new TypeError(
      'bootstrapEmail yêu cầu container.'
    );
  }

  const emailService =
    createEmailService(
      mailConfig
    );

  container.register(
    'emailService',
    emailService
  );

  return {
    emailService
  };
}

module.exports =
  bootstrapEmail;
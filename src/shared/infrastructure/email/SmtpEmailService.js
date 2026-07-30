const nodemailer = require('nodemailer');

const EmailService = require(
  '../../application/interfaces/EmailService'
);

const {
  createVerificationOtpTemplate
} = require(
  './verificationOtp.template'
);

const {
  createPasswordResetOtpTemplate
} = require(
  './passwordResetOtp.template'
);

class SmtpEmailService
  extends EmailService {
  constructor(config) {
    super();

    if (!config?.smtp?.host) {
      throw new TypeError(
        'SmtpEmailService yêu cầu SMTP host.'
      );
    }

    if (!config?.smtp?.username) {
      throw new TypeError(
        'SmtpEmailService yêu cầu SMTP username.'
      );
    }

    if (!config?.smtp?.password) {
      throw new TypeError(
        'SmtpEmailService yêu cầu SMTP password.'
      );
    }

    if (!config?.from?.address) {
      throw new TypeError(
        'SmtpEmailService yêu cầu địa chỉ người gửi.'
      );
    }

    this.config =
      config;

    this.transporter =
      nodemailer.createTransport({
        host:
          config.smtp.host,

        port:
          config.smtp.port,

        secure:
          config.smtp.secure,

        requireTLS:
          config.smtp.requireTLS,

        auth: {
          user:
            config.smtp.username,

          pass:
            config.smtp.password
        },

        connectionTimeout:
          config.smtp.connectionTimeout,

        greetingTimeout:
          config.smtp.greetingTimeout,

        socketTimeout:
          config.smtp.socketTimeout
      });
  }

  async verifyConnection() {
    await this.transporter
      .verify();

    return {
      connected:
        true,

      driver:
        this.config.driver,

      provider:
        this.config.provider,

      host:
        this.config.smtp.host,

      port:
        this.config.smtp.port
    };
  }

  async send({
    to,
    subject,
    text,
    html,
    replyTo = null,
    headers = {},
    category = null
  } = {}) {
    const normalizedRecipient =
      String(to || '').trim();

    if (!normalizedRecipient) {
      throw new TypeError(
        'Email người nhận không được để trống.'
      );
    }

    if (!subject) {
      throw new TypeError(
        'Tiêu đề email không được để trống.'
      );
    }

    const messageHeaders = {
      ...headers
    };

    if (category) {
      messageHeaders[
        'X-ZanyShop-Category'
      ] = category;
    }

    const result =
      await this.transporter
        .sendMail({
          from: {
            name:
              this.config.from.name,

            address:
              this.config.from.address
          },

          to:
            normalizedRecipient,

          replyTo:
            replyTo || undefined,

          subject,
          text,
          html,
          headers:
            messageHeaders
        });

    return {
      provider:
        this.config.provider,

      messageId:
        result.messageId || null,

      accepted:
        result.accepted || [],

      rejected:
        result.rejected || [],

      pending:
        result.pending || [],

      response:
        result.response || null
    };
  }

  async sendVerificationOtp({
    to,
    fullName,
    otp,
    expiresInMinutes
  } = {}) {
    if (
      !/^\d{6}$/.test(
        String(otp || '')
      )
    ) {
      throw new TypeError(
        'OTP email phải gồm 6 chữ số.'
      );
    }

    const template =
      createVerificationOtpTemplate({
        fullName,
        otp:
          String(otp),

        expiresInMinutes
      });

    return this.send({
      to,
      subject:
        template.subject,

      text:
        template.text,

      html:
        template.html,

      category:
        'email-verification'
    });
  }

  async sendPasswordResetOtp({
    to,
    fullName,
    otp,
    expiresInMinutes
  } = {}) {
    if (
      !/^\d{6}$/.test(
        String(otp || '')
      )
    ) {
      throw new TypeError(
        'OTP đặt lại mật khẩu phải gồm 6 chữ số.'
      );
    }

    const template =
      createPasswordResetOtpTemplate({
        fullName,
        otp:
          String(otp),

        expiresInMinutes
      });

    return this.send({
      to,
      subject:
        template.subject,

      text:
        template.text,

      html:
        template.html,

      category:
        'password-reset'
    });
  }
}

module.exports =
  SmtpEmailService;
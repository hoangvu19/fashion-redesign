const jwt =
  require('jsonwebtoken');

class JwtService {
  constructor(config) {
    if (
      !config ||
      typeof config !== 'object'
    ) {
      throw new TypeError(
        'JwtService yêu cầu JWT config.'
      );
    }

    if (
      !config.access ||
      !config.access.secret
    ) {
      throw new TypeError(
        'JwtService yêu cầu access secret.'
      );
    }

    if (
      !config.refresh ||
      !config.refresh.secret
    ) {
      throw new TypeError(
        'JwtService yêu cầu refresh secret.'
      );
    }

    this.config =
      config;
  }

  signAccessToken(
    payload = {}
  ) {
    return jwt.sign(
      payload,
      this.config.access.secret,
      {
        expiresIn:
          this.config.access.expiresIn,

        issuer:
          this.config.issuer,

        audience:
          this.config.audience
      }
    );
  }

  verifyAccessToken(token) {
    return jwt.verify(
      token,
      this.config.access.secret,
      {
        issuer:
          this.config.issuer,

        audience:
          this.config.audience
      }
    );
  }

  signRefreshToken(
    payload = {}
  ) {
    return jwt.sign(
      payload,
      this.config.refresh.secret,
      {
        expiresIn:
          this.config.refresh.expiresIn,

        issuer:
          this.config.issuer,

        audience:
          this.config.audience
      }
    );
  }

  verifyRefreshToken(token) {
    return jwt.verify(
      token,
      this.config.refresh.secret,
      {
        issuer:
          this.config.issuer,

        audience:
          this.config.audience
      }
    );
  }

  decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports =
  JwtService;

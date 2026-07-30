class UserRepository {
  async findByEmail(
    _email,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.findByEmail() chưa được triển khai.`
    );
  }

  async findByPhone(
    _phoneNumber,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.findByPhone() chưa được triển khai.`
    );
  }

  async create(
    _user,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.create() chưa được triển khai.`
    );
  }

  async markEmailVerified(
    _userId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.markEmailVerified() chưa được triển khai.`
    );
  }

  async updatePassword(
    _userId,
    _passwordHash,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.updatePassword() chưa được triển khai.`
    );
  }
}

module.exports =
  UserRepository;
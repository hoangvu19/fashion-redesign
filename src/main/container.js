class Container {
  constructor() {
    this.dependencies =
      new Map();
  }

  register(
    name,
    dependency
  ) {
    if (
      !name ||
      typeof name !== 'string'
    ) {
      throw new TypeError(
        'Tên dependency phải là chuỗi không rỗng.'
      );
    }

    if (
      this.dependencies.has(name)
    ) {
      throw new Error(
        `Dependency đã được đăng ký: ${name}`
      );
    }

    this.dependencies.set(
      name,
      dependency
    );

    return this;
  }

  registerOrReplace(
    name,
    dependency
  ) {
    if (
      !name ||
      typeof name !== 'string'
    ) {
      throw new TypeError(
        'Tên dependency phải là chuỗi không rỗng.'
      );
    }

    this.dependencies.set(
      name,
      dependency
    );

    return this;
  }

  resolve(name) {
    if (
      !this.dependencies.has(name)
    ) {
      throw new Error(
        `Không tìm thấy dependency: ${name}`
      );
    }

    return this.dependencies.get(
      name
    );
  }

  has(name) {
    return this.dependencies.has(
      name
    );
  }
}

function createContainer() {
  return new Container();
}

module.exports = {
  Container,
  createContainer
};

class CommandBus {
  constructor() {
    this.handlers =
      new Map();
  }

  register(
    commandName,
    handler
  ) {
    if (
      !commandName ||
      typeof commandName !== 'string'
    ) {
      throw new TypeError(
        'CommandBus.register yêu cầu commandName.'
      );
    }

    if (
      !handler ||
      typeof handler.handle !== 'function'
    ) {
      throw new TypeError(
        'Command handler phải có hàm handle().'
      );
    }

    if (
      this.handlers.has(commandName)
    ) {
      throw new Error(
        `Command handler đã được đăng ký: ${commandName}`
      );
    }

    this.handlers.set(
      commandName,
      handler
    );

    return this;
  }

  async execute(command) {
    if (!command) {
      throw new TypeError(
        'CommandBus.execute yêu cầu command.'
      );
    }

    const commandName =
      command.constructor.name;

    const handler =
      this.handlers.get(
        commandName
      );

    if (!handler) {
      throw new Error(
        `Không tìm thấy handler cho command: ${commandName}`
      );
    }

    return handler.handle(
      command
    );
  }

  has(commandName) {
    return this.handlers.has(
      commandName
    );
  }
}

module.exports =
  CommandBus;

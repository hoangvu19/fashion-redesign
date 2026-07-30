class CreateAddressHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'CreateAddressHandler yêu cầu addressRepository.'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(command) {
    return this.addressRepository
      .create({
        userId:
          command.userId,

        recipientName:
          command.recipientName,

        phoneNumber:
          command.phoneNumber,

        addressDetail:
          command.addressDetail,

        city:
          command.city,

        isDefault:
          command.isDefault
      });
  }
}

module.exports =
  CreateAddressHandler;
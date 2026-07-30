const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class SetDefaultAddressHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'SetDefaultAddressHandler yêu cầu addressRepository.'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(command) {
    const defaultAddress =
      await this.addressRepository
        .setDefault({
          userId:
            command.userId,

          addressId:
            command.addressId
        });

    if (!defaultAddress) {
      throw new NotFoundError(
        'Không tìm thấy địa chỉ cần đặt làm mặc định.',
        'ADDRESS_NOT_FOUND'
      );
    }

    return defaultAddress;
  }
}

module.exports =
  SetDefaultAddressHandler;
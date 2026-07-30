const GetUserAddressesQuery = require(
  '../../application/queries/get-user-addresses/GetUserAddressesQuery'
);

const GetAddressByIdQuery = require(
  '../../application/queries/get-address-by-id/GetAddressByIdQuery'
);

const CreateAddressCommand = require(
  '../../application/commands/create-address/CreateAddressCommand'
);

const UpdateAddressCommand = require(
  '../../application/commands/update-address/UpdateAddressCommand'
);

const SetDefaultAddressCommand = require(
  '../../application/commands/set-default-address/SetDefaultAddressCommand'
);

const DeleteAddressCommand = require(
  '../../application/commands/delete-address/DeleteAddressCommand'
);

const {
  presentAddress,
  presentAddressList,
  presentDeleteAddressResult
} = require(
  './address.presenter'
);

class AddressController {
  constructor(
    commandBus,
    queryBus
  ) {
    if (!commandBus) {
      throw new TypeError(
        'AddressController yêu cầu commandBus.'
      );
    }

    if (!queryBus) {
      throw new TypeError(
        'AddressController yêu cầu queryBus.'
      );
    }

    this.commandBus =
      commandBus;

    this.queryBus =
      queryBus;

    this.getAddresses =
      this.getAddresses.bind(this);

    this.getAddressById =
      this.getAddressById.bind(this);

    this.createAddress =
      this.createAddress.bind(this);

    this.updateAddress =
      this.updateAddress.bind(this);

    this.setDefaultAddress =
      this.setDefaultAddress.bind(this);

    this.deleteAddress =
      this.deleteAddress.bind(this);
  }

  async getAddresses(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetUserAddressesQuery({
          userId:
            request.user.id
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentAddressList(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async getAddressById(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetAddressByIdQuery({
          userId:
            request.user.id,

          addressId:
            request.params
              .addressId
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentAddress(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async createAddress(
    request,
    response,
    next
  ) {
    try {
      const command =
        new CreateAddressCommand({
          userId:
            request.user.id,

          recipientName:
            request.body
              ?.recipientName,

          phoneNumber:
            request.body
              ?.phoneNumber,

          addressDetail:
            request.body
              ?.addressDetail,

          city:
            request.body
              ?.city,

          isDefault:
            request.body
              ?.isDefault
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(201)
        .json({
          success: true,

          data:
            presentAddress(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async updateAddress(
    request,
    response,
    next
  ) {
    try {
      const command =
        new UpdateAddressCommand({
          userId:
            request.user.id,

          addressId:
            request.params
              .addressId,

          recipientName:
            request.body
              ?.recipientName,

          phoneNumber:
            request.body
              ?.phoneNumber,

          addressDetail:
            request.body
              ?.addressDetail,

          city:
            request.body
              ?.city
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentAddress(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async setDefaultAddress(
    request,
    response,
    next
  ) {
    try {
      const command =
        new SetDefaultAddressCommand({
          userId:
            request.user.id,

          addressId:
            request.params
              .addressId
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentAddress(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async deleteAddress(
    request,
    response,
    next
  ) {
    try {
      const command =
        new DeleteAddressCommand({
          userId:
            request.user.id,

          addressId:
            request.params
              .addressId
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentDeleteAddressResult(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  AddressController;
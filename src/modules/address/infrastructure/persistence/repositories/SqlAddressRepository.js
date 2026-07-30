const sql = require('mssql');

const AddressRepository = require(
  '../../../domain/repositories/AddressRepository'
);

const {
  findActiveAddressesByUserIdQuery,
  countActiveAddressesForUserQuery,
  clearDefaultAddressesForUserQuery,
  insertAddressQuery,
  updateAddressQuery,
  findActiveAddressesForDefaultUpdateQuery,
  setDefaultAddressQuery,
  findActiveAddressesForDeleteQuery,
  softDeleteAddressQuery,
  findActiveAddressByIdForUserQuery
} = require(
  '../queries/address.queries'
);

class SqlAddressRepository
  extends AddressRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlAddressRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlAddressRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  createUserIdParameter(
    userId
  ) {
    return {
      value:
        userId,

      type:
        sql.BigInt
    };
  }

  createAddressIdParameter(
    addressId
  ) {
    return {
      value:
        addressId,

      type:
        sql.BigInt
    };
  }

  createOptionalParameter(
    value,
    type
  ) {
    return {
      value:
        value === undefined
          ? null
          : value,

      type
    };
  }

  async findActiveByUserId(
    userId
  ) {
    return this.queryExecutor.many(
      findActiveAddressesByUserIdQuery,
      {
        userId:
          this.createUserIdParameter(
            userId
          )
      }
    );
  }

  async findActiveByIdForUser({
    userId,
    addressId
  }) {
    const address =
      await this.queryExecutor.first(
        findActiveAddressByIdForUserQuery,
        {
          userId:
            this.createUserIdParameter(
              userId
            ),

          addressId:
            this.createAddressIdParameter(
              addressId
            )
        }
      );

    return address ??
      null;
  }

  async create({
    userId,
    recipientName,
    phoneNumber,
    addressDetail,
    city,
    isDefault
  }) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const userIdParameter =
          this.createUserIdParameter(
            userId
          );

        const addressCount =
          await this.queryExecutor.first(
            countActiveAddressesForUserQuery,
            {
              userId:
                userIdParameter
            },
            context
          );

        const activeCount =
          Math.max(
            0,
            Number(
              addressCount?.activeCount ||
              0
            )
          );

        const effectiveIsDefault =
          isDefault ||
          activeCount === 0;

        if (effectiveIsDefault) {
          await this.queryExecutor.execute(
            clearDefaultAddressesForUserQuery,
            {
              userId:
                userIdParameter
            },
            context
          );
        }

        const createdAddress =
          await this.queryExecutor.first(
            insertAddressQuery,
            {
              userId:
                userIdParameter,

              recipientName: {
                value:
                  recipientName,

                type:
                  sql.VarChar(255)
              },

              phoneNumber: {
                value:
                  phoneNumber,

                type:
                  sql.VarChar(20)
              },

              addressDetail: {
                value:
                  addressDetail,

                type:
                  sql.NVarChar(
                    sql.MAX
                  )
              },

              city: {
                value:
                  city,

                type:
                  sql.VarChar(100)
              },

              isDefault: {
                value:
                  effectiveIsDefault,

                type:
                  sql.Bit
              }
            },
            context
          );

        if (!createdAddress) {
          throw new Error(
            'Không thể đọc địa chỉ vừa tạo.'
          );
        }

        return createdAddress;
      }
    );
  }

  async update({
    userId,
    addressId,
    recipientName,
    phoneNumber,
    addressDetail,
    city
  }) {
    const updatedAddress =
      await this.queryExecutor.first(
        updateAddressQuery,
        {
          userId:
            this.createUserIdParameter(
              userId
            ),

          addressId:
            this.createAddressIdParameter(
              addressId
            ),

          recipientName:
            this.createOptionalParameter(
              recipientName,
              sql.VarChar(255)
            ),

          phoneNumber:
            this.createOptionalParameter(
              phoneNumber,
              sql.VarChar(20)
            ),

          addressDetail:
            this.createOptionalParameter(
              addressDetail,
              sql.NVarChar(
                sql.MAX
              )
            ),

          city:
            this.createOptionalParameter(
              city,
              sql.VarChar(100)
            )
        }
      );

    return updatedAddress ??
      null;
  }

  async setDefault({
    userId,
    addressId
  }) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const userIdParameter =
          this.createUserIdParameter(
            userId
          );

        const addressIdParameter =
          this.createAddressIdParameter(
            addressId
          );

        const activeAddresses =
          await this.queryExecutor.many(
            findActiveAddressesForDefaultUpdateQuery,
            {
              userId:
                userIdParameter
            },
            context
          );

        const selectedAddress =
          activeAddresses.find(
            address =>
              String(address.id) ===
              String(addressId)
          );

        if (!selectedAddress) {
          return null;
        }

        const defaultAddressCount =
          activeAddresses.filter(
            address =>
              Boolean(
                address.isDefault
              )
          ).length;

        if (
          Boolean(
            selectedAddress.isDefault
          ) &&
          defaultAddressCount === 1
        ) {
          return selectedAddress;
        }

        await this.queryExecutor.execute(
          clearDefaultAddressesForUserQuery,
          {
            userId:
              userIdParameter
          },
          context
        );

        const updatedAddress =
          await this.queryExecutor.first(
            setDefaultAddressQuery,
            {
              userId:
                userIdParameter,

              addressId:
                addressIdParameter
            },
            context
          );

        if (!updatedAddress) {
          throw new Error(
            'Không thể đặt địa chỉ mặc định.'
          );
        }

        return updatedAddress;
      }
    );
  }

  async softDelete({
    userId,
    addressId
  }) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const userIdParameter =
          this.createUserIdParameter(
            userId
          );

        const addressIdParameter =
          this.createAddressIdParameter(
            addressId
          );

        const activeAddresses =
          await this.queryExecutor.many(
            findActiveAddressesForDeleteQuery,
            {
              userId:
                userIdParameter
            },
            context
          );

        const selectedAddress =
          activeAddresses.find(
            address =>
              String(address.id) ===
              String(addressId)
          );

        if (!selectedAddress) {
          return null;
        }

        const deletedAddress =
          await this.queryExecutor.first(
            softDeleteAddressQuery,
            {
              userId:
                userIdParameter,

              addressId:
                addressIdParameter
            },
            context
          );

        if (!deletedAddress) {
          throw new Error(
            'Không thể xóa địa chỉ.'
          );
        }

        let replacementDefaultAddress =
          null;

        if (
          Boolean(
            selectedAddress.isDefault
          )
        ) {
          const replacementAddress =
            activeAddresses.find(
              address =>
                String(address.id) !==
                String(addressId)
            );

          if (replacementAddress) {
            await this.queryExecutor.execute(
              clearDefaultAddressesForUserQuery,
              {
                userId:
                  userIdParameter
              },
              context
            );

            replacementDefaultAddress =
              await this.queryExecutor.first(
                setDefaultAddressQuery,
                {
                  userId:
                    userIdParameter,

                  addressId:
                    this.createAddressIdParameter(
                      replacementAddress.id
                    )
                },
                context
              );

            if (
              !replacementDefaultAddress
            ) {
              throw new Error(
                'Không thể chuyển địa chỉ mặc định.'
              );
            }
          }
        }

        return {
          deletedAddressId:
            String(
              deletedAddress.id
            ),

          replacementDefaultAddress
        };
      }
    );
  }
}

module.exports =
  SqlAddressRepository;
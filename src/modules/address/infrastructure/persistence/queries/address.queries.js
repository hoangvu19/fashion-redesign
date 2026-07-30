const findActiveAddressesByUserIdQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    address_row.id_user
  ) AS userId,

  address_row.recipient_name
    AS recipientName,

  address_row.phone_recipient
    AS phoneNumber,

  address_row.address_detail
    AS addressDetail,

  address_row.city,

  ISNULL(
    address_row.is_default,
    0
  ) AS isDefault

FROM dbo.user_addresses
  AS address_row

WHERE
  address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0

ORDER BY
  ISNULL(
    address_row.is_default,
    0
  ) DESC,

  address_row.id_address DESC;
`;

const countActiveAddressesForUserQuery = `
SELECT
  COUNT_BIG(1)
    AS activeCount

FROM dbo.user_addresses
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE
  id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;
`;

const clearDefaultAddressesForUserQuery = `
UPDATE dbo.user_addresses
SET
  is_default =
    0

WHERE
  id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0

  AND ISNULL(
    is_default,
    0
  ) = 1;
`;

const insertAddressQuery = `
INSERT INTO dbo.user_addresses
(
  id_user,
  recipient_name,
  phone_recipient,
  address_detail,
  city,
  is_default,
  is_deleted
)

OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    INSERTED.id_user
  ) AS userId,

  INSERTED.recipient_name
    AS recipientName,

  INSERTED.phone_recipient
    AS phoneNumber,

  INSERTED.address_detail
    AS addressDetail,

  INSERTED.city,

  ISNULL(
    INSERTED.is_default,
    0
  ) AS isDefault

VALUES
(
  @userId,
  @recipientName,
  @phoneNumber,
  @addressDetail,
  @city,
  @isDefault,
  0
);
`;

const updateAddressQuery = `
UPDATE dbo.user_addresses
SET
  recipient_name =
    COALESCE(
      @recipientName,
      recipient_name
    ),

  phone_recipient =
    COALESCE(
      @phoneNumber,
      phone_recipient
    ),

  address_detail =
    COALESCE(
      @addressDetail,
      address_detail
    ),

  city =
    COALESCE(
      @city,
      city
    )

OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    INSERTED.id_user
  ) AS userId,

  INSERTED.recipient_name
    AS recipientName,

  INSERTED.phone_recipient
    AS phoneNumber,

  INSERTED.address_detail
    AS addressDetail,

  INSERTED.city,

  ISNULL(
    INSERTED.is_default,
    0
  ) AS isDefault

WHERE
  id_address =
    @addressId

  AND id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;
`;

const findActiveAddressesForDefaultUpdateQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    address_row.id_user
  ) AS userId,

  address_row.recipient_name
    AS recipientName,

  address_row.phone_recipient
    AS phoneNumber,

  address_row.address_detail
    AS addressDetail,

  address_row.city,

  ISNULL(
    address_row.is_default,
    0
  ) AS isDefault

FROM dbo.user_addresses
  AS address_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE
  address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0

ORDER BY
  address_row.id_address;
`;

const setDefaultAddressQuery = `
UPDATE dbo.user_addresses
SET
  is_default =
    1

OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    INSERTED.id_user
  ) AS userId,

  INSERTED.recipient_name
    AS recipientName,

  INSERTED.phone_recipient
    AS phoneNumber,

  INSERTED.address_detail
    AS addressDetail,

  INSERTED.city,

  ISNULL(
    INSERTED.is_default,
    0
  ) AS isDefault

WHERE
  id_address =
    @addressId

  AND id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;
`;


const findActiveAddressesForDeleteQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS id,

  ISNULL(
    address_row.is_default,
    0
  ) AS isDefault

FROM dbo.user_addresses
  AS address_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE
  address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0

ORDER BY
  address_row.id_address DESC;
`;
const softDeleteAddressQuery = `
UPDATE dbo.user_addresses
SET
  is_deleted =
    1,

  is_default =
    0

OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    INSERTED.id_user
  ) AS userId

WHERE
  id_address =
    @addressId

  AND id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;
`;

const findActiveAddressByIdForUserQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS id,

  CONVERT(
    VARCHAR(30),
    address_row.id_user
  ) AS userId,

  address_row.recipient_name
    AS recipientName,

  address_row.phone_recipient
    AS phoneNumber,

  address_row.address_detail
    AS addressDetail,

  address_row.city
    AS city,

  ISNULL(
    address_row.is_default,
    0
  ) AS isDefault

FROM dbo.user_addresses
  AS address_row

WHERE
  address_row.id_address =
    @addressId

  AND address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0;
`;

module.exports = {
  findActiveAddressByIdForUserQuery,
  softDeleteAddressQuery,
  findActiveAddressesForDeleteQuery,
  findActiveAddressesByUserIdQuery,
  countActiveAddressesForUserQuery,
  clearDefaultAddressesForUserQuery,
  insertAddressQuery,
  updateAddressQuery,
  findActiveAddressesForDefaultUpdateQuery,
  setDefaultAddressQuery
};
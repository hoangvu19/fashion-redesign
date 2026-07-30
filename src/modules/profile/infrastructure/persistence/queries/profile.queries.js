const findProfileOverviewQuery = `
SELECT TOP (1)
  u.id_user AS id,
  u.full_name AS fullName,
  u.email,
  u.phone_number AS phoneNumber,
  u.avatar_url AS avatarUrl,
  u.status_user AS status,

  COALESCE(
    up.joined_at,
    u.joined_at,
    u.created_at
  ) AS joinedAt,

  up.gender,
  up.birthdate,

  mt.name_tier AS membershipTierCode,
  mt.min_points AS membershipMinimumPoints,
  mt.discount_rate AS membershipDiscountRate,

  ISNULL(
    lp.current_points,
    0
  ) AS currentPoints,

  ISNULL(
    lp.accumulated_points,
    0
  ) AS accumulatedPoints,

  ISNULL(
    (
      SELECT COUNT_BIG(*)
      FROM dbo.orders AS profile_order
      WHERE profile_order.id_user =
            u.id_user
    ),
    0
  ) AS orderCount,

  ISNULL(
    (
      SELECT SUM(
        CONVERT(
          BIGINT,
          paid_order.total_amount
        )
      )
      FROM dbo.orders AS paid_order
      WHERE
        paid_order.id_user =
          u.id_user

        AND UPPER(
          ISNULL(
            paid_order.payment_status,
            ''
          )
        ) = 'PAID'
    ),
    0
  ) AS totalSpent,

  ISNULL(
    (
      SELECT COUNT_BIG(*)
      FROM dbo.user_vouchers AS user_voucher
      WHERE
        user_voucher.id_user =
          u.id_user

        AND ISNULL(
          user_voucher.is_used,
          0
        ) = 0
    ),
    0
  ) AS voucherCount,

  ISNULL(
    (
      SELECT COUNT_BIG(*)
      FROM dbo.wishlists AS wishlist
      INNER JOIN dbo.wishlist_items AS wishlist_item
        ON wishlist_item.id_wishlist =
           wishlist.id_wishlist
      WHERE wishlist.id_user =
            u.id_user
    ),
    0
  ) AS favoriteCount

FROM dbo.users AS u

LEFT JOIN dbo.user_profiles AS up
  ON up.id_user =
     u.id_user

LEFT JOIN dbo.membership_tiers AS mt
  ON mt.id_tier =
     up.id_tier

LEFT JOIN dbo.loyalty_points AS lp
  ON lp.id_user =
     u.id_user

WHERE
  u.id_user =
    @userId

  AND ISNULL(
    u.is_deleted,
    0
  ) = 0;
`;

const findProfileAddressesQuery = `
SELECT
  address_row.id_address AS id,
  address_row.recipient_name AS recipientName,
  address_row.phone_recipient AS phoneNumber,
  address_row.address_detail AS addressDetail,
  address_row.city,
  ISNULL(
    address_row.is_default,
    0
  ) AS isDefault

FROM dbo.user_addresses AS address_row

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

const findRecentProfileOrdersQuery = `
SELECT TOP (5)
  order_row.id_order AS id,
  order_row.order_status AS status,
  order_row.payment_status AS paymentStatus,
  order_row.total_amount AS total,
  order_row.created_at AS createdAt,

  COALESCE(
    first_item.productName,
    CONCAT(
      N'Đơn hàng ',
      order_row.id_order
    )
  ) AS title,

  first_item.imageUrl

FROM dbo.orders AS order_row

OUTER APPLY
(
  SELECT TOP (1)
    product_row.base_name_product AS productName,

    COALESCE(
      product_image.url_image,
      product_row.image_url_product
    ) AS imageUrl

  FROM dbo.order_items AS order_item

  INNER JOIN dbo.product_variants AS variant_row
    ON variant_row.id_variant =
       order_item.id_variant

  INNER JOIN dbo.products AS product_row
    ON product_row.id_product =
       variant_row.id_product

  OUTER APPLY
  (
    SELECT TOP (1)
      image_row.url_image

    FROM dbo.product_images AS image_row

    WHERE image_row.id_product =
          product_row.id_product

    ORDER BY
      ISNULL(
        image_row.sort_order,
        999999
      ),

      image_row.id_product_image
  ) AS product_image

  WHERE order_item.id_order =
        order_row.id_order

  ORDER BY
    order_item.id_order_item
) AS first_item

WHERE order_row.id_user =
      @userId

ORDER BY
  order_row.created_at DESC,
  order_row.id_order DESC;
`;

const findPhoneOwnerQuery = `
SELECT TOP (1)
  user_row.id_user AS id

FROM dbo.users AS user_row

WHERE
  user_row.phone_number =
    @phoneNumber

  AND user_row.id_user <>
    @excludedUserId

  AND ISNULL(
    user_row.is_deleted,
    0
  ) = 0;
`;

const updateAccountProfileQuery = `
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET QUOTED_IDENTIFIER ON;
SET NUMERIC_ROUNDABORT OFF;

UPDATE dbo.users
SET
  full_name =
    CASE
      WHEN @hasFullName = 1
        THEN @fullName
      ELSE full_name
    END,

  phone_number =
    CASE
      WHEN @hasPhoneNumber = 1
        THEN @phoneNumber
      ELSE phone_number
    END,

  avatar_url =
    CASE
      WHEN @hasAvatarUrl = 1
        THEN @avatarUrl
      ELSE avatar_url
    END,

  updated_at =
    SYSUTCDATETIME()

WHERE
  id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;

SELECT
  @@ROWCOUNT AS affectedRows;
`;

const ensureUserProfileQuery = `
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;

IF NOT EXISTS
(
  SELECT 1
  FROM dbo.user_profiles
  WHERE id_user =
        @userId
)
BEGIN
  DECLARE @defaultTierId INT;

  SELECT TOP (1)
    @defaultTierId =
      id_tier
  FROM dbo.membership_tiers
  WHERE name_tier =
        'BRONZE';

  INSERT INTO dbo.user_profiles
  (
    id_user,
    id_tier,
    gender,
    birthdate,
    joined_at
  )
  SELECT
    user_row.id_user,
    @defaultTierId,
    NULL,
    NULL,

    COALESCE(
      user_row.joined_at,
      user_row.created_at,
      SYSUTCDATETIME()
    )

  FROM dbo.users AS user_row

  WHERE user_row.id_user =
        @userId;
END;
`;

const updateProfileDetailsQuery = `
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET QUOTED_IDENTIFIER ON;
SET NUMERIC_ROUNDABORT OFF;

UPDATE dbo.user_profiles
SET
  gender =
    CASE
      WHEN @hasGender = 1
        THEN @gender
      ELSE gender
    END,

  birthdate =
    CASE
      WHEN @hasBirthdate = 1
        THEN @birthdate
      ELSE birthdate
    END

WHERE id_user =
      @userId;
`;

module.exports = {
  findProfileOverviewQuery,
  findProfileAddressesQuery,
  findRecentProfileOrdersQuery,
  findPhoneOwnerQuery,
  updateAccountProfileQuery,
  ensureUserProfileQuery,
  updateProfileDetailsQuery
};
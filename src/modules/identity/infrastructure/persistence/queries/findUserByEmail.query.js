const findUserByEmailQuery = `
SELECT TOP (1)
  userInfo.id_user AS id,
  userInfo.email,
  userInfo.password_hash AS passwordHash,
  userInfo.full_name AS fullName,
  userInfo.phone_number AS phoneNumber,
  userInfo.avatar_url AS avatarUrl,
  userInfo.status_user AS status,
  userInfo.email_verified_at AS emailVerifiedAt,
  userInfo.joined_at AS joinedAt,
  userInfo.created_at AS createdAt,
  userInfo.updated_at AS updatedAt,
  ISNULL(
    userInfo.is_deleted,
    0
  ) AS isDeleted
FROM dbo.users AS userInfo
WHERE
  LOWER(userInfo.email) =
    LOWER(@email);
`;

module.exports =
  findUserByEmailQuery;
const markUserEmailVerifiedQuery = `
UPDATE dbo.users
SET
  email_verified_at =
    COALESCE(
      email_verified_at,
      SYSUTCDATETIME()
    ),

  status_user =
    'ACTIVE',

  updated_at =
    SYSUTCDATETIME()
OUTPUT
  INSERTED.id_user AS id,
  INSERTED.email,
  INSERTED.password_hash AS passwordHash,
  INSERTED.full_name AS fullName,
  INSERTED.phone_number AS phoneNumber,
  INSERTED.avatar_url AS avatarUrl,
  INSERTED.status_user AS status,
  INSERTED.email_verified_at AS emailVerifiedAt,
  INSERTED.joined_at AS joinedAt,
  INSERTED.created_at AS createdAt,
  INSERTED.updated_at AS updatedAt,
  INSERTED.is_deleted AS isDeleted
WHERE
  id_user =
    @userId

  AND ISNULL(
    is_deleted,
    0
  ) = 0;
`;

module.exports =
  markUserEmailVerifiedQuery;
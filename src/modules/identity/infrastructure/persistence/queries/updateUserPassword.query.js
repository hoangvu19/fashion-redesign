const updateUserPasswordQuery = `
UPDATE dbo.users

SET
  password_hash =
    @passwordHash,

  updated_at =
    SYSUTCDATETIME()

OUTPUT
  INSERTED.id_user AS id,
  INSERTED.email,
  INSERTED.full_name AS fullName,
  INSERTED.phone_number AS phoneNumber,
  INSERTED.avatar_url AS avatarUrl,
  INSERTED.status_user AS status,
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
  updateUserPasswordQuery;
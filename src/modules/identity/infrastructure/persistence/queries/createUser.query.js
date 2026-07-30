const createUserQuery = `
INSERT INTO dbo.users
(
  email,
  password_hash,
  full_name,
  phone_number,
  status_user,
  email_verified_at,
  joined_at,
  created_at,
  updated_at,
  is_deleted
)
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
VALUES
(
  @email,
  @passwordHash,
  @fullName,
  @phoneNumber,
  @status,
  NULL,
  SYSUTCDATETIME(),
  SYSUTCDATETIME(),
  SYSUTCDATETIME(),
  0
);
`;

module.exports =
  createUserQuery;
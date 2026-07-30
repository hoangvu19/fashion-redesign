const createPasswordResetChallengeQuery = `
UPDATE dbo.identity_otp_challenges

SET
  status_challenge =
    'REVOKED',

  updated_at =
    SYSUTCDATETIME()

WHERE
  id_user =
    @userId

  AND purpose =
    'PASSWORD_RESET'

  AND status_challenge IN (
    'ACTIVE',
    'VERIFIED'
  );

INSERT INTO dbo.identity_otp_challenges (
  id_user,
  email,
  purpose,
  otp_hash,
  status_challenge,
  attempt_count,
  max_attempts,
  expires_at,
  created_at,
  updated_at
)

OUTPUT
  INSERTED.id_challenge AS id,
  INSERTED.id_user AS userId,
  INSERTED.email,
  INSERTED.purpose,
  INSERTED.otp_hash AS otpHash,
  INSERTED.status_challenge AS status,
  INSERTED.attempt_count AS attemptCount,
  INSERTED.max_attempts AS maxAttempts,
  INSERTED.expires_at AS expiresAt,
  INSERTED.created_at AS createdAt,
  INSERTED.updated_at AS updatedAt

VALUES (
  @userId,
  @email,
  'PASSWORD_RESET',
  @otpHash,
  'ACTIVE',
  0,
  @maxAttempts,
  @expiresAt,
  SYSUTCDATETIME(),
  SYSUTCDATETIME()
);
`;

module.exports =
  createPasswordResetChallengeQuery;
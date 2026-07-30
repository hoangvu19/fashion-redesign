const createChallenge = `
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
    'EMAIL_VERIFICATION'

  AND status_challenge =
    'ACTIVE';

INSERT INTO dbo.identity_otp_challenges
(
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
VALUES
(
  @userId,
  @email,
  'EMAIL_VERIFICATION',
  @otpHash,
  'ACTIVE',
  0,
  @maxAttempts,
  @expiresAt,
  SYSUTCDATETIME(),
  SYSUTCDATETIME()
);
`;

const findLatestActive = `
SELECT TOP (1)
  challenge.id_challenge AS id,
  challenge.id_user AS userId,
  challenge.email,
  challenge.purpose,
  challenge.otp_hash AS otpHash,
  challenge.status_challenge AS status,
  challenge.attempt_count AS attemptCount,
  challenge.max_attempts AS maxAttempts,
  challenge.expires_at AS expiresAt,
  challenge.verified_at AS verifiedAt,
  challenge.consumed_at AS consumedAt,
  challenge.created_at AS createdAt,
  challenge.updated_at AS updatedAt
FROM dbo.identity_otp_challenges
  AS challenge
WHERE
  LOWER(challenge.email) =
    LOWER(@email)

  AND challenge.purpose =
    'EMAIL_VERIFICATION'

  AND challenge.status_challenge =
    'ACTIVE'
ORDER BY
  challenge.created_at DESC,
  challenge.id_challenge DESC;
`;

const recordFailure = `
UPDATE dbo.identity_otp_challenges
SET
  attempt_count =
    attempt_count + 1,

  status_challenge =
    CASE
      WHEN attempt_count + 1 >=
        max_attempts
      THEN 'LOCKED'
      ELSE status_challenge
    END,

  updated_at =
    SYSUTCDATETIME()
OUTPUT
  INSERTED.id_challenge AS id,
  INSERTED.status_challenge AS status,
  INSERTED.attempt_count AS attemptCount,
  INSERTED.max_attempts AS maxAttempts
WHERE
  id_challenge =
    @challengeId

  AND status_challenge =
    'ACTIVE';
`;

const updateStatus = `
UPDATE dbo.identity_otp_challenges
SET
  status_challenge =
    @status,

  updated_at =
    SYSUTCDATETIME()
OUTPUT
  INSERTED.id_challenge AS id,
  INSERTED.status_challenge AS status
WHERE
  id_challenge =
    @challengeId

  AND status_challenge =
    'ACTIVE';
`;

const consume = `
UPDATE dbo.identity_otp_challenges
SET
  status_challenge =
    'CONSUMED',

  verified_at =
    SYSUTCDATETIME(),

  consumed_at =
    SYSUTCDATETIME(),

  updated_at =
    SYSUTCDATETIME()
OUTPUT
  INSERTED.id_challenge AS id,
  INSERTED.status_challenge AS status,
  INSERTED.consumed_at AS consumedAt
WHERE
  id_challenge =
    @challengeId

  AND status_challenge =
    'ACTIVE'

  AND expires_at >
    SYSUTCDATETIME();
`;

module.exports = {
  createChallenge,
  findLatestActive,
  recordFailure,
  updateStatus,
  consume
};
const recordPasswordResetFailureQuery = `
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
  INSERTED.id_user AS userId,
  INSERTED.email,
  INSERTED.otp_hash AS otpHash,
  INSERTED.status_challenge AS status,
  INSERTED.attempt_count AS attemptCount,
  INSERTED.max_attempts AS maxAttempts,
  INSERTED.expires_at AS expiresAt

WHERE
  id_challenge =
    @challengeId

  AND status_challenge =
    'ACTIVE';
`;

module.exports =
  recordPasswordResetFailureQuery;
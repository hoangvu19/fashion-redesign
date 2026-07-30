const consumePasswordResetChallengeQuery = `
UPDATE dbo.identity_otp_challenges

SET
  status_challenge =
    'CONSUMED',

  verified_at =
    COALESCE(
      verified_at,
      SYSUTCDATETIME()
    ),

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

module.exports =
  consumePasswordResetChallengeQuery;
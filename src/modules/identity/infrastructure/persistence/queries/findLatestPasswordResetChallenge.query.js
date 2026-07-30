const findLatestPasswordResetChallengeQuery = `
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
    'PASSWORD_RESET'

  AND challenge.status_challenge =
    'ACTIVE'

ORDER BY
  challenge.created_at DESC,
  challenge.id_challenge DESC;
`;

module.exports =
  findLatestPasswordResetChallengeQuery;
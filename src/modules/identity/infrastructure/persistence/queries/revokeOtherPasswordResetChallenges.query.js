const revokeOtherPasswordResetChallengesQuery = `
UPDATE dbo.identity_otp_challenges

SET
  status_challenge =
    'REVOKED',

  updated_at =
    SYSUTCDATETIME()

WHERE
  id_user =
    @userId

  AND id_challenge <>
    @exceptChallengeId

  AND purpose =
    'PASSWORD_RESET'

  AND status_challenge IN (
    'ACTIVE',
    'VERIFIED'
  );
`;

module.exports =
  revokeOtherPasswordResetChallengesQuery;
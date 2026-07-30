const updatePasswordResetStatusQuery = `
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

  AND status_challenge IN (
    'ACTIVE',
    'VERIFIED'
  );
`;

module.exports =
  updatePasswordResetStatusQuery;
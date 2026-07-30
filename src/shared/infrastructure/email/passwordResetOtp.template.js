function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function createPasswordResetOtpTemplate({
  fullName,
  otp,
  expiresInMinutes
}) {
  const safeName =
    escapeHtml(
      fullName || 'bạn'
    );

  const safeOtp =
    escapeHtml(otp);

  const safeExpires =
    Number(expiresInMinutes);

  return {
    subject:
      `${otp} là mã đặt lại mật khẩu ZanyShop`,

    text: [
      `Xin chào ${fullName || 'bạn'},`,
      '',
      `Mã OTP đặt lại mật khẩu của bạn là: ${otp}`,
      `Mã có hiệu lực trong ${safeExpires} phút.`,
      '',
      'Không chia sẻ mã này với bất kỳ ai.',
      'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.'
    ].join('\n'),

    html: `
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    >
    <title>Đặt lại mật khẩu ZanyShop</title>
  </head>

  <body style="
    margin:0;
    padding:0;
    background:#f4f6f8;
    font-family:Arial,Helvetica,sans-serif;
    color:#171717;
  ">
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      style="
        width:100%;
        background:#f4f6f8;
        padding:32px 16px;
      "
    >
      <tr>
        <td align="center">
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            style="
              max-width:560px;
              background:#ffffff;
              border-radius:16px;
              overflow:hidden;
              box-shadow:0 4px 20px rgba(0,0,0,.06);
            "
          >
            <tr>
              <td style="
                padding:28px 32px;
                background:#111827;
                color:#ffffff;
              ">
                <div style="
                  font-size:24px;
                  font-weight:700;
                ">
                  ZanyShop
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:32px;">
                <h1 style="
                  margin:0 0 18px;
                  font-size:24px;
                ">
                  Đặt lại mật khẩu
                </h1>

                <p style="
                  margin:0 0 16px;
                  line-height:1.6;
                ">
                  Xin chào ${safeName},
                </p>

                <p style="
                  margin:0 0 24px;
                  line-height:1.6;
                ">
                  Sử dụng mã dưới đây để đặt lại
                  mật khẩu tài khoản ZanyShop:
                </p>

                <div style="
                  margin:24px 0;
                  padding:20px;
                  background:#f3f4f6;
                  border-radius:12px;
                  text-align:center;
                  font-size:34px;
                  font-weight:700;
                  letter-spacing:10px;
                ">
                  ${safeOtp}
                </div>

                <p style="
                  margin:0 0 12px;
                  line-height:1.6;
                ">
                  Mã có hiệu lực trong
                  <strong>${safeExpires} phút</strong>.
                </p>

                <p style="
                  margin:0;
                  color:#6b7280;
                  font-size:14px;
                  line-height:1.6;
                ">
                  Không chia sẻ OTP với bất kỳ ai.
                  Nếu bạn không yêu cầu đổi mật khẩu,
                  hãy bỏ qua email này.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `.trim()
  };
}

module.exports = {
  createPasswordResetOtpTemplate
};
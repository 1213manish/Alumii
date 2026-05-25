<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Verify Your Email — LPU Alumni Portal</title>
</head>
<body style="font-family: 'Inter', Arial, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:40px 20px;">
  <div style="max-width:560px; margin:0 auto; background:#1e293b; border-radius:16px; overflow:hidden; border:1px solid rgba(255,255,255,0.08);">
    <div style="background:linear-gradient(135deg,#312e81,#4338ca); padding:40px; text-align:center;">
      <h1 style="color:#fff; font-size:24px; margin:0; font-weight:700;">LPU Alumni Portal</h1>
      <p style="color:rgba(255,255,255,0.7); margin:8px 0 0;">Lovely Professional University</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#fff; font-size:20px; margin:0 0 16px;">Verify Your Email Address</h2>
      <p style="color:#94a3b8; line-height:1.7; margin:0 0 24px;">
        Hi {{ $user->name }},<br><br>
        Thank you for registering on the LPU Alumni Portal. Please enter the OTP below to verify your email address.
      </p>
      <div style="text-align:center; margin:32px 0;">
        <div style="display:inline-block;background:#312e81;color:#fff;padding:16px 32px;border-radius:12px;font-weight:700;font-size:32px;letter-spacing:8px;border:1px solid rgba(255,255,255,0.2);">
          {{ $user->email_verification_token }}
        </div>
      </div>
      <p style="color:#64748b; font-size:13px; margin:24px 0 0;">
        If you did not create an account, no further action is required.
      </p>
    </div>
    <div style="padding:20px 40px; border-top:1px solid rgba(255,255,255,0.08); text-align:center;">
      <p style="color:#475569; font-size:12px; margin:0;">© 2025 Lovely Professional University. All rights reserved.</p>
    </div>
  </div>
</body>
</html>

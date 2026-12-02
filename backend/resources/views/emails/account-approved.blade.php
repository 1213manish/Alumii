<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Account Approved — LPU Alumni Portal</title>
</head>
<body style="font-family: 'Inter', Arial, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:40px 20px;">
  <div style="max-width:560px; margin:0 auto; background:#1e293b; border-radius:16px; overflow:hidden; border:1px solid rgba(255,255,255,0.08);">
    <div style="background:linear-gradient(135deg,#312e81,#4338ca); padding:40px; text-align:center;">
      <h1 style="color:#fff; font-size:24px; margin:0; font-weight:700;">LPU Alumni Portal</h1>
      <p style="color:rgba(255,255,255,0.7); margin:8px 0 0;">Lovely Professional University</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#fff; font-size:20px; margin:0 0 16px;">Congratulations! Your Account is Approved</h2>
      <p style="color:#94a3b8; line-height:1.7; margin:0 0 24px;">
        Hi {{ $user->name }},<br><br>
        We are thrilled to inform you that your alumni profile has been reviewed and successfully approved by the administration.
      </p>
      <p style="color:#94a3b8; line-height:1.7; margin:0 0 24px;">
        You now have complete access to the LPU Alumni Portal! Connect with your peers, explore top job opportunities, seek mentorship, register for exciting events, and keep up with alumni stories.
      </p>
      <div style="text-align:center; margin:32px 0;">
        <a href="{{ config('app.frontend_url', 'http://localhost:5173') }}/login" style="display:inline-block; background:#4f46e5; color:#fff; text-decoration:none; padding:14px 32px; border-radius:12px; font-weight:600; font-size:16px;">
          Log In to Portal
        </a>
      </div>
      <p style="color:#64748b; font-size:13px; margin:24px 0 0;">
        If you have any questions or require support, please reply to this email to reach our alumni helpdesk.
      </p>
    </div>
    <div style="padding:20px 40px; border-top:1px solid rgba(255,255,255,0.08); text-align:center;">
      <p style="color:#475569; font-size:12px; margin:0;">© 2025 Lovely Professional University. All rights reserved.</p>
    </div>
  </div>
</body>
</html>

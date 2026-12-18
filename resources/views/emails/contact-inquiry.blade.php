<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Portfolio Inquiry</title>
</head>
<body style="margin:0;padding:24px;background-color:#eff1ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#141613;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:18px;border:1px solid #e2e6df;overflow:hidden;">
    <tr>
      <td style="padding:26px 30px;background-color:#141613;color:#ffffff;">
        <div style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:rgba(139,200,32,0.18);color:#a3dc34;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:10px;">
          PORTFOLIO INQUIRY
        </div>
        <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:600;color:#ffffff;">
          New message from {{ $senderName }}
        </h1>
        <p style="margin:6px 0 0;font-size:13px;color:#b8bfb5;">
          Received via Get in Touch form · {{ $sentAt }}
        </p>
      </td>
    </tr>

    <tr>
      <td style="padding:26px 30px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f8f5;border:1px solid #e5e9e2;border-radius:12px;margin-bottom:20px;">
          <tr>
            <td style="padding:14px 18px;border-bottom:1px solid #e5e9e2;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6e746b;font-weight:600;">Sender Name</div>
              <div style="font-size:15px;font-weight:600;color:#141613;margin-top:3px;">{{ $senderName }}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 18px;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6e746b;font-weight:600;">Email Address</div>
              <div style="font-size:15px;margin-top:3px;">
                <a href="mailto:{{ $senderEmail }}" style="color:#5c940d;text-decoration:none;font-weight:600;">{{ $senderEmail }}</a>
              </div>
            </td>
          </tr>
        </table>

        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6e746b;font-weight:600;margin-bottom:8px;">
          Message
        </div>
        <div style="padding:18px;background-color:#ffffff;border:1px solid #e2e6df;border-left:4px solid #8bc820;border-radius:10px;font-size:14.5px;line-height:1.65;color:#272a25;">
          {!! nl2br(e($inquiryMessage)) !!}
        </div>

        <div style="margin-top:24px;">
          <a href="mailto:{{ $senderEmail }}?subject={{ rawurlencode('Re: Your inquiry via Taufik Portfolio') }}"
             style="display:inline-block;padding:11px 22px;background-color:#141613;color:#ffffff;text-decoration:none;border-radius:999px;font-size:13.5px;font-weight:600;">
            Reply to {{ $senderName }} &rarr;
          </a>
        </div>
      </td>
    </tr>

    <tr>
      <td style="padding:16px 30px;background-color:#f6f8f5;border-top:1px solid #e5e9e2;font-size:12px;color:#6e746b;">
        Sent automatically from {{ config('app.name', 'Taufik Portfolio') }}. You can reply directly to this email to respond to {{ $senderName }}.
      </td>
    </tr>
  </table>
</body>
</html>

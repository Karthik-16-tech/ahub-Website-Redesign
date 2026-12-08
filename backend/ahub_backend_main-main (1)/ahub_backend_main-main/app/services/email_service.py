import logging
import os
import smtplib
from email.mime.image import MIMEImage
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

logger = logging.getLogger(__name__)

# āhub logo path – loaded once at runtime and attached inline (no downloadable attachment)
_LOGO_PATH = Path(r"c:\project\ahub-nexus-main\src\assets\AHub-Logo-1.png")
if not _LOGO_PATH.exists():
    _LOGO_PATH = Path(__file__).parent.parent.parent / "uploads" / "ahub-logo.png"


def _read_logo_bytes() -> bytes | None:
    if _LOGO_PATH.exists():
        return _LOGO_PATH.read_bytes()
    logger.warning("āhub logo not found at %s", _LOGO_PATH)
    return None


def _build_msg(from_addr: str, to_addr: str, subject: str, html: str) -> MIMEMultipart:
    """
    Correct MIME structure for inline logo (no attachment):

    multipart/related
    ├── multipart/alternative
    │   └── text/html  (references cid:ahub_logo)
    └── image/png  (Content-ID: <ahub_logo>, Content-Disposition: inline)

    Gmail/Outlook/Apple Mail treat this as fully inline –
    the logo renders in the body and does NOT appear as an attachment.
    """
    # Outer: multipart/related ties the HTML to the image
    outer = MIMEMultipart("related")
    outer["From"] = from_addr
    outer["To"] = to_addr
    outer["Subject"] = subject

    # Inner: multipart/alternative holds the HTML body
    alt = MIMEMultipart("alternative")
    alt.attach(MIMEText(html, "html", "utf-8"))
    outer.attach(alt)

    # Attach logo as inline CID image – NOT as a downloadable file
    logo_bytes = _read_logo_bytes()
    if logo_bytes:
        img = MIMEImage(logo_bytes, _subtype="png")
        img.add_header("Content-ID", "<ahub_logo>")
        img.add_header("Content-Disposition", "inline", filename="ahub-logo.png")
        outer.attach(img)

    return outer


# ── SMTP Config ───────────────────────────────────────────────────────────────
def get_smtp_config() -> dict | None:
    host = os.getenv("SMTP_HOST")
    port = os.getenv("SMTP_PORT")
    user = os.getenv("SMTP_USER")
    password = os.getenv("SMTP_PASSWORD")
    if not all([host, port, user, password]):
        logger.warning("SMTP not configured – email notifications disabled")
        return None
    from_email = os.getenv("SMTP_FROM_EMAIL", "noreply@a-hub.co")
    return {"host": host, "port": int(port), "user": user, "password": password, "from_email": from_email}


# ── Admin notification email ──────────────────────────────────────────────────
def build_submission_email(
    form_name: str,
    fields: dict,
    submitted_at: str,
) -> tuple[str, str]:
    clean_fields = {k: v for k, v in fields.items() if not k.startswith("_")}
    rows = "".join(
        f'<tr>'
        f'<td style="padding:10px 16px;border-bottom:1px solid #F0EBE3;font-weight:600;color:#374151;'
        f'white-space:nowrap;font-size:13px;width:38%;background:#FAFAF9">{k.replace("_", " ").title()}</td>'
        f'<td style="padding:10px 16px;border-bottom:1px solid #F0EBE3;color:#6B7280;font-size:13px">{v}</td>'
        f'</tr>'
        for k, v in clean_fields.items()
    )

    html = f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F4F6">
<tr><td align="center" style="padding:40px 16px">
<table width="600" cellpadding="0" cellspacing="0" border="0"
  style="max-width:600px;background:#ffffff;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,0.08);overflow:hidden">

  <!-- Header -->
  <tr>
    <td style="background:#1F2937;padding:28px 40px;text-align:center">
      <img src="cid:ahub_logo" alt="ahub" width="120"
           style="display:block;margin:0 auto;max-width:120px;border:0">
      <p style="margin:14px 0 0;color:#9CA3AF;font-size:11px;letter-spacing:1px;text-transform:uppercase">Admin Notification</p>
    </td>
  </tr>

  <!-- Alert Bar -->
  <tr>
    <td style="background:#F97316;padding:10px 40px;text-align:center">
      <p style="margin:0;color:#ffffff;font-size:14px;font-weight:700">New {form_name} Submission</p>
    </td>
  </tr>

  <!-- Body -->
  <tr>
    <td style="padding:32px 40px">
      <p style="margin:0 0 6px;font-size:13px;color:#6B7280">Submitted at: <strong style="color:#374151">{submitted_at}</strong></p>
      <p style="margin:0 0 20px;font-size:13px;color:#6B7280">Form: <strong style="color:#374151">{form_name}</strong></p>
      <table width="100%" cellpadding="0" cellspacing="0" border="0"
        style="border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;border-collapse:collapse">
        {rows}
      </table>
    </td>
  </tr>

  <!-- Footer -->
  <tr>
    <td style="background:#F9FAFB;padding:20px 40px;text-align:center;border-top:1px solid #E5E7EB">
      <p style="margin:0;font-size:12px;color:#9CA3AF">
        &#257;hub &middot; Andhra University Incubation Council &middot; Visakhapatnam, AP
      </p>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>"""

    subject = f"[\u0101hub Admin] New {form_name} Submission"
    return subject, html


# ── Form metadata ─────────────────────────────────────────────────────────────
FORM_METADATA = {
    "join_us": {
        "title": "Application Received",
        "badge": "Join Us / General Inquiry",
        "subject": "Thank You for Reaching Out to \u0101hub",
        "lead": (
            "Thank you for expressing interest in joining and collaborating with "
            "<strong>\u0101hub</strong> (Andhra University Incubation Council). "
            "We have successfully recorded your details."
        ),
        "next_steps_title": "What Happens Next?",
        "next_steps": (
            "Our ecosystem team will review your inquiry and connect with you within "
            "<strong>2&#8211;3 business days</strong> to explore collaboration and membership opportunities."
        ),
    },
    "pitch_to_us": {
        "title": "Pitch Received",
        "badge": "Startup Pitch Submission",
        "subject": "Your Pitch Has Been Received \u2013 \u0101hub Investment Committee",
        "lead": (
            "Thank you for pitching your startup to <strong>\u0101hub</strong>. "
            "We have received your pitch deck and venture overview."
        ),
        "next_steps_title": "Investment & Screening Process",
        "next_steps": (
            "Our screening committee will review your pitch, market size, and traction. "
            "Shortlisted founders will be invited for a 1-on-1 pitch session within "
            "<strong>3&#8211;5 business days</strong>."
        ),
    },
    "incubation": {
        "title": "Incubation Application Confirmed",
        "badge": "Incubation Bay & Co-working",
        "subject": "Incubation Application Confirmed \u2013 \u0101hub Innovation Bay",
        "lead": (
            "Thank you for applying for incubation at <strong>\u0101hub</strong> "
            "(Andhra University Incubation Council). Your application is now under review."
        ),
        "next_steps_title": "Incubation Review Timeline",
        "next_steps": (
            "Our incubation managers will evaluate your requirements and roadmap. "
            "We will reach out to schedule an onboarding and facility walkthrough."
        ),
    },
    "startup_registration": {
        "title": "Registration Confirmed",
        "badge": "Startup Ecosystem Onboarding",
        "subject": "Startup Registration Confirmed \u2013 \u0101hub Incubation Council",
        "lead": (
            "Thank you for registering your venture with <strong>\u0101hub</strong>. "
            "Your company profile is now queued for inclusion in our startup directory."
        ),
        "next_steps_title": "Directory & Mentorship Access",
        "next_steps": (
            "Our team is reviewing your startup information. Once approved, your startup will be "
            "featured in the official portfolio catalog and gain access to our mentor network."
        ),
    },
    "event_registration": {
        "title": "You're Registered!",
        "badge": "Event Registration Confirmed",
        "subject": "Registration Confirmed \u2013 \u0101hub Startup Events",
        "lead": (
            "You are in! Thank you for signing up for an upcoming "
            "<strong>\u0101hub Startup Event</strong>. We are excited to have you."
        ),
        "next_steps_title": "Event Participation Details",
        "next_steps": (
            "Please save this email for your records. We will send you calendar invites, "
            "venue details, and session links 24 hours prior to the event."
        ),
    },
    "internship_registration": {
        "title": "Application Submitted",
        "badge": "Startup Internship Portal",
        "subject": "Internship Application Received \u2013 \u0101hub Startup Ecosystem",
        "lead": (
            "Thank you for applying for an internship with an "
            "<strong>\u0101hub portfolio company</strong>. Your application has been received successfully."
        ),
        "next_steps_title": "Talent Screening & Matching",
        "next_steps": (
            "Our talent review team is evaluating your profile and matching your skills with "
            "participating startups. Selected candidates will be contacted for direct interviews."
        ),
    },
}


# ── User confirmation email ───────────────────────────────────────────────────
def build_user_confirmation_email(
    user_name: str,
    form_type_key: str,
    form_name: str,
    fields: dict,
    submitted_at: str,
) -> tuple[str, str]:
    meta = FORM_METADATA.get(
        form_type_key,
        {
            "title": "Submission Confirmed",
            "badge": f"{form_name} Received",
            "subject": "Thank You for Your Submission \u2013 \u0101hub",
            "lead": (
                f"Thank you for submitting your details for <strong>{form_name}</strong> "
                "with <strong>\u0101hub</strong>. We have received your application successfully."
            ),
            "next_steps_title": "What Happens Next?",
            "next_steps": (
                "Our team is evaluating your submission and will reach out within "
                "<strong>2&#8211;3 business days</strong> with the next steps."
            ),
        },
    )

    clean_fields = {
        k: v for k, v in fields.items()
        if not k.startswith("_") and k.lower() not in ["password", "token", "csrftoken"]
    }

    rows = "".join(
        f'<tr>'
        f'<td style="padding:10px 16px;border-bottom:1px solid #F0EBE3;font-weight:600;color:#374151;'
        f'white-space:nowrap;font-size:13px;width:38%;background:#FAFAF9">{k.replace("_", " ").title()}</td>'
        f'<td style="padding:10px 16px;border-bottom:1px solid #F0EBE3;color:#6B7280;font-size:13px">{v}</td>'
        f'</tr>'
        for k, v in clean_fields.items()
    )

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{meta['subject']}</title>
</head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F4F6">
<tr><td align="center" style="padding:40px 16px">

  <table width="600" cellpadding="0" cellspacing="0" border="0"
    style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;
           box-shadow:0 4px 32px rgba(0,0,0,0.10);overflow:hidden">

    <!-- Logo / Brand Bar -->
    <tr>
      <td style="background:#ffffff;padding:28px 40px 20px;text-align:center;border-bottom:1px solid #F0EBE3">
        <img src="cid:ahub_logo" alt="ahub – aspire. associate. achieve."
             width="140" style="display:block;margin:0 auto;max-width:140px;border:0">
      </td>
    </tr>

    <!-- Orange Hero Banner -->
    <tr>
      <td style="background:linear-gradient(135deg,#F97316 0%,#EA580C 100%);padding:28px 40px;text-align:center">
        <p style="margin:0 0 4px;color:rgba(255,255,255,0.85);font-size:11px;font-weight:700;
                  letter-spacing:1.2px;text-transform:uppercase">{meta['badge']}</p>
        <h1 style="margin:6px 0 0;color:#ffffff;font-size:24px;font-weight:800;letter-spacing:-0.3px">
          {meta['title']}
        </h1>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:36px 40px">

        <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#111827">Dear {user_name},</p>
        <p style="margin:0 0 28px;font-size:14.5px;line-height:1.75;color:#4B5563">{meta['lead']}</p>

        <!-- Submitted Details -->
        <p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#9CA3AF;
                  text-transform:uppercase;letter-spacing:0.8px">Your Submitted Details</p>
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
          style="border:1px solid #E5E7EB;border-radius:10px;overflow:hidden;
                 border-collapse:collapse;margin-bottom:28px">
          {rows}
        </table>

        <!-- Next Steps -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:20px 24px">
              <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#C2410C">
                {meta['next_steps_title']}
              </p>
              <p style="margin:0;font-size:13.5px;line-height:1.65;color:#9A3412">
                {meta['next_steps']}
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:24px 0 0;font-size:13.5px;line-height:1.6;color:#6B7280">
          Questions? Write to us at
          <a href="mailto:techsupport@a-hub.co"
             style="color:#F97316;font-weight:600;text-decoration:none">techsupport@a-hub.co</a>
        </p>

        <!-- Signature -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
          style="margin-top:28px;padding-top:20px;border-top:1px solid #F0EBE3">
          <tr>
            <td>
              <p style="margin:0;font-size:14px;font-weight:700;color:#111827">Warm regards,</p>
              <p style="margin:4px 0 0;font-size:13.5px;font-weight:700;color:#F97316">Team &#257;hub</p>
              <p style="margin:2px 0 0;font-size:12.5px;color:#9CA3AF">
                Andhra University Incubation Council (AUIIC)
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background:#F9FAFB;padding:24px 40px;text-align:center;border-top:1px solid #E5E7EB">
        <img src="cid:ahub_logo" alt="ahub" width="60"
             style="display:block;margin:0 auto 12px;opacity:0.5;max-width:60px;border:0">
        <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#6B7280">
          Andhra University Incubation Council
        </p>
        <p style="margin:0 0 4px;font-size:11.5px;color:#9CA3AF">
          AU Campus, Visakhapatnam, Andhra Pradesh 530003, India
        </p>
        <p style="margin:8px 0 0;font-size:11px;color:#D1D5DB">
          This is an automated confirmation. Please do not reply to this email.
        </p>
      </td>
    </tr>

  </table>

</td></tr>
</table>
</body>
</html>"""

    return meta["subject"], html


# ── Send: user confirmation ───────────────────────────────────────────────────
def send_user_confirmation_email(
    to_email: str,
    user_name: str,
    form_type_key: str,
    form_name: str,
    fields: dict,
    submitted_at: str,
) -> bool:
    if not to_email:
        return False

    cfg = get_smtp_config()
    subject, html = build_user_confirmation_email(user_name, form_type_key, form_name, fields, submitted_at)

    if not cfg:
        logger.info(f"[SIMULATED EMAIL] To: {to_email} | Subject: {subject}")
        return True

    from_addr = f"\u0101hub <{cfg['from_email']}>"
    msg = _build_msg(from_addr, to_email, subject, html)

    try:
        with smtplib.SMTP(cfg["host"], cfg["port"]) as server:
            server.starttls()
            server.login(cfg["user"], cfg["password"])
            server.send_message(msg)
        logger.info(f"User confirmation email sent to {to_email} for {form_type_key}")
        return True
    except Exception as e:
        logger.error(f"Failed to send confirmation email to {to_email}: {e}")
        return False


# ── Send: admin notification ──────────────────────────────────────────────────
def send_submission_email(
    form_name: str,
    fields: dict,
    submitted_at: str,
    to_email: str = "techsupport@a-hub.co",
) -> bool:
    cfg = get_smtp_config()
    if not cfg:
        logger.info(f"[SIMULATED ADMIN EMAIL] To: {to_email} | New {form_name} Submission")
        return True

    subject, html = build_submission_email(form_name, fields, submitted_at)
    from_addr = f"\u0101hub <{cfg['from_email']}>"
    msg = _build_msg(from_addr, to_email, subject, html)

    try:
        with smtplib.SMTP(cfg["host"], cfg["port"]) as server:
            server.starttls()
            server.login(cfg["user"], cfg["password"])
            server.send_message(msg)
        logger.info(f"Admin submission alert sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send admin email: {e}")
        return False

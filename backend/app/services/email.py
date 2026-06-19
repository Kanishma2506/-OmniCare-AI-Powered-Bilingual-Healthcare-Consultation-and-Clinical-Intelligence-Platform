"""Email Service — Send notifications and appointment confirmations"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
from typing import Optional


async def send_email(
    to_email: str,
    subject: str,
    html_content: str,
    text_content: Optional[str] = None,
) -> bool:
    """Send an email using SMTP."""
    if not settings.smtp_user or not settings.smtp_password:
        print("[Email] SMTP not configured. Skipping email send.")
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"OmniCare AI <{settings.from_email}>"
        msg["To"] = to_email

        if text_content:
            msg.attach(MIMEText(text_content, "plain"))
        msg.attach(MIMEText(html_content, "html"))

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)

        print(f"[Email] Sent to {to_email}: {subject}")
        return True
    except Exception as e:
        print(f"[Email] Failed to send to {to_email}: {e}")
        return False


async def send_appointment_confirmation(
    patient_email: str,
    patient_name: str,
    appointment_date: str,
    doctor_name: str = "Our Medical Team",
) -> bool:
    """Send appointment confirmation email."""
    html = f"""
    <!DOCTYPE html>
    <html>
    <head><style>
        body {{ font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 40px; }}
        .header {{ text-align: center; margin-bottom: 30px; }}
        .logo {{ font-size: 28px; font-weight: 700; color: #38bdf8; }}
        .content {{ line-height: 1.8; }}
        .highlight {{ background: linear-gradient(135deg, #0ea5e9, #8b5cf6); padding: 20px; border-radius: 12px; margin: 20px 0; text-align: center; }}
        .footer {{ text-align: center; margin-top: 30px; color: #94a3b8; font-size: 12px; }}
    </style></head>
    <body>
    <div class="container">
        <div class="header">
            <div class="logo">🏥 OmniCare AI</div>
            <p>Appointment Confirmation</p>
        </div>
        <div class="content">
            <p>Dear <strong>{patient_name}</strong>,</p>
            <p>Your appointment has been confirmed!</p>
            <div class="highlight">
                <p><strong>📅 Date:</strong> {appointment_date}</p>
                <p><strong>👨‍⚕️ Doctor:</strong> {doctor_name}</p>
            </div>
            <p>Please arrive 10 minutes before your scheduled time.</p>
            <p>If you need to reschedule, please contact us.</p>
        </div>
        <div class="footer">
            <p>⚠️ This AI does not replace professional medical advice.</p>
            <p>© 2025 OmniCare AI. All rights reserved.</p>
        </div>
    </div>
    </body>
    </html>
    """
    return await send_email(patient_email, "✅ Appointment Confirmed — OmniCare AI", html)


async def send_emergency_alert(
    doctor_email: str,
    patient_name: str,
    symptoms: str,
    urgency: str,
) -> bool:
    """Send emergency alert to doctor."""
    html = f"""
    <!DOCTYPE html>
    <html>
    <body style="font-family: sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 40px; border-left: 4px solid #ef4444;">
        <h2 style="color: #ef4444;">🔴 EMERGENCY ALERT</h2>
        <p><strong>Patient:</strong> {patient_name}</p>
        <p><strong>Symptoms:</strong> {symptoms}</p>
        <p><strong>Urgency:</strong> {urgency.upper()}</p>
        <p style="color: #fbbf24;">Immediate attention required. Please review the case in the dashboard.</p>
    </div>
    </body>
    </html>
    """
    return await send_email(doctor_email, "🔴 EMERGENCY — OmniCare AI", html)

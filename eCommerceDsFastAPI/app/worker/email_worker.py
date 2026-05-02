import logging
import httpx
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler

from app.db.database import SessionLocal
from app.models.email_queue import EmailQueue
from app.core.config import settings

logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler()

def process_email_queue():
    db = SessionLocal()
    try:
        now = datetime.now()
        emails = db.query(EmailQueue).filter(
            EmailQueue.SentAt.is_(None),
            EmailQueue.ScheduledSendTime <= now
        ).limit(10).all()
        
        for email in emails:
            try:
                if not settings.EMAIL_BREVO_API_KEY:
                    logger.warning("No Brevo API key configured. Marking as sent for development.")
                    email.SentAt = datetime.now()
                    db.commit()
                    continue

                # Example call to Brevo (Sendinblue) API
                url = "https://api.brevo.com/v3/smtp/email"
                headers = {
                    "api-key": settings.EMAIL_BREVO_API_KEY,
                    "Content-Type": "application/json"
                }
                data = {
                    "sender": {"name": settings.EMAIL_FROM_NAME, "email": settings.EMAIL_FROM_EMAIL},
                    "to": [{"email": email.ToEmail}],
                    "subject": email.Subject,
                    "htmlContent": email.Body
                }
                
                with httpx.Client() as client:
                    response = client.post(url, headers=headers, json=data)
                    response.raise_for_status()
                    
                email.SentAt = datetime.now()
            except httpx.HTTPStatusError as e:
                email.ErrorMessage = f"Client error: {str(e)}"
                # If it's a 4xx error (like 401 Unauthorized), it won't succeed on retry
                if 400 <= e.response.status_code < 500:
                    email.SentAt = datetime.now()  # Mark as processed so it doesn't retry forever
                    logger.error(f"Permanent email error: {e}")
            except Exception as e:
                email.ErrorMessage = str(e)
            
            db.commit()
    finally:
        db.close()

def start_worker():
    if not scheduler.running:
        scheduler.add_job(process_email_queue, 'interval', seconds=30)
        scheduler.start()
        logger.info("Email worker started")

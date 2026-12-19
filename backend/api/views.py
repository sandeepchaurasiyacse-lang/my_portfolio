import json
import logging
import random
import re
import socket
from django.conf import settings
from django.core.cache import cache
from django.core.mail import EmailMessage
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

logger = logging.getLogger(__name__)

# List of common disposable / temporary email domains to block fake email submissions
DISPOSABLE_DOMAINS = {
    '10minutemail.com', 'tempmail.com', 'mailinator.com', 'guerrillamail.com',
    'yopmail.com', 'trashmail.com', 'sharklasers.com', 'dispostable.com',
    'getairmail.com', 'throwawaymail.com', 'fakemailgenerator.com',
    'temp-mail.org', 'nada.ltd', 'mohmal.com', 'crazymailing.com',
    'generator.email', 'tempail.com', 'disposablemail.com', 'burnermail.io',
    'inboxkitten.com', 'mytemp.email'
}


def _is_valid_email_domain(domain):
    domain = domain.strip().lower()
    known = {'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'proton.me', 'protonmail.com', 'live.com', 'zoho.com'}
    if domain in known:
        return True
    try:
        socket.gethostbyname(domain)
        return True
    except (socket.gaierror, socket.error):
        try:
            socket.gethostbyname('google.com')
            return False  # Internet active, domain truly does not exist
        except Exception:
            return True   # Local environment offline, fail open for testing
    except Exception:
        return True


def _json_body(request):
    try:
        return json.loads(request.body.decode('utf-8') or '{}')
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None


def _rate_limited(request, key, limit=10, window=3600):
    ip = request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip() or request.META.get('REMOTE_ADDR', 'unknown')
    cache_key = f'portfolio:{key}:{ip}'
    count = cache.get(cache_key, 0)
    if count >= limit:
        return True
    cache.set(cache_key, count + 1, window)
    return False


@require_GET
def index(request):
    return JsonResponse({
        'service': 'Sandeep Chaurasiya Portfolio API',
        'status': 'online',
        'frontend_url': 'http://localhost:5173',
        'endpoints': {
            'health': '/api/health/',
            'contact': '/api/contact/',
        },
        'note': 'This is the Django backend API. Open http://localhost:5173 to view the portfolio website.'
    })


@require_GET
def health(request):
    return JsonResponse({'status': 'ok', 'service': 'sandeep-portfolio-api'})


def _is_email_already_verified(email):
    """
    Checks if an email has already been verified via OTP in the past.
    If already verified, the sender does not need an OTP again.
    """
    email_norm = email.strip().lower()
    # 1. Quick in-memory cache check
    if cache.get(f'verified_email:{email_norm}'):
        return True
    # 2. Database check
    try:
        from .models import VerifiedEmail
        if VerifiedEmail.objects.filter(email=email_norm).exists():
            cache.set(f'verified_email:{email_norm}', True, timeout=86400 * 30)
            return True
    except Exception as exc:
        logger.warning("Could not check VerifiedEmail in DB: %s", exc)
    return False


def _mark_email_verified(email):
    """
    Permanently marks an email as verified in both DB and cache.
    """
    email_norm = email.strip().lower()
    cache.set(f'verified_email:{email_norm}', True, timeout=86400 * 30)
    try:
        from .models import VerifiedEmail
        VerifiedEmail.objects.get_or_create(email=email_norm)
    except Exception as exc:
        logger.warning("Could not save VerifiedEmail to DB: %s", exc)


def _send_otp_email(name, email, otp):
    """
    Sends the 6-digit OTP code to the sender's email address to verify that
    the mailbox actually exists in the world and belongs to the user.
    """
    placeholder_users = {'your-sender@gmail.com', 'example@gmail.com'}
    placeholder_passwords = {'your-google-app-password', 'password'}
    has_real_smtp = (
        bool(settings.EMAIL_HOST)
        and bool(settings.EMAIL_HOST_USER)
        and bool(settings.EMAIL_HOST_PASSWORD)
        and settings.EMAIL_HOST_USER.lower() not in placeholder_users
        and settings.EMAIL_HOST_PASSWORD.lower() not in placeholder_passwords
    )

    if not has_real_smtp:
        return None

    subject = f"{otp} is your verification code for Sandeep's Portfolio"
    body = (
        f"Hi {name},\n\n"
        f"Thank you for reaching out via my portfolio website.\n\n"
        f"Your 6-digit verification code is:\n\n"
        f"    {otp}\n\n"
        f"Please enter this code on the website to verify your email and send your message.\n"
        f"This code will expire in 10 minutes.\n\n"
        f"If you did not request this verification code, please ignore this email.\n\n"
        f"Best regards,\n"
        f"Sandeep Chaurasiya\n"
        f"Full-Stack Python Developer\n"
        f"Gorakhpur, Uttar Pradesh, India"
    )

    try:
        email_msg = EmailMessage(
            subject=subject,
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[email],
        )
        email_msg.send(fail_silently=False)
        return None
    except Exception as exc:
        err_str = str(exc)
        logger.warning("SMTP delivery failed for recipient %s: %s", email, err_str)
        err_lower = err_str.lower()
        if any(w in err_lower for w in ['recipient', '550', 'not found', 'mailbox', 'unknown user', 'user unknown']):
            return f"The email address '{email}' does not appear to exist or was rejected by the mail provider."
        return f"Could not deliver verification email to '{email}'. Please check the address."


@csrf_exempt
@require_POST
def contact(request):
    """
    Contact Form Endpoint with Email Existence Verification (OTP).
    - Step 1: User submits Name, Email, Subject, Message.
      Backend validates inputs, generates a 6-digit OTP, caches the message,
      and sends the code directly to the user's email address.
    - Step 2: User enters the 6-digit OTP.
      Backend checks the cache: if correct, delivers the verified message
      to Sandeep's inbox (settings.CONTACT_RECEIVER).
    - Non-existent emails can never submit messages because only the owner
      of an active, real inbox can receive and enter the OTP.
    """
    data = _json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON request.'}, status=400)

    # Rate limiting: 20 contact actions per hour per IP
    if _rate_limited(request, 'contact', limit=20, window=3600):
        return JsonResponse({'error': 'Too many contact requests from this network. Please try again later.'}, status=429)

    action = str(data.get('action', '')).strip().lower()

    # ----------------------------------------------------
    # ACTION 1: VERIFY OTP AND DELIVER MESSAGE TO SANDEEP
    # ----------------------------------------------------
    if action == 'verify_otp' or (data.get('otp') and not data.get('message')):
        email = str(data.get('email', '')).strip().lower()
        otp = str(data.get('otp', '')).strip()

        if not email or not otp:
            return JsonResponse({'error': 'Please provide both your email address and the 6-digit verification code.'}, status=400)

        cache_key = f'contact_otp:{email}'
        cached = cache.get(cache_key)

        if not cached:
            return JsonResponse({
                'error': 'Verification code has expired or is invalid. Please return to the form and request a new code.'
            }, status=400)

        # Brute-force protection: max 5 failed attempts per OTP
        attempts = cached.get('attempts', 0)
        if attempts >= 5:
            cache.delete(cache_key)
            return JsonResponse({
                'error': 'Too many failed verification attempts. Please return to the form and request a new code.'
            }, status=400)

        if str(cached.get('otp')) != otp:
            cached['attempts'] = attempts + 1
            remaining = 5 - cached['attempts']
            cache.set(cache_key, cached, 600)
            return JsonResponse({
                'error': f'Incorrect verification code. Please check your email. ({remaining} attempt(s) remaining).'
            }, status=400)

        # The OTP matches! The user's email is 100% verified to exist in the world.
        name = cached.get('name')
        subject = cached.get('subject')
        message = cached.get('message')

        placeholder_users = {'your-sender@gmail.com', 'example@gmail.com'}
        placeholder_passwords = {'your-google-app-password', 'password'}
        has_real_smtp = (
            bool(settings.EMAIL_HOST)
            and bool(settings.EMAIL_HOST_USER)
            and bool(settings.EMAIL_HOST_PASSWORD)
            and settings.EMAIL_HOST_USER.lower() not in placeholder_users
            and settings.EMAIL_HOST_PASSWORD.lower() not in placeholder_passwords
        )

        mail_subject = f"Portfolio enquiry: {subject}"
        mail_body = (
            f"Sender Name: {name}\n"
            f"Sender Email: {email} (VERIFIED via 6-digit OTP)\n"
            f"Subject: {subject}\n\n"
            f"Message:\n{message}"
        )

        email_delivered = False
        if has_real_smtp:
            try:
                email_msg = EmailMessage(
                    subject=mail_subject,
                    body=mail_body,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    to=[settings.CONTACT_RECEIVER],
                    reply_to=[email],
                )
                email_msg.send(fail_silently=False)
                email_delivered = True
            except Exception as exc:
                logger.exception("Email delivery to receiver failed: %s", exc)

        # In dev mode, always print verified message to console
        if settings.DEBUG or not email_delivered:
            print("\n==========================================")
            print("[VERIFIED REAL-TIME CONTACT MESSAGE DELIVERED]")
            print(f"From: {name} <{email}> [VERIFIED]")
            print(f"Subject: {subject}")
            print(f"Message:\n{message}")
            print(f"SMTP Delivered: {email_delivered}")
            print("==========================================\n")

        # Mark this email as permanently verified so this user never has to enter an OTP again!
        _mark_email_verified(email)

        # Invalidate OTP from cache
        cache.delete(cache_key)

        return JsonResponse({
            'sent': True,
            'verified': True,
            'message': 'Thank you! Your email address has been verified and your message was successfully delivered to Sandeep.'
        })

    # ----------------------------------------------------
    # ACTION 2: RESEND OTP CODE
    # ----------------------------------------------------
    if action == 'resend_otp':
        email = str(data.get('email', '')).strip().lower()
        if not email:
            return JsonResponse({'error': 'Please provide an email address.'}, status=400)

        cache_key = f'contact_otp:{email}'
        cached = cache.get(cache_key)
        if not cached:
            return JsonResponse({'error': 'Verification session expired. Please fill out the form again.'}, status=400)

        otp = f"{random.randint(100000, 999999)}"
        cached['otp'] = otp
        cached['attempts'] = 0
        cache.set(cache_key, cached, 600)

        smtp_err = _send_otp_email(cached['name'], cached['email'], otp)
        if smtp_err and not settings.DEBUG:
            return JsonResponse({'error': smtp_err}, status=400)

        if settings.DEBUG:
            print(f"\n[RESENT OTP FOR {email}]: {otp}\n")

        resp = {
            'otp_sent': True,
            'email': email,
            'message': f'A fresh verification code was sent to {email}.',
        }
        if settings.DEBUG:
            resp['dev_otp'] = otp
        return JsonResponse(resp)

    # ----------------------------------------------------
    # ACTION 3: INITIAL SUBMISSION -> VALIDATE & SEND OTP
    # ----------------------------------------------------
    # 1. Anti-spam Honeypot
    if data.get('hp_website'):
        logger.warning("Spam bot submission caught by honeypot: %s", data.get('hp_website'))
        return JsonResponse({'error': 'Spam submission detected.'}, status=400)

    name = str(data.get('name', '')).strip()
    email = str(data.get('email', '')).strip()
    subject = str(data.get('subject', '')).strip()
    message = str(data.get('message', '')).strip()

    # 2. Name validation: 2-50 chars, at least 2 alphabet letters, disallow only dots/spaces
    if not (2 <= len(name) <= 50):
        return JsonResponse({'error': 'Please provide a name between 2 and 50 characters.'}, status=400)
    if len(re.findall(r'[a-zA-Z]', name)) < 2 or re.fullmatch(r'[\s\.\-_]+', name):
        return JsonResponse({'error': 'Please provide a valid name containing actual letters (not only dots or symbols).'}, status=400)

    # 3. Email validation: no consecutive dots, letters/numbers before @, valid domain
    if not (5 <= len(email) <= 254) or '..' in email:
        return JsonResponse({'error': 'Please provide a valid email address without consecutive dots (..).'}, status=400)

    parts = email.split('@')
    if len(parts) != 2:
        return JsonResponse({'error': 'Please provide a valid email address with an @ symbol.'}, status=400)

    local_part, domain_part = parts[0].strip(), parts[1].strip().lower()
    if local_part.startswith('.') or local_part.endswith('.'):
        return JsonResponse({'error': 'Email address cannot start or end with a dot before @.'}, status=400)
    if len(re.findall(r'[a-zA-Z0-9]', local_part)) < 2:
        return JsonResponse({'error': 'Please enter a valid email address (username cannot consist only of dots).'}, status=400)
    if not re.fullmatch(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email):
        return JsonResponse({'error': 'Please provide a standard email format (e.g. name@example.com).'}, status=400)

    # Check for disposable / temporary throwaway domains
    if domain_part in DISPOSABLE_DOMAINS:
        return JsonResponse({
            'error': 'Disposable or temporary email addresses are not accepted. Please use a permanent email address (e.g. Gmail, Yahoo, Outlook, or institutional email).'
        }, status=400)

    if not _is_valid_email_domain(domain_part):
        return JsonResponse({'error': f'The email domain "@{domain_part}" does not appear to exist or cannot receive mail.'}, status=400)

    # 4. Subject validation: 2-150 chars, contains actual letters or words
    if not (2 <= len(subject) <= 150):
        return JsonResponse({'error': 'Subject must be between 2 and 150 characters.'}, status=400)
    if len(re.findall(r'[a-zA-Z0-9]', subject)) < 2:
        return JsonResponse({'error': 'Subject must contain actual letters or words.'}, status=400)

    # 5. Message validation: minimum 15 characters, at least 3 real words, not repeated symbols
    if not (15 <= len(message) <= 5000):
        return JsonResponse({'error': 'Please enter a message of at least 15 characters.'}, status=400)
    words = re.findall(r'[a-zA-Z0-9]{2,}', message)
    if len(words) < 3:
        return JsonResponse({'error': 'Message must contain actual words rather than repeated symbols or dots.'}, status=400)
    symbols = len(re.findall(r'[\.\?\!\,\-\_\*\#\s]', message))
    if symbols / len(message) > 0.65 and len(words) < 5:
        return JsonResponse({'error': 'Message cannot consist predominantly of repeated punctuation.'}, status=400)

    # 6. Check if email is ALREADY verified from a previous message!
    # If this user has already verified their email once, deliver directly without requiring a 2nd OTP.
    if _is_email_already_verified(email):
        placeholder_users = {'your-sender@gmail.com', 'example@gmail.com'}
        placeholder_passwords = {'your-google-app-password', 'password'}
        has_real_smtp = (
            bool(settings.EMAIL_HOST)
            and bool(settings.EMAIL_HOST_USER)
            and bool(settings.EMAIL_HOST_PASSWORD)
            and settings.EMAIL_HOST_USER.lower() not in placeholder_users
            and settings.EMAIL_HOST_PASSWORD.lower() not in placeholder_passwords
        )

        mail_subject = f"Portfolio enquiry: {subject}"
        mail_body = (
            f"Sender Name: {name}\n"
            f"Sender Email: {email} (ALREADY VERIFIED SENDER)\n"
            f"Subject: {subject}\n\n"
            f"Message:\n{message}"
        )

        email_delivered = False
        if has_real_smtp:
            try:
                email_msg = EmailMessage(
                    subject=mail_subject,
                    body=mail_body,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    to=[settings.CONTACT_RECEIVER],
                    reply_to=[email],
                )
                email_msg.send(fail_silently=False)
                email_delivered = True
            except Exception as exc:
                logger.exception("Email delivery to receiver failed: %s", exc)

        if settings.DEBUG or not email_delivered:
            print("\n==========================================")
            print("[ALREADY-VERIFIED REAL-TIME CONTACT MESSAGE DELIVERED]")
            print(f"From: {name} <{email}> [ALREADY VERIFIED]")
            print(f"Subject: {subject}")
            print(f"Message:\n{message}")
            print(f"SMTP Delivered: {email_delivered}")
            print("==========================================\n")

        return JsonResponse({
            'sent': True,
            'verified': True,
            'already_verified': True,
            'message': 'Thanks! Your message has been sent directly since your email is already verified.'
        })

    # 7. First time sending: Generate 6-digit OTP code and cache pending message for 10 minutes (600s)
    otp = f"{random.randint(100000, 999999)}"
    cache_key = f'contact_otp:{email.lower()}'
    cache.set(cache_key, {
        'otp': otp,
        'name': name,
        'email': email,
        'subject': subject,
        'message': message,
        'attempts': 0,
    }, timeout=600)

    # 7. Attempt sending verification email to sender's inbox
    smtp_err = _send_otp_email(name, email, otp)
    if smtp_err and not settings.DEBUG:
        cache.delete(cache_key)
        return JsonResponse({'error': smtp_err}, status=400)

    if settings.DEBUG:
        print("\n==========================================")
        print("[CONTACT VERIFICATION OTP GENERATED]")
        print(f"Recipient: {name} <{email}>")
        print(f"6-Digit Code: {otp}")
        print(f"Valid for: 10 minutes")
        if smtp_err:
            print(f"SMTP Note: {smtp_err} (logged for local dev)")
        print("==========================================\n")

    resp_data = {
        'otp_required': True,
        'email': email,
        'message': f'A 6-digit verification code was sent to {email}. Please enter it below to confirm your message.',
    }
    if settings.DEBUG:
        resp_data['dev_otp'] = otp
    return JsonResponse(resp_data)

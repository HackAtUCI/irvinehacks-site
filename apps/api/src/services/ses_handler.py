import asyncio
import os
import smtplib
from email.message import EmailMessage
from email.utils import formataddr
from html import escape
from logging import getLogger
from typing import Callable, Iterable, Literal

log = getLogger(__name__)

SES_SMTP_HOST = os.getenv("SES_SMTP_HOST", "email-smtp.us-west-2.amazonaws.com")
SES_SMTP_PORT = int(os.getenv("SES_SMTP_PORT", "587"))
SES_SMTP_USERNAME = os.getenv("SES_SMTP_USERNAME")
SES_SMTP_PASSWORD = os.getenv("SES_SMTP_PASSWORD")
SES_RECIPIENT_OVERRIDE_EMAIL = os.getenv("SES_RECIPIENT_OVERRIDE_EMAIL")
SES_FROM_EMAIL = os.getenv("SES_FROM_EMAIL", "apply@irvinehacks.com")
SES_FROM_NAME = os.getenv("SES_FROM_NAME", "IrvineHacks 2027 Applications")
SES_HACKER_FROM_EMAIL = os.getenv("SES_HACKER_FROM_EMAIL", SES_FROM_EMAIL)
SES_HACKER_FROM_NAME = os.getenv("SES_HACKER_FROM_NAME", SES_FROM_NAME)
SES_MENTOR_FROM_EMAIL = os.getenv("SES_MENTOR_FROM_EMAIL", SES_FROM_EMAIL)
SES_MENTOR_FROM_NAME = os.getenv("SES_MENTOR_FROM_NAME", SES_FROM_NAME)
CONTACT_EMAIL = "hack@uci.edu"
Recipient = tuple[str, str]
RoleName = Literal["Hacker", "Mentor", "Volunteer"]
DecisionName = Literal["ACCEPTED", "WAITLISTED", "REJECTED"]

ROLE_SENDERS: dict[str, tuple[str, str]] = {
    "Hacker": (SES_HACKER_FROM_EMAIL, SES_HACKER_FROM_NAME),
    "Mentor": (SES_MENTOR_FROM_EMAIL, SES_MENTOR_FROM_NAME),
}


def _send_message(message: EmailMessage) -> None:
    _send_messages([message])


def _send_messages(messages: Iterable[EmailMessage]) -> None:
    if not SES_SMTP_USERNAME or not SES_SMTP_PASSWORD:
        raise RuntimeError("SES SMTP credentials are not configured")

    with smtplib.SMTP(SES_SMTP_HOST, SES_SMTP_PORT, timeout=10) as smtp:
        smtp.starttls()
        smtp.login(SES_SMTP_USERNAME, SES_SMTP_PASSWORD)
        for message in messages:
            smtp.send_message(message)


def _build_message(
    email: str,
    subject: str,
    text_body: str,
    html_body: str,
    *,
    from_email: str = SES_FROM_EMAIL,
    from_name: str = SES_FROM_NAME,
) -> EmailMessage:
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = formataddr((from_name, from_email))
    message["To"] = SES_RECIPIENT_OVERRIDE_EMAIL or email
    if SES_RECIPIENT_OVERRIDE_EMAIL:
        message["X-Original-To"] = email
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")
    return message


async def _send_personalized_messages(
    recipients: Iterable[Recipient],
    build_content: Callable[[str], tuple[str, str, str]],
    *,
    from_email: str = SES_FROM_EMAIL,
    from_name: str = SES_FROM_NAME,
) -> int:
    messages = []
    for first_name, email in recipients:
        subject, text_body, html_body = build_content(first_name)
        messages.append(
            _build_message(
                email,
                subject,
                text_body,
                html_body,
                from_email=from_email,
                from_name=from_name,
            )
        )

    if not messages:
        return 0

    await asyncio.to_thread(_send_messages, messages)
    return len(messages)


async def send_application_confirmation_email(
    email: str,
    first_name: str,
    last_name: str,
    application_type: str,
) -> None:
    subject = "Thank You For Applying!"
    confirmation_text = (
        f"Thank you for applying to IrvineHacks 2027 as a {application_type}! "
        "You should expect to hear back from us after applications close. "
        "If you have any additional questions, please do not hesitate to "
        f"email us at {CONTACT_EMAIL}!"
    )
    confirmation_html = (
        "Thank you for applying to IrvineHacks 2027 as a "
        f"{escape(application_type)}! You should expect to hear back from us "
        "after applications close. If you have any additional questions, "
        "please do not hesitate to email us at "
        f'<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>!'
    )

    text_body = f"""Hello {first_name}!

{confirmation_text}

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>{confirmation_html}</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = formataddr((SES_FROM_NAME, SES_FROM_EMAIL))
    message["To"] = email
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")

    await asyncio.to_thread(_send_message, message)
    log.info("Sent SES application confirmation email to %s", email)


async def send_guest_login_email(email: str, passphrase: str) -> None:
    subject = "Your IrvineHacks login code"

    text_body = f"""Hello!

Use this login code to continue signing in to IrvineHacks:

{passphrase}

This code expires in 10 minutes. If you did not request this code, you can ignore
this email.

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello!</p>

<p>Use this login code to continue signing in to IrvineHacks:</p>

<p><strong>{escape(passphrase)}</strong></p>

<p>This code expires in 10 minutes. If you did not request this code, you can
ignore this email.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = formataddr((SES_FROM_NAME, SES_FROM_EMAIL))
    message["To"] = email
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")

    await asyncio.to_thread(_send_message, message)
    log.info("Sent SES guest login email to %s", email)


async def send_apply_reminder_emails(emails: Iterable[str]) -> None:
    subject = "Finish your IrvineHacks 2027 application"
    text_body = f"""Hello!

Our records show that you started signing in for IrvineHacks 2027 but have not
submitted your application yet.

Applications close on January 29, 2027. If you still want to apply, please
finish and submit your application at https://irvinehacks.com/apply as soon as
possible.

If you have any questions or run into issues, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello!</p>

<p>Our records show that you started signing in for IrvineHacks 2027 but have not
submitted your application yet.</p>

<p>Applications close on January 29, 2027. If you still want to apply,
please finish and submit your application at
<a href="https://irvinehacks.com/apply">https://irvinehacks.com/apply</a> as soon as
possible.</p>

<p>If you have any questions or run into issues, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    messages = []
    for email in emails:
        message = EmailMessage()
        message["Subject"] = subject
        message["From"] = formataddr((SES_FROM_NAME, SES_FROM_EMAIL))
        message["To"] = email
        message.set_content(text_body)
        message.add_alternative(html_body, subtype="html")
        messages.append(message)

    if not messages:
        return

    await asyncio.to_thread(_send_messages, messages)
    log.info("Sent SES apply reminder emails to %d recipients", len(messages))


def _decision_copy(
    first_name: str,
    decision: DecisionName,
    application_type: RoleName,
) -> tuple[str, str, str]:
    if application_type == "Hacker":
        return _hacker_decision_copy(decision)

    role = application_type.lower()
    subject = f"IrvineHacks 2027 {application_type} application update"
    greeting = f"Hello {first_name}!"
    escaped_name = escape(first_name)

    if decision == "ACCEPTED":
        message = (
            f"Congratulations! Your IrvineHacks 2027 {role} application has "
            "been accepted. Please visit the portal for next steps."
        )
    elif decision == "WAITLISTED":
        message = (
            f"Your IrvineHacks 2027 {role} application has been waitlisted. "
            "Please visit the portal for more details and next steps."
        )
    else:
        message = (
            f"Thank you for applying to IrvineHacks 2027 as a {role}. "
            "Unfortunately, we are not able to offer you a spot this year."
        )

    text_body = f"""{greeting}

{message}

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escaped_name}!</p>

<p>{escape(message)}</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    return subject, text_body, html_body


def _hacker_decision_copy(decision: DecisionName) -> tuple[str, str, str]:
    subject = "[IrvineHacks 2027] Hacker Application Decisions"

    if decision == "ACCEPTED":
        text_body = (
            "Hello!\n\n"
            "Congratulations, you've been accepted to IrvineHacks 2027! We're so "
            "excited to welcome you to attend.\n\n"
            "IrvineHacks 2027 will take place from Friday, February 12 to "
            "Sunday, February 14, 2027.\n\n"
            "To confirm your attendance at IrvineHacks 2027, make sure to RSVP "
            "and fill out the waiver on the portal at "
            "https://irvinehacks.com/portal.\n\n"
            "Feel free to check out https://irvinehacks.com for additional "
            "information about the hackathon. If you have any further "
            f"questions, please reach out to us at {CONTACT_EMAIL}.\n\n"
            "Once again, congratulations on your acceptance to IrvineHacks "
            "2027! Further information regarding the schedule and logistics "
            "will be provided in the coming days. We can't wait to see you "
            "there!\n\n"
            "Regards,\n\n"
            "IrvineHacks Team\n"
            "https://irvinehacks.com\n"
            "Create | Connect | Inspire\n"
        )

        html_body = f"""
<p>Hello!</p>

<p>Congratulations, you've been accepted to IrvineHacks 2027! We're so excited to
welcome you to attend.</p>

<p>IrvineHacks 2027 will take place from <strong>Friday, February 12 to Sunday,
February 14, 2027</strong>.</p>

<p><strong>To confirm your attendance at IrvineHacks 2027</strong>, make sure to
RSVP and fill out the waiver on the
<a href="https://irvinehacks.com/portal">portal</a>.</p>

<p>Feel free to check out
<a href="https://irvinehacks.com">irvinehacks.com</a> for additional information
about the hackathon. If you have any further questions, please reach out to us
at <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Once again, <strong>congratulations</strong> on your acceptance to
IrvineHacks 2027! Further information regarding the schedule and logistics will
be provided in the coming days. We can't wait to see you there!</p>

<p>Regards,</p>

<p><strong>IrvineHacks Team</strong><br>
<a href="https://irvinehacks.com">https://irvinehacks.com</a><br>
Create | Connect | Inspire</p>
"""
    elif decision == "WAITLISTED":
        text_body = (
            "Hello!\n\n"
            "Thank you for taking the time to apply for IrvineHacks 2027. We "
            "received an overwhelming amount of applications, and we had a great "
            "time reviewing your unique submission. Unfortunately, due to space "
            "constraints, we can only offer you a spot on our waitlist. RSVPs "
            "for the waitlist will open on a first-come, first-serve basis on "
            "Friday, February 5, 2027 at 12 PM PST. You will receive a separate "
            "email when the waitlist RSVP officially opens.\n\n"
            "We also encourage you to continue staying in touch with Hack at "
            "UCI by attending our workshops and events. You can follow our "
            "website and socials at https://linktr.ee/hackatuci for the most "
            "up-to-date information about our club's upcoming events.\n\n"
            "Regards,\n\n"
            "IrvineHacks Team\n"
            "https://irvinehacks.com\n"
            "Create | Connect | Inspire\n"
        )

        html_body = """
<p>Hello!</p>

<p>Thank you for taking the time to apply for IrvineHacks 2027. We received an
overwhelming amount of applications, and we had a great time reviewing your
unique submission. Unfortunately, due to space constraints, we can only offer
you a spot on our waitlist. RSVPs for the waitlist will open on a
<strong>first-come, first-serve basis</strong> on <strong>Friday, February 5,
2027 at 12 PM PST.</strong> You will receive a separate email when the waitlist
RSVP officially opens.</p>

<p>We also encourage you to continue staying in touch with Hack at UCI by
attending our workshops and events. You can follow our website and socials at
<a href="https://linktr.ee/hackatuci">https://linktr.ee/hackatuci</a> for the
most up-to-date information about our club's upcoming events.</p>

<p>Regards,</p>

<p><strong>IrvineHacks Team</strong><br>
<a href="https://irvinehacks.com">https://irvinehacks.com</a><br>
Create | Connect | Inspire</p>
"""
    else:
        text_body = (
            "Hello!\n\n"
            "Thank you for taking the time to apply for IrvineHacks 2027. We "
            "received an overwhelming amount of applications, and we had a great "
            "time reviewing your unique submission. However, due to space "
            "constraints, we are unfortunately unable to extend you an invite "
            "to IrvineHacks this year.\n\n"
            "That being said, we do encourage you to continue staying in touch "
            "with Hack at UCI by continuing to attend our other workshops and "
            "events. You can follow our website and socials at "
            "https://linktr.ee/hackatuci for the most up-to-date and "
            "comprehensive information about our club's upcoming events.\n\n"
            "Regards,\n\n"
            "IrvineHacks Team\n"
            "https://irvinehacks.com\n"
            "Create | Connect | Inspire\n"
        )

        html_body = """
<p>Hello!</p>

<p>Thank you for taking the time to apply for IrvineHacks 2027. We received an
overwhelming amount of applications, and we had a great time reviewing your
unique submission. However, due to space constraints, we are unfortunately
unable to extend you an invite to IrvineHacks this year.</p>

<p>That being said, we do encourage you to continue staying in touch with Hack at
UCI by continuing to attend our other workshops and events. You can follow our
website and socials at
<a href="https://linktr.ee/hackatuci">https://linktr.ee/hackatuci</a>
for the most up-to-date and comprehensive information about our club's upcoming
events.</p>

<p>Regards,</p>

<p><strong>IrvineHacks Team</strong><br>
<a href="https://irvinehacks.com">https://irvinehacks.com</a><br>
Create | Connect | Inspire</p>
"""

    return subject, text_body, html_body


async def send_decision_emails(
    recipients: Iterable[Recipient],
    decision: DecisionName,
    application_type: RoleName,
) -> None:
    from_email, from_name = ROLE_SENDERS.get(
        application_type, (SES_FROM_EMAIL, SES_FROM_NAME)
    )
    count = await _send_personalized_messages(
        recipients,
        lambda first_name: _decision_copy(first_name, decision, application_type),
        from_email=from_email,
        from_name=from_name,
    )
    log.info(
        "Sent SES %s %s decision emails to %d recipients",
        application_type,
        decision,
        count,
    )


async def send_rsvp_reminder_emails(
    recipients: Iterable[Recipient],
    application_type: RoleName,
) -> None:
    def build_content(first_name: str) -> tuple[str, str, str]:
        subject = "[IrvineHacks 2027] Hacker RSVP Deadline Reminder!"
        text_body = f"""Hello {first_name}!

Congratulations again on your acceptance to IrvineHacks 2027 as a hacker! Our
records indicate that you may not have RSVP-ed for the event. Please remember
to RSVP on the portal to confirm your spot.

Portal: https://irvinehacks.com/portal

If you have any questions or concerns, please feel free to reach out to us at
{CONTACT_EMAIL}. We would love to see you at the event!

Best regards,

IrvineHacks Team
https://irvinehacks.com
Create | Connect | Inspire
"""

        html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Congratulations again on your acceptance to IrvineHacks 2027 as a hacker! Our
records indicate that you may not have RSVP-ed for the event. Please remember
to RSVP on the <a href="https://irvinehacks.com/portal">portal</a> to confirm
your spot.</p>

<p>If you have any questions or concerns, please feel free to reach out to us
at <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>. We would love to see
you at the event!</p>

<p>Best regards,</p>

<p><strong>IrvineHacks Team</strong><br>
<a href="https://irvinehacks.com">https://irvinehacks.com</a><br>
Create | Connect | Inspire</p>
"""
        return subject, text_body, html_body

    count = await _send_personalized_messages(
        recipients,
        build_content,
        from_email=SES_HACKER_FROM_EMAIL,
        from_name=SES_HACKER_FROM_NAME,
    )
    log.info(
        "Sent SES %s RSVP reminder emails to %d recipients",
        application_type,
        count,
    )


async def send_logistics_emails(
    recipients: Iterable[Recipient],
    application_type: RoleName,
    *,
    waitlisted: bool = False,
) -> None:
    def build_content(first_name: str) -> tuple[str, str, str]:
        if application_type != "Hacker" or waitlisted:
            if waitlisted:
                subject = "IrvineHacks 2027 waitlist logistics"
                intro = (
                    "We are sending logistics information for waitlisted "
                    "IrvineHacks 2027 hackers. Please keep an eye on your email "
                    "and portal for updates."
                )
            else:
                role = application_type.lower()
                subject = f"IrvineHacks 2027 {application_type} logistics"
                intro = (
                    f"We are sending logistics information for IrvineHacks 2027 "
                    f"{role}s. "
                    "Please review the portal and future emails for event details."
                )

            text_body = f"""Hello {first_name}!

{intro}

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

            html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>{escape(intro)}</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""
            return subject, text_body, html_body

        subject = "IMPORTANT: [IrvineHacks 2027] Logistics Information"

        text_body = f"""Hello {first_name}!

Thank you for confirming your attendance to IrvineHacks 2027 (February 12-14,
2027). Before the event, please read through the following logistics and
complete any required tasks on the portal.

Pre-IrvineHacks Checklist
- Sign the liability waiver: https://irvinehacks.com/portal
- Check event details and resources: https://irvinehacks.com/resources
- Be sure to wear your badge for the entire duration of the event after checking in!
- Bring your laptop + charger, a refillable water bottle, and a positive
  attitude to the event!

Schedule
The full event schedule will be posted on https://irvinehacks.com/schedule.

Questions/Comments
If you have any questions or if you are unable to attend the event anymore,
please reach out to us at {CONTACT_EMAIL}.

Best Regards,
The IrvineHacks 2027 Team
"""

        html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Thank you for confirming your attendance to IrvineHacks 2027 (February 12-14,
2027). Before the event, please read through the following logistics and
complete any required tasks on the portal.</p>

<h2>Pre-IrvineHacks Checklist</h2>
<ul>
  <li>Sign the <a href="https://irvinehacks.com/portal">liability waiver</a>!</li>
  <li>Check event details and
  <a href="https://irvinehacks.com/resources">resources</a>!</li>
  <li>Be sure to wear your badge for the entire duration of the event after
  checking in!</li>
  <li>Bring your laptop + charger, a refillable water bottle, and a positive
  attitude to the event!</li>
</ul>

<h2>Schedule</h2>
<p>The full event schedule will be posted on
<a href="https://irvinehacks.com/schedule">https://irvinehacks.com/schedule</a>.</p>

<h2>Questions/Comments</h2>
<p>If you have any questions or if you are unable to attend the event anymore,
please reach out to us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best Regards,<br>
The IrvineHacks 2027 Team</p>
"""
        return subject, text_body, html_body

    count = await _send_personalized_messages(
        recipients,
        build_content,
        from_email=SES_HACKER_FROM_EMAIL,
        from_name=SES_HACKER_FROM_NAME,
    )
    log.info("Sent SES logistics emails to %d recipients", count)


async def send_waitlist_transfer_emails(recipients: Iterable[Recipient]) -> None:
    def build_content(first_name: str) -> tuple[str, str, str]:
        subject = "IrvineHacks 2027 waitlist update"
        text_body = f"""Hello {first_name}!

Our RSVP deadline has passed, and your IrvineHacks 2027 status has been moved to
the waitlist. Please visit the portal for the latest status information.

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

        html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Our RSVP deadline has passed, and your IrvineHacks 2027 status has been moved
to the waitlist. Please visit the portal for the latest status information.</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""
        return subject, text_body, html_body

    count = await _send_personalized_messages(recipients, build_content)
    log.info("Sent SES waitlist transfer emails to %d recipients", count)


async def send_rsvp_confirmation_email(email: str, first_name: str) -> None:
    subject = "IrvineHacks 2027 RSVP confirmation"
    text_body = f"""Hello {first_name}!

Thank you for confirming your attendance for IrvineHacks 2027.

Please keep an eye on your email and portal for event logistics.

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Thank you for confirming your attendance for IrvineHacks 2027.</p>

<p>Please keep an eye on your email and portal for event logistics.</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    await asyncio.to_thread(
        _send_message,
        _build_message(email, subject, text_body, html_body),
    )
    log.info("Sent SES RSVP confirmation email to %s", email)


async def send_waitlist_release_email(first_name: str, email: str) -> None:
    subject = "IrvineHacks 2027 waitlist update"
    text_body = f"""Hello {first_name}!

We have an update for your IrvineHacks 2027 waitlist status. Please visit the
portal for the latest information and next steps.

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>We have an update for your IrvineHacks 2027 waitlist status. Please visit the
portal for the latest information and next steps.</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    await asyncio.to_thread(
        _send_message,
        _build_message(email, subject, text_body, html_body),
    )
    log.info("Sent SES waitlist release email to %s", email)


async def send_waitlist_queued_emails(recipients: Iterable[Recipient]) -> None:
    def build_content(first_name: str) -> tuple[str, str, str]:
        subject = "IrvineHacks 2027 waitlist spot available"
        text_body = f"""Hello {first_name}!

A spot may be available for you at IrvineHacks 2027. Please check the portal and
your email for next steps.

Portal: https://irvinehacks.com/portal

If you have any questions, please email us at {CONTACT_EMAIL}.

Best regards,

The IrvineHacks 2027 Team
"""

        html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>A spot may be available for you at IrvineHacks 2027. Please check the portal
and your email for next steps.</p>

<p>Portal:
<a href="https://irvinehacks.com/portal">https://irvinehacks.com/portal</a></p>

<p>If you have any questions, please email us at
<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""
        return subject, text_body, html_body

    count = await _send_personalized_messages(recipients, build_content)
    log.info("Sent SES waitlist queued emails to %d recipients", count)


async def send_waitlist_closed_emails(recipients: Iterable[Recipient]) -> None:
    def build_content(first_name: str) -> tuple[str, str, str]:
        subject = "IrvineHacks 2027 waitlist update"
        text_body = f"""Hello {first_name}!

We have reached event capacity for IrvineHacks 2027 and are no longer able to
release additional spots from the waitlist.

Thank you for your interest in IrvineHacks.

Best regards,

The IrvineHacks 2027 Team
"""

        html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>We have reached event capacity for IrvineHacks 2027 and are no longer able to
release additional spots from the waitlist.</p>

<p>Thank you for your interest in IrvineHacks.</p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""
        return subject, text_body, html_body

    count = await _send_personalized_messages(recipients, build_content)
    log.info("Sent SES waitlist closed emails to %d recipients", count)


async def send_late_arrival_approved_email(
    email: str,
    first_name: str,
    arrival_time: str,
) -> None:
    subject = "IrvineHacks 2027 late arrival update approved"
    text_body = f"""Hello {first_name}!

Your late arrival update for IrvineHacks 2027 has been approved.

Approved arrival time: {arrival_time}

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Your late arrival update for IrvineHacks 2027 has been approved.</p>

<p>Approved arrival time: <strong>{escape(arrival_time)}</strong></p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    await asyncio.to_thread(
        _send_message,
        _build_message(email, subject, text_body, html_body),
    )
    log.info("Sent SES late arrival approved email to %s", email)


async def send_late_arrival_rejected_email(
    email: str,
    first_name: str,
    requested_time: str,
) -> None:
    subject = "IrvineHacks 2027 late arrival update rejected"
    text_body = f"""Hello {first_name}!

Your late arrival update request for IrvineHacks 2027 was not approved.

Requested arrival time: {requested_time}

Best regards,

The IrvineHacks 2027 Team
"""

    html_body = f"""
<p>Hello {escape(first_name)}!</p>

<p>Your late arrival update request for IrvineHacks 2027 was not approved.</p>

<p>Requested arrival time: <strong>{escape(requested_time)}</strong></p>

<p>Best regards,</p>

<p>The IrvineHacks 2027 Team</p>
"""

    await asyncio.to_thread(
        _send_message,
        _build_message(email, subject, text_body, html_body),
    )
    log.info("Sent SES late arrival rejected email to %s", email)

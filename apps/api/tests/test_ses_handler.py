from unittest.mock import MagicMock, patch

import pytest

from services import ses_handler


@patch("services.ses_handler.SES_SMTP_USERNAME", "smtp-user")
@patch("services.ses_handler.SES_SMTP_PASSWORD", "smtp-password")
@patch("services.ses_handler.smtplib.SMTP")
async def test_send_application_confirmation_email_uses_ses_smtp(
    mock_smtp_class: MagicMock,
) -> None:
    mock_smtp = mock_smtp_class.return_value.__enter__.return_value

    await ses_handler.send_application_confirmation_email(
        "peter@uci.edu", "Peter", "Anteater", "Hacker"
    )

    mock_smtp.starttls.assert_called_once()
    mock_smtp.login.assert_called_once_with("smtp-user", "smtp-password")
    mock_smtp.send_message.assert_called_once()
    message = mock_smtp.send_message.call_args.args[0]
    assert message["To"] == "peter@uci.edu"
    assert message["From"] == "IrvineHacks 2027 Applications <apply@irvinehacks.com>"
    assert message["Subject"] == "Thank You For Applying!"
    assert (
        "IrvineHacks 2027 as a Hacker"
        in message.get_body(preferencelist=("html",)).get_content()
    )
    assert "hack@uci.edu" in message.get_body(preferencelist=("html",)).get_content()


@patch("services.ses_handler.SES_SMTP_USERNAME", None)
@patch("services.ses_handler.SES_SMTP_PASSWORD", None)
async def test_send_application_confirmation_email_requires_smtp_credentials() -> None:
    try:
        await ses_handler.send_application_confirmation_email(
            "peter@uci.edu", "Peter", "Anteater", "Hacker"
        )
    except RuntimeError as err:
        assert str(err) == "SES SMTP credentials are not configured"
    else:
        raise AssertionError("Expected RuntimeError")


@patch("services.ses_handler.SES_SMTP_USERNAME", "smtp-user")
@patch("services.ses_handler.SES_SMTP_PASSWORD", "smtp-password")
@patch("services.ses_handler.SES_RECIPIENT_OVERRIDE_EMAIL", "nathan@uci.edu")
@patch(
    "services.ses_handler.ROLE_SENDERS",
    {"Hacker": ("decisions@irvinehacks.com", "IrvineHacks Decisions")},
)
@patch("services.ses_handler.smtplib.SMTP")
async def test_send_hacker_decision_email_uses_role_sender_and_recipient_override(
    mock_smtp_class: MagicMock,
) -> None:
    mock_smtp = mock_smtp_class.return_value.__enter__.return_value

    await ses_handler.send_decision_emails(
        [("Peter", "peter@uci.edu")],
        "ACCEPTED",
        "Hacker",
    )

    message = mock_smtp.send_message.call_args.args[0]
    assert message["To"] == "nathan@uci.edu"
    assert message["X-Original-To"] == "peter@uci.edu"
    assert message["From"] == "IrvineHacks Decisions <decisions@irvinehacks.com>"
    assert message["Subject"] == "[IrvineHacks 2027] Hacker Application Decisions"


@pytest.mark.parametrize(
    ("decision", "expected_text"),
    [
        ("ACCEPTED", "congratulations"),
        ("WAITLISTED", "spot on our waitlist"),
        ("REJECTED", "unable to extend you an invite"),
    ],
)
@patch("services.ses_handler.SES_SMTP_USERNAME", "smtp-user")
@patch("services.ses_handler.SES_SMTP_PASSWORD", "smtp-password")
@patch("services.ses_handler.smtplib.SMTP")
async def test_send_hacker_decision_email_uses_decision_copy(
    mock_smtp_class: MagicMock,
    decision: ses_handler.DecisionName,
    expected_text: str,
) -> None:
    mock_smtp = mock_smtp_class.return_value.__enter__.return_value

    await ses_handler.send_decision_emails(
        [("Peter", "peter@uci.edu")],
        decision,
        "Hacker",
    )

    message = mock_smtp.send_message.call_args.args[0]
    html = message.get_body(preferencelist=("html",)).get_content().lower()
    assert expected_text in html


@patch("services.ses_handler.SES_SMTP_USERNAME", "smtp-user")
@patch("services.ses_handler.SES_SMTP_PASSWORD", "smtp-password")
@patch("services.ses_handler.smtplib.SMTP")
async def test_send_hacker_rsvp_reminder_uses_irvinehacks_copy(
    mock_smtp_class: MagicMock,
) -> None:
    mock_smtp = mock_smtp_class.return_value.__enter__.return_value

    await ses_handler.send_rsvp_reminder_emails(
        [("Peter", "peter@uci.edu")],
        "Hacker",
    )

    message = mock_smtp.send_message.call_args.args[0]
    html = message.get_body(preferencelist=("html",)).get_content()
    assert message["Subject"] == "[IrvineHacks 2027] Hacker RSVP Deadline Reminder!"
    assert "IrvineHacks 2027" in html
    assert "portal" in html


@patch("services.ses_handler.SES_SMTP_USERNAME", "smtp-user")
@patch("services.ses_handler.SES_SMTP_PASSWORD", "smtp-password")
@patch("services.ses_handler.smtplib.SMTP")
async def test_send_hacker_logistics_uses_irvinehacks_copy(
    mock_smtp_class: MagicMock,
) -> None:
    mock_smtp = mock_smtp_class.return_value.__enter__.return_value

    await ses_handler.send_logistics_emails(
        [("Peter", "peter@uci.edu")],
        "Hacker",
    )

    message = mock_smtp.send_message.call_args.args[0]
    html = message.get_body(preferencelist=("html",)).get_content()
    assert message["Subject"] == "IMPORTANT: [IrvineHacks 2027] Logistics Information"
    assert "Pre-IrvineHacks Checklist" in html
    assert "February 12-14," in html
    assert "Schedule" in html

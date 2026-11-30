from html import escape

from utils.hackathon_context import HackathonName, hackathon_name_ctx

# change signatures depending on the year
SIGNATURES: dict[HackathonName, list[str]] = {
    HackathonName.IRVINEHACKS: ["Best regards,", "The IrvineHacks 2027 Team"],
    HackathonName.ZOTHACKS: ["Best regards,", "The ZotHacks 2027 Team"],
}


def signature_lines() -> list[str]:
    return SIGNATURES[hackathon_name_ctx.get()]


def signature_html() -> str:
    return "<p>" + "<br>".join(escape(line) for line in signature_lines()) + "</p>"

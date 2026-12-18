"""Sanitize director-authored HTML and mail-merge field chips into it.

A single streaming HTMLParser walker runs in one of three modes: "sanitize"
(allowlisted HTML with canonical chips), "html" (sanitized HTML with chips
substituted) and "text" (plain text with chips substituted).
"""

import re
from html import escape
from html.parser import HTMLParser
from typing import Any, Mapping, Optional
from urllib.parse import urlparse

from models.email_compose import Person

FIELD_LABELS = {
    "first_name": "First name",
    "last_name": "Last name",
    "email": "Email",
    "role": "Role",
    "status": "Status",
    "decision": "Decision",
}

ALLOWED_TAGS = frozenset(
    {"p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li"}
    | {"blockquote"}
)
VOID_TAGS = frozenset({"br"})
DROP_CONTENT_TAGS = frozenset({"script", "style"})
SAFE_SCHEMES = frozenset({"http", "https", "mailto"})
BLOCK_TAGS = frozenset({"p", "blockquote", "ul", "ol"})
CHIP_BREAKERS = BLOCK_TAGS | {"li"}

_WHITESPACE = re.compile(r"[ \t\r\n\f]+")
_CONTROL_CHARS = re.compile(r"[\x00-\x20\x7f]+")


def person_values(person: Person) -> dict[str, str]:
    return {
        "first_name": person.first_name or "",
        "last_name": person.last_name or "",
        "email": person.email or "",
        "role": person.role or "",
        "status": (person.status or "").title(),
        "decision": (person.decision or "").title(),
    }


def _safe_href(href: Optional[str]) -> Optional[str]:
    if not href:
        return None
    href = href.strip()
    scheme = urlparse(_CONTROL_CHARS.sub("", href)).scheme.lower()
    return href if scheme in SAFE_SCHEMES else None


class _Walker(HTMLParser):
    def __init__(self, mode: str, values: Optional[Mapping[str, str]]) -> None:
        super().__init__(convert_charrefs=True)
        self.mode = mode
        self.values = values
        self.used: set[str] = set()
        self.out: list[str] = []
        # sanitize/html state
        self.open_tags: list[str] = []
        # shared state
        self.skip_tag: Optional[str] = None
        self.skip_depth = 0
        self.chip_depth = 0
        self.chip_key = ""
        # text state
        self.blocks: list[tuple[str, str]] = []
        self.line: list[str] = []
        self.prefix = ""
        self.kind = "p"
        self.list_stack: list[list[Any]] = []
        self.hrefs: list[Optional[str]] = []

    # -- chip handling -------------------------------------------------
    def _emit_chip(self, key: str) -> None:
        self.used.add(key)
        if self.mode == "sanitize":
            self.out.append(f'<span data-field="{key}">{FIELD_LABELS[key]}</span>')
            return
        if self.values is None:
            value = "{" + FIELD_LABELS[key] + "}"
        else:
            value = self.values.get(key, "")
        if self.mode == "html":
            self.out.append(escape(value))
        else:
            self.line.append(value)

    def _close_chip(self) -> None:
        if self.chip_key:
            self._emit_chip(self.chip_key)
        self.chip_depth = 0
        self.chip_key = ""

    # -- parser callbacks ----------------------------------------------
    def handle_starttag(self, tag: str, attrs: list[Any]) -> None:
        if self.skip_tag is not None:
            if tag == self.skip_tag:
                self.skip_depth += 1
            return
        if tag in DROP_CONTENT_TAGS:
            self.skip_tag, self.skip_depth = tag, 1
            return
        if self.chip_depth:
            if tag in CHIP_BREAKERS:
                self._close_chip()  # malformed chip: keep the content after it
            else:
                if tag == "span":
                    self.chip_depth += 1
                return
        attr_map = dict(attrs)
        if tag == "span" and attr_map.get("data-field") is not None:
            key = attr_map["data-field"]
            # unknown chips are dropped together with their content
            self.chip_key = key if key in FIELD_LABELS else ""
            self.chip_depth = 1
            return
        if self.mode == "text":
            self._text_start(tag, attr_map)
        elif tag in ALLOWED_TAGS:
            self._html_start(tag, attr_map)

    def handle_endtag(self, tag: str) -> None:
        if self.skip_tag is not None:
            if tag == self.skip_tag:
                self.skip_depth -= 1
                if self.skip_depth == 0:
                    self.skip_tag = None
            return
        if self.chip_depth:
            if tag in CHIP_BREAKERS:
                self._close_chip()
            else:
                if tag == "span":
                    self.chip_depth -= 1
                    if self.chip_depth == 0:
                        self._close_chip()
                return
        if self.mode == "text":
            self._text_end(tag)
        elif tag in ALLOWED_TAGS and tag not in VOID_TAGS:
            self._html_end(tag)

    def handle_data(self, data: str) -> None:
        if self.skip_tag is not None or self.chip_depth:
            return
        if self.mode == "text":
            self.line.append(_WHITESPACE.sub(" ", data))
        else:
            self.out.append(escape(data))

    # -- sanitize / html mode ------------------------------------------
    def _html_start(self, tag: str, attrs: dict[str, Optional[str]]) -> None:
        if tag == "br":
            self.out.append("<br>")
            return
        if tag == "a":
            href = _safe_href(attrs.get("href"))
            self.out.append(f'<a href="{escape(href)}">' if href else "<a>")
        else:
            self.out.append(f"<{tag}>")
        self.open_tags.append(tag)

    def _html_end(self, tag: str) -> None:
        if tag not in self.open_tags:
            return
        while self.open_tags:
            top = self.open_tags.pop()
            self.out.append(f"</{top}>")
            if top == tag:
                break

    # -- text mode -----------------------------------------------------
    def _flush(self) -> None:
        raw = "".join(self.line)
        self.line = []
        text = "\n".join(part.strip() for part in raw.split("\n")).strip()
        if text:
            self.blocks.append((self.kind, self.prefix + text))
        self.prefix = ""
        self.kind = "p"

    def _text_start(self, tag: str, attrs: dict[str, Optional[str]]) -> None:
        if tag == "br":
            self.line.append("\n")
        elif tag in BLOCK_TAGS:
            self._flush()
            if tag in ("ul", "ol"):
                self.list_stack.append([tag, 0])
        elif tag == "li":
            self._flush()
            self.kind = "li"
            if self.list_stack and self.list_stack[-1][0] == "ol":
                self.list_stack[-1][1] += 1
                self.prefix = f"{self.list_stack[-1][1]}. "
            else:
                self.prefix = "- "
        elif tag == "a":
            self.hrefs.append(_safe_href(attrs.get("href")))

    def _text_end(self, tag: str) -> None:
        if tag in BLOCK_TAGS or tag == "li":
            self._flush()
            if tag in ("ul", "ol") and self.list_stack:
                self.list_stack.pop()
        elif tag == "a" and self.hrefs:
            href = self.hrefs.pop()
            if href:
                self.line.append(f" ({href})")

    # -- results -------------------------------------------------------
    def finish(self) -> str:
        self.close()
        if self.chip_depth:
            self._close_chip()
        if self.mode == "text":
            self._flush()
            pieces: list[str] = []
            previous = ""
            for kind, text in self.blocks:
                if pieces:
                    pieces.append("\n" if previous == kind == "li" else "\n\n")
                pieces.append(text)
                previous = kind
            return "".join(pieces)
        while self.open_tags:
            self.out.append(f"</{self.open_tags.pop()}>")
        return "".join(self.out)


def _render(mode: str, html: str, values: Optional[Mapping[str, str]]) -> str:
    walker = _Walker(mode, values)
    walker.feed(html)
    return walker.finish()


def sanitize_html(html: str) -> str:
    return _render("sanitize", html, None)


def render_html(html: str, values: Optional[Mapping[str, str]]) -> str:
    return _render("html", html, values)


def render_text(html: str, values: Optional[Mapping[str, str]]) -> str:
    return _render("text", html, values)


def render_subject(html: str, values: Optional[Mapping[str, str]]) -> str:
    return " ".join(render_text(html, values).split())


def fields_used(html: str) -> set[str]:
    walker = _Walker("sanitize", None)
    walker.feed(html)
    walker.finish()
    return walker.used

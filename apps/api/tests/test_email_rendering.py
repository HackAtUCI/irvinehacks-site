from admin import email_rendering as er
from models.email_compose import Person

CHIP = '<span data-field="first_name">First name</span>'


def test_render_html_substitutes() -> None:
    assert (
        er.render_html(f"<p>Hi {CHIP}!</p>", {"first_name": "Peter"})
        == "<p>Hi Peter!</p>"
    )


def test_values_are_escaped() -> None:
    values = {"first_name": '<b>A&B "x"</b>'}
    assert er.render_html(CHIP, values) == "&lt;b&gt;A&amp;B &quot;x&quot;&lt;/b&gt;"
    assert er.render_subject(CHIP, values) == '<b>A&B "x"</b>'


def test_placeholder_mode() -> None:
    assert er.render_text(f"<p>Hi {CHIP}!</p>", None) == "Hi {First name}!"
    assert er.render_html(f"<p>Hi {CHIP}!</p>", None) == "<p>Hi {First name}!</p>"


def test_unknown_field_dropped() -> None:
    html = '<p>a<span data-field="ssn">SSN</span>b</p>'
    assert er.render_html(html, {"ssn": "123"}) == "<p>ab</p>"
    assert er.fields_used(html) == set()


def test_sanitize_strips_unsafe_keeps_chips() -> None:
    html = (
        "<script>alert(1)</script><style>p{}</style>"
        '<img src="x" onerror="alert(1)">'
        '<a href="javascript:x" style="color:red">bad</a>'
        '<a href="https://zothacks.com">ok</a>'
        '<div style="x">unwrapped</div>'
        f'<p style="color:red">{CHIP}</p>'
    )
    out = er.sanitize_html(html)
    assert "script" not in out and "alert" not in out and "p{}" not in out
    assert "img" not in out and "onerror" not in out
    assert "javascript" not in out and "style" not in out
    assert '<a href="https://zothacks.com">ok</a>' in out
    assert "<a>bad</a>" in out
    assert "unwrapped" in out and "<div" not in out
    assert CHIP in out


def test_render_text() -> None:
    html = '<p>A</p><p>B <a href="https://x.y">link</a></p><ul><li>c</li></ul>'
    assert er.render_text(html, None) == "A\n\nB link (https://x.y)\n\n- c"


def test_fields_used() -> None:
    html = (
        '<p><span data-field="first_name">x</span>'
        '<span data-field="role">y</span><span data-field="role">y</span></p>'
    )
    assert er.fields_used(html) == {"first_name", "role"}
    assert er.fields_used("<p>none</p>") == set()


def test_person_values() -> None:
    person = Person(
        email="a@b.co", first_name="Ann", status="CONFIRMED", decision="accepted"
    )
    assert er.person_values(person) == {
        "first_name": "Ann",
        "last_name": "",
        "email": "a@b.co",
        "role": "",
        "status": "Confirmed",
        "decision": "Accepted",
    }
    assert set(er.FIELD_LABELS) == set(er.person_values(person))


def test_sanitize_obfuscated_javascript_hrefs() -> None:
    for href in (
        "java&#115;cript:alert(1)",
        "java&#x73;cript:alert(1)",
        " java\tscript:alert(1)",
        "JaVaScRiPt:alert(1)",
        "data:text/html,x",
        "vbscript:x",
    ):
        out = er.sanitize_html(f'<a href="{href}">x</a>')
        assert out == "<a>x</a>", href


def test_sanitize_keeps_mailto_and_http() -> None:
    assert (
        er.sanitize_html('<a href="mailto:a@b.co">m</a>')
        == '<a href="mailto:a@b.co">m</a>'
    )
    assert (
        er.sanitize_html('<a href="HTTP://x.y">m</a>') == '<a href="HTTP://x.y">m</a>'
    )


def test_sanitize_exact_output_after_style_removal() -> None:
    assert er.sanitize_html('<p style="color:red">Hi</p>') == "<p>Hi</p>"


def test_sanitize_uppercase_tags() -> None:
    assert er.sanitize_html("<P>a</P><SCRIPT>x</SCRIPT><B>b</B>") == "<p>a</p><b>b</b>"


def test_sanitize_attribute_quote_breakout() -> None:
    out = er.sanitize_html('<a href="https://x.y/&quot; onclick=&quot;evil()">t</a>')
    assert '" onclick' not in out
    assert "&quot;" in out


def test_sanitize_chip_with_bad_key_and_extra_attrs() -> None:
    html = '<span data-field="ssn" onclick="x" style="y">secret</span>after'
    assert er.sanitize_html(html) == "after"
    good = '<span class="c" onclick="x" data-field="role">junk</span>'
    assert er.sanitize_html(good) == '<span data-field="role">Role</span>'


def test_sanitize_closes_unclosed_tags() -> None:
    assert er.sanitize_html("<p><b>bold") == "<p><b>bold</b></p>"
    assert er.sanitize_html("stray</p>text") == "straytext"


def test_unclosed_chip_does_not_swallow_document() -> None:
    out = er.render_html('<p><span data-field="role">x</p><p>tail</p>', {"role": "R"})
    assert out == "<p>R</p><p>tail</p>"
    assert er.render_text('<span data-field="role">unclosed tail', {"role": "R"}) == "R"
    assert er.fields_used('<span data-field="role">unclosed tail') == {"role"}


def test_chip_containing_other_tags_still_ends_at_span() -> None:
    html = '<span data-field="role"><img src="x"><b>Role</span> after'
    assert er.render_html(html, {"role": "R"}) == "R after"
    nested = '<span data-field="role"><span>a</span></span>!'
    assert er.render_html(nested, {"role": "R"}) == "R!"


def test_render_text_ordered_list_br_and_nested() -> None:
    assert er.render_text("<ol><li>a</li><li>b</li></ol>", None) == "1. a\n2. b"
    assert er.render_text("<p>a<br>b<br/>c</p>", None) == "a\nb\nc"
    nested = "<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>"
    assert er.render_text(nested, None) == "- a\n- b\n- c"

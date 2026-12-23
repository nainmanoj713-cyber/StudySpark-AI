import re
import unicodedata
from datetime import date

# Gregorian dates only. Numeric day/month orders are ambiguous, so accept
# either valid order but never invent an interpretation for ambiguous choices.
MONTH = {}
for number, aliases in enumerate(
    (
        "jan january जनवरी",
        "feb february फरवरी फ़रवरी",
        "mar march मार्च",
        "apr april अप्रैल अप्रेल",
        "may मई",
        "jun june जून",
        "jul july जुलाई",
        "aug august अगस्त",
        "sep sept september सितंबर सितम्बर",
        "oct october अक्टूबर अक्तूबर",
        "nov november नवंबर नवम्बर",
        "dec december दिसंबर दिसम्बर",
    ),
    1,
):
    for alias in aliases.split():
        MONTH[unicodedata.normalize("NFC", alias)] = number
month = "(?:" + "|".join(sorted(MONTH, key=len, reverse=True)) + r")\.?"
day = r"\d{1,2}(?:st|nd|rd|th)?"
gap = r"(?:\s+|[-/])"
named = re.compile(
    rf"(?<![\w.])(?:(?P<d>{day}){gap}(?P<m>{month})|(?P<month>{month}){gap}(?P<day>{day}))"
    rf"(?:,?{gap}(?P<y>\d{{4}}))?(?![\wऀ-ॿ])"
)
numeric = re.compile(
    r"(?<![\w.])(?:(\d{4})([-/.])(\d{1,2})\2(\d{1,2})|(\d{1,2})([-/.])(\d{1,2})\6(\d{4}))(?!\w)"
)


def calendar_key(y, m, d):
    try:
        date(int(y) if y else 2000, m, d)
    except ValueError:
        return None
    return f"{y or '????'}-{m:02}-{d:02}"


def choice_key(value):
    text = (
        unicodedata.normalize("NFC", " ".join(value.casefold().split()))
        .translate(str.maketrans("०१२३४५६७८९", "0123456789"))
        .strip(" .?!।")
    )
    if (
        not text
        or all(unicodedata.category(c).startswith("P") for c in text)
        and text not in ("*", "/", "%", "-")
    ):
        return None
    for match in named.finditer(text):
        parts = match.groupdict()
        m = MONTH[(parts["m"] or parts["month"]).rstrip(".")]
        d = int(re.match(r"\d+", parts["d"] or parts["day"])[0])
        key = calendar_key(parts["y"], m, d)
        if not key:
            return None
        if match.span() == (0, len(text)):
            return key
    for match in numeric.finditer(text):
        y, _, m, d, a, _, b, year = match.groups()
        if y:
            keys = {calendar_key(y, int(m), int(d))}
        else:
            keys = {
                calendar_key(year, int(a), int(b)),
                calendar_key(year, int(b), int(a)),
            }
        keys.discard(None)
        if not keys:
            return None
        if len(keys) == 1 and match.span() == (0, len(text)):
            return keys.pop()
    return text


def valid_choices(options):
    keys = {choice_key(value) for value in options}
    return None not in keys and len(options) == len(keys) == 4

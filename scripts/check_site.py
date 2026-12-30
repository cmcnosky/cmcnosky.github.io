#!/usr/bin/env python3
"""Small fail-closed static check for the no-build GitHub Pages site."""

from __future__ import annotations

import argparse
import hashlib
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
SITE_HOST = "cmcnosky.github.io"
# These project homepages share the host but deploy from their own GitHub
# Pages repositories. Only the exact root URLs are external to this checkout.
PROJECT_HOMEPAGES = {
    "/grapevine-rocks-live/",
    "/kiss-it-goodbuy-preview/",
    "/tolberts-preview/",
    "/weinbergers-deli/",
}
PRIMARY_RESUME_NAME = "Chris-McNosky-General-Resume.pdf"
PRIMARY_DOWNLOAD = "Chris McNosky Resume.pdf"
PACKAGE = ROOT / "why-hire" / "Chris McNosky Resume.pdf"
PACKAGE_DOWNLOAD = "Chris McNosky Resume Package.pdf"
APPLICATION_ALIASES = (
    ROOT / "why-hire" / "Chris-McNosky-Business-Analysis-Resume.pdf",
    ROOT / "why-hire" / "Chris-McNosky-Business-Operations-Resume.pdf",
)
CASE_STUDIES = ROOT / "why-hire" / "Chris-McNosky-Tokio-Grafana-Case-Studies.pdf"
PRIMARY_RESUME = ROOT / "why-hire" / PRIMARY_RESUME_NAME
RESUME_ALIASES = (
    ROOT / "why-hire" / "chris-mcnosky-resume.pdf",
)
CASE_ALIASES = (
    ROOT / "why-hire" / "assets" / "Chris-McNosky-Grafana-Contribution.pdf",
    ROOT / "why-hire" / "assets" / "Chris-McNosky-Selected-Contributions.pdf",
    ROOT / "why-hire" / "assets" / "Chris-McNosky-Tokio-Contribution.pdf",
)
CLEARGRAIN_ROOT = ROOT / "cleargrain"
CLEARGRAIN_ASSETS = (
    CLEARGRAIN_ROOT / "assets" / "cleargrain-docs-mark.png",
    CLEARGRAIN_ROOT / "assets" / "cleargrain-docs-social.png",
)


# Only these decorative marks repeat a brand already named in the same link.
# Match the actual link text as well as the image, including text after the mark.
LINK_MARKS = {
    "https://cleargraindocs.com/assets/brand/cleargrain-favicon-v79-64.png": "Cleargrain",
    "../feral-and-free-preview/feral-free-marketplace-logo.jpg": "Feral & Free",
    "assets/mark.svg": "Karmma & Kocktails",
}


class Document(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[str] = []
        self.anchors: list[tuple[str, bool, str | None]] = []
        self.images: list[tuple[str, str | None, list[str] | None]] = []
        self._link_text: list[str] | None = None
        self.ids: list[str] = []
        self.lang: str | None = None
        self.title_seen = False
        self._in_title = False
        self._title_text: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.append(values["id"])
        if tag == "html":
            self.lang = values.get("lang")
        if tag == "title":
            self._in_title = True
        if tag == "a" and values.get("href"):
            self._link_text = []
            href = values["href"]
            self.links.append(href)
            self.anchors.append((href, "download" in values, values.get("download")))
        if tag == "link" and values.get("href"):
            self.links.append(values["href"])
        if tag == "img":
            self.images.append(((values.get("src") or "").strip(), values.get("alt"), self._link_text))

    def handle_endtag(self, tag: str) -> None:
        if tag == "a":
            self._link_text = None
        if tag == "title":
            self._in_title = False
            self.title_seen = bool("".join(self._title_text).strip())

    def handle_data(self, data: str) -> None:
        if self._link_text is not None:
            self._link_text.append(data)
        if self._in_title:
            self._title_text.append(data)

    def image_errors(self) -> list[str]:
        errors = []
        for src, alt, link_text in self.images:
            if not src:
                errors.append("image missing src")
            brand = LINK_MARKS.get(src)
            if alt == "" and brand and link_text:
                label = " ".join("".join(link_text).split())
                if brand in label:
                    continue
            if alt is None or not alt.strip():
                errors.append(f"image missing useful alt text: {src}")
        return errors


def local_target(page: Path, href: str) -> Path | None:
    parsed = urlparse(href)
    if parsed.scheme and parsed.scheme not in {"http", "https"}:
        return None
    if parsed.netloc and parsed.hostname != SITE_HOST:
        return None
    if href.startswith("#"):
        return None
    raw = unquote(parsed.path)
    if raw in PROJECT_HOMEPAGES:
        return None
    if not raw:
        if not parsed.netloc:
            return None
        raw = "/"
    if parsed.netloc or raw.startswith("/"):
        target = (ROOT / raw.lstrip("/")).resolve()
    else:
        target = (page.parent / raw).resolve()
    if raw.endswith("/"):
        target /= "index.html"
    return target


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--career", action="store_true",
                     help="Check the three hiring pages and all résumé downloads")
    opts = cli.parse_args()
    errors: list[str] = []
    legacy_pdfs = (PACKAGE, *RESUME_ALIASES, *CASE_ALIASES)
    for pdf in (PRIMARY_RESUME, *APPLICATION_ALIASES, CASE_STUDIES, *legacy_pdfs):
        if not pdf.is_file():
            errors.append(f"missing career PDF: {pdf.relative_to(ROOT)}")
    if PRIMARY_RESUME.is_file():
        for alias in APPLICATION_ALIASES:
            if alias.is_file() and alias.read_bytes() != PRIMARY_RESUME.read_bytes():
                errors.append(f"application résumé differs: {alias.relative_to(ROOT)}")
    if all(pdf.is_file() for pdf in legacy_pdfs):
        combined_hash = hashlib.sha256(legacy_pdfs[0].read_bytes()).hexdigest()
        for legacy in legacy_pdfs[1:]:
            if hashlib.sha256(legacy.read_bytes()).hexdigest() != combined_hash:
                errors.append(f"legacy combined PDF differs: {legacy.relative_to(ROOT)}")

    if not opts.career:
        for asset in CLEARGRAIN_ASSETS:
            if not asset.is_file():
                errors.append(f"missing Cleargrain brand asset: {asset.relative_to(ROOT)}")

        cleargrain_pages = sorted(CLEARGRAIN_ROOT.rglob("index.html"))
        if len(cleargrain_pages) != 9:
            errors.append(f"expected 9 Cleargrain HTML routes, found {len(cleargrain_pages)}")
        archive_notice = "republished this technical record on October 27, 2026"
        for cleargrain_page in cleargrain_pages:
            if archive_notice not in cleargrain_page.read_text(encoding="utf-8"):
                errors.append(
                    f"missing Cleargrain archive provenance: {cleargrain_page.relative_to(ROOT)}"
                )

    primary_resume_links = 0
    package_links = 0
    careers = [ROOT / name for name in (
        "index.html", "why-hire/index.html", "why-hire/resume/index.html"
    )]
    pages = careers if opts.career else sorted(ROOT.rglob("*.html"))
    for page in pages:
        parser = Document()
        parser.feed(page.read_text(encoding="utf-8"))
        rel = page.relative_to(ROOT)
        if parser.lang != "en":
            errors.append(f"{rel}: html lang must be en")
        if not parser.title_seen:
            errors.append(f"{rel}: missing nonempty title")
        seen_ids: set[str] = set()
        for element_id in parser.ids:
            if element_id in seen_ids:
                errors.append(f"{rel}: duplicate id #{element_id}")
            seen_ids.add(element_id)
        for error in parser.image_errors():
            errors.append(f"{rel}: {error}")
        for href in parser.links:
            parsed = urlparse(href)
            if parsed.fragment and not parsed.scheme and not parsed.netloc:
                if parsed.path:
                    target_page = local_target(page, parsed.path)
                    if target_page is not None and target_page.is_dir():
                        target_page /= "index.html"
                else:
                    target_page = page
                if target_page in careers and target_page != page and target_page.is_file():
                    linked = Document()
                    linked.feed(target_page.read_text(encoding="utf-8"))
                    if parsed.fragment not in linked.ids:
                        errors.append(f"{rel}: missing career anchor {href}")
                if target_page == page and parsed.fragment not in seen_ids:
                    errors.append(f"{rel}: missing local anchor #{parsed.fragment}")
            target = local_target(page, href)
            if target is not None and not target.is_relative_to(ROOT):
                errors.append(f"{rel}: local link escapes site root: {href}")
                continue
            if target is not None and not target.exists():
                errors.append(f"{rel}: broken local link {href} -> {target.relative_to(ROOT)}")
        for href, has_download, download_name in parser.anchors:
            target = local_target(page, href)
            if target in (*APPLICATION_ALIASES, *RESUME_ALIASES, *CASE_ALIASES):
                errors.append(
                    f"{rel}: active link targets a compatibility alias: {href}"
                )
            if target == PRIMARY_RESUME:
                primary_resume_links += 1
                if has_download and download_name != PRIMARY_DOWNLOAD:
                    errors.append(
                        f"{rel}: résumé download filename must be {PRIMARY_DOWNLOAD}"
                    )

            if target == PACKAGE:
                package_links += 1
                if has_download and download_name != PACKAGE_DOWNLOAD:
                    errors.append(f"{rel}: wrong package filename {download_name}")
    if package_links == 0:
        errors.append("no active link to the complete résumé and case studies")
    if primary_resume_links == 0:
        errors.append(f"no active link to primary résumé: why-hire/{PRIMARY_RESUME_NAME}")

    if errors:
        print("SITE CHECK FAILED")
        for error in errors:
            print(f"- {error}")
        return 1
    print(f"SITE CHECK PASSED: {len(pages)} HTML pages")
    return 0


if __name__ == "__main__":
    sys.exit(main())

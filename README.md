# Chris McNosky · Project portfolio

[Live portfolio](https://cmcnosky.github.io/) · [Career profile and résumé](https://cmcnosky.github.io/why-hire/) · [GitHub profile](https://github.com/cmcnosky)

A static portfolio for technical project delivery, software quality, full-stack
web development, and AI evaluation. Project entries link to live applications,
source code, tests, and evidence records.

## Featured work

- **Read Shruti:** a released author website using Next.js, TypeScript, Cloudflare Workers, and D1.
- **Stinger:** a Python CLI and reusable GitHub Actions workflow for evaluating AI coding-agent behavior against explicit integrity and safety criteria.
- <img src="why-hire/assets/marks/tokio-github.png" alt="Tokio" height="36" align="absmiddle"> <img src="why-hire/assets/marks/rust.svg" alt="Rust" height="26" align="absmiddle"> **Contribution** · [Tokio 1.55.0](https://github.com/tokio-rs/tokio/releases/tag/tokio-1.55.0) shipped on December 20, 2026 with support for conditional `select!` branches. The Rust library now omits disabled branches before it generates storage and polling code. [PR #8374](https://github.com/tokio-rs/tokio/pull/8374), submitted August 20 and merged October 21, 2026, resolved [a request from July 20, 2021](https://github.com/tokio-rs/tokio/issues/3974). The review includes regression tests and compiler measurements. Within 19 hours of publication, [Firelink used the feature and added a regression test](https://github.com/nimbold/Firelink/commit/fb2d069df6c9a8e545c6fabfc25e43f3344d4ffb). Its developers [shipped the change](https://github.com/nimbold/Firelink/releases/tag/v1.6.3) within 47 hours. [Timeline, comparison, and evidence](https://cmcnosky.github.io/why-hire/#firelink).
- <img src="why-hire/assets/marks/grafana-github.png" alt="Grafana" height="36" align="absmiddle"> **Contribution** · [Grafana merged my correction to shared dashboard links](https://github.com/grafana/grafana/pull/131070). [Platform One](https://p1.dso.mil/about), part of the U.S. Department of the Air Force, lists [Grafana 13.3.1](https://github.com/grafana/grafana/blob/v13.3.1/pkg/api/short_url.go#L230-L235) in its [Big Bang 4.2.0 release notes](https://docs-bigbang.dso.mil/4.2.0/release-notes/). That version contains the [short-link fix](https://github.com/grafana/grafana/blob/v13.3.1/pkg/registry/apps/shorturl/conversions.go#L58-L62).
- **WASP 2.0:** <img src="why-hire/assets/marks/rust.svg" alt="Rust" height="21" align="absmiddle"> Rust/Python trading-system research with documented order-safety and readiness controls.

[Project artwork credits](why-hire/assets/marks/credits.txt)

## Local preview

No build step is required. From a clone of this repository:

```sh
python3 -m http.server 8731
```

Open <http://localhost:8731>. Before publishing, run the static integrity check:

```sh
python3 scripts/check_site.py
```

The check inspects HTML titles, language attributes, duplicate IDs, local links,
image alternative text, résumé-link naming, and byte-identical résumé aliases.
Review the rendered pages as well.

## Repository map

| Path | Purpose |
|---|---|
| `index.html`, `style.css` | Main portfolio and its styles |
| `why-hire/` | Career profile, three one-page résumés, a two-page case study collection, a combined three-page PDF, and social-preview image |
| `cleargrain/` | Cleargrain technical evidence briefs, methods, corrections, and supporting assets |
| `scripts/check_site.py` | Static page-integrity checks |

The former lowercase résumé path and three legacy contribution-PDF paths remain
byte-identical aliases of `why-hire/Chris McNosky Resume.pdf` so previously
shared links continue to open the same current document.

GitHub Pages publishes the root of `main`. After a change, verify the Pages build
and the rendered live page.

Previously shared evidence-page URLs remain as compatibility redirects to their
equivalent Cleargrain archive routes.

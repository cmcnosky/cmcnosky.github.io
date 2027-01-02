# Chris McNosky · Project portfolio

[Live portfolio](https://cmcnosky.github.io/) · [Why Hire Me](https://cmcnosky.github.io/why-hire/) · [One-page résumé (PDF)](https://cmcnosky.github.io/why-hire/Chris-McNosky-General-Resume.pdf) · [GitHub profile](https://github.com/cmcnosky)

I take ownership of difficult assignments in product operations, business analysis, and project delivery. I identify what must work, seek a second opinion where it matters, and give the next person the evidence to check the result.

## Software contributions

### <img src="why-hire/assets/marks/tokio-github.png" alt="Tokio" height="38" align="absmiddle"> One routine for three operating systems

I took a [five-year-old request](https://github.com/tokio-rs/tokio/issues/3974) through review. I requested a second check and held the submission until a failing test configuration and gaps in coverage were fixed. I answered a maintainer’s later concern with [compiler measurements](https://github.com/tokio-rs/tokio/pull/8374#discussion_r3984177192). [Tokio 1.55.0](https://github.com/tokio-rs/tokio/releases/tag/tokio-1.55.0) shipped the feature on December 20, 2026.

[Firelink](https://github.com/nimbold/Firelink/blob/v1.6.7/src-tauri/src/renderer.rs#L398-L407) combined its two waiting paths into one block for Linux, macOS, and Windows. Five releases contain the change, from 1.6.3 through 1.6.7. One other maintainer used the feature to [eliminate duplicate Windows code in four projects](https://cmcnosky.github.io/why-hire/#tokio-use).

On January 1, 2027, those four projects shipped [numbered releases](https://cmcnosky.github.io/why-hire/#tokio-builds) with the change. Each release note identifies the Windows function that was removed.

[Tokio #8374](https://github.com/tokio-rs/tokio/pull/8374) · [Firelink release timeline](https://cmcnosky.github.io/why-hire/#firelink) · [Technical case study](https://cmcnosky.github.io/why-hire/#tokio-contribution)

### <img src="why-hire/assets/marks/grafana-github.png" alt="Grafana" height="38" align="absmiddle"> Shared links that open in the right organization

A link from Grafana’s older short-link API could open in the wrong organization. My submission included a test where the label said `org-999` but the correct organization was 5. That test rules out a shortcut that would have returned 999. [Seven releases](https://cmcnosky.github.io/why-hire/#grafana-releases) include the repair and [all five test cases](https://github.com/grafana/grafana/blob/v13.4.1/pkg/api/short_url_k8s_test.go#L20-L113).

[Grafana #131070](https://github.com/grafana/grafana/pull/131070) · [How alert systems use the interface](https://cmcnosky.github.io/why-hire/#grafana-callers) · [Release history and sources (PDF)](https://cmcnosky.github.io/why-hire/tokio-grafana-evidence-2027-01-02.pdf)

## Operations and analysis

- [Supplier reconciliation](https://cleargraindocs.com/work/procurement) · Three spending files, 82 supplier groups, and 7,787 rows checked against monthly totals.
- [Cleargrain’s handover procedure](https://cleargraindocs.com/work/shared-drive-handover-sop) · Eight steps, a tracking register, and instructions for exceptions.
- [Stinger’s correction record](https://cmcnosky.github.io/cleargrain/evidence/stinger-c04/) · How a test misclassified a valid refusal and how I checked the correction.

[Project artwork credits](why-hire/assets/marks/credits.txt)

## Local preview

No build step is required. From a clone of this repository:

```sh
python3 -m http.server 8731
```

Open <http://localhost:8731>. Run the hiring pages check and the full repository check.

```sh
python3 scripts/check_site.py --career
python3 scripts/check_site.py
```

The check inspects HTML titles, language attributes, duplicate IDs, local links,
image alternative text, résumé-link naming, and byte-identical résumé aliases.
Review the rendered pages as well.

## GitHub links

The main GitHub review links use a green button reading “Review on”, the GitHub mark and wordmark, and an up-right arrow.

```html
<a class="button review" aria-label="Review on GitHub — Tokio pull request" href="https://github.com/tokio-rs/tokio/pull/8374">Review on <img src="/why-hire/assets/marks/github-full.svg" alt="GitHub" class="gh-word" width="87" height="20"> <span aria-hidden="true">↗</span></a>
```

The styles are `.button` and `.review` in `why-hire/profile.css`. Links inside a
sentence and links to evidence such as approvals, issues, and test runs stay
underlined.

## Repository map

| Path | Purpose |
|---|---|
| `index.html`, `why-hire/profile.css` | Main portfolio and its styles |
| `why-hire/` | Career profile, one general résumé, a two-page case study collection, a combined three-page PDF, a release report, and social previews |
| `cleargrain/` | Cleargrain technical evidence briefs, methods, corrections, and supporting assets |
| `scripts/check_site.py` | Static page-integrity checks |

The general résumé and two former role-specific paths serve the same one-page PDF.
The former lowercase résumé path and three legacy contribution-PDF paths remain
byte-identical aliases of `why-hire/Chris McNosky Resume.pdf` so previously
shared links continue to open the same current document.

GitHub Pages publishes the root of `main`. After a change, verify the Pages build
and the rendered live page.

Previously shared evidence-page URLs remain as compatibility redirects to their
equivalent Cleargrain archive routes.

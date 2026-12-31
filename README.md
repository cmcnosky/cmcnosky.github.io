# Chris McNosky · Project portfolio

**Firelink used my [Tokio feature](https://github.com/tokio-rs/tokio/pull/8374) to combine two ways of waiting for events in one block.** Four consecutive releases, from [1.6.3](https://github.com/nimbold/Firelink/blob/v1.6.3/src-tauri/src/renderer.rs#L398-L407) through [1.6.6](https://github.com/nimbold/Firelink/blob/v1.6.6/src-tauri/src/renderer.rs#L398-L407), use the same routine across Linux, macOS, and Windows. [View my one-page résumé](https://cmcnosky.github.io/why-hire/Chris-McNosky-General-Resume.pdf).

One maintainer used the same feature to [remove separate Windows functions across four projects](https://cmcnosky.github.io/why-hire/#tokio-use). [Release history and supporting sources (PDF)](https://cmcnosky.github.io/why-hire/tokio-grafana-evidence-2026-12-30.pdf)

[Live portfolio](https://cmcnosky.github.io/) · [Career profile and résumé](https://cmcnosky.github.io/why-hire/) · [GitHub profile](https://github.com/cmcnosky)

I work in product operations, business analysis, and project delivery. At [Blue Star Spray Foam](https://cmcnosky.github.io/why-hire/#blue-star), my Operations & Communications work includes running the website, screening bid notices, and helping customers request estimates.

**Tools** · SAP S/4HANA (4 years), Excel, Power Query, Power Pivot, Git, and GitHub

## Featured work

- <img src="why-hire/assets/marks/tokio-github.png" alt="Tokio" height="36" align="absmiddle"> <img src="why-hire/assets/marks/rust.svg" alt="Rust" height="26" align="absmiddle"> **Contribution** · [Tokio 1.55.0](https://github.com/tokio-rs/tokio/releases/tag/tokio-1.55.0) shipped on December 20, 2026 with support for conditional `select!` branches. The Rust library now omits disabled branches before it generates storage and polling code. [PR #8374](https://github.com/tokio-rs/tokio/pull/8374), submitted August 20 and merged October 21, 2026, resolved [a request from July 20, 2021](https://github.com/tokio-rs/tokio/issues/3974). The review includes regression tests and compiler measurements. The feature remains in [Tokio 1.55.1](https://github.com/tokio-rs/tokio/blob/tokio-1.55.1/tokio/src/macros/select.rs#L33-L40). [Firelink used the feature and added a regression test](https://github.com/nimbold/Firelink/commit/fb2d069df6c9a8e545c6fabfc25e43f3344d4ffb). Its developers [shipped the change](https://github.com/nimbold/Firelink/releases/tag/v1.6.3) in version 1.6.3. [Timeline, comparison, and evidence](https://cmcnosky.github.io/why-hire/#firelink).

The [original 2021 request](https://github.com/tokio-rs/tokio/issues/3974) gave a specific example. How could a program leave one signal out on Windows without keeping a second copy of the surrounding code?

On December 29, one maintainer used the feature to remove a separate Windows function in four projects. Each change passed automated checks and was merged.

[autoheal-rs](https://github.com/kristof-mattei/autoheal-rs/pull/3541) · [docker-dns-rs](https://github.com/kristof-mattei/docker-dns-rs/pull/2866) · [wsdd-rs](https://github.com/kristof-mattei/wsdd-rs/pull/3023) · [endless-ssh-rs-with-web](https://github.com/kristof-mattei/endless-ssh-rs-with-web/pull/4166)

A different project, [cargo-cop](https://github.com/shaogme/cargo-cop/commit/fdb3f8d99e4c4c8f89bc6e9c83e644816f400978), taught its parser to recognize the new syntax and added an [acceptance test](https://github.com/shaogme/cargo-cop/blob/fdb3f8d99e4c4c8f89bc6e9c83e644816f400978/crates/cargo-cop/tests/acceptance.rs#L13050-L13092). I verified both in [eight published versions](https://crates.io/api/v1/crates/cargo-cop/versions), 0.3.29 through 0.3.36.

<details>
<summary>Ten projects that list Tokio 1.55.0</summary>

The dependency files for [Google](https://github.com/google/ippusb/blob/1c70a2cffa5f827b4b98e26433e2ca9f1d88a11e/Cargo.lock#L282-L285), [NVIDIA](https://github.com/NVIDIA-NeMo/Switchyard/blob/718e0ef1efcce6eeec84948c45bd72705d3bf3a0/Cargo.lock#L3956-L3959), [Meta](https://github.com/meta/flow/blob/b9d5e64697d75c5882539973824b483f68c10335/Cargo.lock#L4953-L4956), [Intel](https://github.com/intel/confidential-computing.tee.dcap.k8s.qgs/blob/2842ad2d8856ea6888bf7241a3c40569e3050bab/Cargo.lock#L2549-L2552), [Cloudflare](https://github.com/cloudflare/flagship/blob/cd9f2525ee389d029d0ca3d3a8656971a6ba0a83/sdks/rust/Cargo.lock#L1405-L1408), and [WhatsApp](https://github.com/WhatsApp/erlang-language-platform/blob/9905b6953c4a39dc2e2c2943fe203fba82e540f6/Cargo.lock#L2884-L2887) projects list Tokio 1.55.0. So do [Rust docs.rs](https://github.com/rust-lang/docs.rs/blob/0fad20372dd718555a6753057fa9a5d25aad240c/Cargo.lock#L8270-L8273), [ClickHouse clickhousectl](https://github.com/ClickHouse/clickhousectl/blob/542728d291fb43cbaf17750776e7983c69c5450f/Cargo.lock#L3584-L3587), [New Relic Agent Control](https://github.com/newrelic/newrelic-agent-control/blob/ec59bc5b0712db0f1452e2d60707de430f6a9e4f/Cargo.lock#L5058-L5061), and [vLLM Rust dependencies](https://github.com/vllm-project/vllm/blob/a660e3be75cf5678ab31781bc33a6c146d022678/rust/Cargo.lock#L4794-L4797). Those files establish the version. Firelink’s source shows the feature in use.

</details>

- <img src="why-hire/assets/marks/grafana-github.png" alt="Grafana" height="36" align="absmiddle"> **Contribution** · [Grafana merged my correction to shared dashboard links](https://github.com/grafana/grafana/pull/131070). [Grafana 13.4.1](https://github.com/grafana/grafana/blob/v13.4.1/pkg/api/short_url.go#L230-L235) contains the fix and [five regression tests](https://github.com/grafana/grafana/blob/v13.4.1/pkg/api/short_url_k8s_test.go#L20-L113). I verified both in [seven Grafana releases](https://cmcnosky.github.io/why-hire/#grafana-releases). The U.S. Air Force’s [Platform One](https://www.dvidshub.net/news/409382/dod-software-giants-sign-joint-collaboration-statement) lists versions containing the fix in six consecutive Big Bang releases, from [4.0.0](https://repo1.dso.mil/big-bang/bigbang/-/releases/4.0.0) through [4.4.0](https://repo1.dso.mil/big-bang/bigbang/-/releases/4.4.0). Those tables identify package versions. They do not show where those versions were deployed.

[Oracle’s cloud alerting example](https://github.com/oracle-quickstart/oci-hpc/blob/5cbe385e9f30044cc0c0a2a1ebe9b387a0bb76d5/playbooks/roles/grafana/templates/ons_webhook.py.j2#L193-L238) asks Grafana for short links to charts and alert controls. [Grafana’s MCP server](https://github.com/grafana/mcp-grafana/blob/v2.10.0/tools/navigation.go#L252-L287) calls the same interface when asked to shorten a link. Both illustrate where the fix matters. The receiving server’s version determines whether it has the repair. The [dashboard](https://github.com/grafana/grafana/blob/v13.4.1/public/app/core/utils/shortLinks.ts#L30-L62) uses a separate route.

<details>
<summary>Project records listing Grafana releases with the fix</summary>

[Microsoft Junco](https://github.com/microsoft/junco/blob/7f83c5dbcf829d19a11454ce65046d92f31d14b6/docker-compose.yml#L49-L67) defaults to [Grafana 13.3.0](https://github.com/grafana/grafana/blob/v13.3.0/pkg/registry/apps/shorturl/conversions.go#L58-L62). An [AWS sample upgrade guide](https://github.com/aws-solutions-library-samples/global-capacity-orchestrator-on-aws/blob/a78f72c84d2f67ded99eec17ce3be8775e17fbc1/docs/UPGRADING.md#L1813-L1818) documents the move to [13.3.2](https://github.com/grafana/grafana/blob/v13.3.2/pkg/registry/apps/shorturl/conversions.go#L58-L62). Records for [Linux on IBM Z](https://github.com/linux-on-ibm-z/dockerfile-examples/blob/c6c948b174bdf69cd08182d53f22e406707dced2/Grafana/Dockerfile#L1-L20), [Apache DevLake](https://github.com/apache/devlake/blob/v1.0.3/grafana/Dockerfile#L16-L18), [VictoriaMetrics](https://github.com/VictoriaMetrics/helm-charts/blob/7af661dc17109d457504bac6d028f593dd5f9592/charts/victoria-metrics-k8s-stack/CHANGELOG.md#L48-L55), [Homebrew](https://github.com/Homebrew/homebrew-core/blob/f5df2618bf0d1ee5867fe9ac1785ee9ada2a32a6/Formula/g/grafana.rb#L1-L20), [Arch Linux](https://github.com/archlinux/state/blob/fda0b5e48d2c57c36b2715847192dcac2b03f75d/extra-x86_64/grafana#L1-L1), [Umbrel](https://github.com/getumbrel/umbrel-apps/blob/c3260d92daf420cc63e5af09adc577bb9e3fb0e6/grafana/docker-compose.yml#L3-L20), and [TeslaMate](https://github.com/teslamate-org/teslamate/blob/v4.6.0/grafana/Dockerfile#L10-L12) also list versions containing the fix. [Inspect each version alongside its source code](https://cmcnosky.github.io/why-hire/#reach).

</details>

- **Read Shruti** · a released author website using Next.js, TypeScript, Cloudflare Workers, and D1.
- **Stinger** · a Python CLI and reusable GitHub Actions workflow for evaluating AI coding-agent behavior against explicit integrity and safety criteria.
- **WASP 2.0** · <img src="why-hire/assets/marks/rust.svg" alt="Rust" height="21" align="absmiddle"> Rust/Python trading-system research with documented order-safety and readiness controls.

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
sentence, and evidence links named for what they show (an approval, an issue, a
test run), stay text links.

## Repository map

| Path | Purpose |
|---|---|
| `index.html`, `why-hire/profile.css` | Main portfolio and its styles |
| `why-hire/` | Career profile, one general résumé, a two-page case study collection, a combined three-page PDF, and social-preview image |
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

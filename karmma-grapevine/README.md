# Karmma & Kocktails by Teatro · Grapevine

[Owner proposal](https://cmcnosky.github.io/karmma-grapevine/) · [Guest experience](https://cmcnosky.github.io/karmma-grapevine/guest.html) · [Menu](https://cmcnosky.github.io/karmma-grapevine/menu.html)

Independent concept by Chris McNosky. This GitHub Pages preview is public. It does not operate the restaurant’s booking or ordering systems.

## Design decisions and how to challenge them

| Decision | Evidence and purpose | What would change it |
| --- | --- | --- |
| Show the offer and booking link together | The [Grapevine location](https://www.karmmankocktails.com/grapevine/) publishes a four-day happy hour. A visitor can check a specific date before committing. | If those shifts already fill, or regular dinners shift to lower-margin hours, promote a different occasion. |
| Keep the first screen specific to Grapevine | The restaurant has two locations. Its reservation and pickup links are location-specific. | Check the destination whenever the restaurant changes providers. If bookings mostly start and finish in Maps, the website may have little reach. |
| Let the organizer preview a message | The [restaurant’s event page](https://www.karmmankocktails.com/private-events/) already uses phone and email. A date, time, occasion and headcount can travel together. | Track replies and dinners actually held. A mail client can fail to open, so a copy option and phone number stay available. Staff must verify availability. |
| Distinguish happy-hour, dine-in and pickup prices | The [Grapevine menu](https://www.karmmankocktails.com/menu/grapevine/) lists different prices by service and variant. The Classic Tini appears twice. | The preview is a snapshot. If nobody can maintain it, use the official menu directly. |
| Show the restaurant’s own photography | The storefront helps with arrival. The group table shows the actual room. The food photos illustrate specific dishes. | Confirm photo permissions for launch. Replace a photo if the room or presentation changes. |
| Keep project costs and displaced visits visible | More diners can coincide with lower margin. The calculator works in cents and allows negative operating contribution. | Use comparable periods. An ambiguous result or a loss under plausible assumptions is a reason to pause. |

## Running and maintaining the preview

The three HTML pages use relative URLs. Serve this directory with a static HTTP server. No framework, build step, account, data service or runtime dependency is needed. The HTML contains all menu rows, priced variants and external destinations. JavaScript adds filtering, visit dates, draft preparation and the calculation.

The restaurant's [location page](https://www.karmmankocktails.com/grapevine/) supplied the group and storefront photos. Its published menu supplied the dish photographs and menu facts. The WebP files retain the source pixels. CSS applies the shared warm lighting treatment and adjusts for individual exposures. Instrument Serif and DM Sans are served locally with their OFL licenses. The site includes no analytics, third-party embeds or client storage. An organizer can choose to open a local mail application. The preview never sends a message or reports a reservation.

For a menu refresh, check each section in menu.html against the location menu, including units and variant prices. Check featured prices in guest.html and the owner's sample tasks too. Recheck the hours in guest.html and the civil date logic in guest.js together. The application's time zone is America/Chicago.

## Verification checklist

- Open each path on a narrow phone and on desktop. Navigate with Tab, Enter and Escape. Confirm links still work with scripting disabled.
- Compare Thursday to Friday, Saturday and Sunday from a different device time zone. The weekend should point to Monday for the next regular offer.
- Search for vegetarian momos and the Classic Tini. Compare the ordinary and special prices. Try an empty result and reset.
- Create a group request for a future date. Confirm that past dates fail and editing the headcount invalidates the draft. Review the draft locally without sending.
- Try break-even, a one-cent loss and a negative operating contribution. Print with blank fields and verify that financial entries are excluded.
- Inspect the public folder before release. Keep real customer information, operating records and credentials out of it.

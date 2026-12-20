"use strict";
const planner = one("#request");
const day = one("#when");
const hour = one("#hour");
const party = one("#party");
const calendar = one("#check");
const zone = "America/Chicago";
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: zone, year:"numeric", month:"2-digit", day:"2-digit", hourCycle:"h23",
  hour:"2-digit", minute:"2-digit"
});
const longDate = new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});

function grapevineNow() {
  const parts = Object.fromEntries(clock.formatToParts(new Date()).map(p => [p.type,p.value]));
  return {date: [parts.year,parts.month,parts.day].join("-"), minute: Number(parts.hour) * 60 + Number(parts.minute)};
}
// Use a UTC civil date so an out-of-state visitor sees the same weekday as a local.
function schedule(value) {
  const date = new Date(value + "T12:00:00Z");
  const n = date.getUTCDay();
  return { label: longDate.format(date), late: n === 5 || n === 6, deal: n >= 1 && n <= 4, open: n === 0 ? "Noon" : "11 AM" };
}
function say(node, text) {
  if (node.textContent !== text) node.textContent = text;
}
function streetHours() {
  const now = grapevineNow();
  const s = schedule(now.date);
  const n = new Date(now.date + "T12:00:00Z").getUTCDay();
  // Only Saturday and Sunday inherit service from the preceding night.
  const overnight = (n === 6 || n === 0) && now.minute < 120;
  say(one("#today"), overnight ? "Late hours to 2 AM · Today from " + s.open :
    "Today · " + s.open + " – " + (s.late ? "2 AM next day" : "midnight"));
}
function visit() {
  streetHours();
  const out = one("#answer");
  const heading = one("#occasion-day");

  if (!calendar.value || !calendar.validity.valid) {
    say(heading, "Happy hour picks");
    say(out, "Choose today or a future date.");
    return;
  }
  const s = schedule(calendar.value);
  const offer = new Date(calendar.value + "T12:00:00Z");
  const now = grapevineNow();
  const passed = s.deal && calendar.value === now.date && now.minute >= 19 * 60;
  if (passed) offer.setUTCDate(offer.getUTCDate() + 1);
  if ([0,5,6].includes(offer.getUTCDay())) {
    offer.setUTCDate(offer.getUTCDate() + (8 - offer.getUTCDay()) % 7);
  }
  const when = offer.toLocaleDateString("en-US", {weekday:"short",month:"short",day:"numeric",timeZone:"UTC"});
  say(heading, (s.deal && !passed ? "Happy hour · " : "Next happy hour · ") + when);
  say(out, s.label + " · " + s.open + (s.late ? " to 2 AM the next day." : " to midnight.") +
    (passed ? " Happy hour ended at 7 PM." : s.deal ? " Happy hour runs 4–7 PM." : " No regular happy hour."));
}
function populate() {
  const current = grapevineNow();
  const previous = hour.value;
  day.min = calendar.min = current.date;
  const slotKey = [day.value, current.date, Math.floor(current.minute/30)].join("|");
  if (hour.dataset.slots === slotKey) return;
  hour.dataset.slots = slotKey;
  day.setCustomValidity("");
  hour.length = 1;
  const first = day.value && day.validity.valid && schedule(day.value).open === "11 AM" ? 11 : 12;
  for (let i=first*60; i<24*60; i+=30) {
    if (day.value === current.date && i <= current.minute) continue;
    const time = (Math.floor(i / 60) % 12 || 12) + (i % 60 ? ":30" : ":00") + (i < 720 ? " AM" : " PM");
    hour.add(new Option(time, String(i)));
  }
  hour.value = previous;
  if (hour.selectedIndex < 0) hour.selectedIndex = 0;
  day.setCustomValidity(hour.length === 1 ? "Please choose a later date. Today’s start times have passed." : "");
}
function clearDraft() {
  one("#draft").hidden = true;
  one("#message").textContent = one("#copied").textContent = "";
  one("#email").removeAttribute("href");
}
planner.addEventListener("input", clearDraft);
planner.addEventListener("change", clearDraft);
day.addEventListener("input", populate);
day.addEventListener("change", populate);
planner.addEventListener("submit", e => {
  e.preventDefault();
  populate();
  if (!planner.reportValidity()) { clearDraft(); return; }
  const kind = one("#occasion").value;
  const question = one("#note").value.trim().replace(/[\uD800-\uDFFF]/gu, "");
  const date = schedule(day.value).label;
  const guests = party.valueAsNumber;
  const msg = "Hello Karmma & Kocktails Grapevine,\n\nCould you host a " + kind.toLowerCase() + " for " + guests +
    (guests === 1 ? " guest" : " guests") + " on " + date + " at " + hour.selectedOptions[0].text +
    "? Please let me know about availability, menu options and any minimum spend." +
    (question ? "\n\n" + question : "") + "\n\nThank you!";
  one("#message").textContent = msg;
  one("#email").href = "mailto:kocktailskarma0@gmail.com?subject=" +
    encodeURIComponent("Grapevine · " + kind + " · " + date) + "&body=" + encodeURIComponent(msg);
  one("#draft").hidden = false;
  one("#draft h4").focus();
});
one("#copy").addEventListener("click", async () => {
  const message = one("#message");
  try {
    await navigator.clipboard.writeText(message.textContent);
    one("#copied").textContent = "Request copied. Nothing has been sent.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(message);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    one("#copied").textContent = "Text selected. Use your device’s Copy command.";
  }
});
calendar.value = grapevineNow().date;
if (new URLSearchParams(location.search).get("visit") === "thursday") {
  const date = new Date(calendar.value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + ((4 - date.getUTCDay() + 7) % 7 || 7));
  calendar.value = date.toISOString().slice(0, 10);
}
calendar.addEventListener("focus", () => { calendar.min = grapevineNow().date; });
calendar.addEventListener("input", visit);
calendar.addEventListener("change", visit);
populate();
visit();
planner.hidden = one("#calendar").hidden = false;
one("#event-backup").hidden = true;
let lastDay = grapevineNow().date;
function refresh() {
  const now = grapevineNow();
  if (lastDay !== now.date && calendar.value === lastDay) calendar.value = now.date;
  lastDay = now.date;
  const selected = hour.value;
  populate();
  if (selected !== hour.value || !day.validity.valid) clearDraft();
  visit();
}
window.addEventListener("pageshow", refresh);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) refresh(); }, 60000);

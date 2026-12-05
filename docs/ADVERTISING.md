# Advertising and measurement

Ordinary visits request configured Adsterra display units automatically. The operator manages creative category filters, including adult advertising, in the network dashboard. The site sends no test answers to the provider.

The home and test listing use two native ads each (top and lower). Introductions, result recommendations, the type library (after the second and sixth sections), each type page (after the summary) and My results (when it has results) use one native ad. Results also use a 300×250 banner, plus a second one inside the folded analysis that is requested only when the reader opens it. The play footer uses a 320×50 or 728×90 banner according to the available width. The Social Bar and interstitials are disabled.

Use `?ads=preview` for local layout placeholders or `?ads=off` to suppress ads on that URL. Automated browsers and QA sessions do not request live ads. The play footer can make one more request on a new question after a failed load, or after 30 seconds with only an opaque supplier frame. This also applies when a filled cross-origin frame cannot report its contents. Waiting on a question does not refresh ads. On a question URL, `?ads=diagnose` shows the footer’s measured-width or delivery stage on the page without bypassing normal ad rules. A provider frame is not a verified creative. Standard banner frame URLs are internal resources and stay inert until the parent page starts them.

Standard banner frames (320×50, 300×250, 728×90) run with the site origin so the tag can draw its creative into a frame it writes itself, as it does when pasted directly into a page. Native frames stay isolated. The creative check looks for media, background images and the contents of script-written frames, and re-checks every half second for the first 16 seconds.

The browser console reports blocked scripts, runtime errors and empty units under `[MindPop ads]`. Slots without detected content collapse after 15 seconds. A script response alone does not establish a filled impression or revenue.

## Measurement

Funnel events, the privacy allowlist, QA exclusion and the optional same-origin collector are described in [analytics](ANALYTICS.md). Collection is off: nothing is sent until the operator approves it, adds the storage binding, sets `MINDPOP_ANALYTICS_ENDPOINT` and updates the privacy page.

Before interpreting conversion rates, define the denominator for each surface. Starts per impression need impression counts, and revenue per session needs revenue data. A share click measures intent; a friend arriving is a separate `shared_link_open` event.

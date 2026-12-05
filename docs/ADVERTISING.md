# Advertising and measurement

## Turning ads on (v0.18)

Ads are off in the repository and in every build unless the operator sets one switch:

1. **Adsterra first.** In the Adsterra dashboard, set the MindPop site to mainstream traffic and turn off adult, gambling and misleading ad categories. MindPop's audience includes late teens: showing adult ads where minors can see them breaks Korean law (정보통신망법 제42조의2) and Adsterra's own adult/mainstream rules, and it would also block a later AdSense or AdFit review. Do not turn ads on until this is done.
2. **Check live.** Open any page with `?ads=live-review`. That tab shows real ads for 15 minutes; `?ads=off` ends it. There is no confirm dialog.
3. **Switch on.** In Cloudflare Pages → Settings → Variables and Secrets, add `MINDPOP_ADS` = `on` for Production and redeploy. The build log prints `Ads: on (adsterra)`. Remove the variable and redeploy to turn ads off.

There is no consent prompt (operator decision, v0.18). The privacy page in all five languages now describes the ads. If traffic from the EEA, the UK or Switzerland grows, add a consent step for those visitors before relying on that traffic.

Behaviour worth knowing:

- Ads load only when their slot is within about 400px of the screen, then get 20 seconds to show something before the slot collapses. (Before v0.18 every slot started a 15-second deadline at page load, so slots far down the page vanished before anyone scrolled to them.)
- Ad frames are sandboxed with an opaque origin, where `localStorage`, `sessionStorage` and `document.cookie` throw. `STORAGE_SHIM` in `src/app/ads.js` gives vendor scripts in-memory stand-ins so they do not stop before drawing. Nothing reaches MindPop's own storage.
- Under 300px of width the result slot uses the native unit instead of disappearing. The question-screen footer banner is not shown on screens shorter than 600px (iPhone SE), where it would hide the last answer.
- Browsers opened once with `?qa=1` (undo with `?qa=0`) and automated browsers never load ads.
- `?ads=preview` shows labelled placeholders without any vendor script.

## Operator review before activation

- Confirm the provider accepts the content, territories, operator age and account, payout method, currency and tax arrangements. Record the approved domain and unit IDs separately.
- Review consent and opt-out obligations for every intended market, including the provider's storage and tracking. Check suitability for younger visitors. Confirm the published privacy notice matches actual requests.
- The domain is approved and five public embed units are configured. The display adapter is prepared in a sandboxed iframe; confirm this delivery method and sticky placement with Adsterra before activation. No auto-refresh, no mid-test interruption and no Social Bar requests. Social Bar cannot be treated as an app-controlled interstitial without provider confirmation.
- Test offline, blocked, slow and failed units and confirm results, share controls and recommendations remain available. Verify layout stability on a small phone. Get operator approval before enabling a provider or external analytics.

## Measurement

Funnel events, the privacy allowlist, QA exclusion and the optional same-origin collector are described in [analytics](ANALYTICS.md). Collection is off: nothing is sent until the operator approves it, adds the storage binding, sets `MINDPOP_ANALYTICS_ENDPOINT` and updates the privacy page.

Before interpreting conversion rates, define the denominator for each surface. Starts per impression need impression counts, and revenue per session needs revenue data. A share click measures intent; a friend arriving is a separate `shared_link_open` event.

## Placements

- Home / recommendations: native unit 32669505, one per route.
- Intro / persistent play footer: 320×50 unit 32669507 on mobile, 728×90 unit 32669509 on sufficiently wide containers.
- Result: 300×250 unit 32669508 below sharing controls.
- Social Bar 32669506: stored but not executed.
- Preview: add `?ads=preview` once in a tab and it persists across SPA navigation; `?ads=off` clears it. It never fetches vendor scripts.
- The play footer stays outside #main during question changes. No refresh timers are installed. On narrow screens it is not mounted below 320px.
- Activation: see "Turning ads on" above. The consent gate and the `approved` flag were removed in v0.18; `MINDPOP_ADS=on` is the only switch.
- Validate on real iPhone and desktop; check ad clicks, blocked scripts, no-fill and rotation with provider guidance. An iframe may not render a live ad under the sandbox/referrer restrictions; do not relax them without reviewing risks. No live delivery has been verified.

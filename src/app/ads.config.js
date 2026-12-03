// Advertising configuration. Ads are OFF. See docs/ADVERTISING.md before changing anything.
// Slots never block content: if a provider fails or is blocked, the slot collapses.
export default {
  enabled: false,              // master switch — must stay false until approvals in docs/ADVERTISING.md are done
  provider: 'none',            // 'none' | 'adsterra' | 'adsense'
  preview: false,              // true (or ?ads=preview) renders labelled placeholders to review layout
  slots: {
    'home-native':   { enabled: true, format: 'native', minHeight: 280, afterCard: 4 },
    'intro-banner':  { enabled: true, format: 'banner', minHeight: 100 },
    'result-banner': { enabled: true, format: 'banner', minHeight: 250 },
    'next-native':   { enabled: true, format: 'native', minHeight: 250 },
    'sticky-footer': { enabled: false, format: 'banner', minHeight: 60 },
  },
  // Interstitial on result transition: only provider-supported formats (AdSense vignette /
  // Adsterra official interstitial). Never gates the result; user can close instantly.
  interstitial: { enabled: false, minIntervalSec: 180, maxPerSession: 2, skipFirstCompletion: true },
  providers: {
    adsterra: { // fill with keys from the Adsterra dashboard after approval
      'home-native': '', 'intro-banner': '', 'result-banner': '', 'next-native': '', 'sticky-footer': '',
    },
    adsense: { client: '', slots: { 'home-native': '', 'intro-banner': '', 'result-banner': '', 'next-native': '', 'sticky-footer': '' } },
  },
};

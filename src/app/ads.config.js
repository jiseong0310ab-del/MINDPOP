// Slots never block content: if a provider fails or is blocked, the slot collapses.
export default {
  enabled: true,
  provider: 'adsterra',            // 'none' | 'adsterra' | 'adsense'
  preview: false,              // true (or ?ads=preview) renders labelled placeholders to review layout
  slots: {
    'home-native':   { enabled: true, format: 'native', minHeight: 280, afterCard: 4 },
    'intro-banner':  { enabled: true, format: 'native', minHeight: 280 },
    'result-banner': { enabled: true, format: 'banner', minHeight: 270 },
    'next-native':   { enabled: true, format: 'native', minHeight: 250 },
    'sticky-footer': { enabled: true, format: 'banner', minHeight: 70 },
    // Reading-heavy pages: one placement between sections, never inside a sentence block.
    'list-native':   { enabled: true, format: 'native', minHeight: 280 },
    'article-native':{ enabled: true, format: 'native', minHeight: 280 },
    'lower-native':  { enabled: true, format: 'native', minHeight: 280 },
    'detail-banner': { enabled: true, format: 'banner', minHeight: 270 },
  },
  // Interstitial on result transition: only provider-supported formats (AdSense vignette /
  // Adsterra official interstitial). Never gates the result; user can close instantly.
  interstitial: { enabled: false, minIntervalSec: 180, maxPerSession: 2, skipFirstCompletion: true },
  providers: {
    adsterra: {
      // Public publisher embed identifiers, not account/API credentials.
      native: { key: '4af6b1b0b5a04d031961b1734dc80c63', src: 'https://bicea.org/21/4af6b1b0b5a04d031961b1734dc80c63' },
      mobile: { key: 'ba4eba63c977a2d90cc970efb540d68e', src: 'https://bicea.org/22/ba4eba63c977a2d90cc970efb540d68e', width: 320, height: 50 },
      rectangle: { key: '792743f64372bc06a1f9bef9d28012cb', src: 'https://bicea.org/22/792743f64372bc06a1f9bef9d28012cb', width: 300, height: 250 },
      desktop: { key: '60957079ae20d51b863c56408f64dfb6', src: 'https://bicea.org/22/60957079ae20d51b863c56408f64dfb6', width: 728, height: 90 },
      socialBar: { src: 'https://bicea.org/14/d1e049510e64931febf91be812812608', enabled: false },
    },
    adsense: { client: '', slots: { 'home-native': '', 'intro-banner': '', 'result-banner': '', 'next-native': '', 'sticky-footer': '', 'list-native': '', 'article-native': '', 'lower-native': '', 'detail-banner': '' } },
  },
};

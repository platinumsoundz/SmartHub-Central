# AdSense

Consent-gated display slot + optional rewarded hook (`window.PlatinumAds.rewarded()`). Disabled until Google approves this exact domain and publisher/slot env or meta values are set. VIP/no-ads (`platinum-no-ads=true` or rank vip+) suppresses display ads. Rewarded resolves only on a real completed ad; never fake rewards, approval or earnings. Confirm `ads.txt` publisher ID matches the AdSense account before enabling.
CMP gate (2026-12-16): platinum-ads.js display/rewarded/banner also require `platinum-adsense-cmp` meta = `google-privacy-messaging|certified-third-party` (Studio: `VITE_ADSENSE_CMP`); unset = ads off even if every other flag is true. Free route is Google Privacy & messaging; declaration is a gate, not proof — verify CMP published for the exact domain first.

# Central colour-token contrast audit — 12 December 2026

Issue: #47. Source-only, reproducible calculation; not a WCAG conformance claim.

The audit reads the opaque six-digit CSS custom properties in `assets/styles.css` and calculates WCAG relative luminance and contrast ratios. It intentionally excludes alpha/gradient/image compositing and rendered states.

| Foreground | Background | Ratio | Normal text AA |
|---|---|---:|---|
| `--text #f2f6fc` | `--bg #08111f` | 17.44:1 | Pass |
| `--text #f2f6fc` | `--panel #101d30` | 15.61:1 | Pass |
| `--muted #9aabc1` | `--bg #08111f` | 8.08:1 | Pass |
| `--muted #9aabc1` | `--panel #101d30` | 7.23:1 | Pass |
| `--blue #69a9ff` | `--bg #08111f` | 7.85:1 | Pass |
| `--cyan #73e0db` | `--bg #08111f` | 12.08:1 | Pass |

Reproduce with `npm run check:accessibility-audit`.

## Limitations and remaining acceptance

- This checks six explicitly selected opaque token pairs, not every CSS declaration or rendered component.
- Gradients, transparency, images, hover/focus/disabled states, overlays and compositing are not covered.
- Font size/weight, keyboard navigation, visible focus, screen-reader semantics, zoom/reflow and mobile browser behaviour require separate review.
- A human WCAG review and responsive browser/device evidence remain outstanding. Passing these calculations does not certify the site as WCAG conformant.

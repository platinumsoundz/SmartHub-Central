# Keyboard and responsive accessibility source benchmark

## WCAG 2.2 criteria mapped

- **1.3.1 Info and Relationships:** semantic header, navigation, main and footer landmarks.
- **1.4.10 Reflow:** source breakpoints and single-column rules apply at a 320 CSS-pixel viewport. This does not replace an actual 320px/400% zoom walkthrough.
- **2.1.1 Keyboard / 2.1.2 No Keyboard Trap:** interactive controls use native keyboard-operable elements; source scan rejects positive tabindex and detectable Tab-key focus loops. This cannot prove runtime behavior.
- **2.4.1 Bypass Blocks / 2.4.3 Focus Order / 2.4.7 Focus Visible:** skip-link targets, natural tab order and visible focus declarations are checked.
- **2.5.8 Target Size (Minimum):** primary controls declare 44px dimensions, exceeding the 24x24 CSS-pixel minimum; actual rendered hitboxes and spacing still need measurement.
- **2.3.3 Animation from Interactions (AAA):** reduced-motion preference is checked as an additional safeguard; this is not a claim of that AAA criterion.

## Benchmark sources

- W3C, Web Content Accessibility Guidelines (WCAG) 2.2: https://www.w3.org/TR/WCAG22/ — normative success criteria including 1.3.1, 1.4.10, 2.1.1, 2.1.2, 2.4.1, 2.4.3, 2.4.7 and 2.5.8.
- W3C WAI, Understanding Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — explains the 320 CSS-pixel reflow condition.
- GOV.UK Service Manual, Understanding WCAG: https://www.gov.uk/service-manual/helping-people-to-use-your-service/understanding-wcag — practical guidance on keyboard operation, skip links, visible focus and motion controls.

## Evidence boundary

The checker reads source files and runs deterministic mutation tests. It does not render pages, inspect a browser accessibility tree, prove focus can escape every dynamic state, measure CSS-pixel hitboxes, test a real 320px viewport, or use assistive technology. The human WCAG review in docs/ACCESSIBILITY_AUDIT_EVIDENCE.md remains **UNVERIFIED**. No conformance claim is made. Central remains anonymous-only; release manifest entries remain pending/no-download.

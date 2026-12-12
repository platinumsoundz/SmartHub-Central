# Accessibility audit evidence — SmartHub-Central

**Evidence state: UNVERIFIED — human audit pending.** This document is a review record and test plan, not a statement that this site conforms to WCAG 2.2 AA. Automated source checks cannot establish conformance, usability with assistive technology, or the behaviour of the deployed host.

## Scope and source-only evidence

- Surfaces in scope: the root Central catalogue (index.html with assets/styles.css and assets/store.css) and the legacy V1 testing directory (v1/index.html, v1/styles.css, v1/releases.js).
- Automated command: npm run check:accessibility; included in npm run check:all and public CI.
- The existing scripts check static interactive-name sources, image alt attributes, document language, static heading progression, visible focus rules, CSS token contrast, viewport metadata and responsive width breakpoints. The separate check:accessibility-evidence extension also checks skip links/landmarks, keyboard-native controls, positive tabindex, source-detectable Tab traps, 320 CSS-pixel responsive source rules, primary target-size declarations and reduced-motion overrides.
- Source results are not a browser rendering test, screen-reader test, keyboard audit, mobile/device test, hosted-page audit, or WCAG conformance assessment.
- No external audit service, browser automation, network probe, identity endpoint, or new dependency is introduced.

### Current root stylesheet opaque-token calculations

These values are reproducible from the root CSS custom-property values using the source checker. Ratios are rounded to two decimals; they are source-token calculations, not rendered-page measurements.

| Foreground token | Background token | Ratio | Normal text threshold |
|---|---|---:|---|
| --text #f2f6fc | --bg #08111f | 17.44:1 | 4.5:1 — passes |
| --text #f2f6fc | --panel #101d30 | 15.61:1 | 4.5:1 — passes |
| --muted #9aabc1 | --bg #08111f | 8.08:1 | 4.5:1 — passes |
| --muted #9aabc1 | --panel #101d30 | 7.23:1 | 4.5:1 — passes |
| --blue #69a9ff | --bg #08111f | 7.85:1 | 4.5:1 — passes |
| --cyan #73e0db | --bg #08111f | 12.08:1 | 4.5:1 — passes |

The checker also evaluates the other declared surface tokens (including panel2) and the corresponding tokens in the V1 stylesheet. It applies the stricter 4.5:1 text threshold and separately reports the 3:1 large-text/UI minimum. Gradients, alpha compositing, borders and runtime states still require rendered human inspection.

## Human WCAG 2.2 review checklist

Complete each row on the actual public pages and record browser/OS, viewport/zoom, assistive technology (if used), date, reviewer, result, and reproducible evidence. Do not change UNVERIFIED to PASS without a recorded observation. If not applicable, explain why and retain the evidence.

| WCAG 2.2 SC | Human review action | Evidence to record | Status |
|---|---|---|---|
| 1.1.1 Non-text Content (A) | Inspect every informative image/icon and verify its alternative conveys the same purpose; confirm decorative images are ignored. | URL/surface, element, observed alternative, screenshot or DOM note. | UNVERIFIED — pending human audit |
| 1.3.1 Info and Relationships (A) | Check landmarks, headings, labels, lists, groups and relationships in visual and accessibility trees. | Accessibility-tree capture and notes. | UNVERIFIED — pending human audit |
| 1.4.3 Contrast (Minimum) (AA) | Sample rendered normal text (4.5:1) and large text (3:1), including gradients, hover, focus, disabled and status states. | Foreground/background samples, measured ratio, tool/version. | UNVERIFIED — pending human audit |
| 1.4.10 Reflow (AA) | At 320 CSS px and 400% zoom, verify content/functionality without two-dimensional scrolling except essential content. | Device/browser, viewport, zoom, screenshots, exceptions. | UNVERIFIED — pending human audit |
| 1.4.11 Non-text Contrast (AA) | Verify visual control boundaries, states and meaningful graphics reach 3:1 against adjacent colours. | Component/state, sampled colours and ratio. | UNVERIFIED — pending human audit |
| 1.4.12 Text Spacing (AA) | Apply the WCAG text-spacing overrides; verify no clipped, hidden or overlapping content and no lost functionality. | Override method, viewport, affected components, screenshots. | UNVERIFIED — pending human audit |
| 2.1.1 Keyboard (A) | Operate every link, button, select, input, menu, disclosure and release action using keyboard only. | Control-by-control result and any workaround. | UNVERIFIED — pending human audit |
| 2.1.2 No Keyboard Trap (A) | Enter and leave every interactive region using keyboard; verify no trapped focus. | Region, entry/exit keys and result. | UNVERIFIED — pending human audit |
| 2.4.1 Bypass Blocks (A) | Activate Skip to content on both surfaces and confirm focus/reading starts at the main landmark. | Page, key sequence, focus destination. | UNVERIFIED — pending human audit |
| 2.4.2 Page Titled (A) | Confirm each browser tab title identifies the page purpose. | Actual title observed on each surface. | UNVERIFIED — pending human audit |
| 2.4.3 Focus Order (A) | Tab through the page and confirm focus follows a logical order matching the reading/operation sequence. | Ordered list of focused controls and anomalies. | UNVERIFIED — pending human audit |
| 2.4.4 Link Purpose (In Context) (A) | Confirm each link purpose is clear from its accessible name and programmatic context, including links opening new tabs. | Link name, destination purpose and context. | UNVERIFIED — pending human audit |
| 2.4.6 Headings and Labels (AA) | Check headings and form labels describe their topic or purpose, including generated catalogue controls. | Heading/label inventory and issues. | UNVERIFIED — pending human audit |
| 2.4.7 Focus Visible (AA) | Tab through every control and verify a clearly visible focus indicator in every state/theme. | Control, screenshot and browser. | UNVERIFIED — pending human audit |
| 2.4.11 Focus Not Obscured (Minimum) (AA) | Confirm focused controls are not entirely hidden by overlays, sticky content, notices or viewport edges. | Control, viewport, obstruction result. | UNVERIFIED — pending human audit |
| 2.5.3 Label in Name (A) | For controls with visible labels, confirm the accessible name contains the visible label text. | Visible label and computed accessible name. | UNVERIFIED — pending human audit |
| 2.5.8 Target Size (Minimum) (AA) | Measure pointer targets: generally at least 24×24 CSS px or satisfy a documented WCAG exception/spacing rule. Check close target clusters. | Target dimensions, spacing, exception rationale. | UNVERIFIED — pending human audit |
| 3.1.1 Language of Page (A) | Verify the declared page language matches the actual primary language. | Page language and observed content language. | UNVERIFIED — pending human audit |
| 3.3.2 Labels or Instructions (A) | Verify every user input has a persistent, clear label/instruction; placeholders alone are not sufficient. | Input, visible label, instruction and result. | UNVERIFIED — pending human audit |
| 4.1.2 Name, Role, Value (A) | Inspect controls and dynamic state changes with accessibility tree/screen reader; verify name, role, value/state and updates. | AT/browser, control, computed name/role/state, result. | UNVERIFIED — pending human audit |
| 4.1.3 Status Messages (AA) | Trigger catalogue/release/update status changes and confirm they are announced without moving focus. | Trigger, announcement, AT/browser and result. | UNVERIFIED — pending human audit |

## Keyboard walkthrough script

Run separately on the root catalogue and V1 testing directory. Start at the top of the page with the pointer untouched.

1. Press **Tab** once. Confirm the Skip to content link becomes visible and is announced with a meaningful name (SC 2.4.1, 2.4.7).
2. Press **Enter**. Confirm focus moves to the main landmark/content and the next Tab continues in a logical order (SC 2.4.1, 2.4.3).
3. Continue with **Tab** and **Shift+Tab**. Record every stop in order. Confirm visible focus is never lost or obscured by the header, notices, cards or viewport edge (SC 2.4.3, 2.4.7, 2.4.11).
4. Activate the menu toggle (root page) with **Enter** and **Space**. Confirm expanded/collapsed state is exposed, navigation links become reachable, and **Escape** closes the menu and returns focus to the toggle (SC 2.1.1, 4.1.2).
5. Operate search, category and sort controls with keyboard only. Confirm labels are announced, selections work, and concise result/status updates are announced without moving focus (SC 3.3.2, 4.1.2, 4.1.3).
6. Operate release channel controls and disclosure/summary controls. Confirm the selected state and expanded content are perceivable and operable (SC 2.1.1, 4.1.2).
7. Inspect every pointer target at 100% zoom and 200%/400% zoom. Record CSS-pixel dimensions and any spacing exception; do not infer target size from visual appearance (SC 2.5.8).
8. Repeat at 320 CSS px and at 400% zoom. Confirm no loss of content/functionality and no avoidable horizontal page scrolling (SC 1.4.10).
9. Repeat with a screen reader (record product/version) and verify landmarks, heading navigation, accessible names, link purpose, live status messages and decorative-image handling (SC 1.1.1, 1.3.1, 2.4.4, 2.4.6, 4.1.2, 4.1.3).

## Human evidence record

- Reviewer: **UNVERIFIED**
- Review date/time (UTC): **UNVERIFIED**
- Public page URL and exact source/deployment revision: **UNVERIFIED**
- Browser and version / operating system: **UNVERIFIED**
- Device and viewport in CSS pixels / zoom: **UNVERIFIED**
- Screen reader and version (if tested): **UNVERIFIED**
- Keyboard walkthrough evidence (ordered controls, screenshots/recording): **UNVERIFIED**
- Contrast sampling report (normal/large text and non-text UI states): **UNVERIFIED**
- 320 CSS px / 400% reflow evidence: **UNVERIFIED**
- Findings, severity, reproduction steps and follow-up issue IDs: **UNVERIFIED**
- Reviewer conclusion and approval: **UNVERIFIED**

## Official reference

W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/). Success-criterion numbers above refer to the normative WCAG 2.2 specification. Techniques and Understanding documents are informative guidance, not substitutes for evaluating the criteria.

**No WCAG 2.2 AA conformance claim is made.** This evidence record remains incomplete until the human review is performed and findings are resolved or explicitly accepted by the responsible reviewer.


## Additional keyboard and responsive source evidence (issue #52)

check:accessibility-evidence runs scripts/accessibility-keyboard-responsive.test.mjs and scripts/accessibility-keyboard-responsive.mjs. It verifies source-level skip-link/landmark structure on root and V1, visible focus declarations, native keyboard control patterns, absence of positive tabindex, absence of a detectable Tab focus loop, 320 CSS-pixel responsive breakpoints/single-column rules, 44px primary target declarations (above WCAG 2.2 SC 2.5.8's 24px minimum), and prefers-reduced-motion overrides. These are source assertions only, not rendered viewport/keyboard/assistive-technology evidence. **Human WCAG audit remains UNVERIFIED; no conformance claim.** See KEYBOARD_RESPONSIVE_ACCESSIBILITY_BENCHMARK.md.

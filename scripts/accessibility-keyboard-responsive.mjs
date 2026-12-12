import { readFileSync } from "node:fs";
const read=(p)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
export const SOURCES={
 "index.html":read("index.html"),"v1/index.html":read("v1/index.html"),
 "assets/app.js":read("assets/app.js"),"v1/releases.js":read("v1/releases.js"),
 "assets/styles.css":read("assets/styles.css"),"assets/store.css":read("assets/store.css"),"v1/styles.css":read("v1/styles.css")
};
export function auditKeyboardResponsive(s=SOURCES){
 const errors=[];
 for(const page of ["index.html","v1/index.html"]){
  const html=s[page]||"", target=page==="index.html"?"main":"top";
  if(!html.includes('class="skip-link" href="#'+target+'"')) errors.push(page+": skip link to main content is missing (WCAG 2.4.1).");
  if(!html.includes("<header")||!html.includes("<nav")||!html.includes("<main")||!html.includes("<footer")) errors.push(page+": semantic header/nav/main/footer landmarks are incomplete (WCAG 1.3.1).");
  if(!html.includes('<main id="'+target+'"')) errors.push(page+": skip-link target is not the main landmark.");
  if(/tabindex\s*=\s*["']?[1-9][0-9]*/i.test(html)) errors.push(page+": positive tabindex disrupts natural keyboard order (WCAG 2.4.3).");
  if(/<(?:div|span)[^>]*role=["'](?:button|link|checkbox|switch|tab)["'][^>]*>/i.test(html)) errors.push(page+": non-native interactive role requires explicit keyboard-operability evidence.");
 }
 const js=(s["assets/app.js"]||"")+"\n"+(s["v1/releases.js"]||"");
 if(/tabIndex\s*=\s*[1-9][0-9]*/.test(js)||/tabindex\s*=\s*["']?[1-9][0-9]*/i.test(js)) errors.push("JavaScript source contains positive tabindex.");
 if(/event\.key\s*===?\s*["']Tab["'][\s\S]{0,500}?preventDefault\s*\([\s\S]{0,300}?(?:firstElement|lastElement|focus\()/i.test(js)) errors.push("JavaScript contains a source-detectable Tab focus trap (WCAG 2.1.2).");
 for(const path of ["assets/styles.css","assets/store.css","v1/styles.css"]){
  const css=s[path]||"";
  if(!/:focus-visible\s*\{[^}]*outline\s*:\s*(?!none\b)[^;}]+/i.test(css)) errors.push(path+": visible focus outline is missing (WCAG 2.4.7).");
  if(!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i.test(css)||!/(?:scroll-behavior\s*:\s*auto|transition\s*:\s*none)/i.test(css)) errors.push(path+": reduced-motion override is missing.");
 }
 const root=s["assets/styles.css"]||"", store=s["assets/store.css"]||"", v1=s["v1/styles.css"]||"";
 if(!/@media\s*\(\s*max-width\s*:\s*680px\s*\)/i.test(root)||!/@media\s*\(\s*max-width\s*:\s*680px\s*\)/i.test(store)||!/\.project-grid\s*\{[^}]*grid-template-columns\s*:\s*1fr/i.test(root)||!/\.store-toolbar\s*\{[^}]*grid-template-columns\s*:\s*1fr/i.test(store)) errors.push("Root catalogue responsive rules do not demonstrate 320 CSS px reflow (WCAG 1.4.10).");
 if(!/@media\s*\(\s*max-width\s*:\s*520px\s*\)/i.test(v1)||!/\.project-grid\s*\{[^}]*grid-template-columns\s*:\s*1fr/i.test(v1)||!/\.project-card\s*\{[^}]*min-width\s*:\s*0/i.test(v1)) errors.push("V1 directory responsive rules do not demonstrate narrow-screen reflow (WCAG 1.4.10).");
 if(!/\.menu-toggle\s*\{[^}]*min-width\s*:\s*44px[^}]*min-height\s*:\s*44px/i.test(root)||!/\.primary-nav a\s*\{[^}]*min-height\s*:\s*44px/i.test(root)||!/\.store-action\s*\{[^}]*min-height\s*:\s*44px/i.test(store)||!/\.release-channel-filter button\s*\{[^}]*min-height\s*:\s*44px/i.test(store)||!/\.store-clear\s*\{[^}]*min-height\s*:\s*44px/i.test(store)) errors.push("Primary targets lack authored 24px minimum-size evidence (44px pattern) (WCAG 2.5.8).");
 if(!/name=["']viewport["'][^>]*content=["'][^"']*width=device-width/i.test(s["index.html"])||!/name=["']viewport["'][^>]*content=["'][^"']*width=device-width/i.test(s["v1/index.html"])) errors.push("Responsive viewport metadata is missing (WCAG 1.4.10).");
 return errors;
}
export function run(){const errors=auditKeyboardResponsive();if(errors.length){console.error(errors.join("\n"));process.exitCode=1;return false;}console.log("Keyboard/responsive accessibility source checks passed. Human WCAG 2.2 audit remains UNVERIFIED.");return true;}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])run();

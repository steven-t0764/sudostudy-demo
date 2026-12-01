// Tiny DOM helpers shared by the demo. Text is always set with textContent, never innerHTML.

/** h("p", { class: "x", onclick }, "text", child) */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v; // CSSOM, so the strict CSP (no inline style attributes) allows it
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return el;
}

export const ext = (src) => h("a", { href: src.url, target: "_blank", rel: "noopener noreferrer" }, src.title);
export const sourceList = (sources) => h("p", { class: "sources" }, "Sources: ", ...sources.flatMap((s, i) => [i ? " · " : "", ext(s)]));

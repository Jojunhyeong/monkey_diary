const ALLOWED_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "DIV", "P", "BR", "SPAN"]);
const ALLOWED_COLORS = new Set(["#4d3426", "#c05c48", "#50705a", "#546b98"]);
const ALLOWED_SIZES = new Set(["14px", "17px", "21px"]);

export function sanitizeDiaryHtml(html: string) {
  if (typeof window === "undefined") return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  const documentNode = new DOMParser().parseFromString(html, "text/html");
  const clean = (node: Node): void => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const element = child as HTMLElement;
        if (!ALLOWED_TAGS.has(element.tagName)) {
          element.replaceWith(...element.childNodes);
          return;
        }
        const color = element.style.color;
        const fontSize = element.style.fontSize;
        const textAlign = element.style.textAlign;
        [...element.attributes].forEach((attribute) => element.removeAttribute(attribute.name));
        if (ALLOWED_COLORS.has(color)) element.style.color = color;
        if (ALLOWED_SIZES.has(fontSize)) element.style.fontSize = fontSize;
        if (["left", "center", "right"].includes(textAlign)) element.style.textAlign = textAlign;
      }
      clean(child);
    });
  };
  clean(documentNode.body);
  return documentNode.body.innerHTML;
}

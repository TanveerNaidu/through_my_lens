/* Keeps the photographs from being saved the easy ways: right-click, press and hold, and dragging one off the page.
   It only ever acts on pictures. Text, links, the email address and the keyboard keep working as anywhere else. */
(() => {
  "use strict";
  const PIC = "img,picture,video,canvas";
  const st = document.createElement("style");
  st.textContent = PIC + "{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}" +
    ":is(a,button,figure):has(" + PIC + "){-webkit-touch-callout:none}" +
    /* touch screens: a press lands on the frame round the photo, not on the picture file itself */
    "@media (hover:none) and (pointer:coarse){:is(.eg-item,.eg-fig,.print,.fl-bg button,.sc-item,#lb figure,#lightbox figure) img{pointer-events:none}}";
  document.head.append(st);
  const onPicture = (e) => {
    const t = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (!t) return false;
    if (t.closest(PIC)) return true;
    if (t.closest("input,textarea,[contenteditable]")) return false;
    const frame = t.closest("a,button,figure"); if (frame) return !!frame.querySelector(PIC);
    if (String(getSelection() || "").trim()) return false;
    return document.elementsFromPoint(e.clientX, e.clientY).some((n) => n.matches(PIC));
  };
  addEventListener("contextmenu", (e) => { if (onPicture(e)) e.preventDefault(); }, true);
  addEventListener("dragstart", (e) => { if (onPicture(e)) e.preventDefault(); }, true);
})();

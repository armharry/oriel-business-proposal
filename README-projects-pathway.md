# Oriel — "Projects We Run" Pathway Section

A single, self-contained HTML file (`oriel-projects-pathway.html`) that shows
Oriel's eight connected programmes as one vertical journey. Built to be
embedded into a Squarespace page. No frameworks, no build step — just one
file with inline CSS and JS, plus a Google Fonts link (Montserrat + Inter).

---

## 1. How to host it

Pick whichever is easiest — the file is identical in every case.

**Option A — GitHub Pages (recommended)**
1. Put `oriel-projects-pathway.html` in a GitHub repo.
2. Repo **Settings → Pages** → set the source to your branch, root folder.
3. Your file will be live at:
   `https://<username>.github.io/<repo>/oriel-projects-pathway.html`

**Option B — Netlify**
1. Drag the file (or its folder) onto https://app.netlify.com/drop.
2. Netlify gives you a URL like
   `https://<random-name>.netlify.app/oriel-projects-pathway.html`.

**Option C — Squarespace file storage (fallback)**
1. In the Squarespace editor, add a **Link** or open **Files** and upload
   `oriel-projects-pathway.html`.
2. Copy the file's URL (it will end in `.html`).
3. Use that URL as the iframe `src` below.

---

## 2. Embed code for a Squarespace Code Block

Add a **Code Block** where you want the section to appear, and paste this,
replacing `YOUR-HOSTED-URL` with the URL from step 1:

```html
<iframe
  id="oriel-pathway-iframe"
  src="YOUR-HOSTED-URL/oriel-projects-pathway.html"
  title="Oriel — the projects we run"
  loading="lazy"
  scrolling="no"
  style="width:100%; border:0; height:1600px; display:block;">
</iframe>

<script>
  // Auto-resize the iframe to match its content height.
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'oriel-pathway-height') return;
    var f = document.getElementById('oriel-pathway-iframe');
    if (f) f.style.height = e.data.height + 'px';
  });
</script>
```

**Notes**
- The `<script>` is what lets the iframe grow and shrink as people open and
  close steps. If you leave it out, everything still works — the iframe just
  stays at the fallback `height:1600px` set in the `style` attribute (generous
  enough to show all eight collapsed steps without clipping).
- `scrolling="no"` stops a scrollbar appearing inside the frame once
  auto-resize is on.
- The `id="oriel-pathway-iframe"` must match in both the `<iframe>` and the
  `<script>`. If you embed two copies on one page, give each a unique id and
  duplicate the listener accordingly.

### Raw / no-hosting fallback
If you are not hosting the file yet, you can paste the entire contents of
`oriel-projects-pathway.html` directly into a Code Block instead. This works,
but Squarespace's own theme CSS can leak in and alter spacing or fonts. The
hosted-iframe route above avoids that completely, so prefer it once you can.

---

## 3. Where to edit copy or add the real "building plans" link

All content lives in one place: the `STEPS` array inside the `<script>` block
near the bottom of `oriel-projects-pathway.html`. Each step looks like this:

```js
{
  name:   "Ground Zero",              // programme name (Montserrat Bold, navy)
  tag:    "The schools doorway",      // one-line role tag (green)
  teaser: "Creative assemblies ...",  // single-sentence teaser (collapsed view)
  full:   "Ground Zero is Oriel's ...", // full description (revealed on expand)
  caption: "For young people aged 7–16.", // OPTIONAL small grey caption
  link: { text: "See the building plans →", href: "#floor-plan" } // OPTIONAL green link
}
```

- **To change any wording**, edit the matching string in that step. The order
  of steps on the page follows the order of the array.
- **`caption`** and **`link`** are optional — they only appear on steps that
  include them (currently the caption on step 4, Shake Shop, and the link on
  step 8, Building For The Future).

### Pointing the "See the building plans →" link at the real floor plan
1. Find step 8 (`name: "Building For The Future"`) in the `STEPS` array.
2. Change the `href` from the placeholder `"#floor-plan"` to the real URL or
   page anchor once the floor plan section is live, e.g.:
   ```js
   link: { text: "See the building plans →", href: "/building-plans" }
   ```
   (Use a full `https://…` URL if it lives on a different page, or a `#anchor`
   if it's a section further down the same Squarespace page.)

### Other quick settings
- **Accordion vs. multiple open at once:** near the top of the script, set
  `var ALLOW_MULTIPLE_OPEN = false;` to `true` to let several steps stay open
  at the same time. Default is accordion (one open at a time).
- **Brand colours:** defined once as CSS variables in the `:root { … }` block
  at the top of the `<style>` (`--navy`, `--green`, `--grey-blue`). Change them
  there and the whole section updates.

---

## Accessibility & behaviour built in
- Each step header is a real `<button>`, openable with **Enter** or **Space**,
  with `aria-expanded` state for screen readers.
- Visible green focus outlines on keyboard navigation.
- Smooth expand/collapse animation that is **skipped automatically** for
  visitors who have "reduce motion" turned on.
- Fully responsive and vertical from 320px upward — no horizontal scrolling,
  no separate mobile layout needed.

# App download page: hero intro animation

Reference for the hero of the planned app download page, modeled on the Apple Books page. Apple does this in JavaScript (`main.built.js`), not with CSS keyframes. The CSS below is a reproduction fitted to measured values. It has not been rendered, and the easing is approximated from frame samples.

Adapt it to the site's tokens (see DESIGN.md and `app/globals.css`) instead of the hard-coded colors and sizes below.

## What happens on load

All times are in ms, counted from when the hero gets `ready-to-animate`.

| Time | Icon | Title |
|---|---|---|
| 0 to 500 | Fades in with a CSS transition (`opacity .5s ease-out`). It sits 414px wide and 155px lower than its final spot. | Hidden |
| 500 to 750 | Holds still at full size | Hidden |
| 300 to 1800 | Shrinks from 414px to 84px (scale 1 to 0.203). It moves up 155px to 0 at the same time. The transform origin is `center top`, with an ease-in-out feel. | Hidden |
| 1560 to 2000 | Settled at 84px | Fades in, no movement |

The `hero-intro-animation-finished` class is set at about 2s. The icon swaps to a plain 84px layout with no transform. The button and phone image also fade in with no movement, from about 0.4s to 1.8s. The paragraph under the title is visible immediately.

## Reproducible CSS

```html
<section class="section-hero">
  <div class="hero-content-container" id="hero">
    <div class="hero-app-content">
      <svg class="books-logo" viewBox="0 0 240 240" aria-hidden="true"><!-- icon --></svg>
      <h1 class="hero-title">App name</h1>
    </div>
  </div>
</section>
<script>
  // Equivalent of Apple's "ready-to-animate": add it once fonts/images are ready.
  requestAnimationFrame(() => document.getElementById('hero').classList.add('ready-to-animate'));
</script>
```

```css
.section-hero {
  --icon-small: 84px;
  --icon-big: 414px;
  --icon-scale: calc(84 / 414);   /* 0.2029 */
  --icon-start-offset: 155px;     /* measured at a 900px tall viewport; roughly 17% of viewport height */
  text-align: center;
}

/* Initial state: hidden, big, pushed down */
.section-hero .books-logo {
  display: block;
  width: var(--icon-big);
  max-width: 100%;
  margin-inline: auto;
  /* Layout reserves only the final 84px, so the title never jumps */
  margin-bottom: calc(var(--icon-small) - var(--icon-big));
  transform-origin: center top;
  transform: translateY(var(--icon-start-offset));
  opacity: 0;
  transition: opacity 500ms ease-out;
}

.section-hero .hero-title {
  font: 600 17px/1.2353 "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
  letter-spacing: -0.374px;
  color: #1d1d1f;
  opacity: 0;
}

/* Play on load */
.section-hero .ready-to-animate .books-logo {
  opacity: 1;
  animation: logo-shrink 1500ms cubic-bezier(0.42, 0, 0.58, 1) 300ms both;
}
.section-hero .ready-to-animate .hero-title {
  animation: title-in 450ms ease-out 1550ms both;
}

@keyframes logo-shrink {
  from { transform: translateY(var(--icon-start-offset)) scale(1); }
  to   { transform: translateY(0) scale(var(--icon-scale)); }
}
@keyframes title-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* Optional: button and phone image fade only (no movement) */
.section-hero .hero-button,
.section-hero .hero-iphone-lockup { opacity: 0; }
.section-hero .ready-to-animate .hero-button,
.section-hero .ready-to-animate .hero-iphone-lockup {
  animation: title-in 1200ms ease-out 400ms both;
}

@media (prefers-reduced-motion: reduce) {
  .section-hero .books-logo,
  .section-hero .hero-title {
    opacity: 1; transform: scale(var(--icon-scale)); animation: none; transition: none;
  }
  .section-hero .hero-title { transform: none; }
}
```

## Notes for reproducing it

- The negative `margin-bottom` is what makes the effect work. The icon is laid out at its final 84px footprint, and the 414px version overflows upward visually. The title stays put while the icon shrinks above it.
- The start offset of 155px depends on viewport height in Apple's version, so keep it as a variable.
- Title text is 17px, weight 600, centered, color `#1d1d1f`.
- For the exact final state, add `hero-intro-animation-finished` at the end and swap the SVG to `width: 84px; transform: none`. A pure CSS version can just stay at `scale(0.2029)`, which looks the same for an SVG.

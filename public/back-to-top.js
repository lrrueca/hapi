/**
 * Behavior for the shared `<BackToTop />` component.
 *
 * Loaded globally (like `account-form.js`) so any page can render the
 * button without extra wiring; on pages without `#back-to-top` this
 * does nothing. The listener registers exactly once — HTMX history
 * restores re-render the button, so a second registration would stack
 * duplicate scroll handlers.
 *
 * Visibility: hidden at the top, faded in once `scrollY` passes
 * `threshold` viewport heights (read from the button's
 * `data-threshold`, default 1.5). A viewport multiple — not a fixed
 * pixel value and not a percentage of page height — keeps the
 * "this is a journey, not a nudge" feel consistent on phones and
 * desktops alike. Clicking scrolls smoothly to the top, instantly
 * when the user prefers reduced motion.
 */
if (!window.__backToTopInit) {
  window.__backToTopInit = true;

  const button = document.getElementById('back-to-top');
  if (button) {
    const threshold = Number.parseFloat(button.dataset.threshold ?? '') || 1.5;
    let ticking = false;

    const update = () => {
      ticking = false;
      const visible = window.scrollY > window.innerHeight * threshold;
      button.classList.toggle('opacity-0', !visible);
      button.classList.toggle('pointer-events-none', !visible);
      button.classList.toggle('scale-90', !visible);
      button.classList.toggle('opacity-100', visible);
      button.classList.toggle('scale-100', visible);
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    });
    window.addEventListener('resize', update);
    update();

    button.addEventListener('click', () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
}

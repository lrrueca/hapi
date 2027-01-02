/**
 * Copy-to-clipboard behavior for `<CopyButton />` (see
 * `src/components/CopyButton.tsx`).
 *
 * Called by name from the button's `hx-on:click` attribute with the
 * clicked element; the value to copy is read from its `data-copy`
 * attribute, so arbitrary ids never need escaping into a JS string
 * literal. Uses the async Clipboard API when available and falls back
 * to a temporary textarea + `execCommand('copy')` for older browsers
 * and non-secure contexts. On success the tooltip flips to "Copied!"
 * briefly and restores itself.
 */

function copyToClipboard(el) {
  var text = el?.dataset?.copy;
  if (!text) return;

  var done = function () {
    var original = el.dataset.tip || 'Copy';
    el.dataset.tip = 'Copied!';
    clearTimeout(el._copyTimeout);
    el._copyTimeout = setTimeout(function () {
      el.dataset.tip = original;
    }, 1500);
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done, function () {
      if (fallbackCopy(text)) done();
    });
  } else if (fallbackCopy(text)) {
    done();
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  ta.remove();
  return ok;
}

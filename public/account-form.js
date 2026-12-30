/**
 * Form behavior for the distributor account add/edit drawers.
 *
 * These functions are called by name from `hx-on` attributes (see
 * `AccountAddForm.tsx` / `AccountEditItem.tsx`). They live here rather than in
 * template literals so they are parsed, formatted and type-checked as real
 * code: a missing helper inside a string raises `ReferenceError` at runtime
 * with nothing to catch it beforehand.
 *
 * The server returns validation errors as `{ error, fields: { <name>: <msg> } }`
 * with human-readable messages already composed (see `validateAccountPayload`
 * in `accounts.handler.ts`). Everything below is purely presentation:
 *
 *  - `onBeforeSwap` (4xx): cancel the swap so the JSON error never lands in the
 *    account list, then render each message under its own input, mark the input
 *    with daisyUI's `input-error`, show a summary alert, and focus the first
 *    invalid field so the user's eye goes straight to the problem.
 *  - `onAfterSubmit` (2xx): reset the form, close the drawer, clear error state.
 *  - `onFieldInput`: clear a field's error the moment the user starts editing
 *    it, so a red error never lingers over a corrected input.
 *
 * Error slots and the summary alert are created on demand rather than
 * pre-rendered. Each empty slot occupied a grid row in the fieldset and cost
 * the form 4px per field (28px across seven fields) of dead space between the
 * legend and the inputs, so the markup no longer ships them. A slot is
 * inserted the first time a field actually has a message and removed again
 * once it is empty, so the resting layout carries no error scaffolding.
 *
 * Loaded with `defer`, so it runs after the document is parsed. That ordering
 * is sufficient but not load-bearing: htmx compiles an `hx-on` body at *event*
 * time, not at page-load time, so these functions only need to exist by the
 * moment a user interacts with a form.
 *
 * Exposed on `window` because an `hx-on` body is compiled with `new Function()`,
 * which resolves identifiers against the global scope.
 */
(function () {
  'use strict';

  /**
   * Find a field's error slot, creating it under the input the first time the
   * field needs one. Returns null when the input is not found, so an unknown
   * field name degrades to no message rather than throwing.
   */
  function ensureErrorSlot(form, name) {
    var selector = '.field-error[data-field="' + name + '"]';
    var existing = form.querySelector(selector);
    if (existing) return existing;
    var input = form.querySelector('[name="' + name + '"]');
    if (!input) return null;
    // `Field` renders a `div.w-full` wrapper, while hand-written fields
    // use daisyUI's `div.form-control`; accept either so error slots
    // render under both. The `div.` prefix matters: the input itself
    // also carries `w-full`, and `closest()` includes the element.
    var control = input.closest('div.form-control, div.w-full');
    if (!control) return null;
    var slot = document.createElement('div');
    slot.className = 'field-error text-error mt-1 text-sm';
    slot.setAttribute('data-field', name);
    // Announced as a live region, so a screen reader reads the message as it
    // appears rather than only when focus happens to land on the field.
    slot.setAttribute('role', 'alert');
    control.appendChild(slot);
    return slot;
  }

  /**
   * Drop every error slot whose message is empty, restoring the form's resting
   * layout. Slots still carrying text are left alone.
   */
  function removeEmptySlots(form) {
    form.querySelectorAll('.field-error').forEach(function (el) {
      if (!el.textContent.trim()) el.remove();
    });
  }

  /**
   * Wipe every per-field message and remove the now-empty slots, so a failed
   * submit never leaves the previous run's errors stacked under the fields.
   */
  function clearFieldErrors(form) {
    form.querySelectorAll('.field-error').forEach(function (el) {
      el.textContent = '';
    });
    removeEmptySlots(form);
  }

  /**
   * The summary alert is inserted on demand for the same reason as the error
   * slots: an always-present container reserves a grid row in the fieldset and
   * pushes the first field away from the legend even when nothing is wrong.
   */
  function showSummary(form, message) {
    clearSummary(form);
    var alert = document.createElement('div');
    alert.id = 'form-error-summary';
    alert.setAttribute('role', 'alert');
    alert.className = 'alert alert-error';
    var p = document.createElement('p');
    p.className = 'text-sm';
    p.textContent = message;
    alert.appendChild(p);
    // Above every field, so "there are problems" is read before scanning for
    // which ones.
    var anchor = form.querySelector('legend');
    if (anchor && anchor.nextSibling) {
      anchor.parentNode.insertBefore(alert, anchor.nextSibling);
    } else {
      form.prepend(alert);
    }
  }

  function clearSummary(form) {
    var existing = form.querySelector('#form-error-summary');
    if (existing) existing.remove();
  }

  /** Strip daisyUI's error styling from every control in the form. */
  function clearInputErrors(form) {
    form.querySelectorAll('.input-error, .select-error').forEach(function (el) {
      el.classList.remove('input-error');
      el.classList.remove('select-error');
    });
  }

  /**
   * Render a failed response: summary alert, per-field messages, red borders,
   * focus on the first invalid field.
   *
   * `event` is htmx's `htmx:before:swap` event. The swap is cancelled because
   * the body is a JSON error envelope that has no place in the page.
   */
  function onBeforeSwap(event) {
    var ctx = event.detail.ctx;
    if (ctx.response.status < 400) return;
    event.preventDefault();

    var form = event.currentTarget;
    var data = {};
    try {
      data = JSON.parse(ctx.text) || {};
    } catch {
      // Not JSON (a redirect or an HTML error page): fall through to the
      // generic message below rather than letting a parse failure hide it.
    }
    var fields = data.fields || {};
    var keys = Object.keys(fields);

    // Clear any previous error state before rendering the new one.
    clearInputErrors(form);
    clearFieldErrors(form);
    clearSummary(form);

    if (keys.length === 0) {
      // No per-field breakdown (e.g. a generic server error): show it once.
      var msg = data.error || 'Something went wrong. Please try again.';
      showSummary(form, msg);
      return;
    }

    // Summary: how many problems, pointing the user at the fields below.
    var noun = keys.length === 1 ? 'a problem' : keys.length + ' problems';
    showSummary(form, 'Please fix ' + noun + ' below.');

    // Per-field: the server message under its input + a red border on the input.
    var firstBad = null;
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var input = form.querySelector('[name="' + key + '"]');
      var errBox = ensureErrorSlot(form, key);
      if (errBox) errBox.textContent = fields[key];
      if (input) {
        // daisyUI styles inputs and selects with different error classes.
        input.classList.add(
          input.tagName === 'SELECT' ? 'select-error' : 'input-error',
        );
        if (!firstBad) firstBad = input;
      }
    }
    if (firstBad) firstBad.focus();
  }

  /**
   * Shared tail of a successful submit: drop every error marker.
   *
   * Split from `onAfterSubmit` because the edit form closes its drawer and
   * preserves its prefilled values, while the add form resets instead.
   */
  function resetFormErrors(form) {
    clearInputErrors(form);
    clearFieldErrors(form);
    clearSummary(form);
  }

  /**
   * Add form: reset the inputs and close the drawer.
   *
   * `drawerId` is passed by the attribute because the add form is a singleton
   * while the edit drawer renders once per list row.
   */
  function onAfterSubmitAdd(event, drawerId) {
    if (event?.detail?.ctx?.response?.status >= 400) return;

    var form = event.currentTarget;
    if (form && typeof form.reset === 'function') form.reset();
    var toggle = document.getElementById(drawerId);
    if (toggle) toggle.checked = false;
    resetFormErrors(form);
  }

  /**
   * Edit form: close the drawer without resetting.
   *
   * The inputs are prefilled with the account's current values, and wiping
   * them would leave the drawer blank on reopen.
   */
  function onAfterSubmitEdit(event, drawerId) {
    if (event?.detail?.ctx?.response?.status >= 400) return;

    var form = event.currentTarget;
    var toggle = document.getElementById(drawerId);
    if (toggle) toggle.checked = false;
    resetFormErrors(form);
  }

  /**
   * Reset Password button (inside the edit drawer): close the drawer on
   * success only. Fires before the `outerMorph` swap, which preserves
   * the drawer element so its slide-out transition can complete; a
   * failed reset leaves the drawer open. No form reset — the response
   * re-renders `#user-list`, discarding unsaved edits either way.
   */
  function onAfterResetPassword(event, drawerId) {
    if (event?.detail?.ctx?.response?.status >= 400) return;

    var toggle = document.getElementById(drawerId);
    if (toggle) toggle.checked = false;
  }

  /**
   * Clear a single field's error as soon as the user edits it, so a red message
   * never sits under an input that is already being corrected. Bound once via
   * event delegation on the form.
   */
  function onFieldInput(event) {
    var form = event.currentTarget;
    var name = event.target?.name;
    if (!name) return;
    var input = form.querySelector('[name="' + name + '"]');
    if (input) {
      input.classList.remove('input-error');
      input.classList.remove('select-error');
    }
    // Blank this field's slot (removing it if now empty) and drop the summary
    // once no field is in error any more.
    var errBox = form.querySelector('.field-error[data-field="' + name + '"]');
    if (errBox) errBox.textContent = '';
    removeEmptySlots(form);
    if (!form.querySelector('.input-error, .select-error')) clearSummary(form);
  }

  window.accountForm = {
    onBeforeSwap: onBeforeSwap,
    onAfterSubmitAdd: onAfterSubmitAdd,
    onAfterSubmitEdit: onAfterSubmitEdit,
    onAfterResetPassword: onAfterResetPassword,
    onFieldInput: onFieldInput,
  };
})();

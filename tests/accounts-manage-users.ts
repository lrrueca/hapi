/**
 * Browser test — User CRUD on the distributor account manage page.
 *
 * Drives a real (headed) browser with real input only: no direct API or DB
 * calls. One parameterized script runs the same §4 steps for three
 * scenarios — dealer, hapistore, direct-store — selected from a data table.
 * Run a single scenario with a CLI argument:
 *
 *   tsx tests/accounts-manage-users.ts hapistore
 *
 * Requires `yarn dev` already running (fresh seed) at BASE_URL. Exits
 * non-zero if any assertion fails; screenshots land in test-results/.
 */
import { chromium, type Page } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const BASE_URL = process.env.BASE_URL ?? 'https://localhost:5173';
const LOGIN_USERNAME = process.env.TEST_USERNAME ?? 'Camron87';
const LOGIN_PASSWORD = process.env.TEST_PASSWORD ?? 'hapi123';
const DISTRIBUTOR_NAME = 'Schumm LLC';

const RUN_SUFFIX = Date.now().toString(36);

interface Scenario {
  key: string;
  /** Value for the list's `?type=` filter and the type label in rows. */
  typeKey: string;
  typeLabel: string;
  role: string;
  roleLabel: string;
  usernamePrefix: string;
}

const SCENARIOS: Scenario[] = [
  {
    key: 'dealer',
    typeKey: 'dealer',
    typeLabel: 'Dealer',
    role: 'dealer-user',
    roleLabel: 'Dealer User',
    usernamePrefix: 'dealer-crud',
  },
  {
    key: 'hapistore',
    typeKey: 'hapistore',
    typeLabel: 'Hapistore',
    role: 'hapistore-user',
    roleLabel: 'Hapistore User',
    usernamePrefix: 'hapistore-crud',
  },
  {
    key: 'direct-store',
    typeKey: 'direct-store',
    typeLabel: 'Direct Store',
    role: 'direct-store-user',
    roleLabel: 'Direct Store User',
    usernamePrefix: 'directstore-crud',
  },
];

// ---------------------------------------------------------------------------
// Assertion bookkeeping
// ---------------------------------------------------------------------------

const failures: string[] = [];

function check(step: string, ok: boolean, detail = ''): void {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${step}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(step);
}

async function snapshot(page: Page, name: string): Promise<void> {
  const path = `test-results/${name}.png`;
  mkdirSync(dirname(path), { recursive: true });
  await page.screenshot({ path, fullPage: true }).catch(() => undefined);
}

async function step(page: Page, name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(`  FAIL  ${name} — threw: ${message}`);
    failures.push(name);
    await snapshot(page, name.replace(/[^a-z0-9]+/gi, '-').toLowerCase());
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const accountIdFromUrl = (page: Page): string => {
  const match = page.url().match(/\/distributor\/accounts\/([^/]+)\/manage/);
  if (!match) throw new Error(`Not on a manage page: ${page.url()}`);
  return match[1];
};

const drawerOpen = async (page: Page, drawerId: string): Promise<boolean> =>
  page.locator(`#${drawerId}`).isChecked();

const closeDrawer = async (page: Page, drawerId: string): Promise<void> => {
  await page.locator(`label.drawer-overlay[for="${drawerId}"]`).click();
  await page.waitForFunction(
    (id) => !document.getElementById(id)?.matches(':checked'),
    drawerId,
    { timeout: 5_000 },
  );
};

const openUsersTab = async (page: Page): Promise<void> => {
  const tab = page.locator('input.tab[aria-label="Users"]');
  try {
    await tab.click({ timeout: 3_000 });
  } catch {
    await tab.click({ force: true });
  }
  await page.waitForSelector('#user-list', { state: 'visible', timeout: 5_000 });
};

const userCount = async (page: Page): Promise<number> => {
  const text = await page.locator('#user-list > li:first-child').innerText();
  const match = text.match(/Users:\s*(\d+)/);
  if (!match) throw new Error(`Cannot parse user count from: ${text}`);
  return Number(match[1]);
};

const rowByName = (page: Page, fullName: string) =>
  page.locator('#user-list li', { hasText: fullName }).first();

const parseUserId = async (row: ReturnType<typeof rowByName>): Promise<string> => {
  const text = await row.innerText();
  const match = text.match(/Id:\s*([A-Z0-9]{26})/);
  if (!match) throw new Error(`Cannot parse user id from row: ${text}`);
  return match[1];
};

interface UserFormData {
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  username: string;
  role: string;
}

const fillAddForm = async (page: Page, accountId: string, data: UserFormData): Promise<void> => {
  const form = page.locator(`form[hx-post="/distributor/accounts/${accountId}/users"]`);
  await form.locator('input[name="firstName"]').fill(data.firstName);
  await form.locator('input[name="lastName"]').fill(data.lastName);
  await form.locator('input[name="addressLine1"]').fill(data.addressLine1);
  await form.locator('input[name="addressLine2"]').fill(data.addressLine2);
  await form.locator('input[name="phone"]').fill(data.phone);
  await form.locator('input[name="username"]').fill(data.username);
  await form.locator('select[name="role"]').selectOption(data.role);
};

const submitForm = async (
  page: Page,
  formSelector: string,
  predicate: (r: { request: () => { method: () => string; url: () => string }; status: () => number }) => boolean,
  expectStatus: (status: number) => boolean,
): Promise<number> => {
  const responsePromise = page.waitForResponse(predicate, { timeout: 10_000 });
  await page.locator(formSelector).locator('button[type="submit"]').click();
  const response = await responsePromise;
  const status = response.status();
  check(`HTMX response ${status} accepted`, expectStatus(status), `status=${status}`);
  return status;
};

const noResponseWithin = async (
  page: Page,
  formSelector: string,
  ms: number,
): Promise<boolean> => {
  let fired = false;
  const listener = (request: { method: () => string; url: () => string }) => {
    if (['POST', 'PUT', 'DELETE'].includes(request.method()) && request.url().includes('/users')) {
      fired = true;
    }
  };
  page.on('request', listener);
  await page.locator(formSelector).locator('button[type="submit"]').click();
  await page.waitForTimeout(ms);
  page.off('request', listener);
  return !fired;
};

/** Click and wait for the HTMX response, without leaving an unhandled
 * rejection behind if the click itself fails. */
const clickAndWaitResponse = async (
  page: Page,
  locator: ReturnType<Page['locator']>,
  predicate: (r: { request: () => { method: () => string; url: () => string }; status: () => number }) => boolean,
) => {
  const responsePromise = page.waitForResponse(predicate, { timeout: 10_000 });
  const [clickResult, responseResult] = await Promise.allSettled([
    locator.click(),
    responsePromise,
  ]);
  if (clickResult.status === 'rejected') throw clickResult.reason;
  if (responseResult.status === 'rejected') throw responseResult.reason;
  return responseResult.value;
};

const fieldErrorText = async (page: Page, formSelector: string, field: string): Promise<string> => {
  const slot = page
    .locator(formSelector)
    .locator(`.form-control:has(input[name="${field}"]), .form-control:has(select[name="${field}"])`)
    .locator('.field-error');
  return (await slot.count()) > 0 ? (await slot.first().innerText()).trim() : '';
};

// ---------------------------------------------------------------------------
// Setup / login (browser only)
// ---------------------------------------------------------------------------

async function loginAsDistributor(page: Page): Promise<void> {
  // POST /login renders AccountSelect in place (no redirect). Retry the
  // submit if the selection form does not appear — the dev server can
  // occasionally be slow to respond under load.
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.locator('input[name="username"]').fill(LOGIN_USERNAME);
    await page.locator('input[name="password"]').fill(LOGIN_PASSWORD);
    await page.locator('form[action="/login"] button[type="submit"]').click();
    try {
      await page.locator('form[action="/login/select-account"]').first().waitFor({ state: 'visible', timeout: 5_000 });
      break;
    } catch {
      if (attempt === 3) throw new Error('Login did not reach account selection after 3 attempts');
    }
  }
  await page
    .locator('form[action="/login/select-account"] button', { hasText: DISTRIBUTOR_NAME })
    .click();
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10_000 });
}

async function gotoManagePage(page: Page, scenario: Scenario): Promise<string> {
  await page.goto(`${BASE_URL}/distributor/accounts?type=${scenario.typeKey}`, {
    waitUntil: 'domcontentloaded',
  });
  const row = page.locator('li.account-item', { hasText: `${scenario.typeLabel} ·` }).first();
  await row.waitFor({ state: 'visible', timeout: 10_000 });
  await row.locator('a[href$="/manage"]').click();
  await page.waitForURL(/\/distributor\/accounts\/[^/]+\/manage/, { timeout: 10_000 });
  return accountIdFromUrl(page);
}

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------

async function runScenario(page: Page, scenario: Scenario): Promise<void> {
  console.log(`\n=== Scenario: ${scenario.typeLabel} (${scenario.role}) ===`);
  await loginAsDistributor(page);
  const accountId = await gotoManagePage(page, scenario);
  console.log(`  Target account: ${accountId}`);
  await openUsersTab(page);
  const baseline = await userCount(page);
  console.log(`  Baseline user count: ${baseline}`);

  const username = `${scenario.usernamePrefix}-${RUN_SUFFIX}`;
  const firstName = `Crud${scenario.key.replace(/-/g, '')}`;
  const lastName = `Run${RUN_SUFFIX}`;
  const fullName = `${firstName} ${lastName}`;
  const addFormSelector = `form[hx-post="/distributor/accounts/${accountId}/users"]`;
  const addDrawerId = `drawer-add-user-form-${accountId}`;
  const validData: UserFormData = {
    firstName,
    lastName,
    addressLine1: '123 Test Street',
    addressLine2: 'Test City, Province, Region',
    phone: '+63 917-833-8989',
    username,
    role: scenario.role,
  };
  let createdUserId = '';

  // 4.1 Create
  await step(page, '4.1 create user', async () => {
    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, validData);
    await submitForm(
      page,
      addFormSelector,
      (r) => r.request().method() === 'POST' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users`),
      (s) => s < 400,
    );
    check('drawer closes after create', !(await drawerOpen(page, addDrawerId)));
    const row = rowByName(page, fullName);
    await row.waitFor({ state: 'visible', timeout: 5_000 });
    check('new row shows role', (await row.innerText()).includes(scenario.roleLabel));
    check('new row shows Active', (await row.innerText()).includes('Active'));
    check('user count is baseline + 1', (await userCount(page)) === baseline + 1);
    createdUserId = await parseUserId(row);
  });
  if (!createdUserId) {
    console.log('  Skipping remaining steps: 4.1 did not create a user.');
    return;
  }

  // 4.2 Read (persistence)
  await step(page, '4.2 reload persistence', async () => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await openUsersTab(page);
    await rowByName(page, fullName).waitFor({ state: 'visible', timeout: 5_000 });
    check('created user still listed after reload', true);
    check('user count still baseline + 1', (await userCount(page)) === baseline + 1);
  });

  // 4.3 Update (with invalid-phone-on-edit error sub-case)
  const editDrawerId = `account-user-edit-form-${createdUserId}`;
  const editFormSelector = `form[hx-put="/distributor/accounts/${accountId}/users/${createdUserId}"]`;
  await step(page, '4.3 update user', async () => {
    const row = rowByName(page, fullName);
    await row.locator(`label.btn-outline[for="${editDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), editDrawerId);
    const form = page.locator(editFormSelector);
    const usernameInput = form.locator('input[name="username"]');
    check(
      'username is read-only in edit drawer',
      await usernameInput.evaluate((el) => (el as HTMLInputElement).readOnly),
    );
    check('username prefilled with created value', (await usernameInput.inputValue()) === username);

    // Error sub-case: bad phone must be blocked by the native pattern —
    // no PUT request, drawer stays open, row unchanged.
    await form.locator('input[name="phone"]').fill('12345');
    const noRequest = await noResponseWithin(page, editFormSelector, 1_200);
    check('invalid phone on edit fires no request', noRequest);
    check('drawer stays open after invalid phone on edit', await drawerOpen(page, editDrawerId));
    check('row phone unchanged after blocked edit', (await row.innerText()).includes('+63 917-833-8989'));

    // Correct the values and submit the real update.
    await form.locator('input[name="firstName"]').fill(`${firstName}Edited`);
    await form.locator('input[name="phone"]').fill('+63 918-111-2222');
    await form.locator('input[name="isActiveToggle"]').uncheck();
    await submitForm(
      page,
      editFormSelector,
      (r) => r.request().method() === 'PUT' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users/${createdUserId}`),
      (s) => s < 400,
    );
    check('drawer closes after update', !(await drawerOpen(page, editDrawerId)));
    const updatedRow = rowByName(page, `${firstName}Edited ${lastName}`);
    await updatedRow.waitFor({ state: 'visible', timeout: 5_000 });
    const updatedText = await updatedRow.innerText();
    check('row shows new phone', updatedText.includes('+63 918-111-2222'));
    check('row shows Idle status', updatedText.includes('Idle'));
  });

  await step(page, '4.3b username unchanged after update', async () => {
    const updatedRow = rowByName(page, `${firstName}Edited ${lastName}`);
    await updatedRow.locator(`label.btn-outline[for="${editDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), editDrawerId);
    const usernameInput = page.locator(editFormSelector).locator('input[name="username"]');
    check('username still original after update', (await usernameInput.inputValue()) === username);
    await closeDrawer(page, editDrawerId);
  });

  // 4.4 Delete
  await step(page, '4.4 delete user', async () => {
    page.once('dialog', (dialog) => void dialog.accept());
    const updatedRow = rowByName(page, `${firstName}Edited ${lastName}`);
    const response = await clickAndWaitResponse(
      page,
      updatedRow.locator('button[hx-delete]'),
      (r) => r.request().method() === 'DELETE' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users/${createdUserId}`),
    );
    check(`HTMX response ${response.status()} accepted`, response.status() < 400, `status=${response.status()}`);
    await page.waitForFunction(
      (name) => !Array.from(document.querySelectorAll('#user-list li')).some((li) => li.textContent?.includes(name)),
      `${firstName}Edited ${lastName}`,
      { timeout: 5_000 },
    );
    check('row disappears after delete', true);
    check('user count returns to baseline', (await userCount(page)) === baseline);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await openUsersTab(page);
    check('user still absent after reload', (await rowByName(page, `${firstName}Edited ${lastName}`).count()) === 0);
  });

  // 4.5 Error scenarios
  await step(page, '4.5.1 duplicate username rejected', async () => {
    // The §4.1 user was soft-deleted in §4.4, and assertUsernameAvailable
    // only checks live users — so a duplicate must target a live username.
    // Create a probe user first, then try to reuse its username.
    const probeUsername = `${scenario.usernamePrefix}-dupprobe-${RUN_SUFFIX}`;
    const probeName = `DupProbe ${lastName}`;
    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, { ...validData, firstName: 'DupProbe', username: probeUsername });
    await submitForm(
      page,
      addFormSelector,
      (r) => r.request().method() === 'POST' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users`),
      (s) => s < 400,
    );
    check('probe user created', (await userCount(page)) === baseline + 1);

    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, { ...validData, firstName: 'DupProbe', username: probeUsername });
    await submitForm(
      page,
      addFormSelector,
      (r) => r.request().method() === 'POST' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users`),
      (s) => s === 400,
    );
    const err = await fieldErrorText(page, addFormSelector, 'username');
    check('per-field error under Username', err.includes('already taken'), `error="${err}"`);
    check('summary alert shown', (await page.locator('#form-error-summary').count()) > 0);
    check('drawer stays open after duplicate', await drawerOpen(page, addDrawerId));
    check('user count unchanged after duplicate', (await userCount(page)) === baseline + 1);
    await closeDrawer(page, addDrawerId);

    // Clean up the probe user.
    const probeRow = rowByName(page, probeName);
    const probeId = await parseUserId(probeRow);
    page.once('dialog', (dialog) => void dialog.accept());
    const probeResponse = await clickAndWaitResponse(
      page,
      probeRow.locator('button[hx-delete]'),
      (r) => r.request().method() === 'DELETE' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users/${probeId}`),
    );
    check('probe user deleted for cleanup', probeResponse.status() < 400, `status=${probeResponse.status()}`);
    check('user count back to baseline after probe cleanup', (await userCount(page)) === baseline);
  });

  await step(page, '4.5.2 invalid phone blocked natively', async () => {
    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, { ...validData, username: `${username}-badphone`, phone: '12345' });
    const noRequest = await noResponseWithin(page, addFormSelector, 1_200);
    check('invalid phone fires no request', noRequest);
    check('drawer stays open after invalid phone', await drawerOpen(page, addDrawerId));
    check('user count unchanged after invalid phone', (await userCount(page)) === baseline);
    await closeDrawer(page, addDrawerId);
  });

  await step(page, '4.5.3 short username (server) + recovery', async () => {
    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, { ...validData, username: 'ab', phone: '+63 919-222-3333' });
    await submitForm(
      page,
      addFormSelector,
      (r) => r.request().method() === 'POST' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users`),
      (s) => s === 400,
    );
    const err = await fieldErrorText(page, addFormSelector, 'username');
    check('per-field error under Username for short username', err.length > 0, `error="${err}"`);
    check('drawer stays open after short username', await drawerOpen(page, addDrawerId));

    // Recovery: type the rest of the username — input clears the error,
    // then resubmit succeeds.
    await page.locator(addFormSelector).locator('input[name="username"]').pressSequentially('cd1234');
    await page.waitForTimeout(200);
    check('error clears on input', (await fieldErrorText(page, addFormSelector, 'username')) === '');
    await submitForm(
      page,
      addFormSelector,
      (r) => r.request().method() === 'POST' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users`),
      (s) => s < 400,
    );
    check('drawer closes after recovery submit', !(await drawerOpen(page, addDrawerId)));
    check('recovered user appears', (await userCount(page)) === baseline + 1);

    // Clean up the recovered user.
    const recoveredRow = rowByName(page, fullName);
    const recoveredId = await parseUserId(recoveredRow);
    page.once('dialog', (dialog) => void dialog.accept());
    const response = await clickAndWaitResponse(
      page,
      recoveredRow.locator('button[hx-delete]'),
      (r) => r.request().method() === 'DELETE' && r.request().url().endsWith(`/distributor/accounts/${accountId}/users/${recoveredId}`),
    );
    check('recovered user deleted for cleanup', response.status() < 400, `status=${response.status()}`);
    check('user count back to baseline after cleanup', (await userCount(page)) === baseline);
  });

  await step(page, '4.5.4 required-field native validation', async () => {
    await page.locator(`label.btn-neutral[for="${addDrawerId}"]`).click();
    await page.waitForFunction((id) => document.getElementById(id)?.matches(':checked'), addDrawerId);
    await fillAddForm(page, accountId, { ...validData, username: `${username}-required`, lastName: '' });
    const noRequest = await noResponseWithin(page, addFormSelector, 1_200);
    check('empty required field fires no request', noRequest);
    check('drawer stays open after required-field block', await drawerOpen(page, addDrawerId));
    await closeDrawer(page, addDrawerId);
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const only = process.argv[2];
const selected = only ? SCENARIOS.filter((s) => s.key === only) : SCENARIOS;
if (selected.length === 0) {
  console.error(`Unknown scenario "${only}". Valid: ${SCENARIOS.map((s) => s.key).join(', ')}`);
  process.exit(2);
}

// Headed by default (decided in TODO.md §7) so the run can be watched live.
// HEADLESS=1 overrides for environments without a display (e.g. CI).
const browser = await chromium.launch({ headless: process.env.HEADLESS === '1' });
const pageErrors: string[] = [];

try {
  for (const scenario of selected) {
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    page.on('pageerror', (err) => pageErrors.push(`${scenario.key}: ${err.message}`));
    await runScenario(page, scenario);
    await context.close();
  }
} finally {
  await browser.close();
}

if (pageErrors.length > 0) {
  console.log('\nUncaught page errors:');
  for (const err of pageErrors) console.log(`  ${err}`);
}

console.log(`\n${failures.length === 0 ? 'ALL CHECKS PASSED' : `${failures.length} FAILURE(S)`}`);
process.exit(failures.length === 0 ? 0 : 1);

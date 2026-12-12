import { Icon } from '@components/Icon';
import { accountType } from '@lib/config/account.config';
import type { FC } from 'hono/jsx';

export const AccountAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-account-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-account-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-account-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                        <legend class="fieldset-legend">Add Account</legend>

                        <label for="account-type" class="label">
                            Account Type
                        </label>
                        <select id="account-type" class="select">
                            <option disabled selected>
                                Select Account Type
                            </option>
                            {accountType.map((at, idx) =>
                                Object.entries(at).map(([key, value]) => (
                                    <option key={`${idx}-${key}`} value={key}>
                                        {value}
                                    </option>
                                )),
                            )}
                        </select>

                        <label for="account-name" class="label">
                            Account Name
                        </label>
                        <input
                            id="account-name"
                            type="text"
                            class="input"
                            placeholder="Name"
                            required
                        />

                        <label for="address-line-1" class="label">
                            Address Line 1
                        </label>
                        <input
                            id="address-line-1"
                            type="text"
                            class="input"
                            placeholder="Address Line 1"
                            required
                        />

                        <label for="address-line-2" class="label">
                            Address Line 2
                        </label>
                        <input
                            id="address-line-2"
                            type="text"
                            class="input"
                            placeholder="Town, City, Province, Region"
                            required
                        />

                        <label for="phone-no" class="label">
                            Phone No.
                        </label>
                        <input
                            id="phone-no"
                            type="tel"
                            class="input"
                            placeholder="Phone no."
                            required
                        />

                        <label for="sap-code" class="label">
                            SAP Code
                        </label>
                        <input
                            id="sap-code"
                            type="text"
                            class="input"
                            placeholder="SAP Code"
                            required
                        />

                        <label for="isr-code" class="label">
                            ISR Code
                        </label>
                        <input
                            id="isr-code"
                            type="text"
                            class="input"
                            placeholder="ISR Code"
                            required
                        />

                        <button class="btn btn-neutral mt-4">Submit</button>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};

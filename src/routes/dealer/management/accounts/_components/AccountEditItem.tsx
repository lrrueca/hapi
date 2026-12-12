import { Icon } from '@components/Icon';
import { accountType } from '@lib/config/account.config';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const AccountEditItem: FC<{ item: Account }> = ({ item }) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`account-edit-form-${item.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`account-edit-form-${item.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label for={`account-edit-form-${item.id}`} class="ml-auto">
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit Account Details
                            </legend>

                            <label for="account-type" class="label">
                                Account Type
                            </label>
                            <select id="account-type" class="select">
                                <option disabled selected>
                                    {_.startCase(item.type)}
                                </option>
                                {accountType.map((at, idx) =>
                                    Object.entries(at).map(([key, value]) => (
                                        <option
                                            key={`${idx}-${key}`}
                                            value={key}
                                        >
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
                                value={item.name}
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
                                value={item.addressLine1}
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
                                value={item.addressLine2}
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
                                value={item.phone}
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
                                value={item.sapCode}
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
                                value={item.isrCode}
                                required
                            />

                            <label class="label mt-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    class="checkbox"
                                    checked={item.isActive}
                                />
                                <span class="label-text text-sm text-gray-500">
                                    Is Active
                                </span>
                            </label>

                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};

import { userRole } from '@lib/config/user.config';
import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const UserEditItem: FC<{ item: User }> = ({ item }) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`user-edit-form-${item.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`user-edit-form-${item.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label for={`user-edit-form-${item.id}`} class="ml-auto">
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit User Details
                            </legend>

                            <label for="user-first-name" class="label">
                                First Name
                            </label>
                            <input
                                id="user-first-name"
                                type="text"
                                class="input"
                                placeholder="First Name"
                                value={item.firstName}
                                required
                            />

                            <label for="user-middle-name" class="label">
                                Middle Name
                            </label>
                            <input
                                id="user-middle-name"
                                type="text"
                                class="input"
                                placeholder="Middle Name"
                                value={item.middleName}
                                required
                            />

                            <label for="user-last-name" class="label">
                                Last Name
                            </label>
                            <input
                                id="user-last-name"
                                type="text"
                                class="input"
                                placeholder="Last Name"
                                value={item.lastName}
                                required
                            />

                            <label for="user-address-line-1" class="label">
                                Address Line 1
                            </label>
                            <input
                                id="user-address-line-1"
                                type="text"
                                class="input"
                                placeholder="Address Line 1"
                                value={item.addressLine1}
                                required
                            />

                            <label for="user-address-line-2" class="label">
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

                            <label for="user-phone-no" class="label">
                                Phone No.
                            </label>
                            <input
                                id="user-phone-no"
                                type="tel"
                                class="input"
                                placeholder="Phone no."
                                value={item.phone}
                                required
                            />

                            <label for="user-username" class="label">
                                Username
                            </label>
                            <input
                                id="user-username"
                                type="text"
                                class="input"
                                placeholder="Username"
                                value={item.username}
                                required
                            />

                            <label for="user-role" class="label">
                                Role
                            </label>
                            <select id="user-role" class="select">
                                <option disabled selected>
                                    {_.startCase(item.role)}
                                </option>
                                {userRole.map((ur, idx) =>
                                    Object.entries(ur).map(([key, value]) => (
                                        <option
                                            key={`${idx}-${key}`}
                                            value={key}
                                        >
                                            {value}
                                        </option>
                                    )),
                                )}
                            </select>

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

                            <button class="btn btn-outline mt-4">
                                Reset Password
                            </button>
                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};

import { Icon } from '@components/Icon';
import { userRole } from '@lib/config/user.config';
import type { FC } from 'hono/jsx';

export const UserAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-user-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-user-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-user-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                        <legend class="fieldset-legend">Add User</legend>

                        <label for="user-first-name" class="label">
                            First Name
                        </label>
                        <input
                            id="user-first-name"
                            type="text"
                            class="input"
                            placeholder="First Name"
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
                            required
                        />

                        <label for="user-address-line-2" class="label">
                            Address Line 2
                        </label>
                        <input
                            id="user-address-line-2"
                            type="text"
                            class="input"
                            placeholder="Town, City, Province, Region"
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
                            required
                        />

                        <label for="user-role" class="label">
                            Role
                        </label>

                        <select id="user-role" class="select">
                            <option selected disabled>
                                Select User Role
                            </option>
                            {userRole.map((ur, idx) =>
                                Object.entries(ur).map(([key, value]) => (
                                    <option key={`${idx}-${key}`} value={key}>
                                        {value}
                                    </option>
                                )),
                            )}
                        </select>

                        <button class="btn btn-neutral mt-4">Submit</button>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};

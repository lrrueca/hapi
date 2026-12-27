import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

export const DeploymentAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-deployment-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-deployment-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-deployment-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <div>
                        <form
                            action="/dealer/management/deployments/account/search"
                            method="get"
                            hx-get="/dealer/management/deployments/account/search"
                            hx-target="#destination-account"
                            hx-swap="outerHTML"
                        >
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                                <legend class="fieldset-legend">
                                    Destination
                                </legend>

                                <label for="deployment-date" class="label">
                                    Deployment Date
                                </label>
                                <input
                                    id="deployment-date"
                                    type="date"
                                    class="input"
                                    placeholder="Deployment Date"
                                    required
                                />

                                <label
                                    for="destination-account-id"
                                    class="label"
                                >
                                    Account Id
                                </label>
                                <input
                                    id="destination-account-id"
                                    name="id"
                                    type="search"
                                    class="input"
                                    placeholder="Search Destination Account Id"
                                    required
                                />
                                <button
                                    type="submit"
                                    class="btn btn-outline mt-2 btn-compact"
                                >
                                    Search
                                </button>
                            </fieldset>
                        </form>
                    </div>

                    {/* account found section */}
                    <div id="destination-account" class="px-4 leading-10">
                        No account has been searched...
                    </div>
                </div>
            </div>
        </div>
    );
};

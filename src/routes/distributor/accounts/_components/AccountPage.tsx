import { type FC } from 'hono/jsx';
import type { ManageFreezer } from '../accounts.handler';
import { AccountDetails } from './AccountDetails';
import { AccountEditItem } from './AccountEditItem';
import { FreezerList } from './FreezerList';
import { AccountUserAddForm } from './AccountUserAddForm';
import { UserList } from './UserList';

export const AccountPage: FC<{
    item: { account: Account; users: User[]; freezers: ManageFreezer[] };
}> = ({ item }) => {
    return (
        <div id="account-page" class="flex flex-col gap-4">
            <div class="tabs tabs-box">
                {/* details-section */}
                <input
                    type="radio"
                    name="tab"
                    class="tab"
                    aria-label="Details"
                    checked
                />
                <div class="tab-content bg-base-100 border-base-300 p-4">
                    <AccountDetails item={item.account} />
                    <AccountEditItem item={item.account} variant="details" />
                </div>

                {/* freezers-section */}
                <input
                    type="radio"
                    name="tab"
                    class="tab"
                    aria-label="Freezers"
                />
                <div class="tab-content bg-base-100 border-base-300 p-4">
                    <FreezerList
                        accountId={item.account.id}
                        items={item.freezers}
                    />
                </div>

                {/* users-section */}
                <input type="radio" name="tab" class="tab" aria-label="Users" />
                <div class="tab-content bg-base-100 border-base-300 p-4">
                    <UserList
                        accountId={item.account.id}
                        accountType={item.account.type}
                        items={item.users}
                    />
                    <AccountUserAddForm
                        accountId={item.account.id}
                        accountType={item.account.type}
                    />
                </div>
            </div>
        </div>
    );
};

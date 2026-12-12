import { Icon } from '@components/Icon';
import { type FC } from 'hono/jsx';
import _ from 'lodash';
import { AccountDetails } from './AccountDetails';
import { AccountEditItem } from './AccountEditItem';
import { FreezerList } from './FreezerList';
import { UserList } from './UserList';

export const AccountPage: FC<{
    item: { account: Account; users: User[]; freezers: Freezer[] };
}> = ({ item }) => {
    return (
        <div class="flex flex-col gap-4">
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
                    <AccountEditItem item={item.account} />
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
                    <UserList items={item.users} />
                </div>
            </div>
        </div>
    );
};

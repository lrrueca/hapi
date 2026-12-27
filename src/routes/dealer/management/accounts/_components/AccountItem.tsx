import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { AccountEditItem } from './AccountEditItem';

export const AccountItem: FC<{ item: Account }> = ({ item }) => {
    return (
        <>
            <li class="account-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label list-label-id">
                            {`Id: ${item.id}`}
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="value-highlight">{item.name}</div>
                        <div>{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? 'Active' : 'Idle'}`}</div>
                        <div>Lorem Owner Name</div>
                    </div>
                    <div>
                        <div class="list-label">Address:</div>
                        <div>{item.addressLine1}</div>
                        <div>{item.addressLine2}</div>
                        <div class="list-label">Phone:</div>
                        <div>{item.phone}</div>
                    </div>
                </div>
                <div class="actions *:inline-10">
                    <a
                        href={`/dealer/management/accounts/${item.id}/manage`}
                        class="tooltip tooltip-top tooltip-start"
                        data-tip="Manage"
                    >
                        <Icon icon="ph:stack" />
                    </a>
                    <a
                        href={`/dealer/management/deployments/destination-account/${item.id}`}
                        class="tooltip tooltip-top tooltip-start"
                        data-tip="Deploy"
                    >
                        <Icon icon="ph:truck" />
                    </a>
                </div>
            </li>

            {/* account edit form drawer component */}
            <AccountEditItem item={item} />
        </>
    );
};

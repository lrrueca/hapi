import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { UserWithAccount } from '../users.handler';
import { UserEditItem } from './UserEditItem';

export const UserItem: FC<{ item: UserWithAccount }> = ({ item }) => {
    const { user, account } = item;

    return (
        <>
            <li class="user-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label list-label-id">{`Id: ${user.id}`}</div>
                        <div class="value-highlight">
                            {`${user.firstName} ${user.middleName} ${user.lastName}`}
                        </div>
                        <div class="list-label">Role:</div>
                        <div>{_.startCase(user.role)}</div>
                        <div class="list-label">Status:</div>
                        <div>{user.isActive === true ? 'Active' : 'Idle'}</div>
                        <div class="list-label">Account:</div>
                        <div>{account?.name}</div>
                    </div>
                    <div>
                        <div class="list-label">Phone:</div>
                        <div>{user.phone}</div>
                        <div class="list-label">Address:</div>
                        <div>{user.addressLine1}</div>
                        <div>{user.addressLine2}</div>
                    </div>
                </div>
                <div class="actions">
                    <span class="tooltip" data-tip="Edit">
                        <label for={`user-edit-form-${user.id}`}>
                            <Icon icon="ph:note-pencil" />
                        </label>
                    </span>
                    <span>
                        <button class="tooltip" data-tip="Delete">
                            <Icon icon="ph:eraser" />
                        </button>
                    </span>
                </div>
            </li>

            {/* account edit form drawer component */}
            <UserEditItem item={user} />
        </>
    );
};

import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import { CabconEditItem } from './CabconEditItem';

export const CabconItem: FC<{ item: Cabcon }> = ({ item }) => {
    return (
        <>
            <li class="cabcon-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label list-label-id">{`Id: ${item.id}`}</div>
                        <div class="value-highlight">{item.codeMonth}</div>
                        <div class="list-label">Status:</div>
                        <div>{item.status === true ? 'Open' : 'Closed'}</div>
                    </div>
                    <div>
                        <div class="list-label">Start Date:</div>
                        <div>{item.startDate}</div>
                        <div class="list-label">End Date:</div>
                        <div>{item.endDate}</div>
                    </div>
                </div>
                <div class="actions">
                    <span class="tooltip" data-tip="Edit">
                        <label for={`cabcon-edit-form-${item.id}`}>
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
            <CabconEditItem item={item} />
        </>
    );
};

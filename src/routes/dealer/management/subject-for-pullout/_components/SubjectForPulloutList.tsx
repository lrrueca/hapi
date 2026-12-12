import type { FC } from 'hono/jsx';
import type { SubjectForPulloutWithAccounts } from '../subjectForPullout.handler';
import { SubjectForPulloutItem } from './SubjectForPulloutItem';

export const SubjectForPulloutList: FC<{
    items: SubjectForPulloutWithAccounts[];
}> = ({ items }) => {
    return (
        <>
            <ul class="subject-for-pullout-list">
                {items.map((item) => (
                    <SubjectForPulloutItem item={item} />
                ))}
            </ul>
        </>
    );
};

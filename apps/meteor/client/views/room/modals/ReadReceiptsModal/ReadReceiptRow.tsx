import type { IReadReceiptWithUser } from '@rocket.chat/core-typings';
import { Text } from '@rocket.chat/fuselage';
import { UserAvatar } from '@rocket.chat/ui-avatar';
import { useUserDisplayName, useFormatDateAndTime } from '@rocket.chat/ui-client';

import IdentityCell from '../../../../components/IdentityCell';
import ReadReceiptItem from './layout/ReadReceiptItem';

const ReadReceiptRow = ({ user, ts }: IReadReceiptWithUser) => {
	const displayName = useUserDisplayName(user || {});
	const formatDateAndTime = useFormatDateAndTime({ withSeconds: true });

	return (
		<ReadReceiptItem
			reader={<IdentityCell media={<UserAvatar username={user?.username || ''} size='x24' />} title={displayName} />}
			time={
				<Text is='span' fontScale='c1' color='hint'>
					{formatDateAndTime(ts)}
				</Text>
			}
		/>
	);
};

export default ReadReceiptRow;

import { Stack } from '@rocket.chat/fuselage';
import type { ReactNode } from 'react';

export type ReadReceiptItemProps = {
	/** Who read the message, such as an `IdentityCell`. */
	reader: ReactNode;
	/** When they read it, at the end of the row. */
	time: ReactNode;
};

/**
 * One reader of a message, with the time they read it at the end of the row.
 */
const ReadReceiptItem = ({ reader, time }: ReadReceiptItemProps) => (
	<Stack is='li' direction='row' align='center' justify='space-between' gap='x8'>
		{reader}
		{time}
	</Stack>
);

export default ReadReceiptItem;

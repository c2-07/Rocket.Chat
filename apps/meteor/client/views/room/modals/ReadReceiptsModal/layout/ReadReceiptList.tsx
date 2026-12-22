import { Stack } from '@rocket.chat/fuselage';
import type { ReactNode } from 'react';

export type ReadReceiptListProps = {
	children: ReactNode;
};

/**
 * The people who read a message, one `ReadReceiptItem` each.
 */
const ReadReceiptList = ({ children }: ReadReceiptListProps) => (
	<Stack is='ul' gap='x8'>
		{children}
	</Stack>
);

export default ReadReceiptList;

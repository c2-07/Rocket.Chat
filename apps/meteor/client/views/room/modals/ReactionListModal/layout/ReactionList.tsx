import { Stack } from '@rocket.chat/fuselage';
import type { ReactNode } from 'react';

export type ReactionListProps = {
	children: ReactNode;
};

/**
 * The reactions to a message, one `ReactionRow` each.
 */
const ReactionList = ({ children }: ReactionListProps) => (
	<Stack is='ul' gap='x16'>
		{children}
	</Stack>
);

export default ReactionList;

import { Stack } from '@rocket.chat/fuselage';
import type { ReactNode } from 'react';

export type ReactionRowProps = {
	emoji: ReactNode;
	/** Who reacted, such as a `TagList`. */
	children: ReactNode;
};

/**
 * One reaction: its emoji, followed by the people who reacted with it.
 */
const ReactionRow = ({ emoji, children }: ReactionRowProps) => (
	<Stack is='li' direction='row' align='center' gap='x8'>
		{emoji}
		{children}
	</Stack>
);

export default ReactionRow;

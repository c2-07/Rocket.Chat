import { Text } from '@rocket.chat/fuselage';
import type { ReactNode } from 'react';

export type PinMessageNotesProps = {
	notes: ReactNode[];
};

/**
 * The small print under the message being pinned, one line per note.
 */
const PinMessageNotes = ({ notes }: PinMessageNotesProps) => (
	<div>
		{notes.map((note, index) => (
			<Text key={index} is='p' fontScale='c1'>
				{note}
			</Text>
		))}
	</div>
);

export default PinMessageNotes;

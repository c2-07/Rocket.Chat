import type { IMessage } from '@rocket.chat/core-typings';
import { useSetting } from '@rocket.chat/ui-contexts';

import Emoji from '../../../../components/Emoji';
import TagList from '../../../../components/TagList';
import ReactionList from './layout/ReactionList';
import ReactionRow from './layout/ReactionRow';

export type ReactionsProps = { reactions: Required<IMessage>['reactions'] };

const Reactions = ({ reactions }: ReactionsProps) => {
	const useRealName = useSetting('UI_Use_Real_Name');

	return (
		<ReactionList>
			{Object.entries(reactions).map(([reaction, { names = [], usernames }]) => (
				<ReactionRow key={reaction} emoji={<Emoji emojiHandle={reaction} />}>
					<TagList variant='primary' tags={usernames.map((username, i) => (useRealName ? names[i] || username : username))} />
				</ReactionRow>
			))}
		</ReactionList>
	);
};

export default Reactions;

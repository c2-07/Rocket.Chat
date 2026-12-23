import type { IMessage } from '@rocket.chat/core-typings';
import { useEndpoint, useUserId } from '@rocket.chat/ui-contexts';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { mapMessageFromApi } from '../../../../../lib/utils/mapMessageFromApi';
import { useRoom } from '../../../contexts/RoomContext';

export const useMessageSearchQuery = ({
	searchText,
	limit,
	globalSearch,
	enabled = true,
	keepOtherSearchResults = true,
}: {
	searchText: string;
	limit: number;
	globalSearch: boolean;
	enabled?: boolean;
	/** Shows the results of the previous search text while the new one loads. */
	keepOtherSearchResults?: boolean;
}) => {
	const uid = useUserId();
	const room = useRoom();

	const { t } = useTranslation();

	const searchMessages = useEndpoint('GET', '/v1/chat.search');
	return useQuery({
		queryKey: ['rooms', room._id, 'message-search', { uid, rid: room._id, searchText, limit, globalSearch }] as const,

		queryFn: async () => {
			const messages: IMessage[] = [];
			// The server caps `count` at API_Upper_Count_Limit, so a limit above it takes more than one page.
			while (messages.length < limit) {
				const page = await searchMessages({
					...(!globalSearch && { roomId: room._id }),
					searchText,
					offset: messages.length,
					count: limit - messages.length,
				});
				if (!page.messages.length) {
					break;
				}
				messages.push(...page.messages.map((message) => mapMessageFromApi(message)));
			}
			return messages;
		},
		enabled,
		placeholderData: (previous, previousQuery) =>
			keepOtherSearchResults || previousQuery?.queryKey[3].searchText === searchText ? previous : undefined,
		meta: {
			errorToastMessage: t('Search_message_search_failed'),
		},
	});
};

import { mockAppRoot } from '@rocket.chat/mock-providers';
import { renderHook, waitFor } from '@testing-library/react';

import { createFakeMessage, createFakeRoom } from '../../../../../../tests/mocks/data';
import { useMessageSearchQuery } from './useMessageSearchQuery';

jest.mock('../../../contexts/RoomContext', () => ({
	useRoom: () => room,
}));

const room = createFakeRoom();
const upperCountLimit = 100;
const hits = Array.from({ length: 250 }, () => JSON.parse(JSON.stringify(createFakeMessage({ rid: room._id }))));

it('should fetch the hits past the server count cap in pages', async () => {
	const { result } = renderHook(() => useMessageSearchQuery({ searchText: 'hello', limit: 120, globalSearch: false }), {
		wrapper: mockAppRoot()
			.withEndpoint('GET', '/v1/chat.search', ({ offset = 0, count = 0 }) => ({
				messages: hits.slice(Number(offset), Number(offset) + Math.min(Number(count), upperCountLimit)),
			}))
			.build(),
	});

	await waitFor(() => expect(result.current.isSuccess).toBe(true));

	expect(result.current.data?.map(({ _id }) => _id)).toEqual(hits.slice(0, 120).map(({ _id }) => _id));
});

it('should stop when the server has no more hits', async () => {
	const { result } = renderHook(() => useMessageSearchQuery({ searchText: 'hello', limit: 120, globalSearch: false }), {
		wrapper: mockAppRoot()
			.withEndpoint('GET', '/v1/chat.search', ({ offset = 0, count = 0 }) => ({
				messages: hits.slice(Number(offset), Math.min(Number(offset) + Number(count), 30)),
			}))
			.build(),
	});

	await waitFor(() => expect(result.current.isSuccess).toBe(true));

	expect(result.current.data).toHaveLength(30);
});

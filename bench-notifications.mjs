// Standalone real-source hyperfine target + truth-table check for PR #2 (sendNotificationsOnMessage).
// See README.md for the required test loader and working directory.
import { mock } from 'node:test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

import { createRequire } from 'node:module';

const repoRoot = process.argv[2];
const truthTableMode = process.argv.includes('--truth-table');
if (!repoRoot) throw new Error('Pass repo root');

const req = createRequire(path.join(repoRoot, 'apps/meteor/package.json'));
const { createPredicateFromFilter } = req('@rocket.chat/mongo-adapter');
const { mockModel } = req('@rocket.chat/models/testing');

const settingsValues = {
	Troubleshoot_Disable_Notifications: false,
	Notifications_Max_Room_Members: 0,
	UI_Use_Real_Name: false,
	Push_enable: true,
	Accounts_AllowEmailNotifications: true,
	Accounts_Default_User_Preferences_desktopNotifications: 'mentions',
	Accounts_Default_User_Preferences_pushNotifications: 'mentions',
	Accounts_Default_User_Preferences_emailNotificationMode: 'mentions',
};

let mentionConfig = { toAll: true, toHere: false, mentionIds: [] };
let capturedQuery = null;

const { filtered } = await import(pathToFileURL(path.join(repoRoot, 'apps/meteor/lib/markdown/parser/filtered/filtered.ts')).href);
const base = path.join(repoRoot, 'apps/meteor/server');
mock.module(pathToFileURL(path.join(base, 'hooks/messages/notifyUsersOnMessage.ts')).href, {
	exports: { getMentions: async () => ({ ...mentionConfig, mentionIds: [...mentionConfig.mentionIds] }) },
});
mock.module(pathToFileURL(path.join(repoRoot, 'apps/meteor/lib/emoji-native/shortnameToUnicode.ts')).href, {
	exports: { shortnameToUnicode: (s) => s },
});
mock.module(pathToFileURL(path.join(base, 'lib/authorization/hasPermission.ts')).href, {
	exports: { hasPermissionAsync: async () => true },
});
mock.module(pathToFileURL(path.join(base, 'lib/callbacks.ts')).href, {
	exports: { callbacks: { run: async (name, x) => (name === 'renderNotification' ? filtered(x) : x) } },
});
mock.module(pathToFileURL(path.join(base, 'lib/notifications/queue/NotificationQueue.ts')).href, {
	exports: { Notification: { scheduleItem: async () => {} } },
});
mock.module(pathToFileURL(path.join(base, 'lib/rooms/roomCoordinator.ts')).href, {
	exports: {
		roomCoordinator: {
			getRoomDirectives: () => ({
				getMsgSender: async () => ({ _id: 'sender', username: 'sender', name: 'Sender' }),
				getNotificationDetails: async () => ({ title: 'r', text: 't', name: 'general' }),
				isGroupChat: () => true,
			}),
			getRoomName: async () => 'general',
		},
	},
});
mock.module(pathToFileURL(path.join(base, 'settings/index.ts')).href, {
	exports: { settings: { get: (k) => settingsValues[k], watch: () => {} } },
});
mock.module(pathToFileURL(path.join(base, 'lib/i18n.ts')).href, {
	exports: { i18n: { t: (k) => k } },
});
mock.module(pathToFileURL(path.join(base, 'lib/metrics/index.ts')).href, {
	exports: { metrics: { notificationsSent: { inc() {} }, notificationsSentTotal: { inc() {} } } },
});
mock.module(pathToFileURL(path.join(base, 'lib/notifications/email/api.ts')).href, {
	exports: { inlinecss: (s) => s, getTemplate: () => {}, send: async () => {} },
});
mock.module(pathToFileURL(path.join(base, 'lib/utils/getURL.ts')).href, {
	exports: { getURL: (p) => p },
});
mock.module(pathToFileURL(path.join(base, 'lib/isRoomCompatibleWithVideoConfRinging.ts')).href, {
	exports: { isRoomCompatibleWithVideoConfRinging: () => false },
});

const subs10k = Array.from({ length: 10000 }, (_, i) => ({
	_id: 's' + i,
	rid: 'r1',
	u: { _id: 'u' + i },
	desktopNotifications: i < 10 ? 'mentions' : 'nothing',
	mobilePushNotifications: i < 10 ? 'mentions' : 'nothing',
	emailNotifications: 'nothing',
	disableNotifications: false,
	receiver: [{ _id: 'u' + i, active: true, username: 'u' + i, status: 'offline', statusConnection: 'offline', language: 'en' }],
}));

mockModel('Users', { countRoomMembers: async () => 10000, findOneById: async () => null });
mockModel('Subscriptions', {
	getBadgeCount: async () => 1,
	findNotificationRecipients: async (q) => {
		capturedQuery = q;
		if (truthTableMode) return [];
		const pred = createPredicateFromFilter(q);
		return subs10k.filter(pred);
	},
});

const { sendMessageNotifications } = await import(pathToFileURL(path.join(base, 'hooks/messages/sendNotificationsOnMessage.ts')).href);

if (truthTableMode) {
	// Compare query selection with a simplified model of preference rules.
	const roomTypes = ['c', 'd'];
	const serverPrefs = ['all', 'mentions', 'nothing'];
	const subPrefs = ['all', 'mentions', 'nothing', undefined];
	const events = [
		{ name: 'plain', toAll: false, toHere: false, mentionIds: [] },
		{ name: 'direct', toAll: false, toHere: false, mentionIds: ['u1'] },
		{ name: 'all', toAll: true, toHere: false, mentionIds: [] },
		{ name: 'here', toAll: false, toHere: true, mentionIds: [] },
	];

	const shouldNotify = (kind, subPref, serverPref, roomType, ev) => {
		if (subPref === 'nothing') return false;
		if (!subPref) {
			if (serverPref === 'all') return true;
			if (serverPref === 'nothing') return false;
		}
		const group = kind === 'desktop' ? ev.toAll || ev.toHere : ev.toAll;
		return roomType === 'd' || group || subPref === 'all' || ev.mentionIds.includes('u1');
	};

	let totalCases = 0;
	let falseNegatives = 0;
	let falsePositives = 0;
	for (const roomType of roomTypes) {
		for (const ev of events) {
			for (const sp of serverPrefs) {
				settingsValues.Accounts_Default_User_Preferences_desktopNotifications = sp;
				settingsValues.Accounts_Default_User_Preferences_pushNotifications = sp;
				settingsValues.Accounts_Default_User_Preferences_emailNotificationMode = sp === 'all' ? 'mentions' : sp;
				mentionConfig = ev;
				await sendMessageNotifications({ _id: 'm1', rid: 'r1', msg: 'hi', u: { _id: 'sender' } }, { _id: 'r1', t: roomType });
				const pred = createPredicateFromFilter(capturedQuery);

				for (const d of subPrefs) {
					for (const m of subPrefs) {
						for (const e of subPrefs) {
							totalCases++;
							const sub = {
								rid: 'r1',
								u: { _id: 'u1' },
								...(d !== undefined && { desktopNotifications: d }),
								...(m !== undefined && { mobilePushNotifications: m }),
								...(e !== undefined && { emailNotifications: e }),
							};
							const expected =
								shouldNotify('desktop', d, sp, roomType, ev) ||
								shouldNotify('mobile', m, sp, roomType, ev) ||
								shouldNotify('email', e, sp === 'all' ? 'mentions' : sp, roomType, ev);
							const selected = pred(sub);
							if (expected && !selected) falseNegatives++;
							if (!expected && selected) falsePositives++;
						}
					}
				}
			}
		}
	}
	console.log(JSON.stringify({ totalCases, falseNegatives, falsePositives }));
	assert.equal(falseNegatives, 0, 'Found false negatives!');
	assert.equal(falsePositives, 0, 'Found false positives!');
	process.exit(0);
}

// Benchmark: 20 x @all broadcasts on a 10,000-member channel (9,990 muted, 10 enabled for mentions)
// Executes real sendMessageNotifications -> sendNotification -> parseMessageTextPerUser(filtered) -> shouldNotify*
for (let round = 0; round < 20; round++) {
	await sendMessageNotifications(
		{ _id: 'm' + round, rid: 'r1', msg: 'Check out **@all** release `v9.3.0` with [notes](https://rocket.chat)!', u: { _id: 'sender', username: 'sender' } },
		{ _id: 'r1', t: 'c', name: 'announcements', uids: [] },
	);
	await new Promise((r) => setImmediate(r));
}
mock.restoreAll();

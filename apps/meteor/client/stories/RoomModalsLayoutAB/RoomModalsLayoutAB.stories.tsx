import { Box, Tag } from '@rocket.chat/fuselage';
import type { Meta, StoryObj } from '@storybook/react';

import FileuploadImageAfter from './snapshots/fileupload-image-after.png';
import FileuploadImageBefore from './snapshots/fileupload-image-before.png';
import FileuploadImageDiff from './snapshots/fileupload-image-diff.png';
import FileuploadTextFileAfter from './snapshots/fileupload-text-file-after.png';
import FileuploadTextFileBefore from './snapshots/fileupload-text-file-before.png';
import FileuploadTextFileDiff from './snapshots/fileupload-text-file-diff.png';
import GamecenterInvitePlayersAfter from './snapshots/gamecenter-invite-players-after.png';
import GamecenterInvitePlayersBefore from './snapshots/gamecenter-invite-players-before.png';
import GamecenterInvitePlayersDiff from './snapshots/gamecenter-invite-players-diff.png';
import GamecenterListAfter from './snapshots/gamecenter-list-after.png';
import GamecenterListBefore from './snapshots/gamecenter-list-before.png';
import GamecenterListDiff from './snapshots/gamecenter-list-diff.png';
import ReactionlistThreeReactionsAfter from './snapshots/reactionlist-three-reactions-after.png';
import ReactionlistThreeReactionsBefore from './snapshots/reactionlist-three-reactions-before.png';
import ReactionlistThreeReactionsDiff from './snapshots/reactionlist-three-reactions-diff.png';
import ReadreceiptsThreeReadersAfter from './snapshots/readreceipts-three-readers-after.png';
import ReadreceiptsThreeReadersBefore from './snapshots/readreceipts-three-readers-before.png';
import ReadreceiptsThreeReadersDiff from './snapshots/readreceipts-three-readers-diff.png';
import TextmodalsDisableE2eeWithResetKeysOpenAfter from './snapshots/textmodals-disable-e2ee-with-reset-keys-open-after.png';
import TextmodalsDisableE2eeWithResetKeysOpenBefore from './snapshots/textmodals-disable-e2ee-with-reset-keys-open-before.png';
import TextmodalsDisableE2eeWithResetKeysOpenDiff from './snapshots/textmodals-disable-e2ee-with-reset-keys-open-diff.png';
import TextmodalsEnableE2eeAfter from './snapshots/textmodals-enable-e2ee-after.png';
import TextmodalsEnableE2eeBefore from './snapshots/textmodals-enable-e2ee-before.png';
import TextmodalsEnableE2eeDiff from './snapshots/textmodals-enable-e2ee-diff.png';
import TextmodalsPinMessageAfter from './snapshots/textmodals-pin-message-after.png';
import TextmodalsPinMessageBefore from './snapshots/textmodals-pin-message-before.png';
import TextmodalsPinMessageDiff from './snapshots/textmodals-pin-message-diff.png';
import TextmodalsSaveE2eePasswordAfter from './snapshots/textmodals-save-e2ee-password-after.png';
import TextmodalsSaveE2eePasswordBefore from './snapshots/textmodals-save-e2ee-password-before.png';
import TextmodalsSaveE2eePasswordDiff from './snapshots/textmodals-save-e2ee-password-diff.png';

// Temporary: review aid for this branch's visual changes. Remove before merging.

type Shot = { label: string; before: string; after: string; diff: string };

type Drift = { name: string; workspace: string; file: string; what: string; why: string; shots: Shot[] };

const drifts = {
	TextModals: {
		name: 'E2EE, save password and pin modals',
		workspace: 'meteor',
		file: 'apps/meteor/client/views/room/modals/E2EEModals/*, e2e/SaveE2EPasswordModal.tsx, room/modals/PinMessageModal/PinMessageModal.tsx',
		what: 'Paragraphs and blocks sit 24px apart instead of 16px (save password: 24px instead of 20px around the bold line). The trailing 16px under the last paragraph is gone, so single-paragraph modals are 8px shorter. In the pin modal, the quoted message keeps its own 4px margin, so the gaps around it are about 28px.',
		why: "ModalBody puts one 24px gap between a modal's blocks, replacing each paragraph's own marginBlockEnd={16}; the last paragraph no longer adds space before the footer.",
		shots: [
			{ label: 'Enable E2EE', before: TextmodalsEnableE2eeBefore, after: TextmodalsEnableE2eeAfter, diff: TextmodalsEnableE2eeDiff },
			{
				label: 'Disable E2EE with reset keys open',
				before: TextmodalsDisableE2eeWithResetKeysOpenBefore,
				after: TextmodalsDisableE2eeWithResetKeysOpenAfter,
				diff: TextmodalsDisableE2eeWithResetKeysOpenDiff,
			},
			{
				label: 'Save E2EE password',
				before: TextmodalsSaveE2eePasswordBefore,
				after: TextmodalsSaveE2eePasswordAfter,
				diff: TextmodalsSaveE2eePasswordDiff,
			},
			{ label: 'Pin message', before: TextmodalsPinMessageBefore, after: TextmodalsPinMessageAfter, diff: TextmodalsPinMessageDiff },
		],
	},
	ReactionList: {
		name: 'Reactions modal',
		workspace: 'meteor',
		file: 'apps/meteor/client/views/room/modals/ReactionListModal/Reactions.tsx',
		what: "Rows are 16px apart, about 12px closer than before, and the first row starts 12px higher. The tags move 4px right, after the emoji (empty in Storybook: emoji data isn't loaded).",
		why: 'ReactionList is a ul with a 16px gap. Before, each row had 8px block margins plus 4px padding and a 4px margin under every tag. TagList spaces the tags with a 4px gap, and the row puts 8px after the emoji.',
		shots: [
			{
				label: 'Three reactions',
				before: ReactionlistThreeReactionsBefore,
				after: ReactionlistThreeReactionsAfter,
				diff: ReactionlistThreeReactionsDiff,
			},
		],
	},
	ReadReceipts: {
		name: 'Read receipts modal',
		workspace: 'meteor',
		file: 'apps/meteor/client/views/room/modals/ReadReceiptsModal/ReadReceiptRow.tsx',
		what: 'Names are in medium weight (p2m), and the footer is 8px higher.',
		why: 'Rows use the shared IdentityCell, as decided; the list is a ul with an 8px gap instead of 8px under every row, including the last.',
		shots: [
			{
				label: 'Three readers',
				before: ReadreceiptsThreeReadersBefore,
				after: ReadreceiptsThreeReadersAfter,
				diff: ReadreceiptsThreeReadersDiff,
			},
		],
	},
	FileUpload: {
		name: 'File upload modal',
		workspace: 'meteor',
		file: 'apps/meteor/client/views/room/modals/FileUploadModal/FileUploadModal.tsx',
		what: 'The form fields sit 8px lower under the preview.',
		why: "ModalBody puts 24px between the preview and the fields instead of the preview's marginBlockEnd={16}.",
		shots: [
			{ label: 'Text file', before: FileuploadTextFileBefore, after: FileuploadTextFileAfter, diff: FileuploadTextFileDiff },
			{ label: 'Image', before: FileuploadImageBefore, after: FileuploadImageAfter, diff: FileuploadImageDiff },
		],
	},
	GameCenter: {
		name: 'Game Center',
		workspace: 'meteor',
		file: 'apps/meteor/client/views/apps/GameCenterList.tsx, GameCenterInvitePlayersModal.tsx',
		what: 'List: the invite action is a 28px IconButton instead of a bare 16px icon, so the description column is narrower and wraps sooner. Invite modal: the footer is 8px higher.',
		why: 'The list change comes from the accessibility fix commit (a focusable, labelled button), not the layout refactor. In the modal, the autocomplete no longer carries a trailing marginBlockEnd={16}.',
		shots: [
			{ label: 'List', before: GamecenterListBefore, after: GamecenterListAfter, diff: GamecenterListDiff },
			{
				label: 'Invite players',
				before: GamecenterInvitePlayersBefore,
				after: GamecenterInvitePlayersAfter,
				diff: GamecenterInvitePlayersDiff,
			},
		],
	},
} satisfies Record<string, Drift>;

const identical: [workspace: string, component: string, stories: string][] = [
	['meteor', 'EnterE2EPasswordModal', 'Default, Reset Password'],
	['meteor', 'ReportMessageModal', 'Default'],
	['meteor', 'ReadReceiptsModal', 'Loading, Empty'],
	['meteor', 'GameCenterContainer', 'Game'],
];

const intro =
	'Screenshots from the visual-regression setup (Playwright in Docker, desktop Chrome), taken from Storybook builds before and after composing the room modals from ModalBody, ModalParagraph and named layout containers instead of Box. Each image shows the rendered component around the change, scaled 2× when it fits. Each drifted component has its own story in this section.';

const alsoDrifted: string[] = ['DisableE2EEModal (Disable)', 'ResetKeysE2EEModal', 'FileUploadModal (Video)'];

const notCovered: string[] = [
	"ModalBlock (UiKit modal): its effect reads #modal-root from the document, which Storybook doesn't render; the only change is Box is='form' becoming a plain form.",
	"MediaPreview's 'cannot preview' state: it needs a file that fails to read as a data URL.",
	'Emoji in the reactions modal render empty in Storybook on both sides.',
];

const Snapshot = ({ title, src, alt }: { title: string; src: string; alt: string }) => (
	<Box is='figure' margin='none' display='flex' flexDirection='column' gap='x4'>
		<Box is='figcaption' fontScale='c2' color='hint'>
			{title}
		</Box>
		<Box overflowX='auto' borderWidth='default' borderColor='extra-light' borderRadius='medium'>
			<Box is='img' src={src} alt={alt} display='block' style={{ imageRendering: 'pixelated' }} />
		</Box>
	</Box>
);

const DriftReport = ({ drift }: { drift: Drift }) => (
	<Box display='flex' flexDirection='column' gap='x16' maxWidth='x1040'>
		<Box display='flex' alignItems='center' gap='x8'>
			<Box is='h2' fontScale='h3' margin='none'>
				{drift.name}
			</Box>
			<Tag>{drift.workspace}</Tag>
		</Box>
		<Box is='p' fontScale='p2b' margin='none'>
			{drift.what}
		</Box>
		<Box is='p' fontScale='p2' color='hint' margin='none'>
			{drift.why}
		</Box>
		<Box is='p' fontScale='c1' color='hint' margin='none'>
			{drift.file}
		</Box>
		{drift.shots.map((shot) => (
			<Box is='section' key={shot.label} display='flex' flexDirection='column' gap='x12'>
				<Box is='h3' fontScale='p1b' margin='none'>
					{shot.label}
				</Box>
				<Snapshot title='Before' src={shot.before} alt={`${drift.name}, ${shot.label}, before the change`} />
				<Snapshot title='After' src={shot.after} alt={`${drift.name}, ${shot.label}, after the change`} />
				<Snapshot title='Diff (changed pixels in red)' src={shot.diff} alt={`${drift.name}, ${shot.label}, pixel diff`} />
			</Box>
		))}
	</Box>
);

export default {
	title: 'Temporary/Room Modals Layout A/B',
	parameters: {
		layout: 'padded',
	},
} satisfies Meta;

type Story = StoryObj;

export const Summary: Story = {
	render: () => (
		<Box display='flex' flexDirection='column' gap='x16' maxWidth='x1040'>
			<Box is='h2' fontScale='h3' margin='none'>
				19 stories compared: 6 identical, 13 drifted
			</Box>
			<Box is='p' fontScale='p2' margin='none'>
				{intro}
			</Box>
			{identical.length > 0 && (
				<>
					<Box is='h3' fontScale='p1b' margin='none'>
						Pixel-identical
					</Box>
					<Box is='ul' margin='none' display='flex' flexDirection='column' gap='x4'>
						{identical.map(([workspace, component, stories]) => (
							<Box is='li' key={component} fontScale='p2'>
								<strong>{component}</strong> ({workspace}): {stories}
							</Box>
						))}
					</Box>
				</>
			)}
			{alsoDrifted.length > 0 && (
				<>
					<Box is='h3' fontScale='p1b' margin='none'>
						Also drifted, the same way as a story in this section
					</Box>
					<Box is='ul' margin='none' display='flex' flexDirection='column' gap='x4'>
						{alsoDrifted.map((note) => (
							<Box is='li' key={note} fontScale='p2'>
								{note}
							</Box>
						))}
					</Box>
				</>
			)}
			{notCovered.length > 0 && (
				<>
					<Box is='h3' fontScale='p1b' margin='none'>
						Not covered
					</Box>
					<Box is='ul' margin='none' display='flex' flexDirection='column' gap='x4'>
						{notCovered.map((note) => (
							<Box is='li' key={note} fontScale='p2'>
								{note}
							</Box>
						))}
					</Box>
				</>
			)}
		</Box>
	),
};

export const TextModals: Story = {
	render: () => <DriftReport drift={drifts.TextModals} />,
};

export const ReactionList: Story = {
	render: () => <DriftReport drift={drifts.ReactionList} />,
};

export const ReadReceipts: Story = {
	render: () => <DriftReport drift={drifts.ReadReceipts} />,
};

export const FileUpload: Story = {
	render: () => <DriftReport drift={drifts.FileUpload} />,
};

export const GameCenter: Story = {
	render: () => <DriftReport drift={drifts.GameCenter} />,
};

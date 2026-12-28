// Standalone real-source hyperfine target for PR #1 (GridFS).
// See README.md for the required test loader and working directory.
import { PassThrough, Readable } from 'node:stream';
import { mock } from 'node:test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import crypto from 'node:crypto';

const repoRoot = process.argv[2];
if (!repoRoot) throw new Error('Pass repo root');

const stores = {};
const payload = crypto.randomBytes(10 * 1024 * 1024); // 10 MB incompressible binary (PNG/MP4/E2EE)

mock.module(pathToFileURL(path.join(repoRoot, 'apps/meteor/server/lib/media/file-upload/lib/FileUpload.ts')).href, {
	exports: {
		FileUpload: { configureUploadsStore: () => undefined, addExtensionTo: (file) => file },
		FileUploadClass: class {
			constructor(options) {
				stores[options.name] = options;
			}
		},
	},
});

mock.module(pathToFileURL(path.join(repoRoot, 'apps/meteor/server/ufs/index.ts')).href, {
	exports: {
		UploadFS: {
			getStore: () => ({
				getReadStream: async (_id, _file, opts) => {
					const slice = opts?.start !== undefined ? payload.subarray(opts.start, (opts.end ?? payload.length - 1) + 1) : payload;
					return Readable.from([slice]);
				},
				transformRead: (from, to) => from.pipe(to),
				onReadError: () => undefined,
			}),
		},
	},
});

await import(pathToFileURL(path.join(repoRoot, 'apps/meteor/server/lib/media/file-upload/config/GridFS.ts')).href);

// Serve 15 x 10 MB PNG downloads with Accept-Encoding: gzip
let totalBytesOut = 0;
for (let i = 0; i < 15; i++) {
	const res = Object.assign(new PassThrough(), {
		headers: new Map(),
		setHeader(k, v) { this.headers.set(k.toLowerCase(), v); },
		appendHeader(k, v) { this.setHeader(k, [this.getHeader(k), v].filter(Boolean).join(", ")); },
		getHeader(k) { return this.headers.get(k.toLowerCase()); },
		removeHeader(k) { this.headers.delete(k.toLowerCase()); },
		writeHead() {},
	});
	const done = new Promise((resolve, reject) => {
		let bytes = 0;
		res.on('data', (c) => { bytes += c.length; });
		res.on('end', () => resolve(bytes));
		res.on('error', reject);
	});
	await stores['GridFS:Uploads'].get(
		{ _id: 'f1', store: 'GridFS:Uploads', type: 'image/png', size: payload.length, name: 'photo.png' },
		{ headers: { 'accept-encoding': 'gzip, deflate' } },
		res,
	);
	totalBytesOut += await done;
}
mock.restoreAll();
if (totalBytesOut < 15 * payload.length) throw new Error('Truncated output');

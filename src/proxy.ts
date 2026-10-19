const REQ_HEADERS_IGNORE = [
	'connection',
	'keep-alive',
	'proxy-authenticate',
	'proxy-authorization',
	'te',
	'trailer',
	'transfer-encoding',
	'upgrade',
];

const RES_HEADERS_IGNORE = [
	'content-encoding',
	'content-length',
];

export function createProxyHandler(targetUrl: string) {
	const { host } = new URL(targetUrl);

	return async (req: Request): Promise<Response> => {
		const { pathname, search } = new URL(req.url);
		const target = new URL(targetUrl);
		target.pathname = pathname;
		target.search = search;

		const headers = new Headers(req.headers);
		headers.set('host', host);
		for (const key of REQ_HEADERS_IGNORE) {
			headers.delete(key);
		}

		const body = req.method === 'GET' || req.method === 'HEAD'
			? undefined
			: req.body;

		try {
			const res = await fetch(target, {
				method: req.method,
				headers,
				body,
				redirect: 'manual',
			});

			const resHeaders = new Headers(res.headers);
			for (const key of [...REQ_HEADERS_IGNORE, ...RES_HEADERS_IGNORE]) {
				resHeaders.delete(key);
			}

			return new Response(res.body, {
				status: res.status,
				statusText: res.statusText,
				headers: resHeaders,
			});
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			return new Response(`Bad Tnl Gateway: ${message}`, { status: 502 });
		}
	};
}

export default createProxyHandler;

export function createProxyHandler(targetUrl: string) {
	const { host } = new URL(targetUrl);

	return async (req: Request): Promise<Response> => {
		const { pathname, search } = new URL(req.url);
		const target = new URL(targetUrl);
		target.pathname = pathname;
		target.search = search;

		const headers = new Headers(req.headers);
		headers.set('host', host);

		const body = req.method === 'GET' || req.method === 'HEAD'
			? undefined
			: req.body;

		try {
			return await fetch(target, {
				method: req.method,
				headers,
				body,
			});
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			return new Response(`Bad Tnl Gateway: ${message}`, { status: 502 });
		}
	};
}

export default createProxyHandler;

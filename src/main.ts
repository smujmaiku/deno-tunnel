import createProxyHandler from './proxy.ts';

const IS_DENO_DEPLOY = Deno.env.get('DENO_DEPLOYMENT_ID') != undefined;
const [target] = Deno.args;

console.log('Targeting: ', target);

if (!IS_DENO_DEPLOY) {
	Deno.serve({ port: 8081 }, createProxyHandler(target));
}

// This is here to appease the deno deploy
export default {
	fetch: () => new Response(null, { status: 404 }),
};

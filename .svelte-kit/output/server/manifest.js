export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set([]),
	mimeTypes: {},
	_: {
		client: {start:"_app/immutable/entry/start.C8glW4eV.js",app:"_app/immutable/entry/app.BWj3-7Xq.js",imports:["_app/immutable/entry/start.C8glW4eV.js","_app/immutable/chunks/f5Ulx2aF.js","_app/immutable/chunks/CK3afuLB.js","_app/immutable/chunks/B7kjoLUl.js","_app/immutable/entry/app.BWj3-7Xq.js","_app/immutable/chunks/f5Ulx2aF.js","_app/immutable/chunks/B7kjoLUl.js","_app/immutable/chunks/EhXsSjVn.js","_app/immutable/chunks/8gbl64Tq.js","_app/immutable/chunks/B4Azor-c.js","_app/immutable/chunks/0nqiJVN3.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 2 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

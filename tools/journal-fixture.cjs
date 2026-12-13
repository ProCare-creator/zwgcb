// Serve only the static app and a synthetic session. Never forward to the network.
const path = require('node:path');
const origin = 'http://127.0.0.1:4173';
const demo = {id:'demo', role:'admin', username:'demo', nickname:'演示'};

async function serveFixture(context, {base=origin, root=path.resolve(__dirname,'..'), user=()=>demo}={}) {
  const expected = new URL(base);
  await context.route('**/*', async request => {
    const url = new URL(request.request().url());
    if (url.origin !== expected.origin) return request.abort();
    if (url.pathname === '/api/auth/me') {
      const current = user();
      return request.fulfill({status:current ? 200 : 401, json:{user:current}});
    }
    if (!url.pathname.startsWith(expected.pathname)) return request.abort();
    const name = url.pathname.slice(expected.pathname.length).replace(/^\//,'') || 'index.html';
    if (!/^(index\.html|today\.(?:js|css)|manifest\.webmanifest|icons\/[\w.-]+\.(?:png|svg|ico)|sw\.js)$/.test(name)) return request.abort();
    return request.fulfill({path:path.join(root,name)});
  });
}
module.exports = {serveFixture, origin};

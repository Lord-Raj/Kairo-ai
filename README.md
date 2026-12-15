# KAIRO AI — complete project

KAIRO is a mobile-friendly AI chat website with General, Study, Writing, Maths and Coding modes. It uses Cloudflare Workers AI through a Pages Function, so you do not need to put a model API key in the browser.

## Project files
- `public/` — website interface
- `functions/api/chat.js` — secure server-side AI endpoint
- `wrangler.toml` — Cloudflare Pages configuration

## Deploy using Cloudflare Pages (GitHub)

1. Extract this ZIP on your device.
2. Put the contents of this folder into the root of your GitHub repository. The repository root should directly contain `public`, `functions`, `wrangler.toml`, and `README.md` (not an extra nested `kairo-complete` folder).
3. In Cloudflare, open **Workers & Pages** and create a Pages project from the GitHub repository. If the dashboard only offers a Workers-style setup with deploy/preview commands, go back and look for the Pages project workflow; do not enter arbitrary commands.
4. Set the framework preset to **None**. Leave the build command blank. Set the build output directory to `public`. If a root-directory field appears, use `/` because these files should be at the repository root.
5. Create/deploy the project.
6. In the Pages project settings, find **Functions → Settings** or **Bindings → Add binding**, choose **Workers AI**, and set the variable/binding name to exactly `AI`. Save, then trigger a new deployment.
7. Open the deployed `*.pages.dev` URL and send a test message.

## Important
- The website needs an internet connection and a working Cloudflare Workers AI binding.
- Free usage is subject to Cloudflare's current account limits and model availability. It is not unlimited.
- Do not put private API keys in `public/app.js` or `public/index.html`.
- If the model name in `functions/api/chat.js` is unavailable in your Cloudflare account, choose an available chat model in Workers AI and update that model ID.
- Research mode/live internet search is not included. The assistant must not claim it has browsed the web.
- Chat history is stored in this browser's local storage.

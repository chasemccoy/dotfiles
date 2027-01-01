module.exports = {
  apps: [
    {
      name: 'caddy',
      cwd: '/Users/voyager/Documents',
      script: 'set -a; . /Users/voyager/.config/caddy/.env; set +a; exec /usr/local/bin/caddy run --config /Users/voyager/Documents/Caddyfile'
    },
    {
      name: 'www',
      cwd: '/Users/voyager/Repositories/www',
      script: 'pnpm run start',
      interpreter: 'none',
    },
    {
      name: 'lab',
      cwd: '/Users/voyager/Repositories/lab',
      script: 'pnpm run dev',
      interpreter: 'none',
    },
    {
      name: 'api',
      cwd: '/Users/voyager/Repositories/api',
      script: 'yarn start',
      interpreter: 'none'
    },
    {
      name: 'voyager-api',
      port: 5001,
      cwd: '/Users/voyager/Repositories/voyager-api',
      script: 'pnpm run dev'
    },
    {
      name: 'launchpad',
      port: 5002,
      cwd: '/Users/voyager/Repositories/launchpad',
      script: 'pnpm run dev',
    },
    {
      name: 'enchiridion',
      cwd: '/Users/voyager/Repositories/enchiridion',
      script: 'pnpm run dev',
    },
    {
      name: 'trailmix',
      cwd: '/Users/voyager/Repositories/trailmix',
      script: 'pnpm run deploy:prod',
    },
    {
      name: 'concierge',
      cwd: '/Users/voyager/Repositories/concierge',
      script: 'pnpm run deploy',
      watch: ['app' , 'server'],
      ignore_watch: ['node_modules', 'app/dist'],
    },
    {
      // Archive of agent-made HTML artifacts. ARTIFACTS_SYNC: pulls the library from GitHub every minute (and when
      // the artifacts CLI pings it), and commits and pushes edits made in the gallery.
      name: 'artifacts',
      cwd: '/Users/voyager/Repositories/artifacts',
      script: 'pnpm start',
      interpreter: 'none',
      env: {
        // pnpm, then Homebrew's node (24+, for TypeScript type stripping) ahead of nvm's 18 from the pm2 plist.
        PATH: '/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PORT: '5004',
        ARTIFACTS_SYNC: '1',
      },
    },
    {
      // familiar, Chase's agent, serving the familiar apps (docs/VOYAGER.md in the familiar repo).
      // No secrets here: the API key is in the familiar repo's .env, the apps' token in ~/.familiar/token.
      // Its database is ~/Data/familiar/familiar.sqlite, linked from ~/.familiar.
      name: 'familiar',
      cwd: '/Users/voyager/Repositories/familiar',
      script: '/Users/voyager/Repositories/familiar/bin/familiar',
      args: '--serve', // never --deploy: it would drop the agent's undeployed work on self
      interpreter: 'none',
      kill_timeout: 15000, // pm2 sends SIGINT to the whole tree; give familiar time to close its session
      exp_backoff_restart_delay: 2000,
      time: true,
      env: {
        // node 24 first (Homebrew's is 25), then pnpm and git for deploys. The agent's bash tool sees this PATH too.
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:/Users/voyager/.local/bin',
        PNPM_HOME: '/Users/voyager/Library/pnpm',
        FAMILIAR_PORT: '4848',
        AMBER_ARCHIVE_DIR: '/Users/voyager/Data/amber-archives',
      },
    },
    {
      // Faulkner's per-post chat with Claude (faulkner/Server, PROTOCOL.md there). No secrets here: the API key
      // is in Server/.env (mode 600). Its data is ~/Data/faulkner-chat (chat.db and the Agent SDK's sessions). Claude reads
      // ~/.claude/CLAUDE.md and ~/.claude/skills, i.e. ~/Repositories/scripts: pull that for current skills.
      name: 'faulkner-chat',
      cwd: '/Users/voyager/Repositories/faulkner/Server',
      script: 'pnpm start',
      interpreter: 'none',
      kill_timeout: 10000, // a running turn is ended (failed, "restarted") before the process exits
      exp_backoff_restart_delay: 2000,
      time: true,
      env: {
        // node 24 first (Homebrew's is 25): type stripping and node:sqlite.
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PNPM_HOME: '/Users/voyager/Library/pnpm',
        FAULKNER_CHAT_PORT: '4850',
        FAULKNER_CHAT_HOME: '/Users/voyager/Data/faulkner-chat',
        AMBER_ARCHIVE_DIR: '/Users/voyager/Data/amber-archives',
      },
    },
    {
      // Faulkner's web app (faulkner/apps/web, SvelteKit under vite dev, as it's meant to run: its CSRF hook in
      // hooks.server.ts is load-bearing). It edits its own clone of the blog, ~/Data/faulkner-blog (not ~/Repositories/www,
      // the preview's), committing and pushing over SSH. Its API key for drafting comes from the chat service's .env.
      name: 'faulkner-web',
      cwd: '/Users/voyager/Repositories/faulkner/apps/web',
      script: '/bin/bash',
      args: ['-c', 'set -a; . /Users/voyager/Repositories/faulkner/Server/.env; set +a; exec pnpm dev'],
      interpreter: 'none',
      exp_backoff_restart_delay: 2000,
      time: true,
      env: {
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PNPM_HOME: '/Users/voyager/Library/pnpm',
        FAULKNER_REPO: '/Users/voyager/Data/faulkner-blog',
      },
    },
    {
      // Receiver for the Stream ring's webhook (stream-hook repo, README there), run by plain node 24 (import.meta.dirname,
      // process.loadEnvFile). `pnpm install` after a pull: Claude screens misfires (Anthropic SDK; ANTHROPIC_API_KEY
      // from pm2's environment), shopping lists go to 🛒 Shopping in Things (via ~/.local/bin/things-mcp, from the
      // scripts repo), to-dos go to Today there (or the day of their reminder), "Ask familiar …" goes to familiar on 4848 (token from ~/.familiar/token; familiar
      // pushes the answer), and the rest go to the Log via voyager-api on 5001. Unsigned, since it's tailnet only.
      // Captures are kept in ~/Data/stream-hook.
      name: 'stream-hook',
      cwd: '/Users/voyager/Repositories/stream-hook',
      script: '/Users/voyager/.nvm/versions/node/v24.13.0/bin/node',
      args: 'server.js',
      interpreter: 'none',
      exp_backoff_restart_delay: 2000,
      time: true,
      env: {
        PORT: '4860',
      },
    },
    {
      // Magpie: the lookbook of software aesthetics (magpie repo, README there). Authored on voyager, so there is
      // no pull step: pages render from ~/Data/magpie/library on each request, and only changes under src/ need a restart.
      // Captures and verification run from the CLI (bin/magpie), not from this process.
      name: 'magpie',
      cwd: '/Users/voyager/Repositories/magpie',
      script: 'pnpm start',
      interpreter: 'none',
      exp_backoff_restart_delay: 2000,
      env: {
        // node 24 first (Homebrew's is 25): type stripping.
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PORT: '5005',
      },
    },
    {
      // The page at chsmc.tools (bridge repo, README there). Authored on voyager, so there is no pull step: styles
      // and public/ show on the next page load, and other changes under src/ need a restart.
      name: 'bridge',
      cwd: '/Users/voyager/Repositories/bridge',
      script: 'pnpm start',
      interpreter: 'none',
      exp_backoff_restart_delay: 2000,
      env: {
        // node 24 first (Homebrew's is 25). It also runs git and gh, to see what there is to pull.
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PORT: '5006',
        DATA_DIR: '/Users/voyager/Data/bridge',
      },
    },
    {
      // Tabs: the browser tabs open on the MacBook, which it sends every minute into ~/Data/tabs (the tabs repo).
      name: 'tabs',
      cwd: '/Users/voyager/Repositories/tabs',
      script: '/opt/homebrew/bin/node src/server.js',
      interpreter: 'none',
      env: { PORT: '5003' },
    },
    {
      // Placemat: the server the iPhone app syncs saved places with (placemat repo, README there). Authored on voyager,
      // so there is no pull step. Changes under src/ need a restart, which also runs any new migration.
      name: 'placemat',
      cwd: '/Users/voyager/Repositories/placemat',
      script: 'pnpm start',
      interpreter: 'none',
      exp_backoff_restart_delay: 2000,
      env: {
        // node 24 first (Homebrew's is 25): type stripping.
        PATH: '/Users/voyager/.nvm/versions/node/v24.13.0/bin:/Users/voyager/Library/pnpm:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        PORT: '5007',
      },
    },
  ],
}

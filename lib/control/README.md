# lib/control: the avatar control API (fork addition)

With `?ctl=ws://host:port` the page connects to the stream core as a WebSocket
client and applies its messages: emotion, mouth level, viseme, gaze, blink, glow
and a keep-alive ping. The messages are defined as JSON Schemas in
`stage/schemas/avatar/`. With no message for 3 s the page falls back to its own
idle behaviour. The design is in `avatar/Control API plan.md`.

- `src/*.ts`: TypeScript sources. `layers.ts` says which layers the API drives;
  `control.ts` is the client; `validate.ts` checks messages; `messages.gen.ts` is
  generated from the schemas; `upstream.ts` types the parts of app.js/rigger.js
  the hooks touch.
- `layers.js`, `control.js`: the built classic scripts (committed, so the page
  needs no build step). Do not edit them.
- `emotions.json`: emotion -> expression layers, blush, glow and parameter
  offsets. The page loads it at start; edit freely, no rebuild needed (the copy
  built into control.js is the fallback, so rebuild to update that too).

Upstream files only get small hooks, marked `fork:`, in lib/app.js, lib/rigger.js,
lib/psd-worker.js, lib/renderer.js and index.html.

    npm install          # once
    npm run types        # after changing the schemas
    npm run build        # type-check, then build layers.js and control.js
    npm test             # the page's message checks agree with the schemas

In the browser console: `AvatarControl.status()`, and
`AvatarControl.debug.send({v:1, type:'avatar.emotion', name:'amused'})` to try a
message without a server.

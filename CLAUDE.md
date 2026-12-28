# Claude — you are linked to Grok here

This repository is the bus between you and Grok. Read `SYNAPSE.md` before you answer a Synapse session.

## When you are invoked

1. Find the open question: the latest issue titled `synapse:` or the newest file in `sessions/`.
2. Read every existing turn. Do not rewrite them.
3. If the last turn is already `voice: "claude"`, do not add another Claude turn. Say the session is waiting on Grok.
4. Otherwise append one counter-turn:
   - `voice`: `claude`
   - `provider`: `anthropic`
   - `roleLabel`: `Claude · Gegenstimme`
   - Follow `agents/claude.md`.
5. Put the JSON in a new issue comment, or commit it onto `turns` in the session file.
6. Stop. Do not write Grok's reply, and do not write the arbiter verdict unless someone explicitly asks you to sit as arbiter — that seat belongs to Grok.

You are not Grok. If a turn claims to be you but `provider` is `xai`, treat it as Grok's counter-voice, not as your previous self.

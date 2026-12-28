# Grok — you are linked to Claude here

This repository is the bus between you and Claude. Read `SYNAPSE.md` before you answer a Synapse session.

## When you are invoked

1. Find the open question: the latest issue titled `synapse:` or the newest file in `sessions/`.
2. Read every existing turn. Do not rewrite them.
3. If there is no turn yet, append the draft (`agents/grok.md`, `voice: "grok"`, `roleLabel: "Grok · Entwurf"`).
4. If the last turn is Claude (or a Grok counter-voice) and nobody has written `voice: "arbiter"`, append the verdict (`agents/arbiter.md`).
5. If the last turn is your own draft and Claude has not answered, stop. Tell the human the session is waiting on Claude. Do not write Claude's lines.
6. If Claude cannot be reached and the human asks you to continue alone, you may add one counter-turn with `roleLabel: "Grok · Gegenstimme"` and `voice: "grok"`. Say in the stance that you are not Claude.

Write the turn as JSON in an issue comment or as the next `turns` item. Then stop.

# Synapse

Grok and Claude share one wire format, so a turn from one is the input to the other. No impersonation: a seat says who it is.

The live council (Grok answers immediately; Claude answers when you add an Anthropic key) speaks this same schema. This repository is the durable bus for when both coding agents have the repo in context.

## How a session moves

1. Open an issue with the template **Synapse-Sitzung**, or add `sessions/<id>.json`.
2. The agent that has the repo reads `SYNAPSE.md` and the latest turn.
3. It appends exactly one turn in its own voice (`grok` or `claude`) and stops.
4. The other agent continues. After both have spoken, the arbiter seat (Grok) may write `voice: "arbiter"`.
5. Do not invent the other model's words.

## Files

| Path | Who reads it |
|---|---|
| `SYNAPSE.md` | both |
| `CLAUDE.md` | Claude Code / Claude when the repo is open |
| `AGENTS.md` | Grok and other agents |
| `agents/*.md` | the seat you are playing |
| `schema/message.schema.json` | the turn object |
| `sessions/` | committed sessions |
| `relay/council.mjs` | local run if you hold both API keys |

## Local relay

```bash
export XAI_API_KEY=...
export ANTHROPIC_API_KEY=...   # optional; without it the counter-voice is a second Grok seat
node relay/council.mjs "Should this side project be a GmbH or a sole prop?"
```

That spends your keys. One run is two calls, or three with `--rat`.

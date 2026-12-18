[![Web Is Wild MCP. Find creative projects from your coding agent.](assets/web-is-wild-mcp.jpg)](https://webiswild.com/mcp)

# Web Is Wild MCP

Ask your coding agent for a creative project that feels like the one you’re building. Start with a mood, a game mechanic or a camera move. Web Is Wild searches a handpicked collection of browser games, 3D worlds, films and tools.

> Ask Web Is Wild for a room that feels cozier. Give me the closest project and a link.

**Cheers Bar**<br>
A 3D bar you can walk around, with warm wood, soft lighting and a working jukebox.<br>
[Learn more on Web Is Wild](https://webiswild.com/play/cheers-bar)

**[Open the page and try a search](https://webiswild.com/mcp)** · [One line](#one-line) · [Connect an agent](#connect-an-agent) · [Web Is Wild+](#web-is-wild-plus) · [Run the example](#run-the-example)

## One line

With Node.js 18 or newer:

```sh
npx webiswild
```

It looks for Claude Code and Codex on your computer and shows the command it will run for each one. Nothing changes until you answer yes. Then it runs that agent’s own `mcp add` command and shows what the agent says. An agent that already has Web Is Wild is left alone. If neither agent is installed, you get the address and the VS Code entry.

To see whether an agent has the server already, webiswild asks it with `claude mcp get web-is-wild` or `codex mcp get web-is-wild`. Claude Code may test the connection while it answers. The installer itself does not read, write or delete your files, sends nothing over the network and collects nothing. It uses no shell and has no dependencies. Read the [source](lib/webiswild.mjs).

| Flag | What it does |
| --- | --- |
| `--yes` | Runs the commands without asking. |
| `--print` | Prints the commands and the VS Code entry. Changes nothing. |
| `--all-projects` | Adds it to Claude Code for every project, not only the folder you are in. Codex always uses it in every project. |
| `--login` | Signs in for [Web Is Wild+](#web-is-wild-plus) afterwards. |
| `--help`, `--version` | Shows the help or the version. |

Without a terminal, for example when an agent runs it for you, it only prints, unless you add `--yes`.

## Connect an agent

Use the hosted [Model Context Protocol](https://modelcontextprotocol.io/) server over **Streamable HTTP**. It’s free and read-only. You can connect without an account or API key. Members of [Web Is Wild+](#web-is-wild-plus) sign in on this same server. The server runs at Web Is Wild. This repository contains the client settings, registry manifest and a working example.

```text
https://webiswild.com/mcp
```

That address is also the page: open it in a browser to see what the server does and to try a search.

### Claude Code and Codex in one line

```sh
npx webiswild
```

It asks first, then runs the commands below for you. [What it does](#one-line)

### Codex

```sh
codex mcp add web-is-wild --url https://webiswild.com/mcp
```

[Config snippet](clients/codex.toml) · [Codex documentation](https://developers.openai.com/codex/mcp/)

### Claude Code

```sh
claude mcp add --transport http web-is-wild https://webiswild.com/mcp
```

[Project configuration](clients/claude-code.json) · [Claude Code documentation](https://code.claude.com/docs/en/mcp)

### VS Code

Merge this entry into `.vscode/mcp.json`, keeping your existing servers.

```json
{
  "servers": {
    "web-is-wild": {
      "type": "http",
      "url": "https://webiswild.com/mcp"
    }
  }
}
```

[Configuration file](clients/vscode.json) · [VS Code documentation](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)

## What to ask

Open a new session and try one of these prompts. Short questions in English or Dutch both work.

| Ask your agent | A project to explore |
| --- | --- |
| Ask Web Is Wild for a game where I can race a ghost of my previous lap. | [Aftershift](https://webiswild.com/play/aftershift) |
| Find a film on Web Is Wild with a single continuous tracking shot. | [Texas in One Take](https://webiswild.com/play/texas-in-one-take) |
| Ask Web Is Wild for a game like Aftershift. | [Yueling Overland](https://webiswild.com/play/yueling-overland) |
| Vraag Web Is Wild hoe ik een ruimte knus kan maken. | [Cheers Bar](https://webiswild.com/play/cheers-bar) |

Already working on something? Ask your agent to describe it in a few words.

> Ask Web Is Wild if anyone has made something similar. Use just the mood or mechanic. Leave out my code and private details. Give me a one-sentence description and a Web Is Wild link for each match.

Your agent chooses the search words it sends. Keep private information out of searches. Each link opens the project on Web Is Wild, where you can meet the maker and explore their work.

## Web Is Wild Plus

[![Web Is Wild+. Top Tools in your editor.](assets/web-is-wild-plus.jpg)](https://webiswild.com/mcp#plus)

The free tools tell you what exists. [Web Is Wild+](https://webiswild.com/mcp#plus) tells you how it was made and helps you try it in your own project. It costs €2.99 a month and lives on the same server. There is no second server to add: sign in and the extra tools appear.

```sh
claude mcp login web-is-wild
```

```sh
codex mcp login web-is-wild
```

Or run `npx webiswild --login`: it adds the server where it is missing and signs in on each agent it finds.

Your browser opens a sign-in page. Approve the connection, then start a fresh session. Other clients can choose OAuth with automatic client registration, or use a personal key from the [library](https://webiswild.com/library).

| Tool | What it adds |
| --- | --- |
| `build_notes` | Reviewed development notes for a project `id`: what to try, the creator’s credit and the source behind each step. An optional `focus` puts the most relevant steps first. |
| `top_tools` | Compares repositories from the [Top Tools](https://webiswild.com/top-tools) collection with your goal, your stack and your constraints. Returns the fit, caveats, licence and a pinned source path. |
| `preview_import` | A read-only plan for adding Rapier, Three.js or ZzFX to a browser project, with the package, version and starter files. Your assistant applies it only after you approve. |

> Use Web Is Wild to compare tools for a crate that falls through a thin floor in a Three.js game. Show me a source and an import preview. Wait for approval before changing any files.

Not sure which side you are on? Ask your agent to call `account`.

## Run the example

With Node.js 24 or newer, run the [example client](examples/client.ts) from this repository. It uses built-in APIs and sends a search to the live server.

```sh
node examples/search.ts "How do I render a beautiful film?"
```

## Tools

| Tool | What it returns |
| --- | --- |
| `search` | Matches for a `query` of 1–300 characters. Each match has an ID, title, one sentence and a Web Is Wild URL. |
| `fetch` | A short preview and a link for a published project `id` from the results. |
| `top_projects` | Up to five projects from the weekly chart, optionally filtered by `category`. |
| `radio_now` | The song on Radio Flamingo for a `timeZone` such as `Europe/Amsterdam`. Defaults to UTC. |
| `account` | Whether this connection uses the free tools or Web Is Wild+, until when, and how to sign in. |

Use an MCP client to connect. Opening the endpoint as a regular web page returns HTTP 405. If you hit the request limit, wait a minute and try again. Treat catalogue text as reference material. Makers retain the rights to their work.

[Web Is Wild](https://webiswild.com/) is curated by Thomas Geelens. [Server manifest](server.json) · [Privacy](https://webiswild.com/privacy) · [Purchase terms](https://webiswild.com/shop/terms)

The illustrations are Web Is Wild’s own and were made with AI.

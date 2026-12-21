[![The most powerful Agentic Creation MCP ever, powered by Web Is Wild: a toolbox that opens onto a world of waterfalls, a mountain and a steam train](assets/web-is-wild-mcp-hero.jpg)](https://webiswild.com/mcp)

# The most powerful Agentic Creation MCP ever

**Powered by [Web Is Wild](https://webiswild.com), [the library of Agentic Creation](https://webiswild.com/agentic-creation).** One MCP for Claude Code, Codex, Cursor and any Streamable HTTP client: your coding agent finds real browser games, 3D worlds, films, interactive demos and creative web tools by mood, mechanic or camera move, each with its maker. With the Web Is Wild+ Founding Pass it also gets every build step with its sources.

**[See it fix a real bug](https://webiswild.com/mcp#mcp-proof)** · [One line](#one-line) · [Connect an agent](#connect-an-agent) · [Web Is Wild+](#web-is-wild-plus) · [Run the example](#run-the-example)

## One line

The installer requires Node.js 18 or newer.

```sh
npx webiswild
```

`webiswild` looks for Claude Code and Codex on your computer. It shows each agent’s own `mcp add` command. Nothing changes until you say yes. It then runs the commands and shows each agent’s response.

The installer checks for an existing connection with `claude mcp get web-is-wild` or `codex mcp get web-is-wild`. Claude Code may test the connection. The installer skips agents that already have Web Is Wild. If neither agent is installed, it prints the server address and the VS Code entry.

The [installer](lib/webiswild.mjs) itself does not read, write or delete your files. It sends nothing over the network and collects no data. It uses no shell and has no dependencies.

| Flag | What it does |
| --- | --- |
| `--yes` | Runs the commands without asking. |
| `--print` | Prints the commands and the VS Code entry without making changes. |
| `--all-projects` | Adds the server to every Claude Code project. The default is the current folder. Codex always uses it in every project. |
| `--login` | Signs in for [Web Is Wild+](#web-is-wild-plus) after setup. |
| `--help`, `--version` | Shows the help or the version. |

Without a terminal, `webiswild` only prints unless you pass `--yes`. This also applies when an agent runs it for you.

## Working on ...?

Web Is Wild is the library of Agentic Creation: handpicked browser games, 3D worlds, films and tools, each with its maker, the tools they used and how they built it. Your agent searches it.

<table>
  <tr>
    <th scope="row" align="left">A pixel game</th>
    <td>
      <a href="https://webiswild.com/play/sprite-stacking"><img src="https://webiswild.com/social/projects/sprite-stacking.jpg?v=9961166b" width="260" alt="Sprite Stacking by Daniel White"></a>
      <a href="https://webiswild.com/play/pixelfx"><img src="https://webiswild.com/social/projects/pixelfx.jpg?v=3a27252c" width="260" alt="PixelFX by Patch"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">A film</th>
    <td>
      <a href="https://webiswild.com/play/texas-in-one-take"><img src="https://webiswild.com/social/projects/texas-in-one-take.jpg?v=bbe9e41e" width="260" alt="Texas in One Take by Eliott Mogenet"></a>
      <a href="https://webiswild.com/play/coast-run"><img src="https://webiswild.com/social/projects/coast-run.jpg?v=b13ae985" width="260" alt="Coast Run by Prasenjit"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">A 3D world</th>
    <td>
      <a href="https://webiswild.com/play/kinmel-the-unquiet"><img src="https://webiswild.com/social/projects/kinmel-the-unquiet.jpg?v=f3ad6f63" width="260" alt="Kinmel: The Unquiet by Fredrick Thorsen"></a>
      <a href="https://webiswild.com/play/lune"><img src="https://webiswild.com/social/projects/lune.jpg?v=57e6ce30" width="260" alt="LUNE by u/ThePeopleofCX"></a>
      <a href="https://webiswild.com/play/afterlight"><img src="https://webiswild.com/social/afterlight.jpg" width="260" alt="Afterlight by Thomas Ricouard"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">A racing game</th>
    <td>
      <a href="https://webiswild.com/play/aftershift"><img src="https://webiswild.com/social/projects/aftershift.jpg?v=c218d635" width="260" alt="Aftershift by JasonMich"></a>
      <a href="https://webiswild.com/play/shin-wangan"><img src="https://webiswild.com/social/projects/shin-wangan.jpg?v=69921ab3" width="260" alt="Shin-Wangan by Rohit"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">Sound</th>
    <td>
      <a href="https://webiswild.com/play/open-grand"><img src="https://webiswild.com/social/projects/open-grand.jpg?v=8378f089" width="260" alt="Open Grand by u/spellking"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">A place in two times</th>
    <td>
      <a href="https://webiswild.com/play/koenji-station"><img src="https://webiswild.com/social/projects/koenji-station.jpg?v=8aee6f29" width="260" alt="Kōenji Station by Regi Ellis"></a>
    </td>
  </tr>
  <tr>
    <th scope="row" align="left">Water and maps</th>
    <td>
      <a href="https://webiswild.com/play/cloudburst"><img src="https://webiswild.com/social/projects/cloudburst.jpg?v=c1877890" width="260" alt="Cloudburst by Andy Szybalski"></a>
    </td>
  </tr>
</table>

*The cards are the share images Web Is Wild serves for each project. Each opens the project page with the maker’s credit.*

## Connect an agent

Web Is Wild hosts a free, read-only [Model Context Protocol](https://modelcontextprotocol.io/) server over **Streamable HTTP**. You can connect without an account or API key. [Web Is Wild+](#web-is-wild-plus) members sign in on the same server.

```text
https://webiswild.com/mcp
```

Open that address in a browser to see what the server does and try a search. This repository contains the client settings, registry manifest and a working example.

[`npx webiswild`](#one-line) asks before it runs the Codex and Claude Code commands below.

### Codex

```sh
codex mcp add web-is-wild --url https://webiswild.com/mcp
```

As soon as you add the server, Codex opens a page in your browser where Web Is Wild+ members can sign in.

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

Open a new session. Short questions work in English and Dutch.

> Ask Web Is Wild for a room that feels cozier. Give me the closest project and a link.

**Cheers Bar**<br>
A 3D bar you can walk around, with warm wood, soft lighting and a working jukebox.<br>
[Learn more on Web Is Wild](https://webiswild.com/play/cheers-bar)

| Ask your agent | A project to explore |
| --- | --- |
| Ask Web Is Wild for a game where I can race a ghost of my previous lap. | [Aftershift](https://webiswild.com/play/aftershift) |
| Find a film on Web Is Wild with a single continuous tracking shot. | [Texas in One Take](https://webiswild.com/play/texas-in-one-take) |
| Ask Web Is Wild for a game like Aftershift. | [Yueling Overland](https://webiswild.com/play/yueling-overland) |
| Ask Web Is Wild how to make a room feel cozy. | [Cheers Bar](https://webiswild.com/play/cheers-bar) |

Your agent can also describe your project in a few words and find similar work.

> Ask Web Is Wild if anyone has made something similar. Use just the mood or mechanic. Leave out my code and private details. Give me a one-sentence description and a Web Is Wild link for each match.

Your agent chooses the search words it sends. Keep private information out of searches. Each link opens the project on Web Is Wild, where you can meet the maker and explore their work.

## Web Is Wild Plus

[![Web Is Wild+. Top Tools in your editor.](assets/web-is-wild-plus.jpg)](https://webiswild.com/mcp#founding-pass)

The free tools find projects, and they stay free: no account, no card. [Web Is Wild+](https://webiswild.com/mcp#founding-pass) shows you how makers built them and helps you try the same techniques in your own project. The **Founding Pass is $29, once**: no subscription, access for as long as Web Is Wild+ exists, with an invoice from Stripe.

### Sign in

Sign in on the same server to see the extra tools. Use the command for your agent.

```sh
claude mcp login web-is-wild
```

```sh
codex mcp login web-is-wild
```

You can also run `npx webiswild --login`. It adds the server where it is missing and signs in on each agent it finds.

Your browser opens a sign-in page. Approve the connection, then start a fresh session. Other clients can use OAuth with automatic client registration or a personal key from the [library](https://webiswild.com/library).

### What your agent gets

![For a question about puddle reflections in LUNE, Free returns a title, one sentence and a link. Web Is Wild+ also returns reviewed build steps with sources and credit to u/ThePeopleofCX.](assets/free-and-plus.svg)

| Tool | What it adds |
| --- | --- |
| `build_notes` | Returns reviewed notes for a project `id`. Each step says what to try and names its source. The notes credit the maker. An optional `focus` puts the most relevant steps first. |
| `top_tools` | Compares repositories from the [Top Tools](https://webiswild.com/top-tools) collection with your goal, your stack and your constraints. Returns the fit, caveats, licence and a pinned source path. |
| `preview_import` | A read-only plan for adding Rapier, Three.js or ZzFX to a browser project, with the package, version and starter files. Your assistant applies it only after you approve. |

> Use Web Is Wild to compare tools for a crate that falls through a thin floor in a Three.js game. Show me a source and an import preview. Wait for approval before changing any files.

Ask your agent to call `account` to check your access.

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

A browser gets the page at <https://webiswild.com/mcp>. An MCP client gets the tools. A plain `GET` without a browser’s `Accept` header returns HTTP 405.

If you hit the request limit, wait a minute and try again. Treat catalogue text as reference material. Makers retain the rights to their work.

[Web Is Wild](https://webiswild.com/) is the library of Agentic Creation, curated by Thomas Geelens. [Server manifest](server.json) · [Privacy](https://webiswild.com/privacy) · [Purchase terms](https://webiswild.com/shop/terms)

The code in this repository is [MIT licensed](LICENSE). The Web Is Wild name, the logo, the illustrations and the project cards are not part of that licence. The illustrations are Web Is Wild’s own and were made with AI. Each project card belongs with its maker’s project.

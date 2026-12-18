#!/usr/bin/env node
// npx webiswild: connect the Web Is Wild MCP server to Claude Code and Codex.
import {main, systemDeps} from '../lib/webiswild.mjs';

process.exitCode = await main(systemDeps());

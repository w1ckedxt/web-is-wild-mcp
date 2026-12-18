// webiswild adds the Web Is Wild MCP server to the coding agents on this
// computer, using each agent's own command. It starts programs only with an
// argument array (never a shell), reads and writes none of your files, and
// sends nothing over the network itself.
import {spawn} from 'node:child_process';
import {accessSync, constants, statSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import readline from 'node:readline';

export const SERVER = Object.freeze({name: 'web-is-wild', url: 'https://webiswild.com/mcp'});
export const VERSION = createRequire(import.meta.url)('../package.json').version;
export const EXIT = Object.freeze({ok: 0, failed: 1, usage: 2});

const CHECK_TIMEOUT_MS = 20_000;
const MAX_CAPTURE_CHARS = 64 * 1024;
const NEEDS_SHELL = /\.(cmd|bat)$/i;
const SAMPLE_PROMPT = 'Ask Web Is Wild for a game where I can race a ghost of my previous lap.';

export const CLIENTS = Object.freeze([
  Object.freeze({
    label: 'Claude Code',
    bin: 'claude',
    add: ({allProjects}) => ['mcp', 'add', '--transport', 'http',
      ...(allProjects ? ['--scope', 'user'] : []), SERVER.name, SERVER.url],
    check: () => ['mcp', 'get', SERVER.name],
    login: () => ['mcp', 'login', SERVER.name],
    note: ({allProjects}) => allProjects
      ? 'Adds it for every project.'
      : 'Adds it for this folder. Add --all-projects to use it in every project.',
  }),
  Object.freeze({
    label: 'Codex',
    bin: 'codex',
    add: () => ['mcp', 'add', SERVER.name, '--url', SERVER.url],
    check: () => ['mcp', 'get', SERVER.name, '--json'],
    login: () => ['mcp', 'login', SERVER.name],
    note: () => 'Codex uses it in every project. If it opens a sign-in page, that is only for Web Is Wild+.',
  }),
]);

const FLAGS = Object.freeze({
  '--yes': 'yes', '-y': 'yes',
  '--print': 'print',
  '--all-projects': 'allProjects',
  '--login': 'login',
  '--help': 'help', '-h': 'help',
  '--version': 'version',
});

export function parseArgs(argv) {
  const options = {yes: false, print: false, allProjects: false, login: false, help: false, version: false};
  for (const arg of argv) {
    if (!Object.hasOwn(FLAGS, arg)) {
      return {error: arg.startsWith('-') ? `Unknown option: ${arg}` : `Unexpected argument: ${arg}`};
    }
    options[FLAGS[arg]] = true;
  }
  return {options};
}

export function helpText() {
  return `Usage: npx webiswild [options]

Adds the Web Is Wild MCP server (${SERVER.url}) to Claude Code and
Codex with their own "mcp add" commands. It shows each command and asks
before it runs anything.

Options
  -y, --yes        Run the commands without asking
  --print          Only print the commands and the VS Code entry
  --all-projects   Claude Code: add it for every project, not only this folder
  --login          Afterwards, sign in for Web Is Wild+
  -h, --help       Show this help
  --version        Show the version

Without a terminal it only prints, unless you add --yes.
webiswild itself does not read, write or delete your files, sends nothing
over the network and collects nothing.
`;
}

// Looks for an executable on PATH the way a shell would, without starting it.
export function findOnPath(name, {env, platform, isExecutableFile}) {
  const win = platform === 'win32';
  const paths = win ? path.win32 : path.posix;
  const dirs = (env.PATH ?? env.Path ?? '').split(paths.delimiter)
    .map(dir => dir.replace(/^"(.*)"$/, '$1')).filter(Boolean);
  const extensions = win ? (env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean) : [''];
  for (const dir of dirs) {
    for (const extension of extensions) {
      const file = paths.join(dir, name + extension);
      if (isExecutableFile(file)) return file;
    }
  }
  return null;
}

export function isExecutableFile(file) {
  try {
    if (!statSync(file).isFile()) return false;
    if (process.platform !== 'win32') accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export function detectClients(deps) {
  return CLIENTS.map(client => {
    const file = findOnPath(client.bin, deps);
    return {client, file, runnable: file !== null && !NEEDS_SHELL.test(file)};
  });
}

// The agents answer "mcp get <name>" with exit code 0 when the server exists
// and with "No MCP server named ..." when it does not. Anything else is unclear.
export function classifyCheck({code, output = ''}) {
  if (code === 0) return 'present';
  if (/no mcp server named/i.test(output)) return 'absent';
  return 'unknown';
}

export function stepsFor(client, state, options) {
  const steps = [];
  if (state !== 'present') steps.push({kind: 'add', args: client.add(options)});
  if (options.login) steps.push({kind: 'login', args: client.login()});
  return steps;
}

const SAFE_ARG = /^[\w@%+=:,./-]+$/;
const quote = arg => SAFE_ARG.test(arg) ? arg : `'${arg.replace(/'/g, `'\\''`)}'`;
export const display = (client, args) => [client.bin, ...args].map(quote).join(' ');

export function colorsEnabled(env, stream) {
  return Boolean(stream.isTTY) && !env.NO_COLOR && env.TERM !== 'dumb';
}

function painter(enabled) {
  const wrap = (open, close) => text => enabled ? `\x1b[${open}m${text}\x1b[${close}m` : text;
  return {bold: wrap(1, 22), dim: wrap(2, 22)};
}

function listNames(entries) {
  const names = entries.map(entry => entry.client.label);
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

const header = paint => [paint.bold('Web Is Wild MCP'), SERVER.url, ''];

function vsCodeLines() {
  const entry = JSON.stringify({servers: {[SERVER.name]: {type: 'http', url: SERVER.url}}}, null, 2);
  return ['VS Code: merge this into .vscode/mcp.json', ...entry.split('\n').map(line => `  ${line}`)];
}

const plusLines = () => [
  'Web Is Wild+ members sign in afterwards',
  ...CLIENTS.map(client => `  ${display(client, client.login())}`),
];

function printOnlyLines(found, options, paint) {
  const lines = header(paint);
  for (const {client, file} of found) {
    lines.push(`${paint.bold(client.label)} ${paint.dim(file ? '(found)' : '(not found)')}`);
    for (const step of stepsFor(client, 'absent', options)) lines.push(`  ${display(client, step.args)}`);
    lines.push(`  ${paint.dim(client.note(options))}`, '');
  }
  lines.push(...vsCodeLines(), '');
  if (!options.login) lines.push(...plusLines(), '');
  lines.push(options.print
    ? 'Printed only. Nothing was changed.'
    : 'Nothing was changed: there is no terminal to ask in. Run a command above, or npx webiswild --yes.');
  return lines;
}

function noClientLines(paint) {
  return [
    ...header(paint),
    'Claude Code and Codex were not found on this computer.',
    '',
    ...vsCodeLines(),
    '',
    'Other clients: add the address above as a Streamable HTTP server.',
    `Open ${SERVER.url} in a browser to see how.`,
  ];
}

function describe({client, runnable, state, steps}, options, paint) {
  const lines = [paint.bold(client.label)];
  if (!runnable) {
    for (const step of stepsFor(client, 'absent', options)) lines.push(`  ${display(client, step.args)}`);
    lines.push(`  ${paint.dim('Run this yourself: a .cmd or .bat file needs a shell, and webiswild never uses one.')}`);
    return [...lines, ''];
  }
  if (state === 'present') lines.push(options.login ? '  Already set up.' : '  Already set up. Nothing to do.');
  for (const step of steps) lines.push(`  ${display(client, step.args)}`);
  if (state !== 'present') lines.push(`  ${paint.dim(client.note(options))}`);
  if (state === 'unknown') {
    lines.push(`  ${paint.dim('Could not tell whether it is set up already. Adding may report that it exists.')}`);
  }
  return [...lines, ''];
}

async function checkClient({client, file}, run) {
  return classifyCheck(await run(file, client.check(), {capture: true, timeoutMs: CHECK_TIMEOUT_MS}));
}

async function runSteps({client, file, steps}, {run, say, warn, paint}) {
  for (const step of steps) {
    say(paint.bold(`$ ${display(client, step.args)}`));
    const result = await run(file, step.args, {});
    if (result.code !== 0) {
      warn(result.error
        ? `Could not start ${client.bin}: ${result.error.message}`
        : `That did not work (exit ${result.code ?? result.signal}).`);
      say();
      return false;
    }
    say();
  }
  return true;
}

function closingLines(failed, options) {
  if (failed) return ['Not everything worked. The output above says why.'];
  const lines = ['Done. Start a new session and try:', `  ${SAMPLE_PROMPT}`];
  if (!options.login) lines.push('', 'Web Is Wild+ members sign in with: npx webiswild --login');
  return lines;
}

async function install(found, options, io) {
  const {say, paint, run, ask} = io;
  const available = found.filter(entry => entry.file);
  const missing = found.filter(entry => !entry.file);
  const checkable = available.filter(entry => entry.runnable);

  say(...header(paint));
  if (checkable.length) say(paint.dim(`Checking ${listNames(checkable)}...`), '');
  const states = await Promise.all(available.map(entry => entry.runnable ? checkClient(entry, run) : 'unknown'));
  const plan = available.map((entry, i) => ({
    ...entry, state: states[i], steps: entry.runnable ? stepsFor(entry.client, states[i], options) : [],
  }));
  for (const item of plan) say(...describe(item, options, paint));
  if (missing.length) say(paint.dim(`Not found: ${listNames(missing)}`), '');

  const todo = plan.filter(item => item.steps.length);
  const count = todo.reduce((sum, item) => sum + item.steps.length, 0);
  if (!count) {
    say(...(checkable.length
      ? ['Nothing to change.', '', 'Web Is Wild+ members sign in with: npx webiswild --login']
      : ['Nothing was run.']));
    return EXIT.ok;
  }
  const question = count === 1 ? 'Run this command? [y/N] ' : `Run these ${count} commands? [y/N] `;
  if (!options.yes && !(await ask(question))) {
    say('Nothing changed.');
    return EXIT.ok;
  }
  say();
  let failed = false;
  for (const item of todo) failed = !(await runSteps(item, io)) || failed;
  say(...closingLines(failed, options));
  return failed ? EXIT.failed : EXIT.ok;
}

export async function main(deps) {
  const say = (...lines) => deps.stdout.write(`${lines.join('\n')}\n`);
  const warn = line => deps.stderr.write(`${line}\n`);
  const parsed = parseArgs(deps.argv);
  if (parsed.error) {
    deps.stderr.write(`${parsed.error}\n\n${helpText()}`);
    return EXIT.usage;
  }
  const {options} = parsed;
  if (options.help) {
    deps.stdout.write(helpText());
    return EXIT.ok;
  }
  if (options.version) {
    say(VERSION);
    return EXIT.ok;
  }
  const paint = painter(colorsEnabled(deps.env, deps.stdout));
  const found = detectClients(deps);
  if (options.print || (!options.yes && !deps.interactive)) {
    say(...printOnlyLines(found, options, paint));
    return EXIT.ok;
  }
  if (!found.some(entry => entry.file)) {
    say(...noClientLines(paint));
    return EXIT.ok;
  }
  return install(found, options, {say, warn, paint, run: deps.run, ask: deps.ask});
}

// Starts a program with an argument array and no shell. With capture it keeps
// the output for the caller; otherwise the output goes straight to the user.
export function createRunner(spawnProcess = spawn) {
  return (file, args, {capture = false, timeoutMs} = {}) => new Promise(resolve => {
    let output = '';
    const keep = chunk => {
      if (output.length < MAX_CAPTURE_CHARS) output += chunk;
    };
    let child;
    try {
      child = spawnProcess(file, args, {
        shell: false,
        windowsHide: true,
        stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
        ...(timeoutMs ? {timeout: timeoutMs} : {}),
      });
    } catch (error) {
      resolve({code: null, output, error});
      return;
    }
    child.stdout?.setEncoding('utf8').on('data', keep);
    child.stderr?.setEncoding('utf8').on('data', keep);
    child.on('error', error => resolve({code: null, output, error}));
    child.on('close', (code, signal) => resolve({code, signal, output}));
  });
}

export function createAsk(input, output) {
  return question => new Promise(resolve => {
    const rl = readline.createInterface({input, output});
    let settled = false;
    const finish = answer => {
      if (settled) return;
      settled = true;
      rl.close();
      resolve(answer);
    };
    rl.on('SIGINT', () => {
      output.write('\n');
      finish(false);
    });
    rl.on('close', () => finish(false));
    rl.question(question, answer => finish(/^y(es)?$/i.test(answer.trim())));
  });
}

export function systemDeps(proc = process) {
  return {
    argv: proc.argv.slice(2),
    env: proc.env,
    platform: proc.platform,
    stdout: proc.stdout,
    stderr: proc.stderr,
    interactive: Boolean(proc.stdin.isTTY && proc.stdout.isTTY),
    isExecutableFile,
    run: createRunner(spawn),
    ask: createAsk(proc.stdin, proc.stdout),
  };
}

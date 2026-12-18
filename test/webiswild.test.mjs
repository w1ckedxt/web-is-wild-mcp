import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  CLIENTS, EXIT, SERVER, VERSION, classifyCheck, createRunner, display, findOnPath, main, parseArgs, stepsFor,
} from '../lib/webiswild.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const [claude, codex] = CLIENTS;
const NO_FLAGS = parseArgs([]).options;
const ADD_CLAUDE = ['mcp', 'add', '--transport', 'http', 'web-is-wild', 'https://webiswild.com/mcp'];
const ADD_CLAUDE_USER = ['mcp', 'add', '--transport', 'http', '--scope', 'user', 'web-is-wild', 'https://webiswild.com/mcp'];
const ADD_CODEX = ['mcp', 'add', 'web-is-wild', '--url', 'https://webiswild.com/mcp'];
const LOGIN = ['mcp', 'login', 'web-is-wild'];

// A fake computer: which agents are on PATH, what their "mcp get" says and
// how the commands end. Nothing here starts a real program.
function harness({
  argv = [], interactive = true, found = ['claude', 'codex'], platform = 'darwin', env = {},
  checks = {}, exits = {}, answer = true,
} = {}) {
  const out = [];
  const err = [];
  const calls = [];
  const questions = [];
  // Windows file names are not case-sensitive, and PATHEXT is usually upper case.
  const key = file => (platform === 'win32' ? file.toLowerCase() : file);
  const files = new Set(found.map(name => key(platform === 'win32' ? `C:\\bin\\${name}` : `/fake/bin/${name}`)));
  const deps = {
    argv,
    platform,
    interactive,
    env: {PATH: platform === 'win32' ? 'C:\\bin' : '/fake/bin', NO_COLOR: '1', ...env},
    stdout: {isTTY: interactive, write: text => out.push(text)},
    stderr: {write: text => err.push(text)},
    isExecutableFile: file => files.has(key(file)),
    run: async (file, args, options) => {
      calls.push({file, args, options});
      const bin = file.split(/[\\/]/).at(-1).replace(/\.\w+$/, '');
      if (options.capture) return checks[bin] ?? {code: 1, output: 'No MCP server named "web-is-wild".'};
      return {code: exits[`${bin} ${args[1]}`] ?? 0};
    },
    ask: async question => {
      questions.push(question);
      return answer;
    },
  };
  return {
    deps, calls, questions,
    run: async () => ({code: await main(deps), out: out.join(''), err: err.join('')}),
    actions: () => calls.filter(call => !call.options.capture),
  };
}

test('parseArgs reads every flag and rejects the rest', () => {
  assert.deepEqual(NO_FLAGS, {yes: false, print: false, allProjects: false, login: false, help: false, version: false});
  assert.deepEqual(parseArgs(['--yes', '--print', '--all-projects', '--login', '--help', '--version']).options,
    {yes: true, print: true, allProjects: true, login: true, help: true, version: true});
  assert.equal(parseArgs(['-y']).options.yes, true);
  assert.equal(parseArgs(['-h']).options.help, true);
  assert.equal(parseArgs(['--force']).error, 'Unknown option: --force');
  assert.equal(parseArgs(['--yes=1']).error, 'Unknown option: --yes=1');
  assert.equal(parseArgs(['install']).error, 'Unexpected argument: install');
  assert.equal(parseArgs(['__proto__']).error, 'Unexpected argument: __proto__');
});

test('the commands are the official ones, as argument arrays', () => {
  assert.deepEqual(claude.add(NO_FLAGS), ADD_CLAUDE);
  assert.deepEqual(claude.add({...NO_FLAGS, allProjects: true}), ADD_CLAUDE_USER);
  assert.deepEqual(codex.add(NO_FLAGS), ADD_CODEX);
  assert.deepEqual(codex.add({...NO_FLAGS, allProjects: true}), ADD_CODEX);
  assert.deepEqual(claude.login(), LOGIN);
  assert.deepEqual(codex.login(), LOGIN);
  assert.deepEqual(claude.check(), ['mcp', 'get', 'web-is-wild']);
  assert.deepEqual(codex.check(), ['mcp', 'get', 'web-is-wild', '--json']);
  assert.equal(display(claude, claude.add(NO_FLAGS)), 'claude mcp add --transport http web-is-wild https://webiswild.com/mcp');
  assert.equal(display(codex, ["it's"]), `codex 'it'\\''s'`);
});

test('stepsFor adds only what is missing and signs in on request', () => {
  const kinds = (state, options) => stepsFor(claude, state, options).map(step => step.kind);
  assert.deepEqual(kinds('absent', NO_FLAGS), ['add']);
  assert.deepEqual(kinds('unknown', NO_FLAGS), ['add']);
  assert.deepEqual(kinds('present', NO_FLAGS), []);
  assert.deepEqual(kinds('present', {...NO_FLAGS, login: true}), ['login']);
  assert.deepEqual(kinds('absent', {...NO_FLAGS, login: true}), ['add', 'login']);
});

test('classifyCheck tells present, absent and unclear apart', () => {
  assert.equal(classifyCheck({code: 0, output: 'web-is-wild:\n  Type: http'}), 'present');
  assert.equal(classifyCheck({code: 1, output: 'No MCP server named "web-is-wild". Configured servers: x'}), 'absent');
  assert.equal(classifyCheck({code: 1, output: "Error: No MCP server named 'web-is-wild' found."}), 'absent');
  assert.equal(classifyCheck({code: 1, output: 'config.toml: parse error'}), 'unknown');
  assert.equal(classifyCheck({code: null, signal: 'SIGTERM', output: ''}), 'unknown');
  assert.equal(classifyCheck({code: null, error: new Error('spawn EACCES')}), 'unknown');
});

test('findOnPath looks on PATH without starting anything', () => {
  const seen = [];
  const lookup = (exists, platform, env) => findOnPath('claude', {
    platform, env, isExecutableFile: file => (seen.push(file), exists.includes(file)),
  });
  assert.equal(lookup(['/b/claude'], 'linux', {PATH: '/a:/b'}), '/b/claude');
  assert.deepEqual(seen, ['/a/claude', '/b/claude']);
  assert.equal(lookup([], 'linux', {PATH: '/a'}), null);
  assert.equal(lookup([], 'linux', {}), null);
  assert.equal(lookup(['C:\\Tools\\claude.EXE'], 'win32', {PATH: 'C:\\x;"C:\\Tools"', PATHEXT: '.EXE;.CMD'}),
    'C:\\Tools\\claude.EXE');
});

test('--help and --version print and run nothing', async () => {
  const help = harness({argv: ['--help']});
  const shown = await help.run();
  assert.equal(shown.code, EXIT.ok);
  assert.match(shown.out, /^Usage: npx webiswild \[options\]/);
  for (const flag of ['--yes', '--print', '--all-projects', '--login', '--help', '--version']) assert.ok(shown.out.includes(flag));
  assert.equal(help.calls.length, 0);

  const version = harness({argv: ['--version']});
  assert.equal((await version.run()).out, `${VERSION}\n`);
  assert.equal(version.calls.length, 0);
});

test('an unknown flag shows the help and exits non-zero', async () => {
  const h = harness({argv: ['--force']});
  const {code, out, err} = await h.run();
  assert.equal(code, EXIT.usage);
  assert.equal(out, '');
  assert.match(err, /^Unknown option: --force\n\nUsage: npx webiswild/);
  assert.equal(h.calls.length, 0);
  assert.equal(h.questions.length, 0);
});

test('without a terminal it only prints and changes nothing', async () => {
  const h = harness({interactive: false});
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  assert.equal(h.calls.length, 0, 'not even the read-only checks run');
  assert.equal(h.questions.length, 0);
  assert.ok(out.includes('claude mcp add --transport http web-is-wild https://webiswild.com/mcp'));
  assert.ok(out.includes('codex mcp add web-is-wild --url https://webiswild.com/mcp'));
  assert.ok(out.includes('"url": "https://webiswild.com/mcp"'));
  assert.ok(out.includes('claude mcp login web-is-wild'));
  assert.match(out, /Nothing was changed: there is no terminal to ask in/);
});

test('--print in a terminal also only prints, with the flags applied', async () => {
  const h = harness({argv: ['--print', '--all-projects', '--login', '--yes'], found: ['claude']});
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  assert.equal(h.calls.length, 0);
  assert.equal(h.questions.length, 0);
  assert.match(out, /Claude Code \(found\)/);
  assert.match(out, /Codex \(not found\)/);
  assert.ok(out.includes(display(claude, ADD_CLAUDE_USER)));
  assert.ok(out.includes('codex mcp login web-is-wild'));
  assert.doesNotMatch(out, /sign in afterwards/);
  assert.match(out, /Printed only\. Nothing was changed\.$/m);
});

test('in a terminal it checks, asks once, then runs the official commands', async () => {
  const h = harness();
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  const checks = h.calls.filter(call => call.options.capture);
  assert.deepEqual(checks.map(call => [call.file, call.args]), [
    ['/fake/bin/claude', ['mcp', 'get', 'web-is-wild']],
    ['/fake/bin/codex', ['mcp', 'get', 'web-is-wild', '--json']],
  ]);
  assert.deepEqual(h.questions, ['Run these 2 commands? [y/N] ']);
  assert.deepEqual(h.actions().map(call => [call.file, call.args]), [
    ['/fake/bin/claude', ADD_CLAUDE],
    ['/fake/bin/codex', ADD_CODEX],
  ]);
  assert.match(out, /\$ claude mcp add --transport http web-is-wild https:\/\/webiswild\.com\/mcp/);
  assert.match(out, /Done\. Start a new session and try:/);
  assert.match(out, /npx webiswild --login/);
});

test('saying no runs nothing and is not an error', async () => {
  const h = harness({answer: false});
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  assert.equal(h.actions().length, 0);
  assert.match(out, /Nothing changed\.\n$/);
});

test('--yes skips the question, also without a terminal', async () => {
  for (const interactive of [true, false]) {
    const h = harness({argv: ['--yes'], interactive, found: ['codex']});
    assert.equal((await h.run()).code, EXIT.ok);
    assert.equal(h.questions.length, 0);
    assert.deepEqual(h.actions().map(call => call.args), [ADD_CODEX]);
  }
});

test('--all-projects adds Claude Code in user scope', async () => {
  const h = harness({argv: ['--all-projects', '--yes'], found: ['claude']});
  const {out} = await h.run();
  assert.deepEqual(h.actions().map(call => call.args), [ADD_CLAUDE_USER]);
  assert.match(out, /Adds it for every project\./);
});

test('an agent that has it already is left alone', async () => {
  const h = harness({checks: {codex: {code: 0, output: '{"name":"web-is-wild"}'}}});
  const {out} = await h.run();
  assert.deepEqual(h.questions, ['Run this command? [y/N] ']);
  assert.deepEqual(h.actions().map(call => [call.file, call.args]), [['/fake/bin/claude', ADD_CLAUDE]]);
  assert.match(out, /Codex\n {2}Already set up\. Nothing to do\./);
});

test('when every agent has it there is nothing to ask', async () => {
  const h = harness({checks: {claude: {code: 0}, codex: {code: 0}}});
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  assert.equal(h.questions.length, 0);
  assert.equal(h.actions().length, 0);
  assert.match(out, /Nothing to change\./);
});

test('an unclear check still offers to add, and says why', async () => {
  const h = harness({found: ['codex'], checks: {codex: {code: 2, output: 'config error'}}});
  const {out} = await h.run();
  assert.match(out, /Could not tell whether it is set up already\. Adding may report that it exists\./);
  assert.deepEqual(h.actions().map(call => call.args), [ADD_CODEX]);
});

test('--login signs in after adding, and also where it was set up already', async () => {
  const h = harness({argv: ['--login', '--yes'], checks: {codex: {code: 0}}});
  const {out} = await h.run();
  assert.deepEqual(h.actions().map(call => [call.file, call.args]), [
    ['/fake/bin/claude', ADD_CLAUDE],
    ['/fake/bin/claude', LOGIN],
    ['/fake/bin/codex', LOGIN],
  ]);
  assert.doesNotMatch(out, /members sign in with/);
});

test('a failed command gives a non-zero exit, skips its login and the rest still runs', async () => {
  const h = harness({argv: ['--login', '--yes'], exits: {'claude add': 1}});
  const {code, err, out} = await h.run();
  assert.equal(code, EXIT.failed);
  assert.deepEqual(h.actions().map(call => [call.file, call.args]), [
    ['/fake/bin/claude', ADD_CLAUDE],
    ['/fake/bin/codex', ADD_CODEX],
    ['/fake/bin/codex', LOGIN],
  ]);
  assert.match(err, /That did not work \(exit 1\)\./);
  assert.match(out, /Not everything worked\./);
});

test('with no agent found it prints the address, the VS Code entry and the page', async () => {
  const h = harness({found: []});
  const {code, out} = await h.run();
  assert.equal(code, EXIT.ok);
  assert.equal(h.calls.length, 0);
  assert.equal(h.questions.length, 0);
  assert.match(out, /Claude Code and Codex were not found on this computer\./);
  assert.ok(out.includes(SERVER.url));
  assert.ok(out.includes('.vscode/mcp.json'));
  assert.match(out, /Open https:\/\/webiswild\.com\/mcp in a browser/);
});

test('with one agent missing only the other one is touched', async () => {
  const h = harness({found: ['claude']});
  const {out} = await h.run();
  assert.ok(h.calls.every(call => call.file === '/fake/bin/claude'));
  assert.match(out, /Not found: Codex/);
});

test('on Windows a .cmd shim is printed for the user to run, never started', async () => {
  const h = harness({platform: 'win32', found: ['claude.cmd', 'codex.exe'], env: {PATHEXT: '.EXE;.CMD'}});
  const {out} = await h.run();
  assert.ok(h.calls.length > 0 && h.calls.every(call => /^C:\\bin\\codex\.exe$/i.test(call.file)));
  assert.deepEqual(h.actions().map(call => call.args), [ADD_CODEX]);
  assert.match(out, /Run this yourself: a \.cmd or \.bat file needs a shell/);
});

test('every program is started with an argument array and no shell', async () => {
  const h = harness({argv: ['--login', '--all-projects']});
  await h.run();
  assert.ok(h.calls.length > 0);
  for (const {file, args, options} of h.calls) {
    assert.equal(typeof file, 'string');
    assert.ok(Array.isArray(args) && args.every(arg => typeof arg === 'string'));
    assert.notEqual(options.shell, true);
  }

  const spawned = [];
  const fakeSpawn = (file, args, options) => {
    spawned.push({file, args, options});
    const child = new EventEmitter();
    queueMicrotask(() => child.emit('close', 0, null));
    return child;
  };
  const run = createRunner(fakeSpawn);
  assert.deepEqual(await run('/fake/bin/codex', ADD_CODEX, {}), {code: 0, signal: null, output: ''});
  await run('/fake/bin/claude', ['mcp', 'get', 'web-is-wild'], {capture: true, timeoutMs: 5});
  assert.deepEqual(spawned.map(call => call.options), [
    {shell: false, windowsHide: true, stdio: 'inherit'},
    {shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], timeout: 5},
  ]);
  assert.ok(spawned.every(call => Array.isArray(call.args)));
});

test('the runner reports output, exit codes and start failures', async () => {
  const run = createRunner();
  const node = process.execPath;
  const printed = await run(node, ['-e', 'console.log("out"); console.error("err"); process.exit(3)'], {capture: true});
  assert.equal(printed.code, 3);
  assert.match(printed.output, /out/);
  assert.match(printed.output, /err/);
  const missing = await run('/nonexistent/webiswild-test-binary', [], {capture: true});
  assert.equal(missing.code, null);
  assert.equal(missing.error.code, 'ENOENT');
});

test('colour follows the terminal and NO_COLOR', async () => {
  const coloured = await harness({argv: ['--print'], env: {NO_COLOR: ''}}).run();
  assert.match(coloured.out, /\x1b\[1m/);
  const plain = await harness({argv: ['--print'], env: {NO_COLOR: '1'}}).run();
  assert.doesNotMatch(plain.out, /\x1b\[/);
  const piped = await harness({interactive: false, env: {NO_COLOR: ''}}).run();
  assert.doesNotMatch(piped.out, /\x1b\[/);
});

test('the code keeps its promises: no shell, no network, no file writes', () => {
  const source = read('lib/webiswild.mjs') + read('bin/webiswild.mjs');
  const imports = [...source.matchAll(/^import .* from '([^']+)';$/gm)].map(match => match[1]);
  assert.deepEqual([...new Set(imports)].sort(), [
    '../lib/webiswild.mjs', 'node:child_process', 'node:fs', 'node:module', 'node:path', 'node:readline',
  ]);
  assert.doesNotMatch(source, /shell:\s*true/);
  assert.doesNotMatch(source, /\b(exec|execSync|execFile|execFileSync|spawnSync)\b/);
  assert.doesNotMatch(source, /\b(fetch|http|https|net|dgram|tls)\s*[.(]/);
  assert.doesNotMatch(source, /\b(writeFile|appendFile|unlink|rmSync|rm|mkdir|rename|copyFile)\w*\s*\(/);
  assert.match(source, /import \{accessSync, constants, statSync\} from 'node:fs';/);
});

test('package.json is a small installer without dependencies or install scripts', () => {
  const pkg = JSON.parse(read('package.json'));
  const server = JSON.parse(read('server.json'));
  assert.equal(pkg.name, 'webiswild');
  assert.equal(pkg.version, VERSION);
  assert.equal(pkg.type, 'module');
  assert.deepEqual(pkg.bin, {webiswild: 'bin/webiswild.mjs'});
  assert.deepEqual(pkg.files, ['bin/', 'lib/']);
  assert.equal(pkg.mcpName, server.name);
  assert.equal(pkg.homepage, SERVER.url);
  assert.ok(server.remotes.some(remote => remote.url === SERVER.url));
  assert.equal(server.packages, undefined);
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.equal(pkg[field], undefined, field);
  }
  for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish']) {
    assert.equal(pkg.scripts?.[hook], undefined, hook);
  }
  assert.match(read('bin/webiswild.mjs'), /^#!\/usr\/bin\/env node\n/);
});

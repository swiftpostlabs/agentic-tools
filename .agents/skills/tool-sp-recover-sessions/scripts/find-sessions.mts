#!/usr/bin/env node
/**
 * List recent Claude Code sessions on this machine with the name each one should have.
 *
 * Scans every Claude Code profile in the home folder (~/.claude for the default one, and each
 * ~/.claude-<name> with a projects/ folder; a symlinked profile counts once). For each profile it
 * reads the transcripts under <profile>/projects and that profile's `claude agents --json --all`,
 * then prints one row per transcript: the profile, the proper name (the last name the user set),
 * the name shown now, whether a live process runs it, its claude.ai session id when live (from
 * <profile>/sessions), how a live one runs (its mode, from the process list), and the command
 * that resumes it under the same profile (`claude` for the default, `claude-<name>` for the
 * others). Rows sharing a profile, proper name and folder are marked so only one copy is kept.
 * The table ends with the running Remote Control hosts (`claude rc`) and how many sessions each
 * has spawned: a host with none is stuck on a prompt, or its first session ended or failed.
 *
 * Read-only: this script never resumes, renames, or deletes anything.
 *
 *     node find-sessions.mts [--days N] [--all] [--json] [--profile NAME | --projects DIR] [--agents-json FILE]
 *
 * Unnamed transcripts with no live process and no prompt (the empty session each Remote Control
 * host opens) are hidden unless --all. A session named only on claude.ai has no name here, so
 * one with a prompt is listed.
 *
 * Exit status: 0 on success, 2 on a usage or environment error, including when
 * `claude agents` can't be read for a profile, since every session would then look dead.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

type Agent = {
  pid?: number;
  id?: string;
  sessionId?: string;
  name?: string;
  cwd?: string;
  state?: string;
};

/** A Claude Code config folder and the shell command that runs Claude Code on it. */
export type Profile = {
  /** Profile names that resolve to this folder, default first (e.g. `default/alt`). */
  label: string;
  dir: string;
  /** `claude` for ~/.claude, `claude-<name>` otherwise: the user's alias for that profile. */
  command: string;
};

type Row = {
  profile: string;
  sessionId: string;
  shortId: string;
  cwd: string;
  properName: string;
  nameSource: 'custom-title' | 'ai-title' | 'agent-name' | 'none';
  shownName: string;
  state: string;
  lastReply: string;
  lastActivity: string;
  mtimeMs: number;
  live: boolean;
  mode: Mode;
  remoteId: string;
  copy: 'keep' | 'older-copy';
  resume: string;
  /** Whether anyone ever sent it a prompt; an empty session has none. */
  prompted: boolean;
};

type Records = Record<string, unknown>[];

/** A running process: its id, its parent's id, and its command line. */
export type Proc = { pid: number; ppid: number; cmd: string };

/**
 * How a live session runs: `bg` under a background host (`--bg`, forced into a worktree), `rc`
 * spawned by a Remote Control host, `remote-control` a resumed session with --remote-control,
 * `desktop` inside the Claude desktop app, `terminal` anything else. Empty when unknown.
 */
export type Mode = 'bg' | 'rc' | 'remote-control' | 'desktop' | 'terminal' | '';

/** A running `claude rc` host, the sessions it has spawned, and its --spawn mode. */
export type Host = {
  pid: number;
  name: string;
  spawn: string;
  sessions: number;
};

const usage = `Usage: node find-sessions.mts [--days N] [--all] [--json] [--profile NAME | --projects DIR] [--agents-json FILE]

  --days N            Only transcripts modified in the last N days (default 3).
  --all               Also list unnamed transcripts with no live process and no prompt.
  --json              Print rows as JSON instead of a table.
  --profile NAME      Only this profile (\`default\` is ~/.claude). Default: every profile.
  --projects DIR      Only this transcript root; its parent folder is the profile.
  --agents-json FILE  Read agents from FILE instead of running \`claude agents --json --all\`
                      (needs --profile or --projects).
  -h, --help          Show this help.`;

const findString = (records: Records, key: string, last: boolean): string => {
  const ordered = last ? [...records].reverse() : records;
  for (const record of ordered) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }
  return '';
};

const lastAssistantText = (records: Records): string => {
  for (const record of [...records].reverse()) {
    if (record.type !== 'assistant') {
      continue;
    }
    const content = (record.message as { content?: unknown } | undefined)
      ?.content;
    if (!Array.isArray(content)) {
      continue;
    }
    for (const part of content as { type?: string; text?: string }[]) {
      if (part.type === 'text' && typeof part.text === 'string') {
        const text = part.text.trim().replace(/\s+/g, ' ');
        if (text !== '') {
          return text.slice(0, 160);
        }
      }
    }
  }
  return '';
};

/** True when a user record holds typed text, not only tool results. */
const hasPrompt = (records: Records): boolean =>
  records.some((record) => {
    if (record.type !== 'user') {
      return false;
    }
    const content = (record.message as { content?: unknown } | undefined)
      ?.content;
    if (typeof content === 'string') {
      return content.trim() !== '';
    }
    return (
      Array.isArray(content) &&
      content.some(
        (block) => (block as { type?: unknown } | null)?.type === 'text',
      )
    );
  });

/** Rows left out of the table unless --all: dead, unnamed, and never prompted. */
export const isHidden = (row: Row, all: boolean): boolean =>
  !all && !row.live && row.nameSource === 'none' && !row.prompted;

const readTranscript = (file: string): Records => {
  const records: Records = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') {
      continue;
    }
    try {
      const parsed: unknown = JSON.parse(line);
      if (parsed !== null && typeof parsed === 'object') {
        records.push(parsed as Record<string, unknown>);
      }
    } catch {
      // A partially written last line is normal while a session runs.
    }
  }
  return records;
};

const defaultDir = (): string => path.join(os.homedir(), '.claude');

// Folder name to profile name: .claude is `default`, .claude-<name> is <name>.
const profileName = (dir: string): string => {
  const base = path.basename(dir);
  return base === '.claude' ? 'default' : base.replace(/^\.claude-/, '');
};

const profileFor = (dir: string, label = profileName(dir)): Profile => {
  const name = profileName(dir);
  return {
    label,
    dir,
    command: name === 'default' ? 'claude' : `claude-${name}`,
  };
};

/** Every ~/.claude and ~/.claude-<name> folder holding projects/, one entry per real folder. */
export const findProfiles = (home: string = os.homedir()): Profile[] => {
  const byRealDir = new Map<string, string[]>();
  for (const entry of fs.readdirSync(home).sort()) {
    if (!/^\.claude(-[\w.-]+)?$/.test(entry)) {
      continue;
    }
    const dir = path.join(home, entry);
    try {
      if (!fs.statSync(path.join(dir, 'projects')).isDirectory()) {
        continue;
      }
      const real = fs.realpathSync(dir);
      byRealDir.set(real, [...(byRealDir.get(real) ?? []), dir]);
    } catch {
      // No projects/ folder: never used, or not a profile.
    }
  }
  return [...byRealDir.entries()].map(([real, dirs]) => {
    // Name it after the real folder; aliases (a symlinked profile) follow in the label.
    const own =
      dirs.find(
        (d) => fs.realpathSync(d) === real && !fs.lstatSync(d).isSymbolicLink(),
      ) ?? dirs[0];
    const names = [own, ...dirs.filter((d) => d !== own)].map(profileName);
    return profileFor(own, names.join('/'));
  });
};

const loadAgents = (
  agentsJson: string | undefined,
  profile: Profile,
): Agent[] | undefined => {
  // Point `claude` at the profile; the default profile needs the variable unset, not set.
  const env = { ...process.env };
  if (profileName(profile.dir) === 'default') {
    delete env.CLAUDE_CONFIG_DIR;
  } else {
    env.CLAUDE_CONFIG_DIR = profile.dir;
  }
  const raw =
    agentsJson !== undefined ?
      fs.readFileSync(agentsJson, 'utf8')
    : spawnSync('claude', ['agents', '--json', '--all'], {
        encoding: 'utf8',
        env,
      }).stdout;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Agent[]) : undefined;
  } catch {
    return undefined;
  }
};

// Each running session writes ~/.claude/sessions/<pid>.json with its claude.ai id.
const loadRemoteIds = (sessionsDir: string): Map<string, string> => {
  const ids = new Map<string, string>();
  if (!fs.existsSync(sessionsDir)) {
    return ids;
  }
  for (const entry of fs.readdirSync(sessionsDir)) {
    if (!entry.endsWith('.json')) {
      continue;
    }
    try {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(sessionsDir, entry), 'utf8'),
      ) as { sessionId?: unknown; bridgeSessionId?: unknown };
      if (
        typeof parsed.sessionId === 'string' &&
        typeof parsed.bridgeSessionId === 'string'
      ) {
        ids.set(parsed.sessionId, parsed.bridgeSessionId);
      }
    } catch {
      // A registry file can be mid-write; skip it.
    }
  }
  return ids;
};

/** Every process with its parent and command line, or [] when they can't be listed. */
const listProcesses = (): Proc[] => {
  if (process.platform === 'win32') {
    const out = spawnSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        'Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress',
      ],
      { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
    ).stdout;
    try {
      const parsed: unknown = JSON.parse(out);
      const list = (Array.isArray(parsed) ? parsed : [parsed]) as {
        ProcessId: number;
        ParentProcessId: number;
        CommandLine: string | null;
      }[];
      return list.map((p) => ({
        pid: p.ProcessId,
        ppid: p.ParentProcessId,
        cmd: p.CommandLine ?? '',
      }));
    } catch {
      return [];
    }
  }
  const out = spawnSync('ps', ['-axww', '-o', 'pid=,ppid=,args='], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  }).stdout;
  return (out ?? '').split('\n').flatMap((line) => {
    const match = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line);
    return match === null ?
        []
      : [{ pid: Number(match[1]), ppid: Number(match[2]), cmd: match[3] }];
  });
};

// `claude rc` or `claude remote-control` as a subcommand, not the --remote-control flag.
const RC_HOST =
  /(?:^|[\\/"\s])claude(?:\.exe)?"?\s+(?:rc|remote-control)(?:\s|$)/i;

// ps on Linux and macOS drops the quotes, so an unquoted value runs up to the next flag.
const flagValue = (cmd: string, flag: string): string => {
  const match = new RegExp(
    `${flag}(?:=|\\s+)(?:"([^"]*)"|'([^']*)'|(.+?)(?=\\s+--|$))`,
  ).exec(cmd);
  return match === null ? '' : (match[1] ?? match[2] ?? match[3] ?? '');
};

/** How the session in process `pid` runs, judged from its and its parent's command lines. */
export const sessionMode = (pid: number | undefined, procs: Proc[]): Mode => {
  const self = procs.find((p) => p.pid === pid);
  if (self === undefined) {
    return '';
  }
  const parent = procs.find((p) => p.pid === self.ppid)?.cmd ?? '';
  if (parent.includes('--bg-pty-host')) {
    return 'bg';
  }
  if (self.cmd.includes('--sdk-url') && RC_HOST.test(parent)) {
    return 'rc';
  }
  if (self.cmd.includes('--permission-prompt-tool')) {
    return 'desktop';
  }
  return self.cmd.includes('--remote-control') ? 'remote-control' : 'terminal';
};

/** The running Remote Control hosts, each with the number of sessions it has spawned. */
export const findHosts = (procs: Proc[]): Host[] =>
  procs
    .filter((p) => RC_HOST.test(p.cmd))
    .map((p) => ({
      pid: p.pid,
      name:
        flagValue(p.cmd, '--name') ||
        flagValue(p.cmd, '--remote-control-session-name-prefix'),
      spawn: flagValue(p.cmd, '--spawn'),
      sessions: procs.filter(
        (c) => c.ppid === p.pid && c.cmd.includes('--sdk-url'),
      ).length,
    }));

const shellQuote = (value: string): string =>
  `'${value.replace(/'/g, `'\\''`)}'`;

// A session started in WSL records /mnt/c/... as its cwd. Once its transcript sits in a
// Windows project folder (named C--...), --resume only finds it from the Windows path.
export const resumeCwd = (cwd: string, projectName: string): string => {
  const wsl = /^\/mnt\/([a-z])(\/.*)?$/i.exec(cwd);
  if (wsl === null || !/^[A-Za-z]--/.test(projectName)) {
    return cwd;
  }
  return `${wsl[1].toUpperCase()}:${(wsl[2] ?? '/').replace(/\//g, '\\')}`;
};

const localTime = (ms: number): string =>
  new Date(ms - new Date(ms).getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16)
    .replace('T', ' ');

export const buildRows = (
  projectsDir: string,
  days: number,
  agents: Agent[],
  profile: Profile = profileFor(defaultDir()),
): Row[] => {
  const cutoff = Date.now() - days * 86_400_000;
  const rows: Row[] = [];
  for (const project of fs.readdirSync(projectsDir, { withFileTypes: true })) {
    if (!project.isDirectory()) {
      continue;
    }
    const dir = path.join(projectsDir, project.name);
    for (const entry of fs.readdirSync(dir)) {
      if (!entry.endsWith('.jsonl')) {
        continue;
      }
      const file = path.join(dir, entry);
      const mtimeMs = fs.statSync(file).mtimeMs;
      if (mtimeMs < cutoff) {
        continue;
      }
      const records = readTranscript(file);
      const sessionId = entry.slice(0, -'.jsonl'.length);
      const liveAgent = agents.find(
        (a) => a.sessionId === sessionId && a.pid !== undefined,
      );
      const agent = liveAgent ?? agents.find((a) => a.sessionId === sessionId);
      const customTitle = findString(records, 'customTitle', true);
      const aiTitle = findString(records, 'aiTitle', true);
      const agentName = findString(records, 'agentName', true);
      // The first cwd is where the session started; --resume looks the transcript up from there.
      const cwd = resumeCwd(
        findString(records, 'cwd', false) || (agent?.cwd ?? ''),
        project.name,
      );
      const [properName, nameSource] =
        customTitle !== '' ? [customTitle, 'custom-title' as const]
        : aiTitle !== '' ? [aiTitle, 'ai-title' as const]
        : agentName !== '' ? [agentName, 'agent-name' as const]
        : ['', 'none' as const];
      rows.push({
        profile: profile.label,
        sessionId,
        shortId: sessionId.slice(0, 8),
        cwd,
        properName,
        nameSource,
        shownName: agent?.name ?? agentName,
        state: liveAgent?.state ?? '',
        lastReply: lastAssistantText(records),
        lastActivity: localTime(mtimeMs),
        mtimeMs,
        live: liveAgent !== undefined,
        mode: '',
        remoteId: '',
        copy: 'keep',
        resume:
          cwd === '' ? ''
            // No --bg: background sessions are forced into a git worktree, and a resumed
            // session usually has to edit the main folder.
          : (
            `cd ${shellQuote(cwd)} && ${profile.command} --resume ${shellQuote(sessionId)} --remote-control` +
            (properName !== '' ? ` ${shellQuote(properName)}` : '')
          ),
        prompted: hasPrompt(records),
      });
    }
  }
  rows.sort((a, b) => b.mtimeMs - a.mtimeMs);
  // Copies share a user-set name and folder. A live copy wins over a newer dead one; otherwise
  // the newest transcript wins.
  const seen = new Set<string>();
  for (const row of [
    ...rows.filter((r) => r.live),
    ...rows.filter((r) => !r.live),
  ]) {
    if (row.nameSource !== 'custom-title') {
      continue;
    }
    const key = `${row.profile}\n${row.cwd}\n${row.properName}`;
    if (seen.has(key)) {
      row.copy = 'older-copy';
    }
    seen.add(key);
  }
  return rows;
};

const cell = (value: string): string =>
  value === '' ? '—' : value.replace(/\|/g, '\\|');

const printTable = (rows: Row[], hosts: Host[]): void => {
  const lines = [
    '| Profile | Short id | Proper name | Source | Shown now | Live | Mode | State | Copy | claude.ai id | Last activity (local) | Folder |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) =>
      [
        r.profile,
        r.shortId,
        cell(r.properName),
        r.nameSource,
        cell(r.shownName),
        r.live ? 'yes' : 'no',
        cell(r.mode),
        cell(r.state),
        r.copy,
        cell(r.remoteId),
        r.lastActivity,
        cell(path.basename(r.cwd)),
      ].join(' | '),
    ),
  ];
  process.stdout.write(
    `${lines.map((l, i) => (i < 2 ? l : `| ${l} |`)).join('\n')}\n`,
  );
  if (hosts.length === 0) {
    return;
  }
  const hostLines = [
    '| Remote Control host | Pid | Spawn | Sessions |',
    '| --- | --- | --- | --- |',
    ...hosts.map(
      (h) =>
        `| ${cell(h.name)} | ${h.pid} | ${cell(h.spawn)} | ${h.sessions === 0 ? '0 (none)' : h.sessions} |`,
    ),
  ];
  process.stdout.write(`\n${hostLines.join('\n')}\n`);
};

const main = (argv: string[]): number => {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        days: { type: 'string', default: '3' },
        all: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        profile: { type: 'string' },
        projects: { type: 'string' },
        'agents-json': { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }));
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n${usage}\n`);
    return 2;
  }
  if (values.help) {
    process.stdout.write(`${usage}\n`);
    return 0;
  }
  const days = Number(values.days);
  if (!Number.isFinite(days) || days <= 0) {
    process.stderr.write(`--days must be a positive number\n${usage}\n`);
    return 2;
  }
  if (values.profile !== undefined && values.projects !== undefined) {
    process.stderr.write(`use --profile or --projects, not both\n${usage}\n`);
    return 2;
  }
  let profiles: Profile[];
  if (values.projects !== undefined) {
    if (!fs.existsSync(values.projects)) {
      process.stderr.write(`no transcript folder at ${values.projects}\n`);
      return 2;
    }
    profiles = [profileFor(path.dirname(path.resolve(values.projects)))];
  } else {
    const all = findProfiles();
    profiles =
      values.profile === undefined ?
        all
      : all.filter((p) =>
          p.label.split('/').includes(values.profile as string),
        );
    if (profiles.length === 0) {
      process.stderr.write(
        values.profile === undefined ?
          `no Claude Code profile with a projects folder in ${os.homedir()}\n`
        : `no profile named ${values.profile}; found: ${all.map((p) => p.label).join(', ')}\n`,
      );
      return 2;
    }
  }
  if (values['agents-json'] !== undefined && profiles.length > 1) {
    process.stderr.write(
      `--agents-json needs --profile or --projects\n${usage}\n`,
    );
    return 2;
  }
  const procs = listProcesses();
  const rows: Row[] = [];
  for (const profile of profiles) {
    const agents = loadAgents(values['agents-json'], profile);
    if (agents === undefined) {
      process.stderr.write(
        `could not read \`claude agents --json --all\` for profile ${profile.label}, so live sessions are unknown\n`,
      );
      return 2;
    }
    const projectsDir = values.projects ?? path.join(profile.dir, 'projects');
    const remoteIds = loadRemoteIds(
      path.join(path.dirname(projectsDir), 'sessions'),
    );
    for (const row of buildRows(projectsDir, days, agents, profile)) {
      if (isHidden(row, values.all)) {
        continue;
      }
      if (row.live) {
        row.remoteId = remoteIds.get(row.sessionId) ?? '';
        row.mode = sessionMode(
          agents.find(
            (a) => a.sessionId === row.sessionId && a.pid !== undefined,
          )?.pid,
          procs,
        );
      }
      rows.push(row);
    }
  }
  rows.sort((a, b) => b.mtimeMs - a.mtimeMs);
  if (values.json) {
    process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
  } else {
    printTable(rows, findHosts(procs));
  }
  return 0;
};

// Real paths on both sides: launched through a symlink or junction, Node keeps the link path in
// argv[1] but resolves import.meta.filename.
const isEntryPoint = (): boolean => {
  const entry = process.argv[1];
  if (entry === undefined) {
    return false;
  }
  try {
    return fs.realpathSync(entry) === fs.realpathSync(import.meta.filename);
  } catch {
    return false;
  }
};

if (isEntryPoint()) {
  process.exitCode = main(process.argv.slice(2));
}

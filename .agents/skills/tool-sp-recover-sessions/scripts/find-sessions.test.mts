import { afterEach, describe, expect, test } from '@jest/globals';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  buildRows,
  isHidden,
  findHosts,
  findProfiles,
  resumeCwd,
  sessionMode,
  type Proc,
} from './find-sessions.mts';

const writeTranscript = (
  root: string,
  id: string,
  lines: object[],
  ageMs: number,
): void => {
  const dir = path.join(root, '-home-me-my-project');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${id}.jsonl`);
  fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n'));
  const time = new Date(Date.now() - ageMs);
  fs.utimesSync(file, time, time);
};

const created: string[] = [];

afterEach(() => {
  for (const directory of created.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('buildRows', () => {
  test('restores the user-set name and keeps only the live copy', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'find-sessions-'));
    created.push(root);
    const named = [
      { cwd: '/home/me/my-project' },
      { type: 'custom-title', customTitle: 'my: task' },
      { type: 'ai-title', aiTitle: 'auto name' },
    ];
    writeTranscript(root, 'aaaaaaaa-old', named, 1_000);
    writeTranscript(root, 'bbbbbbbb-live', named, 60_000);
    const rows = buildRows(root, 1, [
      { pid: 1, id: 'bbbbbbbb', sessionId: 'bbbbbbbb-live', name: 'auto name' },
    ]);
    const live = rows.find((r) => r.sessionId === 'bbbbbbbb-live');
    const old = rows.find((r) => r.sessionId === 'aaaaaaaa-old');
    expect(live).toMatchObject({
      properName: 'my: task',
      shownName: 'auto name',
      live: true,
      copy: 'keep',
    });
    expect(old).toMatchObject({ live: false, copy: 'older-copy' });
    expect(old?.resume).toContain("cd '/home/me/my-project'");
    expect(old?.resume).toContain(
      "--resume 'aaaaaaaa-old' --remote-control 'my: task'",
    );
    expect(old?.resume).not.toContain('--bg');
  });

  test('resumes under the profile the transcript belongs to', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'find-sessions-'));
    created.push(root);
    writeTranscript(
      root,
      'cccccccc-x',
      [{ cwd: '/home/me/my-project' }, { customTitle: 'x' }],
      1_000,
    );
    const [row] = buildRows(root, 1, [], {
      label: 'work',
      dir: '/home/me/.claude-work',
      command: 'claude-work',
    });
    expect(row?.profile).toBe('work');
    expect(row?.resume).toContain('&& claude-work --resume ');
  });
});

describe('resumeCwd', () => {
  test('maps a WSL folder to its Windows path when the transcript is in a Windows project', () => {
    expect(resumeCwd('/mnt/c/Users/me/proj', 'C--Users-me-proj')).toBe(
      'C:\\Users\\me\\proj',
    );
    expect(resumeCwd('/mnt/d', 'D--')).toBe('D:\\');
  });

  test('keeps the folder when the transcript is still in a Linux project', () => {
    expect(resumeCwd('/mnt/c/Users/me/proj', '-mnt-c-Users-me-proj')).toBe(
      '/mnt/c/Users/me/proj',
    );
    expect(resumeCwd('C:\\Users\\me\\proj', 'C--Users-me-proj')).toBe(
      'C:\\Users\\me\\proj',
    );
  });
});

describe('isHidden', () => {
  test('hides only dead, unnamed sessions that were never prompted', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'find-sessions-'));
    created.push(root);
    const cwd = { cwd: '/home/me/my-project' };
    writeTranscript(root, 'dddddddd-empty', [cwd], 1_000);
    writeTranscript(
      root,
      'eeeeeeee-used',
      [cwd, { type: 'user', message: { content: 'fix the build' } }],
      1_000,
    );
    writeTranscript(
      root,
      'ffffffff-tools',
      [cwd, { type: 'user', message: { content: [{ type: 'tool_result' }] } }],
      1_000,
    );
    const rows = buildRows(root, 1, []);
    const hidden = (id: string): boolean | undefined => {
      const row = rows.find((r) => r.sessionId === id);
      return row === undefined ? undefined : isHidden(row, false);
    };
    expect(hidden('dddddddd-empty')).toBe(true);
    expect(hidden('eeeeeeee-used')).toBe(false);
    expect(hidden('ffffffff-tools')).toBe(true);
    const empty = rows.find((r) => r.sessionId === 'dddddddd-empty');
    expect(empty && isHidden(empty, true)).toBe(false);
  });
});

describe('findProfiles', () => {
  test('finds each profile with a projects folder once, naming symlinks as aliases', () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'find-profiles-'));
    created.push(home);
    fs.mkdirSync(path.join(home, '.claude', 'projects'), { recursive: true });
    fs.mkdirSync(path.join(home, '.claude-work', 'projects'), {
      recursive: true,
    });
    fs.mkdirSync(path.join(home, '.claude-unused'));
    // A junction needs no admin rights on Windows; elsewhere the type is ignored.
    fs.symlinkSync(
      path.join(home, '.claude'),
      path.join(home, '.claude-alt'),
      'junction',
    );
    fs.writeFileSync(path.join(home, '.claude.json'), '{}');
    expect(findProfiles(home)).toEqual([
      {
        label: 'default/alt',
        dir: path.join(home, '.claude'),
        command: 'claude',
      },
      {
        label: 'work',
        dir: path.join(home, '.claude-work'),
        command: 'claude-work',
      },
    ]);
  });
});

describe('sessionMode and findHosts', () => {
  const exe = '"C:\\Users\\me\\.local\\bin\\claude.exe"';
  const procs: Proc[] = [
    {
      pid: 10,
      ppid: 1,
      cmd: `${exe} rc --spawn=same-dir --name notes[work/desktop]`,
    },
    {
      pid: 11,
      ppid: 10,
      cmd: `${exe} --print --sdk-url https://x --session-id cse_1`,
    },
    { pid: 20, ppid: 1, cmd: `${exe} rc --name "stuck[work/desktop]"` },
    {
      pid: 30,
      ppid: 1,
      cmd: `${exe} --bg-pty-host \\\\.\\pipe\\p 200 50 -- ${exe} --resume abc --remote-control`,
    },
    { pid: 31, ppid: 30, cmd: `${exe} --resume abc --remote-control` },
    {
      pid: 40,
      ppid: 1,
      cmd: `${exe} --resume def --remote-control 'my: task'`,
    },
    {
      pid: 50,
      ppid: 1,
      cmd: 'claude --output-format stream-json --permission-prompt-tool=stdio',
    },
    { pid: 60, ppid: 1, cmd: 'claude' },
    { pid: 70, ppid: 1, cmd: 'claude rc --name tools[work/laptop]: rc host' },
    {
      pid: 80,
      ppid: 1,
      cmd: 'claude rc --spawn same-dir --remote-control-session-name-prefix docs[home/laptop]',
    },
  ];

  test('tells background, Remote Control, desktop and terminal sessions apart', () => {
    expect(sessionMode(11, procs)).toBe('rc');
    expect(sessionMode(31, procs)).toBe('bg');
    expect(sessionMode(40, procs)).toBe('remote-control');
    expect(sessionMode(50, procs)).toBe('desktop');
    expect(sessionMode(60, procs)).toBe('terminal');
    expect(sessionMode(99, procs)).toBe('');
  });

  test('lists Remote Control hosts and counts their sessions, ignoring the --remote-control flag', () => {
    expect(findHosts(procs)).toEqual([
      { pid: 10, name: 'notes[work/desktop]', spawn: 'same-dir', sessions: 1 },
      { pid: 20, name: 'stuck[work/desktop]', spawn: '', sessions: 0 },
      { pid: 70, name: 'tools[work/laptop]: rc host', spawn: '', sessions: 0 },
      { pid: 80, name: 'docs[home/laptop]', spawn: 'same-dir', sessions: 0 },
    ]);
  });
});

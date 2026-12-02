import { afterEach, describe, expect, test } from '@jest/globals';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { buildRows, findProfiles } from './find-sessions.mts';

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

describe('findProfiles', () => {
  test('finds each profile with a projects folder once, naming symlinks as aliases', () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'find-profiles-'));
    created.push(home);
    fs.mkdirSync(path.join(home, '.claude', 'projects'), { recursive: true });
    fs.mkdirSync(path.join(home, '.claude-work', 'projects'), {
      recursive: true,
    });
    fs.mkdirSync(path.join(home, '.claude-unused'));
    fs.symlinkSync(path.join(home, '.claude'), path.join(home, '.claude-alt'));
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

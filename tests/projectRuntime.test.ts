import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../src/data/projects';
import {
  calculateProjectRuntimeFrames,
  formatFramesToDuration,
  getProjectRuntimeLabel,
  parseTimecodeToFrames,
} from '../src/utils/projectRuntime';

test('parseTimecodeToFrames converts 24fps SMPTE timecodes accurately', () => {
  assert.equal(parseTimecodeToFrames('00:00:00:00'), 0);
  assert.equal(parseTimecodeToFrames('00:00:01:12'), 36);
  assert.equal(parseTimecodeToFrames('00:01:14:08'), (74 * 24) + 8);
  assert.equal(parseTimecodeToFrames('invalid'), 0);
});

test('formatFramesToDuration formats MM:SS:FF and HH:MM:SS:FF cleanly', () => {
  assert.equal(formatFramesToDuration((74 * 24) + 8), '01:14:08');
  assert.equal(formatFramesToDuration((3661 * 24) + 5), '01:01:01:05');
  assert.equal(formatFramesToDuration(-10), '00:00:00');
});

test('calculated project runtimes from PROJECTS sum cleanly to the final reel timecode', () => {
  const expected = [
    '01:26:12',
    '01:21:18',
    '01:31:12',
    '01:34:10',
    '01:28:16',
    '01:29:12',
    '01:22:18',
    '01:34:18',
  ];
  const actual = PROJECTS.map((_, idx) => getProjectRuntimeLabel(PROJECTS, idx));
  assert.deepEqual(actual, expected);

  const sumFrames = PROJECTS.reduce(
    (acc, _, idx) => acc + calculateProjectRuntimeFrames(PROJECTS, idx),
    0,
  );
  assert.equal(sumFrames, parseTimecodeToFrames(PROJECTS[PROJECTS.length - 1].timecode));
});

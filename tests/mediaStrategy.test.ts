import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVideoPlaybackPolicy } from '../src/utils/mediaStrategy';

test('deferred videos never mount or play while cinema intro is active', () => {
  const result = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: true,
    mode: 'viewport',
    isActive: true,
    isVisible: true,
    prefersReducedMotion: false,
    isPageVisible: true,
  });

  assert.equal(result.shouldMountVideo, false);
  assert.equal(result.shouldPlayVideo, false);
  assert.equal(result.preload, 'none');
});

test('ondemand filmstrip cards mount video only when hovered/active and not reduced-motion', () => {
  const idle = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: false,
    mode: 'ondemand',
    isActive: false,
    isVisible: true,
    prefersReducedMotion: false,
    isPageVisible: true,
  });
  assert.equal(idle.shouldMountVideo, false);
  assert.equal(idle.shouldPlayVideo, false);

  const hovered = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: false,
    mode: 'ondemand',
    isActive: true,
    isVisible: true,
    prefersReducedMotion: false,
    isPageVisible: true,
  });
  assert.equal(hovered.shouldMountVideo, true);
  assert.equal(hovered.shouldPlayVideo, true);
  assert.equal(hovered.preload, 'auto');
});

test('viewport cards use metadata preload and pause automatically when tab is hidden', () => {
  const visible = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: false,
    mode: 'viewport',
    isActive: false,
    isVisible: true,
    prefersReducedMotion: false,
    isPageVisible: true,
  });
  assert.equal(visible.shouldMountVideo, true);
  assert.equal(visible.shouldPlayVideo, true);
  assert.equal(visible.preload, 'metadata');

  const hiddenTab = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: false,
    mode: 'viewport',
    isActive: false,
    isVisible: true,
    prefersReducedMotion: false,
    isPageVisible: false,
  });
  assert.equal(hiddenTab.shouldMountVideo, true);
  assert.equal(hiddenTab.shouldPlayVideo, false);
});

test('reduced-motion preference prevents autoplay across all modes', () => {
  const eager = resolveVideoPlaybackPolicy({
    hasVideo: true,
    mediaFailed: false,
    deferred: false,
    mode: 'eager',
    isActive: true,
    isVisible: true,
    prefersReducedMotion: true,
    isPageVisible: true,
  });
  assert.equal(eager.shouldMountVideo, true);
  assert.equal(eager.shouldPlayVideo, false);
});

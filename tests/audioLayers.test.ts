import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AUDIO_LAYERS,
  resolveEffectiveAudioLayers,
  toggleAudioLayerState,
  toggleMasterAudioState,
} from '../src/utils/audioLayers';

test('resolveEffectiveAudioLayers defers ambient beds during intro and pauses when tab is hidden', () => {
  const duringIntro = resolveEffectiveAudioLayers({
    masterEnabled: true,
    layers: DEFAULT_AUDIO_LAYERS,
    introActive: true,
    isPageVisible: true,
  });
  assert.equal(duringIntro.tapeHissActive, false);
  assert.equal(duringIntro.projectorTransportActive, false);
  assert.equal(duringIntro.cinematicDroneActive, false);
  assert.equal(duringIntro.uiClicksActive, true);
  assert.equal(duringIntro.activeLayerCount, 3);

  const hiddenTab = resolveEffectiveAudioLayers({
    masterEnabled: true,
    layers: DEFAULT_AUDIO_LAYERS,
    introActive: false,
    isPageVisible: false,
  });
  assert.equal(hiddenTab.tapeHissActive, false);
  assert.equal(hiddenTab.projectorTransportActive, false);
  assert.equal(hiddenTab.cinematicDroneActive, false);
});

test('resolveEffectiveAudioLayers routes each layer independently when active', () => {
  const onlyDrone = resolveEffectiveAudioLayers({
    masterEnabled: true,
    layers: {
      tapeHiss: false,
      projectorClicks: false,
      cinematicDrone: true,
    },
    introActive: false,
    isPageVisible: true,
  });

  assert.equal(onlyDrone.tapeHissActive, false);
  assert.equal(onlyDrone.projectorTransportActive, false);
  assert.equal(onlyDrone.uiClicksActive, false);
  assert.equal(onlyDrone.cinematicDroneActive, true);
  assert.equal(onlyDrone.activeLayerCount, 1);
});

test('toggleAudioLayerState toggles layers independently and auto-mutes when last layer turns off', () => {
  let state = { masterEnabled: true, layers: { ...DEFAULT_AUDIO_LAYERS } };

  state = toggleAudioLayerState(state, 'tapeHiss');
  assert.equal(state.masterEnabled, true);
  assert.deepEqual(state.layers, {
    tapeHiss: false,
    projectorClicks: true,
    cinematicDrone: true,
  });

  state = toggleAudioLayerState(state, 'cinematicDrone');
  assert.equal(state.masterEnabled, true);
  assert.deepEqual(state.layers, {
    tapeHiss: false,
    projectorClicks: true,
    cinematicDrone: false,
  });

  // Turning off the final active layer sets masterEnabled to false
  state = toggleAudioLayerState(state, 'projectorClicks');
  assert.equal(state.masterEnabled, false);
  assert.deepEqual(state.layers, {
    tapeHiss: false,
    projectorClicks: false,
    cinematicDrone: false,
  });

  // Turning on a specific layer from muted state enables only that layer
  state = toggleAudioLayerState(state, 'cinematicDrone');
  assert.equal(state.masterEnabled, true);
  assert.deepEqual(state.layers, {
    tapeHiss: false,
    projectorClicks: false,
    cinematicDrone: true,
  });
});

test('toggleMasterAudioState preserves custom layer mix across mute/unmute and restores defaults from zero', () => {
  const custom = {
    masterEnabled: true,
    layers: {
      tapeHiss: true,
      projectorClicks: false,
      cinematicDrone: true,
    },
  };

  const muted = toggleMasterAudioState(custom);
  assert.equal(muted.masterEnabled, false);
  assert.deepEqual(muted.layers, custom.layers);

  const restored = toggleMasterAudioState(muted);
  assert.equal(restored.masterEnabled, true);
  assert.deepEqual(restored.layers, custom.layers);

  const fromEmpty = toggleMasterAudioState({
    masterEnabled: false,
    layers: {
      tapeHiss: false,
      projectorClicks: false,
      cinematicDrone: false,
    },
  });
  assert.equal(fromEmpty.masterEnabled, true);
  assert.deepEqual(fromEmpty.layers, DEFAULT_AUDIO_LAYERS);
});

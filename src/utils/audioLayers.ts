export type AudioLayerId = 'tapeHiss' | 'projectorClicks' | 'cinematicDrone';

export interface AudioLayersState {
  tapeHiss: boolean;
  projectorClicks: boolean;
  cinematicDrone: boolean;
}

export interface AudioMixerState {
  masterEnabled: boolean;
  layers: AudioLayersState;
}

export interface EffectiveAudioPolicyInput {
  masterEnabled: boolean;
  layers: AudioLayersState;
  introActive: boolean;
  isPageVisible: boolean;
}

export interface EffectiveAudioPolicy {
  tapeHissActive: boolean;
  projectorTransportActive: boolean;
  cinematicDroneActive: boolean;
  uiClicksActive: boolean;
  activeLayerCount: number;
}

export const AUDIO_LAYER_IDS: readonly AudioLayerId[] = [
  'tapeHiss',
  'projectorClicks',
  'cinematicDrone',
] as const;

export const DEFAULT_AUDIO_LAYERS: AudioLayersState = {
  tapeHiss: true,
  projectorClicks: true,
  cinematicDrone: true,
};

export function countEnabledLayers(layers: AudioLayersState): number {
  let count = 0;
  for (const id of AUDIO_LAYER_IDS) {
    if (layers[id]) count += 1;
  }
  return count;
}

export function resolveEffectiveAudioLayers({
  masterEnabled,
  layers,
  introActive,
  isPageVisible,
}: EffectiveAudioPolicyInput): EffectiveAudioPolicy {
  if (!masterEnabled) {
    return {
      tapeHissActive: false,
      projectorTransportActive: false,
      cinematicDroneActive: false,
      uiClicksActive: false,
      activeLayerCount: 0,
    };
  }

  const ambientAllowed = !introActive && isPageVisible;

  return {
    tapeHissActive: ambientAllowed && layers.tapeHiss,
    projectorTransportActive: ambientAllowed && layers.projectorClicks,
    cinematicDroneActive: ambientAllowed && layers.cinematicDrone,
    uiClicksActive: layers.projectorClicks,
    activeLayerCount: countEnabledLayers(layers),
  };
}

export function toggleAudioLayerState(
  state: AudioMixerState,
  layerId: AudioLayerId,
): AudioMixerState {
  // If master is currently muted, activating a layer unmutes master with just that layer enabled
  if (!state.masterEnabled) {
    return {
      masterEnabled: true,
      layers: {
        tapeHiss: false,
        projectorClicks: false,
        cinematicDrone: false,
        [layerId]: true,
      },
    };
  }

  const nextLayers: AudioLayersState = {
    ...state.layers,
    [layerId]: !state.layers[layerId],
  };

  return {
    masterEnabled: countEnabledLayers(nextLayers) > 0,
    layers: nextLayers,
  };
}

export function toggleMasterAudioState(state: AudioMixerState): AudioMixerState {
  if (state.masterEnabled) {
    return {
      masterEnabled: false,
      layers: state.layers,
    };
  }

  const hasSavedLayer = countEnabledLayers(state.layers) > 0;
  return {
    masterEnabled: true,
    layers: hasSavedLayer ? state.layers : { ...DEFAULT_AUDIO_LAYERS },
  };
}

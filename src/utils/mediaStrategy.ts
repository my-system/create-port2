export type VideoMountMode = 'ondemand' | 'viewport' | 'eager';

export interface VideoPlaybackPolicyInput {
  hasVideo: boolean;
  mediaFailed: boolean;
  deferred: boolean;
  mode: VideoMountMode;
  isActive: boolean;
  isVisible: boolean;
  prefersReducedMotion: boolean;
  isPageVisible: boolean;
}

export interface VideoPlaybackPolicy {
  shouldMountVideo: boolean;
  shouldPlayVideo: boolean;
  preload: 'none' | 'metadata' | 'auto';
}

/**
 * Pure media playback & mounting policy to keep simultaneous <video> decoders
 * and initial bandwidth strictly bounded across desktop and mobile devices.
 */
export function resolveVideoPlaybackPolicy(
  input: VideoPlaybackPolicyInput,
): VideoPlaybackPolicy {
  if (!input.hasVideo || input.mediaFailed || input.deferred) {
    return {
      shouldMountVideo: false,
      shouldPlayVideo: false,
      preload: 'none',
    };
  }

  let shouldMountVideo = false;
  let preload: 'none' | 'metadata' | 'auto' = 'metadata';

  if (input.mode === 'eager') {
    shouldMountVideo = true;
    preload = 'auto';
  } else if (input.mode === 'ondemand') {
    shouldMountVideo = input.isActive && !input.prefersReducedMotion;
    preload = 'auto';
  } else {
    // 'viewport': mount when visible in viewport; keep preload lightweight
    shouldMountVideo = input.isVisible;
    preload = 'metadata';
  }

  const shouldPlayVideo =
    shouldMountVideo &&
    input.isPageVisible &&
    !input.prefersReducedMotion &&
    (input.mode === 'eager' || (input.mode === 'ondemand' ? input.isActive : input.isVisible));

  return {
    shouldMountVideo,
    shouldPlayVideo,
    preload,
  };
}

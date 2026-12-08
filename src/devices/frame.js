// -----------------------------------------------------------------------------
// Device type: photo frame. One Gladys device per frame of the account, with a
// single feature: the display (awake = 1, sleeping = 0).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'frame';
export const FEATURE_DISPLAY = 'display';

/** external_ids of a frame, built from the cloud id (never from the name). */
export function frameIds(gladys, frameId) {
  return gladys.externalIds(DEVICE_TYPE, frameId);
}

export function buildFrameDevice(gladys, frame) {
  const ids = frameIds(gladys, frame.id);
  return {
    name: frame.name,
    external_id: ids.device,
    // Gladys polls once a minute at most; the user's interval is applied by
    // skipping polls (see FrameManager).
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    should_poll: true,
    features: [
      {
        name: 'Display',
        external_id: ids.feature(FEATURE_DISPLAY),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
    ],
  };
}

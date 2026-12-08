// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each one is
// declared in the manifest `scene_actions` and registered by index.js with
// `gladys.onSceneAction(key, ...)`. They resolve the declared scalar `outputs`.
// Throwing fails THIS action only. Never fire a scene event as a consequence of
// an action received here: a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Wake or put to sleep the display of a frame.
  async set_display(gladys, { fields, frames }) {
    logger.info(`Scene action set_display <- ${fields.device} ${fields.state}`);
    await frames.setAwake(gladys, fields.device, fields.state === 'awake');
    return { state: fields.state };
  },

  // Read the cloud now and report how many frames are awake.
  async refresh_frames(gladys, { frames }) {
    logger.info('Scene action refresh_frames');
    const list = await frames.refresh(gladys);
    return { frames: list.length, awake: list.filter((frame) => frame.awake).length };
  },
};

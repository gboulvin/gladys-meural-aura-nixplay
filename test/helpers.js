import { FrameManager } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ email: 'a@b.c', password: 'pw' });

/** A manager backed by a fake cloud whose frames the test controls. */
export function createFakeCloud(initial = [{ id: '1', name: 'Salon', awake: true }]) {
  const cloud = { frames: initial.map((f) => ({ ...f })), commands: [], fail: false };
  const manager = new FrameManager({
    clientFactory: () => ({
      async listFrames() {
        if (cloud.fail) throw new Error('cloud down');
        return cloud.frames.map((f) => ({ ...f }));
      },
      async setAwake(id, awake) {
        cloud.commands.push({ id, awake });
      },
    }),
  });
  manager.configure(config);
  return { cloud, manager };
}

// -----------------------------------------------------------------------------
// Frames registry: caches the frames read from the cloud, publishes their
// states, fires the scene trigger and runs the commands.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from '../config.js';
import { createMeuralClient } from '../meural.js';
import { buildFrameDevice, frameIds, FEATURE_DISPLAY } from './frame.js';

const logger = createLogger({ name: 'frames' });

// Scene trigger key, as declared in the manifest `scene_triggers`. Keys are
// forever: scenes store it.
export const DISPLAY_CHANGED_TRIGGER = 'frame_display_changed';
export const SCENE_TRIGGER_KEYS = [DISPLAY_CHANGED_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now.
const POLL_TOLERANCE_MS = 30_000;

export class FrameManager {
  constructor({ clientFactory = createMeuralClient } = {}) {
    this.clientFactory = clientFactory;
    this.client = null;
    this.frames = new Map(); // cloud id -> { id, name, awake }
    this.lastRefresh = null;
    this.lastError = null;
  }

  /** (Re)build the cloud client from the config; forgets nothing else. */
  configure(config) {
    this.client = hasCredentials(config)
      ? this.clientFactory({ email: config.email, password: config.password })
      : null;
    this.lastRefresh = null;
  }

  get connected() {
    return this.client !== null && this.lastError === null && this.lastRefresh !== null;
  }

  list() {
    return [...this.frames.values()];
  }

  /** Discovery payload; reads the cloud first so the list is fresh. */
  async buildDiscoveredDevices(gladys) {
    await this.refresh(gladys, { silent: true });
    return this.list().map((frame) => buildFrameDevice(gladys, frame));
  }

  /**
   * Read the cloud, publish every state, fire the trigger for the frames whose
   * display changed since the previous read (never on the first observation).
   */
  async refresh(gladys, { silent = false } = {}) {
    if (!this.client) {
      return [];
    }
    let frames;
    try {
      frames = await this.client.listFrames();
      this.lastError = null;
    } catch (err) {
      this.lastError = err;
      throw err;
    }
    this.lastRefresh = Date.now();
    for (const frame of frames) {
      const before = this.frames.get(frame.id);
      this.frames.set(frame.id, frame);
      if (silent) {
        continue;
      }
      await this.publish(gladys, frame);
      if (before && before.awake !== frame.awake) {
        await this.fireDisplayChanged(gladys, frame);
      }
    }
    return frames;
  }

  async publish(gladys, frame) {
    await gladys.publishState(
      frameIds(gladys, frame.id).feature(FEATURE_DISPLAY),
      frame.awake ? 1 : 0,
    );
  }

  async fireDisplayChanged(gladys, frame) {
    try {
      // `data` is flat; only the keys declared in the manifest are kept.
      await gladys.publishSceneEvent(DISPLAY_CHANGED_TRIGGER, {
        device: frameIds(gladys, frame.id).device,
        state: frame.awake ? 'awake' : 'sleeping',
        name: frame.name,
      });
    } catch (err) {
      logger.error('Scene event publication failed', err);
    }
  }

  /** Poll hook: reads at the user's interval. Resolves false when skipped. */
  async poll(gladys, config) {
    if (
      this.lastRefresh !== null &&
      Date.now() - this.lastRefresh < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await this.refresh(gladys);
    return true;
  }

  /** Cloud id of a Gladys device external_id, or undefined. */
  frameIdOf(gladys, externalId) {
    return this.list().find((frame) => frameIds(gladys, frame.id).device === externalId)?.id;
  }

  /** Wake or sleep a frame, from its device external_id. */
  async setAwake(gladys, externalId, awake) {
    const id = this.frameIdOf(gladys, externalId);
    if (id === undefined) {
      throw new Error(`Unknown frame ${externalId}`);
    }
    if (!this.client) {
      throw new Error('Credentials are missing');
    }
    await this.client.setAwake(id, awake);
    // Remember the confirmed state: the next poll then sees no "change" and
    // fires no event for a command we ran ourselves.
    const frame = { ...this.frames.get(id), awake };
    this.frames.set(id, frame);
    await this.publish(gladys, frame);
    return frame;
  }
}

/** Handler of the `test_connection` manifest action. */
export async function testConnection(config, clientFactory = createMeuralClient) {
  if (!hasCredentials(config)) {
    return {
      en: 'Fill in your Meural e-mail and password first.',
      fr: "Renseignez d'abord l'e-mail et le mot de passe Meural.",
      de: 'Geben Sie zuerst E-Mail und Passwort von Meural ein.',
      es: 'Introduzca primero el correo y la contraseña de Meural.',
    };
  }
  try {
    const frames = await clientFactory({
      email: config.email,
      password: config.password,
    }).listFrames();
    return {
      en: `Connected: ${frames.length} frame(s) found.`,
      fr: `Connecté : ${frames.length} cadre(s) trouvé(s).`,
      de: `Verbunden: ${frames.length} Rahmen gefunden.`,
      es: `Conectado: ${frames.length} marco(s) encontrado(s).`,
    };
  } catch (err) {
    logger.warn(`Connection test failed: ${err.message}`);
    return {
      en: 'Connection failed: check the e-mail and password.',
      fr: 'Échec de connexion : vérifiez l’e-mail et le mot de passe.',
      de: 'Verbindung fehlgeschlagen: E-Mail und Passwort prüfen.',
      es: 'Fallo de conexión: compruebe el correo y la contraseña.',
    };
  }
}

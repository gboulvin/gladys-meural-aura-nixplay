// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The handlers
// are registered BEFORE connect(); the frame logic lives in src/devices/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig, hasCredentials } from './src/config.js';
import { FrameManager, testConnection } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const frames = new FrameManager();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

const publishDevices = async () =>
  gladys.publishDiscoveredDevices(await frames.buildDiscoveredDevices(gladys));

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered frames');
  await publishDevices();
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  // Throwing sends a success:false acknowledgement to Gladys.
  await frames.setAwake(gladys, device.external_id, value === 1);
});

// Gladys polls once a minute; the manager applies the user's interval.
gladys.onPoll(async () => {
  if (!(await frames.poll(gladys, config))) {
    logger.debug('onPoll skipped (not due)');
  }
});

// Manifest action: the "Test the connection" button of the Configuration.
gladys.onAction('test_connection', () => testConnection(config));

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, config, frames }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, config, frames }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config, frames }),
    );
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  frames.configure(config);
  await initialize();
});

// Read the cloud, publish the frames and report the application status.
async function initialize() {
  if (!hasCredentials(config)) {
    await gladys.setConnectionStatus(false, {
      en: 'Enter your Meural e-mail and password.',
      fr: 'Renseignez l’e-mail et le mot de passe Meural.',
      de: 'E-Mail und Passwort von Meural eintragen.',
      es: 'Introduzca el correo y la contraseña de Meural.',
    });
    return;
  }
  try {
    await publishDevices();
    await gladys.setConnectionStatus(true);
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Cloud initialization failed', err.message);
    await gladys
      .setConnectionStatus(false, {
        en: 'Cloud connection failed: check the credentials and the logs.',
        fr: 'Connexion au cloud impossible : vérifiez les identifiants et les logs.',
        de: 'Cloud-Verbindung fehlgeschlagen: Zugangsdaten und Logs prüfen.',
        es: 'Conexión a la nube fallida: compruebe las credenciales y los registros.',
      })
      .catch(() => {});
  }
}

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    frames.configure(config);
    await initialize();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => logger.info(`Received ${signal} -> graceful shutdown`));

logger.info('Starting the Meural / Aura / Nixplay integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});

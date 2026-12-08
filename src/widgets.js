// -----------------------------------------------------------------------------
// Dashboard widgets: declarative content rendered by the Gladys core. Each
// entry is keyed by the manifest widget `key` and exposes `get` (content) and
// `action` (taps on its buttons). Contents are checked in the tests with
// `validateWidgetContent`.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { frameIds, FEATURE_DISPLAY } from './devices/frame.js';

const logger = createLogger({ name: 'widgets' });

export const FRAMES_STATUS_WIDGET = 'frames_status';
const ACTIONS = { REFRESH: 'refresh' };

const AWAKE = { en: 'Awake', fr: 'Allumé', de: 'An', es: 'Encendido' };
const SLEEPING = { en: 'Sleeping', fr: 'En veille', de: 'Standby', es: 'En reposo' };

export const WIDGETS = {
  [FRAMES_STATUS_WIDGET]: {
    async get(gladys, { config, frames }) {
      logger.debug(`onWidgetGet <- ${FRAMES_STATUS_WIDGET}`);
      const list = frames.list();
      if (!hasCredentials(config) || list.length === 0) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: {
                en: 'No frame yet: enter your account in the integration settings.',
                fr: "Aucun cadre : renseignez votre compte dans les réglages de l'intégration.",
                de: 'Noch kein Rahmen: Konto in den Integrationseinstellungen eintragen.',
                es: 'Ningún marco: introduzca su cuenta en los ajustes de la integración.',
              },
            },
          ],
        };
      }
      return {
        ttl_seconds: 300,
        components: [
          // Live tiles follow the published states in real time.
          ...list.map((frame) => ({
            type: 'value',
            label: frame.name.slice(0, 24),
            icon: 'image',
            device_feature: frameIds(gladys, frame.id).feature(FEATURE_DISPLAY),
          })),
          {
            type: 'status',
            items: list.map((frame) => ({
              label: frame.name,
              icon: 'image',
              value: frame.awake ? AWAKE : SLEEPING,
              color: frame.awake ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
            })),
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, frames }) {
      logger.info(`onWidgetAction <- ${FRAMES_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const list = await frames.refresh(gladys);
        return {
          en: `${list.length} frame(s) refreshed.`,
          fr: `${list.length} cadre(s) actualisé(s).`,
          de: `${list.length} Rahmen aktualisiert.`,
          es: `${list.length} marco(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}

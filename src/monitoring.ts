import type { ErrorEvent } from '@sentry/node';

const FAILURE = 'Language Cards CLI command failed';
const GROUP = ['cli-language-cards-from-page', 'unexpected-command-error'];

export function readErrorReportingConfig(env: NodeJS.ProcessEnv) {
  if (env.LANGUAGE_CARDS_CLI_SENTRY_ENABLED !== 'true') return undefined;
  const dsn = env.LANGUAGE_CARDS_CLI_SENTRY_DSN?.trim();
  if (!dsn) return undefined;
  try { if (new URL(dsn).protocol !== 'https:') return undefined; }
  catch { return undefined; }
  return { dsn, environment: env.LANGUAGE_CARDS_CLI_SENTRY_ENVIRONMENT?.trim() || 'production' };
}

export function makeErrorReport(event: Pick<ErrorEvent, 'event_id' | 'timestamp'>, environment: string): ErrorEvent {
  return { type: undefined, event_id: event.event_id, timestamp: event.timestamp, level: 'error', platform: 'node',
    environment, message: FAILURE, fingerprint: GROUP };
}

export async function reportUnexpectedCommandFailure(): Promise<void> {
  const config = readErrorReportingConfig(process.env);
  if (!config) return;
  try {
    const { init, captureEvent, flush } = await import('@sentry/node');
    init({ ...config, defaultIntegrations: false, skipOpenTelemetrySetup: true,
      sendDefaultPii: false, sendClientReports: false, enableLogs: false, tracesSampleRate: 0,
      beforeSend: (event) => makeErrorReport(event, config.environment) });
    captureEvent(makeErrorReport({}, config.environment));
    await flush(750);
  } catch { /* Optional reporting must not change the CLI's error behavior. */ }
}

type LogContext = Record<string, unknown>;

function safeContext(context: LogContext): LogContext {
  const safe = { ...context };
  delete safe.message;
  delete safe.prompt;
  delete safe.apiKey;
  return safe;
}

export const logger = {
  info(context: LogContext, message: string) {
    console.info(`[afelu] ${message}`, safeContext(context));
  },
  warn(context: LogContext, message: string) {
    console.warn(`[afelu] ${message}`, safeContext(context));
  },
  error(context: LogContext, message: string) {
    console.error(`[afelu] ${message}`, safeContext(context));
  },
};

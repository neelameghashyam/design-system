// Bundlers replace this with a constant and drop the warnings from production.
declare const process: { env: { NODE_ENV?: string } };

export function warn(component: string, message: string) {
  if (process.env.NODE_ENV !== 'production') console.warn(`[ui-kit] ${component}: ${message}`);
}

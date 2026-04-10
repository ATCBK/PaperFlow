// Entry point for standalone testing/usage
import { ResearchPlugin } from './plugin/register';

console.log('OpenClaw Research Plugin loaded.');

// Export default plugin instance
const plugin = new ResearchPlugin();

export function register(ctx: any) {
  plugin.install(ctx).catch(console.error);
}

export function activate(ctx: any) {
  plugin.install(ctx).catch(console.error);
}

export { ResearchPlugin };

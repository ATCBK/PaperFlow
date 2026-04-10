"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResearchPlugin = void 0;
exports.register = register;
exports.activate = activate;
// Entry point for standalone testing/usage
const register_1 = require("./plugin/register");
Object.defineProperty(exports, "ResearchPlugin", { enumerable: true, get: function () { return register_1.ResearchPlugin; } });
console.log('OpenClaw Research Plugin loaded.');
// Export default plugin instance
const plugin = new register_1.ResearchPlugin();
function register(ctx) {
    plugin.install(ctx).catch(console.error);
}
function activate(ctx) {
    plugin.install(ctx).catch(console.error);
}

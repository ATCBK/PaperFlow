"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvironmentInstaller = void 0;
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const config_manager_1 = require("../config/config_manager");
class EnvironmentInstaller {
    config = config_manager_1.ConfigManager.getInstance().get();
    sudoPassPath;
    constructor() {
        this.sudoPassPath = this.config.environment.sudo_pass_path;
    }
    getSudoPassword() {
        if (!fs.existsSync(this.sudoPassPath)) {
            throw new Error(`Sudo password file not found at: ${this.sudoPassPath}`);
        }
        return fs.readFileSync(this.sudoPassPath, 'utf8').trim();
    }
    runWithSudo(command) {
        const password = this.getSudoPassword();
        const fullCommand = `echo "${password}" | sudo -S ${command}`;
        console.log(`[EnvironmentInstaller] Executing: sudo ${command}`);
        try {
            return (0, child_process_1.execSync)(fullCommand, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
        }
        catch (error) {
            console.error(`[EnvironmentInstaller] Command failed: ${command}\nError: ${error.stderr || error.message}`);
            throw error;
        }
    }
    runCommand(command) {
        console.log(`[EnvironmentInstaller] Executing: ${command}`);
        try {
            return (0, child_process_1.execSync)(command, { encoding: 'utf8' });
        }
        catch (error) {
            console.error(`[EnvironmentInstaller] Command failed: ${command}\nError: ${error.message}`);
            throw error;
        }
    }
    async setupEnvironment() {
        console.log('[EnvironmentInstaller] Starting autonomous environment setup...');
        if (this.config.environment.skip_env_install) {
            console.log('[EnvironmentInstaller] User configured skip_env_install=true. Skipping pip/apt downloads as the machine is already prepared.');
            return;
        }
        // 1. Install system dependencies (apt-get)
        try {
            console.log('[EnvironmentInstaller] Checking system dependencies...');
            // Set Aliyun mirror for apt
            this.runWithSudo('sed -i "s@http://.*archive.ubuntu.com@http://mirrors.aliyun.com@g" /etc/apt/sources.list');
            this.runWithSudo('sed -i "s@http://.*security.ubuntu.com@http://mirrors.aliyun.com@g" /etc/apt/sources.list');
            this.runWithSudo('apt-get update -y');
            // Install texlive for latex compilation and other useful tools
            this.runWithSudo('apt-get install -y texlive-latex-base texlive-fonts-recommended texlive-fonts-extra texlive-latex-extra net-tools zip unzip');
            console.log('[EnvironmentInstaller] System dependencies installed successfully.');
        }
        catch (e) {
            console.warn('[EnvironmentInstaller] Failed to install some system dependencies. Continuing anyway...');
        }
        // 2. Install python dependencies (pip in conda env)
        try {
            const condaEnv = this.config.environment.conda_env;
            console.log(`[EnvironmentInstaller] Checking Python dependencies in conda env ${condaEnv}...`);
            // Use Tsinghua mirror for pip to speed up downloads
            const pipCmd = `conda run -n ${condaEnv} pip install -i https://pypi.tuna.tsinghua.edu.cn/simple matplotlib pandas ultralytics opencv-python thop`;
            this.runCommand(pipCmd);
            console.log('[EnvironmentInstaller] Python dependencies installed successfully using Tsinghua mirror.');
        }
        catch (e) {
            console.warn('[EnvironmentInstaller] Failed to install some Python dependencies. Continuing anyway...');
        }
        console.log('[EnvironmentInstaller] Environment setup complete.');
    }
}
exports.EnvironmentInstaller = EnvironmentInstaller;

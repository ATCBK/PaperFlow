import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { ConfigManager } from '../config/config_manager';

export class EnvironmentInstaller {
  private config = ConfigManager.getInstance().get();
  private sudoPassPath: string;

  constructor() {
    this.sudoPassPath = this.config.environment.sudo_pass_path;
  }

  private getSudoPassword(): string {
    if (!fs.existsSync(this.sudoPassPath)) {
      throw new Error(`Sudo password file not found at: ${this.sudoPassPath}`);
    }
    return fs.readFileSync(this.sudoPassPath, 'utf8').trim();
  }

  private runWithSudo(command: string): string {
    const password = this.getSudoPassword();
    const fullCommand = `echo "${password}" | sudo -S ${command}`;
    
    console.log(`[EnvironmentInstaller] Executing: sudo ${command}`);
    try {
      return execSync(fullCommand, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (error: any) {
      console.error(`[EnvironmentInstaller] Command failed: ${command}\nError: ${error.stderr || error.message}`);
      throw error;
    }
  }

  private runCommand(command: string): string {
    console.log(`[EnvironmentInstaller] Executing: ${command}`);
    try {
      return execSync(command, { encoding: 'utf8' });
    } catch (error: any) {
      console.error(`[EnvironmentInstaller] Command failed: ${command}\nError: ${error.message}`);
      throw error;
    }
  }

  public async setupEnvironment() {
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
    } catch (e) {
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
    } catch (e) {
      console.warn('[EnvironmentInstaller] Failed to install some Python dependencies. Continuing anyway...');
    }
    
    console.log('[EnvironmentInstaller] Environment setup complete.');
  }
}

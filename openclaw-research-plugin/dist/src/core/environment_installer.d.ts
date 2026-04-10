export declare class EnvironmentInstaller {
    private config;
    private sudoPassPath;
    constructor();
    private getSudoPassword;
    private runWithSudo;
    private runCommand;
    setupEnvironment(): Promise<void>;
}

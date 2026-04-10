export declare class Logger {
    static info(message: string, ...args: any[]): void;
    static error(message: string, ...args: any[]): void;
    static warn(message: string, ...args: any[]): void;
}
export declare function parseYaml(filePath: string): any;
export declare function stringifyYaml(data: any): string;

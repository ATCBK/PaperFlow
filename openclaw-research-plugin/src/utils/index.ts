import * as fs from 'fs';
import * as yaml from 'yaml';

export class Logger {
  static info(message: string, ...args: any[]) {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, ...args);
  }

  static error(message: string, ...args: any[]) {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, ...args);
  }

  static warn(message: string, ...args: any[]) {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, ...args);
  }
}

export function parseYaml(filePath: string): any {
  if (!fs.existsSync(filePath)) {
    Logger.warn(`YAML file not found: ${filePath}`);
    return {};
  }
  const file = fs.readFileSync(filePath, 'utf8');
  return yaml.parse(file);
}

export function stringifyYaml(data: any): string {
  return yaml.stringify(data);
}

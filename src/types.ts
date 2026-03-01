import type * as vscode from 'vscode';

export interface ClaudeTerminalNamerConfig {
  enabled: boolean;
  template: string;
  detectionPattern: string;
  autoConfigureTabTitle: boolean;
  renameMethod: 'command' | 'osc' | 'both';
  debounceMs: number;
}

export interface TrackedTerminal {
  terminal: vscode.Terminal;
  originalName: string;
  assignedName: string;
  counter: number;
}

export interface TemplateContext {
  project: string;
  branch: string;
  n: number;
  folder: string;
  cwd: string;
  cwdFolder: string;
  original: string;
}

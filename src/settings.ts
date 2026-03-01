import * as vscode from 'vscode';
import type { ClaudeTerminalNamerConfig } from './types';

const CONFIG_SECTION = 'claudeTerminalNamer';

export const getConfig = (): ClaudeTerminalNamerConfig => {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
  return {
    enabled: config.get<boolean>('enabled', true),
    template: config.get<string>('template', 'Claude: {project} ({branch}) #{n}'),
    detectionPattern: config.get<string>('detectionPattern', ''),
    autoConfigureTabTitle: config.get<boolean>('autoConfigureTabTitle', true),
    renameMethod: config.get<'command' | 'osc' | 'both'>('renameMethod', 'command'),
    debounceMs: config.get<number>('debounceMs', 500),
  };
};

export const ensureTabTitleConfig = async () => {
  const terminalConfig = vscode.workspace.getConfiguration('terminal.integrated.tabs');
  const currentTitle = terminalConfig.get<string>('title', '${process}');

  if (currentTitle.includes('${sequence}')) {
    return; // Already configured
  }

  const action = await vscode.window.showInformationMessage(
    'Claude Terminal Namer: Add ${sequence} to terminal tab title for native OSC naming support?',
    'Yes',
    'No',
    "Don't ask again"
  );

  if (action === 'Yes') {
    const newTitle = currentTitle ? `${currentTitle} - \${sequence}` : '${sequence}';
    await terminalConfig.update('title', newTitle, vscode.ConfigurationTarget.Global);
  } else if (action === "Don't ask again") {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    await config.update('autoConfigureTabTitle', false, vscode.ConfigurationTarget.Global);
  }
};

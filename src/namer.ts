import * as vscode from 'vscode';
import type { TemplateContext } from './types';

export const resolveTemplate = (template: string, context: TemplateContext): string => {
  return template
    .replace(/\{project\}/g, context.project)
    .replace(/\{branch\}/g, context.branch)
    .replace(/\{n\}/g, String(context.n))
    .replace(/\{folder\}/g, context.folder)
    .replace(/\{cwd\}/g, context.cwd)
    .replace(/\{cwdFolder\}/g, context.cwdFolder)
    .replace(/\{original\}/g, context.original);
};

export const escapeForShell = (str: string): string => {
  return str.replace(/[\\"'`$]/g, '\\$&');
};

export const renameViaCommand = async (terminal: vscode.Terminal, name: string): Promise<boolean> => {
  try {
    // Focus the target terminal first
    terminal.show(true);

    // Small delay to ensure terminal is focused
    await new Promise((resolve) => setTimeout(resolve, 50));

    await vscode.commands.executeCommand('workbench.action.terminal.renameWithArg', {
      name,
    });
    return true;
  } catch {
    return false;
  }
};

export const renameViaOSC = (terminal: vscode.Terminal, name: string): boolean => {
  try {
    // OSC 0 sets both title and icon name
    // OSC 2 sets title only
    const escaped = escapeForShell(name);
    terminal.sendText(`printf '\\033]2;${escaped}\\007'`, true);
    return true;
  } catch {
    return false;
  }
};

export const renameTerminal = async (
  terminal: vscode.Terminal,
  name: string,
  method: 'command' | 'osc' | 'both'
): Promise<boolean> => {
  if (method === 'command') {
    return renameViaCommand(terminal, name);
  }

  if (method === 'osc') {
    return renameViaOSC(terminal, name);
  }

  // 'both' — try command first, fall back to OSC
  const success = await renameViaCommand(terminal, name);
  if (!success) {
    return renameViaOSC(terminal, name);
  }
  return true;
};

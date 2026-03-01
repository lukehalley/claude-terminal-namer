import * as vscode from 'vscode';
import type { TrackedTerminal, TemplateContext } from './types';
import { isClaudeCodeTerminal } from './detector';
import { getGitBranch } from './git';
import { resolveTemplate, renameTerminal } from './namer';
import { getConfig } from './settings';
import path from 'path';

export class TerminalTracker {
  private tracked = new Map<vscode.Terminal, TrackedTerminal>();
  private counter = 0;
  private debounceTimers = new Map<vscode.Terminal, NodeJS.Timeout>();

  private readonly _onCountChanged = new vscode.EventEmitter<number>();
  public readonly onCountChanged = this._onCountChanged.event;

  get count(): number {
    return this.tracked.size;
  }

  scanExisting = () => {
    for (const terminal of vscode.window.terminals) {
      this.handleTerminalOpened(terminal);
    }
  };

  handleTerminalOpened = (terminal: vscode.Terminal) => {
    const config = getConfig();
    if (!config.enabled) {
      return;
    }

    // Already tracked
    if (this.tracked.has(terminal)) {
      return;
    }

    // Clear any pending debounce for this terminal
    const existing = this.debounceTimers.get(terminal);
    if (existing) {
      clearTimeout(existing);
    }

    const timer = setTimeout(() => {
      this.debounceTimers.delete(terminal);
      this.detectAndRename(terminal);
    }, config.debounceMs);

    this.debounceTimers.set(terminal, timer);
  };

  handleTerminalClosed = (terminal: vscode.Terminal) => {
    // Clear any pending debounce
    const timer = this.debounceTimers.get(terminal);
    if (timer) {
      clearTimeout(timer);
      this.debounceTimers.delete(terminal);
    }

    if (this.tracked.delete(terminal)) {
      this._onCountChanged.fire(this.tracked.size);
    }
  };

  renameAll = async () => {
    const config = getConfig();

    // Re-scan all terminals
    for (const terminal of vscode.window.terminals) {
      if (!this.tracked.has(terminal)) {
        const creationOptions = terminal.creationOptions as vscode.TerminalOptions;
        if (isClaudeCodeTerminal(terminal.name, creationOptions?.shellPath, config.detectionPattern)) {
          await this.trackAndRename(terminal, config);
        }
      } else {
        // Re-rename already tracked terminals (e.g., template changed)
        const tracked = this.tracked.get(terminal)!;
        const context = await this.buildContext(terminal, tracked.counter);
        const newName = resolveTemplate(config.template, context);
        tracked.assignedName = newName;
        await renameTerminal(terminal, newName, config.renameMethod);
      }
    }
  };

  renameActive = async () => {
    const terminal = vscode.window.activeTerminal;
    if (!terminal) {
      vscode.window.showWarningMessage('No active terminal');
      return;
    }

    const config = getConfig();
    await this.trackAndRename(terminal, config);
  };

  resetCounter = () => {
    this.counter = 0;
    vscode.window.showInformationMessage('Claude Terminal Namer: Counter reset to 0');
  };

  dispose = () => {
    for (const timer of this.debounceTimers.values()) {
      clearTimeout(timer);
    }
    this.debounceTimers.clear();
    this.tracked.clear();
    this._onCountChanged.dispose();
  };

  private detectAndRename = async (terminal: vscode.Terminal) => {
    const config = getConfig();
    const creationOptions = terminal.creationOptions as vscode.TerminalOptions;

    if (!isClaudeCodeTerminal(terminal.name, creationOptions?.shellPath, config.detectionPattern)) {
      return;
    }

    await this.trackAndRename(terminal, config);
  };

  private trackAndRename = async (terminal: vscode.Terminal, config: ReturnType<typeof getConfig>) => {
    this.counter++;
    const n = this.counter;

    const context = await this.buildContext(terminal, n);
    const assignedName = resolveTemplate(config.template, context);

    this.tracked.set(terminal, {
      terminal,
      originalName: terminal.name,
      assignedName,
      counter: n,
    });

    this._onCountChanged.fire(this.tracked.size);

    await renameTerminal(terminal, assignedName, config.renameMethod);
  };

  private buildContext = async (terminal: vscode.Terminal, n: number): Promise<TemplateContext> => {
    const folders = vscode.workspace.workspaceFolders;
    const workspaceFolder = folders?.[0];
    const cwd = workspaceFolder?.uri.fsPath ?? process.cwd();

    const project = workspaceFolder?.name ?? path.basename(cwd);
    const folder = workspaceFolder?.name ?? '';
    const branch = await getGitBranch(cwd);
    const cwdFolder = path.basename(cwd);

    return {
      project,
      branch,
      n,
      folder,
      cwd,
      cwdFolder,
      original: terminal.name,
    };
  };
}

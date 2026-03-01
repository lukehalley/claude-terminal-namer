import * as vscode from 'vscode';
import { TerminalTracker } from './tracker';
import { StatusBarManager } from './statusBar';
import { getConfig, ensureTabTitleConfig } from './settings';

let tracker: TerminalTracker;
let statusBar: StatusBarManager;

export const activate = (context: vscode.ExtensionContext) => {
  const config = getConfig();

  tracker = new TerminalTracker();
  statusBar = new StatusBarManager();

  // Update status bar when tracked count changes
  tracker.onCountChanged((count) => {
    statusBar.update(count);
  });

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('claudeTerminalNamer.renameActive', () => {
      tracker.renameActive();
    }),
    vscode.commands.registerCommand('claudeTerminalNamer.renameAll', () => {
      tracker.renameAll();
    }),
    vscode.commands.registerCommand('claudeTerminalNamer.openSettings', () => {
      vscode.commands.executeCommand(
        'workbench.action.openSettings',
        'claudeTerminalNamer'
      );
    }),
    vscode.commands.registerCommand('claudeTerminalNamer.resetCounter', () => {
      tracker.resetCounter();
    })
  );

  // Listen for terminal events
  context.subscriptions.push(
    vscode.window.onDidOpenTerminal((terminal) => {
      tracker.handleTerminalOpened(terminal);
    }),
    vscode.window.onDidCloseTerminal((terminal) => {
      tracker.handleTerminalClosed(terminal);
    })
  );

  // Scan existing terminals on activation
  tracker.scanExisting();

  // Auto-configure tab title setting if enabled
  if (config.autoConfigureTabTitle) {
    ensureTabTitleConfig();
  }

  context.subscriptions.push({
    dispose: () => {
      tracker.dispose();
      statusBar.dispose();
    },
  });
};

export const deactivate = () => {
  tracker?.dispose();
  statusBar?.dispose();
};

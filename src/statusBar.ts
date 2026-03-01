import * as vscode from 'vscode';

export class StatusBarManager {
  private item: vscode.StatusBarItem;

  constructor() {
    this.item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    this.item.command = 'claudeTerminalNamer.renameAll';
    this.item.tooltip = 'Claude Terminal Namer — click to rename all';
    this.update(0);
  }

  update = (count: number) => {
    if (count === 0) {
      this.item.hide();
      return;
    }

    this.item.text = `$(terminal) Claude: ${count}`;
    this.item.show();
  };

  dispose = () => {
    this.item.dispose();
  };
}

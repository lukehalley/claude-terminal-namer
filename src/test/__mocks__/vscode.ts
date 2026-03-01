// Minimal VS Code API mock for unit tests

export const workspace = {
  getConfiguration: jest.fn(() => ({
    get: jest.fn((key: string, defaultValue?: unknown) => defaultValue),
    update: jest.fn(),
    inspect: jest.fn(() => undefined),
  })),
  workspaceFolders: [
    {
      uri: { fsPath: '/mock/workspace/my-project' },
      name: 'my-project',
      index: 0,
    },
  ],
};

export const window = {
  activeTerminal: undefined as unknown,
  terminals: [] as unknown[],
  createStatusBarItem: jest.fn(() => ({
    text: '',
    tooltip: '',
    command: '',
    show: jest.fn(),
    hide: jest.fn(),
    dispose: jest.fn(),
  })),
  showInformationMessage: jest.fn(),
  showWarningMessage: jest.fn(),
  onDidOpenTerminal: jest.fn(() => ({ dispose: jest.fn() })),
  onDidCloseTerminal: jest.fn(() => ({ dispose: jest.fn() })),
};

export const commands = {
  registerCommand: jest.fn(() => ({ dispose: jest.fn() })),
  executeCommand: jest.fn(),
};

export enum StatusBarAlignment {
  Left = 1,
  Right = 2,
}

export class EventEmitter {
  private listeners: Array<(...args: unknown[]) => void> = [];
  event = (listener: (...args: unknown[]) => void) => {
    this.listeners.push(listener);
    return { dispose: () => { this.listeners = this.listeners.filter(l => l !== listener); } };
  };
  fire = (...args: unknown[]) => { this.listeners.forEach(l => l(...args)); };
  dispose = () => { this.listeners = []; };
}

export enum ConfigurationTarget {
  Global = 1,
  Workspace = 2,
  WorkspaceFolder = 3,
}

export class Uri {
  static file(path: string) { return { fsPath: path, scheme: 'file' }; }
}


import * as vscode from 'vscode';

let channel: vscode.OutputChannel | undefined;

export function logChannel(): vscode.OutputChannel {
  if (!channel) channel = vscode.window.createOutputChannel('PR Comment Overlay');
  return channel;
}

export function log(msg: string) {
  logChannel().appendLine(msg);
}

export function showLog(preserveFocus: boolean = true) {
  logChannel().show(preserveFocus);
}

export function workspaceCwd(): string | undefined {
  return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
}

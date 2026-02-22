
import * as vscode from 'vscode';
import { sync } from './commands/sync';
import { openLocal } from './commands/openLocal';
import { CommentsProvider } from './ui/treeView';
import { applyDecorations } from './ui/decorations';
import { log } from './util/logger';

export function activate(context: vscode.ExtensionContext) {
  log('PR Comment Overlay activated');

  vscode.window.registerTreeDataProvider('prCommentOverlay.commentsView', CommentsProvider);

  context.subscriptions.push(
    vscode.commands.registerCommand('prCommentOverlay.sync', () => sync()),
    vscode.commands.registerCommand('prCommentOverlay.openLocal', (path: string, line?: number, url?: string) => openLocal(path, line, url)),
    vscode.window.onDidChangeActiveTextEditor((ed) => { if (ed) applyDecorations(ed); })
  );
}

export function deactivate() {}

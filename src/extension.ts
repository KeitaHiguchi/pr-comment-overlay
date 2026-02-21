
import * as vscode from 'vscode';
import { syncPrComments } from './commands/syncPrComments';

export function activate(context: vscode.ExtensionContext) {

    const disposable = vscode.commands.registerCommand(
        'prCommentOverlay.sync',
        () => syncPrComments(context)
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}

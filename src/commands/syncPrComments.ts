
import * as vscode from 'vscode';
import { highlightLine } from '../ui/decorations';
import { CommentsProvider } from '../ui/treeView';

export async function syncPrComments(context: vscode.ExtensionContext) {

    const pr = await vscode.window.showInputBox({
        prompt: 'Enter PR number'
    });

    if (!pr) return;

    const editor = vscode.window.activeTextEditor;
    if (editor) {
        highlightLine(editor, editor.selection.active.line);
    }

    CommentsProvider.refresh(pr);

    vscode.window.showInformationMessage(`Synced PR ${pr}`);
}

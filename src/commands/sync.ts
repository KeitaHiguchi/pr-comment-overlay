
import * as vscode from 'vscode';
import { loadAllItems } from '../github/gh';
import { store } from '../state/store';
import { CommentsProvider } from '../ui/treeView';
import { applyDecorations } from '../ui/decorations';
import { log, showLog } from '../util/logger';

export async function sync() {
  const input = await vscode.window.showInputBox({
    prompt: 'Enter PR number (current repo) or PR URL (https://github.com/owner/repo/pull/123)'
  });
  if (!input) return;

  try {
    log(`Sync start: ${input}`);
    const { prKey, items } = await loadAllItems(input);
    store.set(prKey, items);
    CommentsProvider.refresh(items);

    const editor = vscode.window.activeTextEditor;
    if (editor) applyDecorations(editor);

    vscode.window.showInformationMessage(`Loaded ${items.length} items from ${prKey}`);
  } catch (e: any) {
    log(`Error: ${String(e?.message ?? e)}`);
    showLog(false);
    vscode.window.showErrorMessage('Failed to load PR data. See Output → PR Comment Overlay.');
  }
}

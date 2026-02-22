
import * as vscode from 'vscode';
import { applyDecorations } from '../ui/decorations';

export async function openLocal(path: string, line?: number | null, fallbackUrl?: string) {
  const ws = vscode.workspace.workspaceFolders?.[0];
  if (ws) {
    const uri = vscode.Uri.joinPath(ws.uri, path);
    try {
      const doc = await vscode.workspace.openTextDocument(uri);
      const editor = await vscode.window.showTextDocument(doc, { preview: true });

      if (line != null) {
        const ln = Math.max(0, line - 1);
        const pos = new vscode.Position(Math.min(ln, doc.lineCount - 1), 0);
        editor.selection = new vscode.Selection(pos, pos);
        editor.revealRange(new vscode.Range(pos, pos), vscode.TextEditorRevealType.InCenter);
      }

      applyDecorations(editor);
      return;
    } catch {
      // fallthrough
    }
  }

  if (fallbackUrl) {
    await vscode.env.openExternal(vscode.Uri.parse(fallbackUrl));
    return;
  }

  vscode.window.showWarningMessage('File not found locally, and no GitHub URL available.');
}


import * as vscode from 'vscode';
import { store } from '../state/store';

const deco = vscode.window.createTextEditorDecorationType({
  isWholeLine: true,
  backgroundColor: 'rgba(255,200,0,0.25)'
});

export function applyDecorations(editor: vscode.TextEditor) {
  const docPath = vscode.workspace.asRelativePath(editor.document.uri);
  const inlines = store.getInlineByPath(docPath);

  const ranges: vscode.Range[] = [];
  for (const c of inlines) {
    if (c.line == null) continue;
    const ln = Math.max(0, c.line - 1);
    if (ln >= editor.document.lineCount) continue;
    ranges.push(editor.document.lineAt(ln).range);
  }
  editor.setDecorations(deco, ranges);
}

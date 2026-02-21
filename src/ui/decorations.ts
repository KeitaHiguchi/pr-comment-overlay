
import * as vscode from 'vscode';

const decoration = vscode.window.createTextEditorDecorationType({
    backgroundColor: 'rgba(255,200,0,0.3)',
    isWholeLine: true
});

export function highlightLine(editor: vscode.TextEditor, line: number) {

    const range = editor.document.lineAt(line).range;
    editor.setDecorations(decoration, [range]);
}

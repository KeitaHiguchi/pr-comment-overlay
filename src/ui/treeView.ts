
import * as vscode from 'vscode';

class CommentItem extends vscode.TreeItem {
    constructor(label: string) {
        super(label);
    }
}

class Provider implements vscode.TreeDataProvider<CommentItem> {

    private _onDidChangeTreeData = new vscode.EventEmitter<void>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private items: CommentItem[] = [];

    getTreeItem(element: CommentItem) {
        return element;
    }

    getChildren() {
        return this.items;
    }

    refresh(pr: string) {
        this.items = [
            new CommentItem(`PR ${pr}`),
            new CommentItem("Sample Comment 1"),
            new CommentItem("Sample Comment 2")
        ];
        this._onDidChangeTreeData.fire();
    }
}

export const CommentsProvider = new Provider();

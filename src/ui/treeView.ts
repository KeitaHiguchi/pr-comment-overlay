
import * as vscode from 'vscode';
import type { Item, InlineComment } from '../state/store';

type Node =
  | { type: 'file'; label: string; path: string; children: Node[] }
  | { type: 'inline'; label: string; data: InlineComment }
  | { type: 'other'; label: string; url?: string; tooltip?: string };

class TreeNode extends vscode.TreeItem {
  constructor(public readonly node: Node) {
    super(
      node.label,
      node.type === 'file' ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.None
    );

    if (node.type === 'inline') {
      this.description = `${node.data.author ?? 'unknown'}${node.data.isResolved ? ' • resolved' : ''}`;
      this.tooltip = node.data.body;
      this.command = {
        command: 'prCommentOverlay.openLocal',
        title: 'Open Local',
        arguments: [node.data.path, node.data.line, node.data.url]
      };
    } else if (node.type === 'other') {
      if (node.url) this.command = { command: 'vscode.open', title: 'Open', arguments: [vscode.Uri.parse(node.url)] };
      if (node.tooltip) this.tooltip = node.tooltip;
    }
  }
}

class Provider implements vscode.TreeDataProvider<TreeNode> {
  private _onDidChangeTreeData = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private roots: Node[] = [
    { type: 'other', label: 'Run "PR Comment Overlay: Sync PR Comments" to load items.' }
  ];

  getTreeItem(element: TreeNode) { return element; }

  getChildren(element?: TreeNode) {
    if (!element) return this.roots.map(n => new TreeNode(n));
    const n = element.node;
    if (n.type === 'file') return n.children.map(c => new TreeNode(c));
    return [];
  }

  refresh(items: Item[]) {
    const files = new Map<string, InlineComment[]>();
    const others: Node[] = [];

    for (const i of items) {
      if (i.kind === 'inline') {
        if (!files.has(i.path)) files.set(i.path, []);
        files.get(i.path)!.push(i);
      } else if (i.kind === 'conversation') {
        others.push({ type: 'other', label: `Conversation • ${i.author ?? 'unknown'}: ${i.body.replace(/\s+/g,' ').slice(0,80)}`, url: i.url, tooltip: i.body });
      } else {
        others.push({ type: 'other', label: `Review (${i.state ?? 'STATE'}) • ${i.author ?? 'unknown'}: ${i.body.replace(/\s+/g,' ').slice(0,80)}`, url: i.url, tooltip: i.body });
      }
    }

    const fileNodes: Node[] = [...files.entries()]
      .sort((a,b) => a[0].localeCompare(b[0]))
      .map(([path, cs]) => ({
        type: 'file',
        label: `${path} (${cs.length})`,
        path,
        children: cs
          .sort((a,b) => (a.line ?? 0) - (b.line ?? 0))
          .map(c => ({
            type: 'inline',
            label: `L${c.line ?? '?'} ${c.side} • ${c.body.replace(/\s+/g,' ').slice(0,90)}`,
            data: c
          }))
      }));

    this.roots = (fileNodes.length || others.length)
      ? [...fileNodes, ...others]
      : [{ type: 'other', label: 'No items found.' }];

    this._onDidChangeTreeData.fire();
  }
}

export const CommentsProvider = new Provider();

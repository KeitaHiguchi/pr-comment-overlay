
export type InlineComment = {
  kind: 'inline';
  path: string;
  line: number | null;
  side: 'LEFT' | 'RIGHT' | 'UNKNOWN';
  body: string;
  author?: string;
  url?: string;
  createdAt?: string;
  isResolved?: boolean;
};

export type ConversationComment = {
  kind: 'conversation';
  body: string;
  author?: string;
  url?: string;
  createdAt?: string;
};

export type ReviewBody = {
  kind: 'review';
  body: string;
  author?: string;
  url?: string;
  createdAt?: string;
  state?: string;
};

export type Item = InlineComment | ConversationComment | ReviewBody;

class Store {
  prKey: string | undefined;
  items: Item[] = [];

  set(prKey: string, items: Item[]) {
    this.prKey = prKey;
    this.items = items;
  }

  getAll(): Item[] { return this.items; }

  getInlineByPath(path: string): InlineComment[] {
    return this.items.filter((i): i is InlineComment => i.kind === 'inline' && i.path === path);
  }
}

export const store = new Store();

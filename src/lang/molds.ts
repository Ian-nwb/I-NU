/** What a node of a list and of a tree is made from, in every language. In the lessons it is shown once, in a whole file always. */
import type { LangId } from './print.ts';

type Real = Exclude<LangId, 'plain'>;
export const MOLD: Record<Real, { node: string; tree: string }> = {
  java: {
    node: `class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}`,
    tree: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}`,
  },
  ts: {
    node: `class ListNode {
    val: number;
    next: ListNode | null = null;
    constructor(val: number) {
        this.val = val;
    }
}`,
    tree: `class TreeNode {
    val: number;
    left: TreeNode | null = null;
    right: TreeNode | null = null;
    constructor(val: number) {
        this.val = val;
    }
}`,
  },
  py: {
    node: `class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None`,
    tree: `class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None`,
  },
  cs: {
    node: `class ListNode(int val) {
    public int Val = val;
    public ListNode? Next;
}`,
    tree: `class TreeNode(int val) {
    public int Val = val;
    public TreeNode? Left, Right;
}`,
  },
  go: {
    node: `type ListNode struct {
    Val  int
    Next *ListNode
}`,
    tree: `type TreeNode struct {
    Val         int
    Left, Right *TreeNode
}`,
  },
  php: {
    node: `class ListNode {
    public ?ListNode $next = null;
    public function __construct(public int $val) {}
}`,
    tree: `class TreeNode {
    public ?TreeNode $left = null;
    public ?TreeNode $right = null;
    public function __construct(public int $val) {}
}`,
  },
  rust: {
    node: `const NIL: usize = usize::MAX;

struct Node {
    val: i64,
    next: usize,
}

fn new_node(val: i64, nodes: &mut Vec<Node>) -> usize {
    nodes.push(Node { val, next: NIL });
    nodes.len() - 1
}`,
    tree: `const NIL: usize = usize::MAX;

struct Node {
    val: i64,
    left: usize,
    right: usize,
}

fn new_node(val: i64, nodes: &mut Vec<Node>) -> usize {
    nodes.push(Node { val, left: NIL, right: NIL });
    nodes.len() - 1
}`,
  },
};

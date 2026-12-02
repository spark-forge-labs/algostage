import type { LanguageSolutions } from '../types';

// LeetCode-submittable solutions for practice set part 3, in LeetCode's exact
// `class Solution` (or design class) format. Every solution is run against the
// problem's tests.

const PY_LIST_NODE = `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
`;

const CPP_LIST_NODE = `/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
`;

const JAVA_LIST_NODE = `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
`;

const PY_TREE_NODE = `# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
`;

const CPP_TREE_NODE = `/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
`;

const JAVA_TREE_NODE = `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */
`;

export const SOLUTIONS_PART3: Record<string, LanguageSolutions> = {
  // ───────────────────────────── Arrays & Hashing ─────────────────────────────
  'subarray-sum-equals-k': {
    leetcodeNumber: 560,
    python: `from typing import List


class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        seen = {0: 1}  # running total -> how many prefixes reached it
        running = 0
        count = 0
        for num in nums:
            running += num
            # every earlier prefix equal to running - k starts a slice summing to k
            count += seen.get(running - k, 0)
            seen[running] = seen.get(running, 0) + 1
        return count
`,
    cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> seen;  // running total -> how many prefixes reached it
        seen[0] = 1;                   // the empty prefix
        int running = 0;
        int count = 0;
        for (int num : nums) {
            running += num;
            auto it = seen.find(running - k);
            if (it != seen.end()) {
                count += it->second;
            }
            seen[running]++;
        }
        return count;
    }
};
`,
    java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();  // running total -> how many prefixes reached it
        seen.put(0, 1);                                // the empty prefix
        int running = 0;
        int count = 0;
        for (int num : nums) {
            running += num;
            count += seen.getOrDefault(running - k, 0);
            seen.merge(running, 1, Integer::sum);
        }
        return count;
    }
}
`,
  },

  // ───────────────────────────── 1-D Dynamic Programming ─────────────────────────────
  'longest-palindromic-substring': {
    leetcodeNumber: 5,
    python: `class Solution:
    def longestPalindrome(self, s: str) -> str:
        best_start, best_len = 0, 0
        for center in range(len(s)):
            # odd lengths centre on s[center]; even lengths on the gap after it
            for left, right in ((center, center), (center, center + 1)):
                while left >= 0 and right < len(s) and s[left] == s[right]:
                    left -= 1
                    right += 1
                length = right - left - 1  # the palindrome is s[left + 1:right]
                if length > best_len:
                    best_start, best_len = left + 1, length
        return s[best_start:best_start + best_len]
`,
    cpp: `#include <string>
using namespace std;

class Solution {
public:
    string longestPalindrome(string s) {
        int n = (int)s.size();
        int bestStart = 0, bestLen = 0;
        for (int center = 0; center < n; center++) {
            // odd lengths centre on s[center]; even lengths on the gap after it
            for (int gap = 0; gap <= 1; gap++) {
                int left = center, right = center + gap;
                while (left >= 0 && right < n && s[left] == s[right]) {
                    left--;
                    right++;
                }
                int length = right - left - 1;  // the palindrome is s[left + 1 .. right - 1]
                if (length > bestLen) {
                    bestStart = left + 1;
                    bestLen = length;
                }
            }
        }
        return s.substr(bestStart, bestLen);
    }
};
`,
    java: `class Solution {
    public String longestPalindrome(String s) {
        int n = s.length();
        int bestStart = 0, bestLen = 0;
        for (int center = 0; center < n; center++) {
            // odd lengths centre on s[center]; even lengths on the gap after it
            for (int gap = 0; gap <= 1; gap++) {
                int left = center, right = center + gap;
                while (left >= 0 && right < n && s.charAt(left) == s.charAt(right)) {
                    left--;
                    right++;
                }
                int length = right - left - 1;  // the palindrome is s[left + 1 .. right - 1]
                if (length > bestLen) {
                    bestStart = left + 1;
                    bestLen = length;
                }
            }
        }
        return s.substring(bestStart, bestStart + bestLen);
    }
}
`,
  },

  // ───────────────────────────── Linked List ─────────────────────────────
  'linked-list-cycle': {
    leetcodeNumber: 141,
    python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None
from typing import Optional


class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next       # one step
            fast = fast.next.next  # two steps
            if slow is fast:       # fast lapped slow inside a loop
                return True
        return False
`,
    cpp: `/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode(int x) : val(x), next(NULL) {}
 * };
 */
class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;        // one step
            fast = fast->next->next;  // two steps
            if (slow == fast) {       // fast lapped slow inside a loop
                return true;
            }
        }
        return false;
    }
};
`,
    java: `/**
 * Definition for singly-linked list.
 * class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) {
 *         val = x;
 *         next = null;
 *     }
 * }
 */
public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;       // one step
            fast = fast.next.next;  // two steps
            if (slow == fast) {     // fast lapped slow inside a loop
                return true;
            }
        }
        return false;
    }
}
`,
  },
  'middle-of-linked-list': {
    leetcodeNumber: 876,
    python: `${PY_LIST_NODE}from typing import Optional


class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        # when fast cannot take a full two-node step, slow is at the middle
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
        return slow
`,
    cpp: `${CPP_LIST_NODE}class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        // when fast cannot take a full two-node step, slow is at the middle
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }
};
`,
    java: `${JAVA_LIST_NODE}class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        // when fast cannot take a full two-node step, slow is at the middle
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}
`,
  },

  // ───────────────────────────── Trees ─────────────────────────────
  'lca-bst': {
    leetcodeNumber: 235,
    python: `# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, x):
#         self.val = x
#         self.left = None
#         self.right = None


class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        node = root
        while node:
            if p.val < node.val and q.val < node.val:
                node = node.left   # both targets are on the left
            elif p.val > node.val and q.val > node.val:
                node = node.right  # both targets are on the right
            else:
                return node        # the targets split here (or one of them is here)
        return None
`,
    cpp: `/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode(int x) : val(x), left(NULL), right(NULL) {}
 * };
 */

class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        TreeNode* node = root;
        while (node) {
            if (p->val < node->val && q->val < node->val) {
                node = node->left;   // both targets are on the left
            } else if (p->val > node->val && q->val > node->val) {
                node = node->right;  // both targets are on the right
            } else {
                return node;         // the targets split here (or one of them is here)
            }
        }
        return nullptr;
    }
};
`,
    java: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int x) { val = x; }
 * }
 */

class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode node = root;
        while (node != null) {
            if (p.val < node.val && q.val < node.val) {
                node = node.left;   // both targets are on the left
            } else if (p.val > node.val && q.val > node.val) {
                node = node.right;  // both targets are on the right
            } else {
                return node;        // the targets split here (or one of them is here)
            }
        }
        return null;
    }
}
`,
  },
  'diameter-binary-tree': {
    leetcodeNumber: 543,
    python: `${PY_TREE_NODE}from typing import Optional


class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0

        def height(node):
            # nodes on the longest downward path from node
            nonlocal best
            if node is None:
                return 0
            left = height(node.left)
            right = height(node.right)
            best = max(best, left + right)  # longest path that peaks at node
            return 1 + max(left, right)

        height(root)
        return best
`,
    cpp: `${CPP_TREE_NODE}#include <algorithm>
using namespace std;

class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {
        best = 0;
        height(root);
        return best;
    }

private:
    int best = 0;

    // nodes on the longest downward path from node
    int height(TreeNode* node) {
        if (!node) {
            return 0;
        }
        int left = height(node->left);
        int right = height(node->right);
        best = max(best, left + right);  // longest path that peaks at node
        return 1 + max(left, right);
    }
};
`,
    java: `${JAVA_TREE_NODE}class Solution {
    private int best;

    public int diameterOfBinaryTree(TreeNode root) {
        best = 0;
        height(root);
        return best;
    }

    // nodes on the longest downward path from node
    private int height(TreeNode node) {
        if (node == null) {
            return 0;
        }
        int left = height(node.left);
        int right = height(node.right);
        best = Math.max(best, left + right);  // longest path that peaks at node
        return 1 + Math.max(left, right);
    }
}
`,
  },
  'implement-trie': {
    leetcodeNumber: 208,
    python: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_word = False


class Trie:

    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_word = True

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.is_word

    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

    def _walk(self, text: str):
        # follow text from the root; None if the path breaks off
        node = self.root
        for ch in text:
            node = node.children.get(ch)
            if node is None:
                return None
        return node


# Your Trie object will be instantiated and called as such:
# obj = Trie()
# obj.insert(word)
# param_2 = obj.search(word)
# param_3 = obj.startsWith(prefix)
`,
    cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Trie {
public:
    Trie() {
        newNode();  // node 0 is the root
    }

    void insert(string word) {
        int node = 0;
        for (char ch : word) {
            int c = ch - 'a';
            if (child[node][c] == -1) {
                int created = newNode();
                child[node][c] = created;
            }
            node = child[node][c];
        }
        isWord[node] = true;
    }

    bool search(string word) {
        int node = walk(word);
        return node != -1 && isWord[node];
    }

    bool startsWith(string prefix) {
        return walk(prefix) != -1;
    }

private:
    // nodes live in flat arrays; child[n][c] == -1 means no child for letter c
    vector<array<int, 26>> child;
    vector<bool> isWord;

    int newNode() {
        array<int, 26> row;
        row.fill(-1);
        child.push_back(row);
        isWord.push_back(false);
        return (int)child.size() - 1;
    }

    // follow text from the root; -1 if the path breaks off
    int walk(const string& text) const {
        int node = 0;
        for (char ch : text) {
            node = child[node][ch - 'a'];
            if (node == -1) {
                return -1;
            }
        }
        return node;
    }
};

/**
 * Your Trie object will be instantiated and called as such:
 * Trie* obj = new Trie();
 * obj->insert(word);
 * bool param_2 = obj->search(word);
 * bool param_3 = obj->startsWith(prefix);
 */
`,
    java: `class Trie {
    private static class Node {
        Node[] children = new Node[26];
        boolean isWord;
    }

    private final Node root;

    public Trie() {
        root = new Node();
    }

    public void insert(String word) {
        Node node = root;
        for (int i = 0; i < word.length(); i++) {
            int c = word.charAt(i) - 'a';
            if (node.children[c] == null) {
                node.children[c] = new Node();
            }
            node = node.children[c];
        }
        node.isWord = true;
    }

    public boolean search(String word) {
        Node node = walk(word);
        return node != null && node.isWord;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    // follow text from the root; null if the path breaks off
    private Node walk(String text) {
        Node node = root;
        for (int i = 0; i < text.length() && node != null; i++) {
            node = node.children[text.charAt(i) - 'a'];
        }
        return node;
    }
}

/**
 * Your Trie object will be instantiated and called as such:
 * Trie obj = new Trie();
 * obj.insert(word);
 * boolean param_2 = obj.search(word);
 * boolean param_3 = obj.startsWith(prefix);
 */
`,
  },
  'word-search-ii': {
    leetcodeNumber: 212,
    python: `from typing import List


class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        # trie of nested dicts; "$" holds the word that ends at a node
        root = {}
        for word in words:
            node = root
            for ch in word:
                node = node.setdefault(ch, {})
            node["$"] = word

        rows, cols = len(board), len(board[0])
        found = []

        def dfs(r, c, parent):
            ch = board[r][c]
            node = parent[ch]
            word = node.pop("$", None)  # pop so each word is reported once
            if word is not None:
                found.append(word)
            board[r][c] = "#"  # mark the cell as used on this path
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] in node:
                    dfs(nr, nc, node)
            board[r][c] = ch
            if not node:
                del parent[ch]  # nothing left to find down this branch

        for r in range(rows):
            for c in range(cols):
                if board[r][c] in root:
                    dfs(r, c, root)
        return found
`,
    cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        // trie in flat arrays; node 0 is the root
        child.clear();
        wordAt.clear();
        remaining.clear();
        newNode();
        for (int w = 0; w < (int)words.size(); w++) {
            int node = 0;
            remaining[0]++;
            for (char ch : words[w]) {
                int c = ch - 'a';
                if (child[node][c] == -1) {
                    int created = newNode();
                    child[node][c] = created;
                }
                node = child[node][c];
                remaining[node]++;  // words still to find in this subtree
            }
            wordAt[node] = w;
        }

        vector<string> found;
        for (int r = 0; r < (int)board.size(); r++) {
            for (int c = 0; c < (int)board[0].size(); c++) {
                dfs(board, words, r, c, 0, found);
            }
        }
        return found;
    }

private:
    vector<array<int, 26>> child;  // -1 means no child for that letter
    vector<int> wordAt;            // index into words, or -1
    vector<int> remaining;

    int newNode() {
        array<int, 26> row;
        row.fill(-1);
        child.push_back(row);
        wordAt.push_back(-1);
        remaining.push_back(0);
        return (int)child.size() - 1;
    }

    // returns how many new words were found below (r, c)
    int dfs(vector<vector<char>>& board, const vector<string>& words,
            int r, int c, int parent, vector<string>& found) {
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size()) {
            return 0;
        }
        char ch = board[r][c];
        if (ch == '#') {
            return 0;  // already on the current path
        }
        int node = child[parent][ch - 'a'];
        if (node == -1 || remaining[node] == 0) {
            return 0;  // no word continues this way
        }
        int got = 0;
        if (wordAt[node] != -1) {
            found.push_back(words[wordAt[node]]);
            wordAt[node] = -1;  // report each word once
            got++;
        }
        board[r][c] = '#';
        got += dfs(board, words, r + 1, c, node, found);
        got += dfs(board, words, r - 1, c, node, found);
        got += dfs(board, words, r, c + 1, node, found);
        got += dfs(board, words, r, c - 1, node, found);
        board[r][c] = ch;
        remaining[node] -= got;  // prune branches with nothing left to find
        return got;
    }
};
`,
    java: `import java.util.ArrayList;
import java.util.List;

class Solution {
    private static class Node {
        Node[] children = new Node[26];
        String word;    // set on the node where a word ends
        int remaining;  // words still to find in this subtree
    }

    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node node = root;
            for (int i = 0; i < w.length(); i++) {
                int c = w.charAt(i) - 'a';
                if (node.children[c] == null) {
                    node.children[c] = new Node();
                }
                node = node.children[c];
                node.remaining++;
            }
            node.word = w;
        }

        List<String> found = new ArrayList<>();
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                dfs(board, r, c, root, found);
            }
        }
        return found;
    }

    // returns how many new words were found below (r, c)
    private int dfs(char[][] board, int r, int c, Node parent, List<String> found) {
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) {
            return 0;
        }
        char ch = board[r][c];
        if (ch == '#') {
            return 0;  // already on the current path
        }
        Node node = parent.children[ch - 'a'];
        if (node == null || node.remaining == 0) {
            return 0;  // no word continues this way
        }
        int got = 0;
        if (node.word != null) {
            found.add(node.word);
            node.word = null;  // report each word once
            got++;
        }
        board[r][c] = '#';
        got += dfs(board, r + 1, c, node, found);
        got += dfs(board, r - 1, c, node, found);
        got += dfs(board, r, c + 1, node, found);
        got += dfs(board, r, c - 1, node, found);
        board[r][c] = ch;
        node.remaining -= got;  // prune branches with nothing left to find
        return got;
    }
}
`,
  },

  // ───────────────────────────── Stack ─────────────────────────────
  'min-stack': {
    leetcodeNumber: 155,
    python: `class MinStack:

    def __init__(self):
        self.items = []  # (value, smallest value at or below this entry)

    def push(self, val: int) -> None:
        low = val if not self.items else min(val, self.items[-1][1])
        self.items.append((val, low))

    def pop(self) -> None:
        self.items.pop()

    def top(self) -> int:
        return self.items[-1][0]

    def getMin(self) -> int:
        return self.items[-1][1]


# Your MinStack object will be instantiated and called as such:
# obj = MinStack()
# obj.push(val)
# obj.pop()
# param_3 = obj.top()
# param_4 = obj.getMin()
`,
    cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class MinStack {
public:
    MinStack() {}

    void push(int val) {
        int low = items.empty() ? val : min(val, items.back().second);
        items.push_back({val, low});
    }

    void pop() {
        items.pop_back();
    }

    int top() {
        return items.back().first;
    }

    int getMin() {
        return items.back().second;
    }

private:
    vector<pair<int, int>> items;  // (value, smallest value at or below this entry)
};

/**
 * Your MinStack object will be instantiated and called as such:
 * MinStack* obj = new MinStack();
 * obj->push(val);
 * obj->pop();
 * int param_3 = obj->top();
 * int param_4 = obj->getMin();
 */
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class MinStack {
    // each entry is {value, smallest value at or below this entry}
    private final Deque<int[]> items = new ArrayDeque<>();

    public MinStack() {
    }

    public void push(int val) {
        int low = items.isEmpty() ? val : Math.min(val, items.peek()[1]);
        items.push(new int[] {val, low});
    }

    public void pop() {
        items.pop();
    }

    public int top() {
        return items.peek()[0];
    }

    public int getMin() {
        return items.peek()[1];
    }
}

/**
 * Your MinStack object will be instantiated and called as such:
 * MinStack obj = new MinStack();
 * obj.push(val);
 * obj.pop();
 * int param_3 = obj.top();
 * int param_4 = obj.getMin();
 */
`,
  },
  'queue-using-stacks': {
    leetcodeNumber: 232,
    python: `class MyQueue:

    def __init__(self):
        self.inbox = []   # newest element on top
        self.outbox = []  # oldest element on top

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox

    def _refill(self) -> None:
        # only pour when outbox is empty, or newer items would jump the line
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())


# Your MyQueue object will be instantiated and called as such:
# obj = MyQueue()
# obj.push(x)
# param_2 = obj.pop()
# param_3 = obj.peek()
# param_4 = obj.empty()
`,
    cpp: `#include <stack>
using namespace std;

class MyQueue {
public:
    MyQueue() {}

    void push(int x) {
        inbox.push(x);
    }

    int pop() {
        refill();
        int front = outbox.top();
        outbox.pop();
        return front;
    }

    int peek() {
        refill();
        return outbox.top();
    }

    bool empty() {
        return inbox.empty() && outbox.empty();
    }

private:
    stack<int> inbox;   // newest element on top
    stack<int> outbox;  // oldest element on top

    // only pour when outbox is empty, or newer items would jump the line
    void refill() {
        if (outbox.empty()) {
            while (!inbox.empty()) {
                outbox.push(inbox.top());
                inbox.pop();
            }
        }
    }
};

/**
 * Your MyQueue object will be instantiated and called as such:
 * MyQueue* obj = new MyQueue();
 * obj->push(x);
 * int param_2 = obj->pop();
 * int param_3 = obj->peek();
 * bool param_4 = obj->empty();
 */
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class MyQueue {
    private final Deque<Integer> inbox = new ArrayDeque<>();   // newest element on top
    private final Deque<Integer> outbox = new ArrayDeque<>();  // oldest element on top

    public MyQueue() {
    }

    public void push(int x) {
        inbox.push(x);
    }

    public int pop() {
        refill();
        return outbox.pop();
    }

    public int peek() {
        refill();
        return outbox.peek();
    }

    public boolean empty() {
        return inbox.isEmpty() && outbox.isEmpty();
    }

    // only pour when outbox is empty, or newer items would jump the line
    private void refill() {
        if (outbox.isEmpty()) {
            while (!inbox.isEmpty()) {
                outbox.push(inbox.pop());
            }
        }
    }
}

/**
 * Your MyQueue object will be instantiated and called as such:
 * MyQueue obj = new MyQueue();
 * obj.push(x);
 * int param_2 = obj.pop();
 * int param_3 = obj.peek();
 * boolean param_4 = obj.empty();
 */
`,
  },
};

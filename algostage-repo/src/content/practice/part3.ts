import type { PracticeProblem } from '../types';

// Practice set, part 3: prefix sums, palindromes, more linked lists, more trees,
// tries and the classic stack-design problems. All statements, hints and
// explanations are original.

export const PRACTICE_PART3: PracticeProblem[] = [
  // ───────────────────────────── Arrays & Hashing ─────────────────────────────
  {
    id: 'subarray-sum-equals-k',
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `A budgeting app records each day's net cash flow in the list \`nums\`. Values can be positive (money in), negative (money out) or zero.

Count how many contiguous runs of days (non-empty slices of \`nums\`) have a total of exactly \`k\`. Two runs count as different whenever they start or end on a different day, even if they hold the same numbers.`,
    examples: [
      {
        input: 'nums = [1, 2, 3, -2, 2], k = 3',
        output: '4',
        explanation: 'The runs [1, 2], [3], [2, 3, -2] and [3, -2, 2] each add up to 3.',
      },
      {
        input: 'nums = [0, 0, 0], k = 0',
        output: '6',
        explanation: 'Every one of the 6 possible runs (three of length 1, two of length 2, one of length 3) sums to 0.',
      },
    ],
    constraints: ['1 <= len(nums) <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7'],
    functionName: 'subarray_sum',
    starterCode: `def subarray_sum(nums, k):
    """Return how many contiguous slices of nums add up to k."""
    pass
`,
    tests: [
      { args: [[1, 2, 3, -2, 2], 3], expected: 4 },
      { args: [[0, 0, 0], 0], expected: 6 },
      { args: [[2, 2, 2], 4], expected: 2 },
      { args: [[5], 5], expected: 1 },
      { args: [[5], 3], expected: 0 },
      { args: [[-1, -1, 1], 0], expected: 1 },
      { args: [[3, -3, 3, -3], 0], expected: 4, hidden: true },
      { args: [[1, -1, 1, -1, 1], 1], expected: 6, hidden: true },
      { args: [[4, 1, -2, 7, -5, 3], 5], expected: 4, hidden: true },
    ],
    hints: [
      'Negative numbers break the sliding-window idea: growing a window can make its sum go down. Think about running totals instead.',
      'If the running total after index j is S, then a slice ending at j sums to k exactly when some earlier running total equals S - k.',
      'Keep a dictionary counting how often each running total has appeared, seeded with {0: 1} for the empty prefix. Add the count of S - k before recording S.',
    ],
    solution: `def subarray_sum(nums, k):
    seen = {0: 1}  # running total -> how many prefixes reached it
    running = 0
    count = 0
    for num in nums:
        running += num
        count += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return count
`,
    approach:
      'The sum of a slice equals the running total at its end minus the running total just before its start. So for each position, the question becomes: how many earlier running totals equal the current total minus k? Walk the list once, keeping a dictionary that counts how many times each running total has appeared so far. Seed it with a total of 0 seen once, which stands for the empty prefix and lets slices that start at index 0 be counted. Look up current - k before storing the current total so a slice is never empty.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/subarray-sum-equals-k/',
  },

  // ───────────────────────────── 1-D Dynamic Programming ─────────────────────────────
  {
    id: 'longest-palindromic-substring',
    title: 'Longest Palindromic Substring',
    difficulty: 'Medium',
    topic: '1-D Dynamic Programming',
    pattern: 'two_pointers',
    statement: `A palindrome reads the same forwards and backwards, like \`kayak\` or \`3443\`. Given a string \`s\`, return the longest contiguous piece of \`s\` that is a palindrome.

In every test here the longest palindromic piece is unique, so there is exactly one correct answer.`,
    examples: [
      {
        input: 's = "noonmadamx"',
        output: '"madam"',
        explanation: '"noon" is a palindrome of length 4, but "madam" is longer at length 5.',
      },
      {
        input: 's = "xyzzyab"',
        output: '"yzzy"',
        explanation: 'Even-length palindromes count too. "yzzy" is centred between the two z characters.',
      },
    ],
    constraints: [
      '1 <= len(s) <= 1000',
      's contains only lowercase English letters and digits.',
      'The longest palindromic substring is unique.',
    ],
    functionName: 'longest_palindrome',
    starterCode: `def longest_palindrome(s):
    """Return the longest substring of s that is a palindrome."""
    pass
`,
    tests: [
      { args: ['noonmadamx'], expected: 'madam' },
      { args: ['xyzzyab'], expected: 'yzzy' },
      { args: ['a'], expected: 'a' },
      { args: ['racecarxyz'], expected: 'racecar' },
      { args: ['banana'], expected: 'anana' },
      { args: ['aaaa'], expected: 'aaaa' },
      { args: ['abcddcbaxy'], expected: 'abcddcba', hidden: true },
      { args: ['tattarrattat'], expected: 'tattarrattat', hidden: true },
      { args: ['level7up'], expected: 'level', hidden: true },
      { args: ['abcbaxyzzyx'], expected: 'xyzzyx', hidden: true },
    ],
    hints: [
      'Every palindrome has a middle. That middle is either a single character or the gap between two equal characters.',
      'Try each of the 2n - 1 possible middles and grow outward while the characters on both sides match.',
      'Track the start and length of the best palindrome found so far, and slice it out once at the end.',
    ],
    solution: `def longest_palindrome(s):
    best_start, best_len = 0, 0
    for center in range(len(s)):
        # odd-length palindromes centre on s[center]; even ones on the gap after it
        for left, right in ((center, center), (center, center + 1)):
            while left >= 0 and right < len(s) and s[left] == s[right]:
                left -= 1
                right += 1
            length = right - left - 1  # the palindrome is s[left + 1:right]
            if length > best_len:
                best_start, best_len = left + 1, length
    return s[best_start:best_start + best_len]
`,
    approach:
      'A DP table over all (start, end) pairs works but needs O(n^2) memory. A leaner idea uses the same fact the table relies on: a piece is a palindrome when its ends match and its inside is a palindrome. So start from each possible centre, a single character for odd lengths or a pair of neighbours for even lengths, and push two pointers outward while the characters match. When they stop, the span between them is the longest palindrome around that centre. Keep the best span seen and return it.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/longest-palindromic-substring/',
  },

  // ───────────────────────────── Linked List ─────────────────────────────
  {
    id: 'linked-list-cycle',
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `You are given \`head\`, the first node of a singly linked list. Somewhere along the way, the last node might point back to an earlier node instead of to \`None\`, which makes the list loop forever.

Return \`True\` if following \`next\` pointers from \`head\` ever revisits a node, and \`False\` if you eventually reach \`None\`.

In the examples a list is described by its \`values\` and \`pos\`, the index the last node links back to (\`-1\` means no loop). \`pos\` is only used to build the test list; your function receives just \`head\`.`,
    examples: [
      {
        input: 'values = [4, 7, 1, 9], pos = 1',
        output: 'True',
        explanation: 'The node holding 9 links back to the node holding 7, so the walk 7 -> 1 -> 9 -> 7 repeats forever.',
      },
      {
        input: 'values = [3, 6, 9, 12, 15], pos = -1',
        output: 'False',
        explanation: 'The last node points to None, so the walk ends.',
      },
    ],
    constraints: [
      '0 <= number of nodes <= 10^4',
      '-10^5 <= node.val <= 10^5',
      'pos is -1 or a valid index into the list.',
    ],
    functionName: 'has_cycle',
    starterCode: `def has_cycle(head):
    """Return True if the linked list starting at head loops back on itself."""
    pass
`,
    paramKinds: ['cyclic_list'],
    tests: [
      { args: [{ values: [4, 7, 1, 9], pos: 1 }], expected: true },
      { args: [{ values: [3, 6, 9, 12, 15], pos: -1 }], expected: false },
      { args: [{ values: [1, 2], pos: 0 }], expected: true },
      { args: [{ values: [1], pos: -1 }], expected: false },
      { args: [{ values: [], pos: -1 }], expected: false },
      { args: [{ values: [1], pos: 0 }], expected: true },
      { args: [{ values: [1, 2, 3, 4, 5, 6], pos: 5 }], expected: true, hidden: true },
      { args: [{ values: [2, 2, 2, 2], pos: -1 }], expected: false, hidden: true },
      { args: [{ values: [1, 2, 3, 4, 5, 6, 7, 8], pos: 3 }], expected: true, hidden: true },
    ],
    hints: [
      'A set of visited nodes works, but it uses O(n) extra memory. Can you detect a loop with just a couple of pointers?',
      'Imagine two runners on a track: one moves one node per step and the other moves two.',
      'If there is no loop, the fast runner reaches None. If there is one, the fast runner must eventually land on the same node as the slow one.',
    ],
    solution: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
`,
    approach:
      "Move two pointers through the list at different speeds: slow advances one node per step and fast advances two. Without a loop, fast hits None first and the answer is False. With a loop, both pointers end up circling it, and since fast gains exactly one node on slow each step, the gap between them shrinks by one until they meet on the same node. Comparing node identity (is), not values, matters because different nodes can hold the same value. This is Floyd's cycle detection and needs only two pointers of extra memory.",
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/linked-list-cycle/',
  },
  {
    id: 'middle-of-linked-list',
    title: 'Middle of the Linked List',
    difficulty: 'Easy',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `Given \`head\`, the first node of a non-empty singly linked list, return the node in the middle of the list.

When the list has an even number of nodes there are two middle nodes; return the second one (the one closer to the tail). Returning a node returns everything after it too, so the examples show the list from that node onward.`,
    examples: [
      {
        input: 'head = [10, 20, 30, 40, 50]',
        output: '[30, 40, 50]',
        explanation: 'There are 5 nodes, so the third one (30) is the middle.',
      },
      {
        input: 'head = [7, 8, 9, 10]',
        output: '[9, 10]',
        explanation: 'With 4 nodes, 8 and 9 are both in the middle. The second of them, 9, is the answer.',
      },
    ],
    constraints: ['1 <= number of nodes <= 100', '1 <= node.val <= 100'],
    functionName: 'middle_node',
    starterCode: `def middle_node(head):
    """Return the middle node of the list (the second middle if the length is even)."""
    pass
`,
    paramKinds: ['list_node'],
    returnKind: 'list_node',
    tests: [
      { args: [[10, 20, 30, 40, 50]], expected: [30, 40, 50] },
      { args: [[7, 8, 9, 10]], expected: [9, 10] },
      { args: [[5]], expected: [5] },
      { args: [[1, 2]], expected: [2] },
      { args: [[4, 3, 2, 1, 6, 9, 8]], expected: [1, 6, 9, 8] },
      { args: [[1, 2, 3]], expected: [2, 3], hidden: true },
      { args: [[2, 4, 6, 8, 10, 12, 14, 16]], expected: [10, 12, 14, 16], hidden: true },
    ],
    hints: [
      'Counting the nodes first and then walking halfway works in two passes. Can you do it in one?',
      'Use two pointers that start at head, where one moves twice as fast as the other.',
      'When the fast pointer can no longer take a full two-node step, the slow pointer is at the middle. Check that the even case lands on the second middle.',
    ],
    solution: `def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
`,
    approach:
      'Start a slow pointer and a fast pointer at the head. Each step, slow moves one node and fast moves two, so when fast has covered the whole list, slow has covered half of it. The loop stops when fast is None (even length) or sits on the last node (odd length). In the odd case slow is on the exact middle; in the even case it has gone one past the first middle, which is the second middle the problem asks for. One pass, two pointers.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/middle-of-the-linked-list/',
  },

  // ───────────────────────────── Trees ─────────────────────────────
  {
    id: 'lca-bst',
    title: 'Lowest Common Ancestor of a Binary Search Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `You are given \`root\`, the root of a binary search tree (every value in a node's left subtree is smaller than the node, every value in its right subtree is larger, and all values are distinct). You are also given two different nodes \`p\` and \`q\` that are both in the tree.

Return their lowest common ancestor: the deepest node that has both \`p\` and \`q\` in its subtree. A node counts as part of its own subtree, so if \`p\` sits above \`q\`, the answer is \`p\` itself.

\`p\` and \`q\` are node objects. In the examples the tree is written in level order (with \`null\` for gaps), \`p\` and \`q\` are shown by their values, and the output is the value of the node you return.`,
    examples: [
      {
        input: 'root = [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], p = 3, q = 14',
        output: '8',
        explanation: '3 is in the left half of the tree and 14 is in the right half, so the split happens at the root.',
      },
      {
        input: 'root = [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], p = 5, q = 6',
        output: '6',
        explanation: '5 is the left child of 6, so 6 is an ancestor of both (counting itself).',
      },
    ],
    constraints: [
      '2 <= number of nodes <= 10^5',
      'All node values are distinct.',
      'p != q, and both are nodes in the tree.',
    ],
    functionName: 'lowest_common_ancestor',
    starterCode: `def lowest_common_ancestor(root, p, q):
    """Return the lowest node in the BST that has both p and q below it (or is one of them)."""
    pass
`,
    paramKinds: ['tree_node', 'tree_node_ref', 'tree_node_ref'],
    returnKind: 'node_val',
    tests: [
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 3, 14], expected: 8 },
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 5, 6], expected: 6 },
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 2, 6], expected: 4 },
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 10, 14], expected: 12 },
      { args: [[2, 1], 1, 2], expected: 2 },
      { args: [[6, 2, 9], 9, 2], expected: 6 },
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 1, 7], expected: 4, hidden: true },
      { args: [[5, 3, 8, 1, 4, 7, 9, null, 2], 2, 4], expected: 3, hidden: true },
      { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7], 7, 5], expected: 6, hidden: true },
    ],
    hints: [
      'The ordering rule tells you which side of a node each target lives on, just by comparing values.',
      'Start at the root. If both p and q are smaller than the current node, the answer must be in the left subtree; if both are larger, it is in the right subtree.',
      'The first node where p and q are not on the same side (or where the node equals one of them) is the answer.',
    ],
    solution: `def lowest_common_ancestor(root, p, q):
    node = root
    while node:
        if p.val < node.val and q.val < node.val:
            node = node.left
        elif p.val > node.val and q.val > node.val:
            node = node.right
        else:
            return node
    return None
`,
    approach:
      'In a general binary tree you would have to search both subtrees, but a BST tells you where each value lives. Starting at the root, compare both targets with the current node. If both are smaller, every common ancestor below this point is on the left, so step left; if both are larger, step right. Otherwise the targets split here, or the current node is one of them, and that node is the lowest common ancestor. The walk follows a single root-to-node path, so it costs O(h) for a tree of height h with no extra memory.',
    timeComplexity: 'O(h), where h is the height of the tree',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
  },
  {
    id: 'diameter-binary-tree',
    title: 'Diameter of Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `Given \`root\`, the root of a binary tree, return its diameter: the number of edges on the longest path between any two nodes.

A path moves along parent-child links and never visits a node twice. It does not have to go through the root. An empty tree has diameter 0. Trees are written in level order, with \`null\` for missing children.`,
    examples: [
      {
        input: 'root = [1, 2, 3, 4, 5, null, null, 6]',
        output: '4',
        explanation: 'The path 6 -> 4 -> 2 -> 1 -> 3 uses 4 edges, and no path is longer.',
      },
      {
        input: 'root = [1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8]',
        output: '6',
        explanation: 'The longest path, 7 -> 5 -> 3 -> 2 -> 4 -> 6 -> 8, stays inside the left subtree and never touches the root.',
      },
    ],
    constraints: ['0 <= number of nodes <= 10^4', '-100 <= node.val <= 100'],
    functionName: 'diameter_of_binary_tree',
    starterCode: `def diameter_of_binary_tree(root):
    """Return the number of edges on the longest path between two nodes."""
    pass
`,
    paramKinds: ['tree_node'],
    tests: [
      { args: [[1, 2, 3, 4, 5, null, null, 6]], expected: 4 },
      { args: [[1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8]], expected: 6 },
      { args: [[1]], expected: 0 },
      { args: [[1, 2]], expected: 1 },
      { args: [[]], expected: 0 },
      { args: [[1, 2, 3, null, null, 4, 5]], expected: 3 },
      { args: [[1, 2, null, 3, null, 4]], expected: 3, hidden: true },
      { args: [[1, 2, 3, 4, 5, 6, 7]], expected: 4, hidden: true },
    ],
    hints: [
      'Any path has a single highest node. At that node, the path goes down into the left subtree and down into the right subtree.',
      'So for each node, the longest path that peaks there is (height of left subtree) + (height of right subtree), counted in edges.',
      "Write one recursive function that returns a node's height and, as a side effect, updates the best left + right sum seen so far.",
    ],
    solution: `def diameter_of_binary_tree(root):
    best = 0

    def height(node):
        # number of nodes on the longest downward path from node
        nonlocal best
        if node is None:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)

    height(root)
    return best
`,
    approach:
      "Every path has one topmost node, and from there it drops into the left subtree and the right subtree. If you know how deep each subtree goes, the longest path peaking at that node has left height + right height edges. A single post-order traversal computes each node's height from its children's heights, and while doing so updates a running best with left + right. Because the best is checked at every node, paths that never touch the root are found too. Each node is visited once.",
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) for the recursion, where h is the height of the tree',
    leetcodeUrl: 'https://leetcode.com/problems/diameter-of-binary-tree/',
  },
  {
    id: 'implement-trie',
    title: 'Implement Trie (Prefix Tree)',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `A trie (prefix tree) stores words letter by letter, so words that start the same way share the same path from the root. Autocomplete boxes and spell checkers use them to answer prefix questions quickly.

Build a class \`Trie\` with these methods (names match LeetCode):

- \`Trie()\` creates an empty trie.
- \`insert(word)\` adds \`word\`.
- \`search(word)\` returns \`True\` if \`word\` was inserted earlier, and \`False\` otherwise.
- \`startsWith(prefix)\` returns \`True\` if at least one inserted word begins with \`prefix\`.

Each test is a sequence of calls. The first list names the operations, the second gives their arguments, and the expected output lists what each call returns (\`null\` for the constructor and for \`insert\`).`,
    examples: [
      {
        input: '["Trie", "insert", "search", "search", "startsWith", "insert", "search"]\n[[], ["code"], ["code"], ["cod"], ["cod"], ["cod"], ["cod"]]',
        output: '[null, null, true, false, true, null, true]',
        explanation: '"cod" is a prefix of "code" but not a stored word until it is inserted on its own.',
      },
      {
        input: '["Trie", "insert", "startsWith", "search"]\n[[], ["go"], ["gone"], ["g"]]',
        output: '[null, null, false, false]',
        explanation: '"gone" is longer than anything stored, and "g" is only a prefix, not a full word.',
      },
    ],
    constraints: [
      '1 <= len(word), len(prefix) <= 2000',
      'word and prefix contain only lowercase English letters.',
      'At most 3 * 10^4 calls in total.',
    ],
    mode: 'design',
    functionName: 'Trie',
    starterCode: `class Trie:
    def __init__(self):
        pass

    def insert(self, word):
        """Add word to the trie."""
        pass

    def search(self, word):
        """Return True if word was inserted before."""
        pass

    def startsWith(self, prefix):
        """Return True if some inserted word begins with prefix."""
        pass
`,
    tests: [
      {
        args: [
          ['Trie', 'insert', 'search', 'search', 'startsWith', 'insert', 'search'],
          [[], ['code'], ['code'], ['cod'], ['cod'], ['cod'], ['cod']],
        ],
        expected: [null, null, true, false, true, null, true],
      },
      {
        args: [
          ['Trie', 'insert', 'startsWith', 'search'],
          [[], ['go'], ['gone'], ['g']],
        ],
        expected: [null, null, false, false],
      },
      {
        args: [
          ['Trie', 'search', 'startsWith'],
          [[], ['a'], ['a']],
        ],
        expected: [null, false, false],
      },
      {
        args: [
          ['Trie', 'insert', 'insert', 'search', 'search', 'startsWith', 'startsWith'],
          [[], ['car'], ['cart'], ['car'], ['cart'], ['ca'], ['cat']],
        ],
        expected: [null, null, null, true, true, true, false],
      },
      {
        args: [
          ['Trie', 'insert', 'startsWith'],
          [[], ['tree'], ['tree']],
        ],
        expected: [null, null, true],
      },
      {
        args: [
          ['Trie', 'insert', 'insert', 'search', 'startsWith', 'search'],
          [[], ['aa'], ['aa'], ['aa'], ['a'], ['a']],
        ],
        expected: [null, null, null, true, true, false],
        hidden: true,
      },
      {
        args: [
          ['Trie', 'insert', 'insert', 'insert', 'search', 'search', 'startsWith', 'search'],
          [[], ['bat'], ['bath'], ['bad'], ['ba'], ['bad'], ['bat'], ['baths']],
        ],
        expected: [null, null, null, null, false, true, true, false],
        hidden: true,
      },
    ],
    hints: [
      'Give each node a map from a letter to a child node. The path from the root spells out a prefix.',
      'search and startsWith both start by walking down the path for their string. They differ only in what they require at the end.',
      'A word can be a prefix of another ("car" and "cart"), so each node needs a flag saying whether a word ends exactly there.',
    ],
    solution: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_word = False


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_word = True

    def _walk(self, text):
        # follow text from the root; None if the path breaks off
        node = self.root
        for ch in text:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_word

    def startsWith(self, prefix):
        return self._walk(prefix) is not None
`,
    approach:
      'Each trie node holds a dictionary of children keyed by letter and a flag that marks whether a word ends at that node. To insert, walk from the root letter by letter, creating missing children, and set the flag on the last node. Both queries share one helper that follows a string down from the root and reports the node it lands on, or None if a letter is missing. startsWith only needs that node to exist; search also needs its end-of-word flag to be set, which is how "car" and "cart" are told apart. Every operation costs time proportional to the length of its string, no matter how many words are stored.',
    timeComplexity: 'O(L) per call, where L is the length of the word or prefix',
    spaceComplexity: 'O(total letters inserted)',
    leetcodeUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
  },
  {
    id: 'word-search-ii',
    title: 'Word Search II',
    difficulty: 'Hard',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `You are given a grid of letters \`board\` and a list of distinct words \`words\`. A word can be traced on the board by starting at any cell and stepping up, down, left or right (not diagonally) to spell it one letter at a time. A single trace may not use the same cell twice.

Return every word from \`words\` that can be traced on the board. The order of the result does not matter.`,
    examples: [
      {
        input: 'board = [["c","a","t"],["o","r","e"],["d","o","g"]], words = ["cat", "core", "dog", "cod", "rat", "tea", "cart"]',
        output: '["cat", "core", "dog", "cod", "rat"]',
        explanation: '"tea" fails because no "a" touches the "e", and "cart" fails because "t" is only diagonal to "r".',
      },
      {
        input: 'board = [["a"]], words = ["a", "b", "aa"]',
        output: '["a"]',
        explanation: '"aa" would need the single cell twice, which is not allowed.',
      },
    ],
    constraints: [
      '1 <= rows, cols <= 12, and every cell is a lowercase English letter.',
      '1 <= len(words) <= 3 * 10^4, 1 <= len(words[i]) <= 10',
      'All words are distinct and use only lowercase English letters.',
    ],
    functionName: 'find_words',
    starterCode: `def find_words(board, words):
    """Return the words that can be traced on the board (any order)."""
    pass
`,
    compare: 'unordered',
    tests: [
      {
        args: [
          [['c', 'a', 't'], ['o', 'r', 'e'], ['d', 'o', 'g']],
          ['cat', 'core', 'dog', 'cod', 'rat', 'tea', 'cart'],
        ],
        expected: ['cat', 'core', 'dog', 'cod', 'rat'],
      },
      { args: [[['a']], ['a', 'b', 'aa']], expected: ['a'] },
      {
        args: [
          [['a', 'b'], ['c', 'd']],
          ['abdc', 'abcd', 'acdb', 'ab', 'ba', 'dcba'],
        ],
        expected: ['abdc', 'acdb', 'ab', 'ba'],
      },
      { args: [[['x', 'y'], ['z', 'w']], ['abc', 'xyz']], expected: [] },
      {
        args: [
          [['s', 'e', 'e'], ['e', 'n', 'd']],
          ['see', 'seen', 'send', 'sends', 'end', 'need', 'dee'],
        ],
        expected: ['see', 'send', 'end', 'need', 'dee'],
      },
      { args: [[['a', 'a'], ['a', 'a']], ['aaaa', 'aaaaa', 'aa']], expected: ['aaaa', 'aa'], hidden: true },
      {
        args: [
          [['p', 'l', 'a', 'n'], ['e', 'a', 't', 'e'], ['r', 'i', 'd', 's']],
          ['plan', 'plate', 'pear', 'tide', 'date', 'rid', 'lane', 'eat', 'diet'],
        ],
        expected: ['plan', 'plate', 'rid', 'lane', 'eat'],
        hidden: true,
      },
    ],
    hints: [
      'Searching the board separately for every word repeats a lot of work when words share beginnings. Can you search for all of them at once?',
      'Put all the words into a trie. Then run a DFS from each cell that walks the board and the trie together, stopping as soon as the letters so far are not a prefix of any word.',
      'When you reach a trie node that ends a word, record it and clear the mark so it is not reported twice. Removing trie branches that have no words left keeps later searches fast.',
    ],
    solution: `def find_words(board, words):
    # build a trie of nested dicts; "$" marks the end of a word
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
        word = node.pop("$", None)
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
    approach:
      'Load every word into a trie so that one board search can look for all of them at once. From each cell, run a depth-first search that moves through the board and the trie in step: a neighbour is only explored if its letter is a child of the current trie node, so dead-end prefixes are cut off immediately. Temporarily overwrite the current cell while it is on the path so it cannot be reused, and restore it on the way back. When the search reaches a node that ends a word, add the word and remove the marker so it is reported once. Deleting trie branches that become empty means later searches skip words that have already been found.',
    timeComplexity: 'O(R * C * 4 * 3^(L-1)) in the worst case, where L is the longest word length',
    spaceComplexity: 'O(total letters in words)',
    leetcodeUrl: 'https://leetcode.com/problems/word-search-ii/',
  },

  // ───────────────────────────── Stack ─────────────────────────────
  {
    id: 'min-stack',
    title: 'Min Stack',
    difficulty: 'Medium',
    topic: 'Stack',
    pattern: 'stack',
    statement: `Build a stack that can also report its smallest element instantly. Implement the class \`MinStack\` (method names match LeetCode):

- \`MinStack()\` creates an empty stack.
- \`push(val)\` puts \`val\` on top.
- \`pop()\` removes the top element (it returns nothing).
- \`top()\` returns the top element without removing it.
- \`getMin()\` returns the smallest element currently in the stack.

Every method must run in O(1) time. \`pop\`, \`top\` and \`getMin\` are only called when the stack is non-empty.

Each test is a sequence of calls: the first list names the operations, the second gives their arguments, and the expected output lists each call's return value (\`null\` for the constructor, \`push\` and \`pop\`).`,
    examples: [
      {
        input: '["MinStack", "push", "push", "push", "getMin", "pop", "getMin", "top"]\n[[], [5], [2], [7], [], [], [], []]',
        output: '[null, null, null, null, 2, null, 2, 2]',
        explanation: 'After pushing 5, 2 and 7 the minimum is 2. Popping 7 leaves 2 on top, and it is still the minimum.',
      },
      {
        input: '["MinStack", "push", "push", "push", "getMin", "pop", "getMin", "pop", "getMin"]\n[[], [3], [1], [1], [], [], [], [], []]',
        output: '[null, null, null, null, 1, null, 1, null, 3]',
        explanation: 'The minimum 1 was pushed twice, so it stays the minimum after one copy is popped.',
      },
    ],
    constraints: [
      '-2^31 <= val <= 2^31 - 1',
      'At most 3 * 10^4 calls in total.',
      'pop, top and getMin are never called on an empty stack.',
    ],
    mode: 'design',
    functionName: 'MinStack',
    starterCode: `class MinStack:
    def __init__(self):
        pass

    def push(self, val):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def getMin(self):
        pass
`,
    tests: [
      {
        args: [
          ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'getMin', 'top'],
          [[], [5], [2], [7], [], [], [], []],
        ],
        expected: [null, null, null, null, 2, null, 2, 2],
      },
      {
        args: [
          ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'getMin', 'pop', 'getMin'],
          [[], [3], [1], [1], [], [], [], [], []],
        ],
        expected: [null, null, null, null, 1, null, 1, null, 3],
      },
      {
        args: [
          ['MinStack', 'push', 'push', 'push', 'getMin', 'top', 'pop', 'getMin', 'top'],
          [[], [-4], [0], [-9], [], [], [], [], []],
        ],
        expected: [null, null, null, null, -9, -9, null, -4, 0],
      },
      {
        args: [
          ['MinStack', 'push', 'top', 'getMin'],
          [[], [42], [], []],
        ],
        expected: [null, null, 42, 42],
      },
      {
        args: [
          ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'pop', 'getMin', 'top'],
          [[], [1], [2], [3], [], [], [], [], []],
        ],
        expected: [null, null, null, null, 1, null, null, 1, 1],
      },
      {
        args: [
          ['MinStack', 'push', 'push', 'push', 'push', 'getMin', 'pop', 'getMin', 'pop', 'getMin', 'pop', 'getMin'],
          [[], [2], [0], [3], [0], [], [], [], [], [], [], []],
        ],
        expected: [null, null, null, null, null, 0, null, 0, null, 0, null, 2],
        hidden: true,
      },
      {
        args: [
          ['MinStack', 'push', 'getMin', 'push', 'getMin', 'pop', 'getMin', 'push', 'top', 'getMin'],
          [[], [10], [], [5], [], [], [], [20], [], []],
        ],
        expected: [null, null, 10, null, 5, null, 10, null, 20, 10],
        hidden: true,
      },
    ],
    hints: [
      'Keeping a single "current minimum" variable breaks when that minimum is popped: what was the minimum before it?',
      'The minimum only depends on what is below a given element, and that never changes while the element is on the stack.',
      'Store, next to each value, the minimum of the stack at the moment it was pushed. Then getMin just reads the top entry.',
    ],
    solution: `class MinStack:
    def __init__(self):
        self.items = []  # (value, smallest value at or below this entry)

    def push(self, val):
        low = val if not self.items else min(val, self.items[-1][1])
        self.items.append((val, low))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def getMin(self):
        return self.items[-1][1]
`,
    approach:
      'The trouble with tracking the minimum in a single variable is popping: once the minimum leaves, you need to know the previous one. Notice that the elements beneath any entry never change while that entry is on the stack, so the minimum at that level is fixed. Store each value together with the minimum of everything at or below it, computed on push as the smaller of the new value and the minimum stored in the current top entry. pop simply discards the top pair, top reads its value and getMin reads its minimum, all in constant time.',
    timeComplexity: 'O(1) per operation',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/min-stack/',
  },
  {
    id: 'queue-using-stacks',
    title: 'Implement Queue using Stacks',
    difficulty: 'Easy',
    topic: 'Stack',
    pattern: 'stack',
    statement: `Build a first-in, first-out queue using only stacks. You may treat a Python list as a stack, but only use \`append\`, \`pop()\` from the end, \`[-1]\` to look at the top, and \`len\`.

Implement the class \`MyQueue\` (method names match LeetCode):

- \`MyQueue()\` creates an empty queue.
- \`push(x)\` adds \`x\` to the back.
- \`pop()\` removes the front element and returns it.
- \`peek()\` returns the front element without removing it.
- \`empty()\` returns \`True\` if the queue has no elements.

\`pop\` and \`peek\` are only called on a non-empty queue. Each test is a sequence of calls: the first list names the operations, the second gives their arguments, and the expected output lists each call's return value (\`null\` for the constructor and \`push\`).`,
    examples: [
      {
        input: '["MyQueue", "push", "push", "peek", "pop", "empty"]\n[[], [4], [9], [], [], []]',
        output: '[null, null, null, 4, 4, false]',
        explanation: '4 went in first, so it is at the front. After it is removed, 9 is still waiting.',
      },
      {
        input: '["MyQueue", "push", "push", "pop", "push", "peek", "pop", "pop", "empty"]\n[[], [1], [2], [], [3], [], [], [], []]',
        output: '[null, null, null, 1, null, 2, 2, 3, true]',
        explanation: 'A push in the middle goes behind everything already waiting.',
      },
    ],
    constraints: ['1 <= x <= 9', 'At most 100 calls in total.', 'pop and peek are never called on an empty queue.'],
    mode: 'design',
    functionName: 'MyQueue',
    starterCode: `class MyQueue:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def peek(self):
        pass

    def empty(self):
        pass
`,
    tests: [
      {
        args: [
          ['MyQueue', 'push', 'push', 'peek', 'pop', 'empty'],
          [[], [4], [9], [], [], []],
        ],
        expected: [null, null, null, 4, 4, false],
      },
      {
        args: [
          ['MyQueue', 'push', 'push', 'pop', 'push', 'peek', 'pop', 'pop', 'empty'],
          [[], [1], [2], [], [3], [], [], [], []],
        ],
        expected: [null, null, null, 1, null, 2, 2, 3, true],
      },
      {
        args: [['MyQueue', 'empty'], [[], []]],
        expected: [null, true],
      },
      {
        args: [
          ['MyQueue', 'push', 'pop', 'empty', 'push', 'peek'],
          [[], [7], [], [], [8], []],
        ],
        expected: [null, null, 7, true, null, 8],
      },
      {
        args: [
          ['MyQueue', 'push', 'push', 'push', 'pop', 'push', 'pop', 'pop', 'pop', 'empty'],
          [[], [5], [6], [7], [], [8], [], [], [], []],
        ],
        expected: [null, null, null, null, 5, null, 6, 7, 8, true],
      },
      {
        args: [
          ['MyQueue', 'push', 'push', 'pop', 'peek', 'empty'],
          [[], [3], [3], [], [], []],
        ],
        expected: [null, null, null, 3, 3, false],
        hidden: true,
      },
      {
        args: [
          ['MyQueue', 'push', 'push', 'push', 'push', 'pop', 'pop', 'push', 'peek', 'pop', 'pop', 'peek', 'empty'],
          [[], [1], [2], [3], [4], [], [], [5], [], [], [], [], []],
        ],
        expected: [null, null, null, null, null, 1, 2, null, 3, 3, 4, 5, false],
        hidden: true,
      },
    ],
    hints: [
      'Pouring every element from one stack into another reverses their order, which turns last-in-first-out into first-in-first-out.',
      'Use one stack for incoming pushes and a second stack to serve pops and peeks.',
      'Only pour from the incoming stack when the outgoing one is empty. Pouring while it still has elements would put newer items in front of older ones.',
    ],
    solution: `class MyQueue:
    def __init__(self):
        self.inbox = []   # newest element on top
        self.outbox = []  # oldest element on top

    def push(self, x):
        self.inbox.append(x)

    def _refill(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def pop(self):
        self._refill()
        return self.outbox.pop()

    def peek(self):
        self._refill()
        return self.outbox[-1]

    def empty(self):
        return not self.inbox and not self.outbox
`,
    approach:
      'Keep two stacks: an inbox that receives every push, and an outbox that serves the front of the queue. Moving all elements from the inbox to the outbox reverses them, so the oldest element ends up on top of the outbox. Do that move only when the outbox is empty; otherwise newer elements would jump ahead of older ones still waiting there. Each element is pushed and popped at most twice in total, so although a single pop can occasionally move many elements, the cost averages out to O(1) per operation.',
    timeComplexity: 'O(1) amortized per operation',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/implement-queue-using-stacks/',
  },
];

import type { PracticeProblem } from '../types';

// Practice set, part 2: Trees through Bit Manipulation.
// All statements, examples, hints and approaches are original writing.

export const PRACTICE_PART2: PracticeProblem[] = [
  // ───────────────────────────── Trees ─────────────────────────────
  {
    id: 'invert-tree',
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `Picture a binary tree held up to a mirror. Every node keeps its value, but whatever used to hang on its left now hangs on its right, and vice versa, all the way down.

Write \`invert_tree(root)\` that performs this mirror flip on the tree and returns its root. An empty tree stays empty.`,
    examples: [
      {
        input: 'root = [4,2,7,1,3,6,9]',
        output: '[4,7,2,9,6,3,1]',
        explanation: 'The children of every node trade places, so 7 moves to the left of 4, and 9 ends up as the leftmost leaf.',
      },
      {
        input: 'root = [1,2]',
        output: '[1,null,2]',
        explanation: 'The lone left child becomes a lone right child.',
      },
    ],
    constraints: ['0 <= number of nodes <= 100', '-100 <= node value <= 100'],
    functionName: 'invert_tree',
    starterCode: `def invert_tree(root):
    """Mirror the tree in place and return its root."""
    pass
`,
    paramKinds: ['tree_node'],
    returnKind: 'tree_node',
    tests: [
      { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
      { args: [[2, 1, 3]], expected: [2, 3, 1] },
      { args: [[]], expected: [] },
      { args: [[1]], expected: [1] },
      { args: [[1, 2]], expected: [1, null, 2] },
      { args: [[1, null, 2]], expected: [1, 2] },
      { args: [[1, 2, 3, 4, null, null, 5]], expected: [1, 3, 2, 5, null, null, 4], hidden: true },
      { args: [[5, 4, null, 3, null, 2]], expected: [5, null, 4, null, 3, null, 2], hidden: true },
    ],
    hints: [
      'If you already knew how to mirror the two subtrees, what is left to do at the current node?',
      'Recursively invert the left and right subtrees, then swap them.',
      'The base case is an empty subtree, which is already its own mirror image.',
    ],
    solution: `def invert_tree(root):
    if root is None:
        return None
    root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root
`,
    approach: `A mirrored tree is just a node whose left child is the mirrored right subtree and whose right child is the mirrored left subtree. That definition is already recursive, so the code follows it directly: invert both children and assign them crosswise. An empty subtree needs no work. Every node is touched exactly once.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) for the recursion stack, where h is the tree height',
    leetcodeUrl: 'https://leetcode.com/problems/invert-binary-tree/',
  },
  {
    id: 'max-depth',
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `A family tree is stored as a binary tree. You want to know how many generations it spans: the number of nodes on the longest path that starts at the root and walks down to some leaf.

Write \`max_depth(root)\` that returns that count. An empty tree has depth 0.`,
    examples: [
      {
        input: 'root = [8,3,10,null,null,9,14]',
        output: '3',
        explanation: 'The path 8 -> 10 -> 9 (or 8 -> 10 -> 14) contains three nodes, and no path is longer.',
      },
      {
        input: 'root = [1,null,2,null,3,null,4]',
        output: '4',
        explanation: 'Every node has only a right child, so the tree is a straight chain of four nodes.',
      },
    ],
    constraints: ['0 <= number of nodes <= 10^4', '-100 <= node value <= 100'],
    functionName: 'max_depth',
    starterCode: `def max_depth(root):
    """Return the number of nodes on the longest root-to-leaf path."""
    pass
`,
    paramKinds: ['tree_node'],
    tests: [
      { args: [[8, 3, 10, null, null, 9, 14]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[1]], expected: 1 },
      { args: [[1, 2]], expected: 2 },
      { args: [[1, 2, 3, 4, 5, 6, 7]], expected: 3 },
      { args: [[1, null, 2, null, 3, null, 4]], expected: 4, hidden: true },
      { args: [[1, 2, 3, null, null, 4, null, 5]], expected: 4, hidden: true },
    ],
    hints: [
      'How does the depth of a tree relate to the depths of its two subtrees?',
      "Depth of a node = 1 + the larger of its children's depths; an empty subtree contributes 0.",
    ],
    solution: `def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
`,
    approach: `The deepest path through a node goes into whichever subtree is deeper, plus one for the node itself. An empty subtree has depth 0, which anchors the recursion. Computing this bottom-up visits each node once. A breadth-first walk that counts levels works just as well if you prefer to avoid recursion.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) for the recursion stack',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
  },
  {
    id: 'same-tree',
    title: 'Same Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `Two teammates each built a binary tree from the same spec, and you need to confirm they match. Two trees count as identical only when they have exactly the same shape and every pair of corresponding nodes holds the same value.

Write \`is_same_tree(p, q)\` that returns \`True\` if the trees are identical and \`False\` otherwise.`,
    examples: [
      {
        input: 'p = [1,2,3], q = [1,2,3]',
        output: 'True',
        explanation: 'Same shape, same values at every position.',
      },
      {
        input: 'p = [1,2], q = [1,null,2]',
        output: 'False',
        explanation: 'Both contain the values 1 and 2, but the 2 hangs on different sides, so the shapes differ.',
      },
    ],
    constraints: ['0 <= nodes in each tree <= 100', '-10^4 <= node value <= 10^4'],
    functionName: 'is_same_tree',
    starterCode: `def is_same_tree(p, q):
    """Return True if both trees have identical shape and values."""
    pass
`,
    paramKinds: ['tree_node', 'tree_node'],
    tests: [
      { args: [[1, 2, 3], [1, 2, 3]], expected: true },
      { args: [[1, 2], [1, null, 2]], expected: false },
      { args: [[1, 2, 1], [1, 1, 2]], expected: false },
      { args: [[], []], expected: true },
      { args: [[1], []], expected: false },
      { args: [[5, 3, 8, 1, 4], [5, 3, 8, 1, 4]], expected: true, hidden: true },
      { args: [[5, 3, 8, 1, 4], [5, 3, 8, 1, 6]], expected: false, hidden: true },
      { args: [[0, null, 1], [0, null, 1, 2]], expected: false, hidden: true },
    ],
    hints: [
      'Compare the roots first. What has to be true about the subtrees afterwards?',
      'Handle the cases where one or both nodes are missing before you look at values.',
      'Two trees match when the roots match, the left subtrees match, and the right subtrees match.',
    ],
    solution: `def is_same_tree(p, q):
    if p is None or q is None:
        return p is q
    return (
        p.val == q.val
        and is_same_tree(p.left, q.left)
        and is_same_tree(p.right, q.right)
    )
`,
    approach: `Walk both trees in lockstep. If either current node is missing, the trees agree only if both are missing. Otherwise the values must be equal and both pairs of children must match recursively. The first mismatch short-circuits the whole check.`,
    timeComplexity: 'O(n), where n is the size of the smaller tree',
    spaceComplexity: 'O(h) for the recursion stack',
    leetcodeUrl: 'https://leetcode.com/problems/same-tree/',
  },
  {
    id: 'level-order',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `An org chart is stored as a binary tree, and you want to print it one tier at a time: the CEO first, then everyone directly below, then the next tier, and so on.

Write \`level_order(root)\` that returns a list of levels, top to bottom, where each level is a list of node values read from left to right. An empty tree gives an empty list.`,
    examples: [
      {
        input: 'root = [1,2,3,4,null,null,5]',
        output: '[[1],[2,3],[4,5]]',
        explanation: '4 is the left child of 2 and 5 is the right child of 3; both sit on the third level.',
      },
      {
        input: 'root = [7]',
        output: '[[7]]',
        explanation: 'A single node forms a single level.',
      },
    ],
    constraints: ['0 <= number of nodes <= 2000', '-1000 <= node value <= 1000'],
    functionName: 'level_order',
    starterCode: `def level_order(root):
    """Return the node values grouped by level, top to bottom."""
    pass
`,
    paramKinds: ['tree_node'],
    tests: [
      { args: [[1, 2, 3, 4, null, null, 5]], expected: [[1], [2, 3], [4, 5]] },
      { args: [[]], expected: [] },
      { args: [[7]], expected: [[7]] },
      { args: [[1, 2, 3, 4, 5, 6, 7]], expected: [[1], [2, 3], [4, 5, 6, 7]] },
      { args: [[1, null, 2, null, 3]], expected: [[1], [2], [3]], hidden: true },
      { args: [[10, 5, 15, null, 7, 12]], expected: [[10], [5, 15], [7, 12]], hidden: true },
    ],
    hints: [
      'Depth-first walks jump between levels. Which data structure hands you nodes in the order they were discovered?',
      'Use a queue. Before processing a level, note how many nodes are currently in it.',
      'Pop exactly that many nodes, record their values, and enqueue their children for the next round.',
    ],
    solution: `from collections import deque


def level_order(root):
    if root is None:
        return []
    levels = []
    queue = deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels
`,
    approach: `Breadth-first search naturally visits nodes level by level because a queue serves them in the order they were found. The trick is knowing where one level ends: at the start of each round, the queue holds exactly the current level, so you process that many nodes and push their children. Each round produces one inner list. Every node is enqueued and dequeued once.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(w), where w is the widest level (up to n/2)',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    visualProblemId: 'lc-102-level-order',
  },
  {
    id: 'validate-bst',
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `A binary search tree promises fast lookups, but only if it keeps its ordering rule: for every node, every value in its left subtree is strictly smaller and every value in its right subtree is strictly larger. Duplicates are not allowed.

Write \`is_valid_bst(root)\` that returns \`True\` if the tree obeys this rule everywhere, otherwise \`False\`. An empty tree is valid.`,
    examples: [
      {
        input: 'root = [8,3,10,1,6]',
        output: 'True',
        explanation: '1 < 3 < 6 on the left side, all of them below 8, and 10 is above 8.',
      },
      {
        input: 'root = [10,5,15,null,null,6,20]',
        output: 'False',
        explanation: '6 is a fine left child of 15, but it lives in the right subtree of 10 and is smaller than 10.',
      },
    ],
    constraints: ['0 <= number of nodes <= 10^4', '-2^31 <= node value <= 2^31 - 1'],
    functionName: 'is_valid_bst',
    starterCode: `def is_valid_bst(root):
    """Return True if the tree is a valid binary search tree."""
    pass
`,
    paramKinds: ['tree_node'],
    tests: [
      { args: [[2, 1, 3]], expected: true },
      { args: [[8, 3, 10, 1, 6]], expected: true },
      { args: [[10, 5, 15, null, null, 6, 20]], expected: false },
      { args: [[1]], expected: true },
      { args: [[2, 2, 2]], expected: false },
      { args: [[]], expected: true },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false, hidden: true },
      { args: [[3, 1, 5, 0, 2, 4, 6]], expected: true, hidden: true },
      { args: [[1, null, 1]], expected: false, hidden: true },
    ],
    hints: [
      'Checking each node only against its direct children is not enough. Why?',
      'Every node must fall inside an allowed range that is inherited from all of its ancestors.',
      "Going left tightens the upper bound to the parent's value; going right tightens the lower bound.",
    ],
    solution: `def is_valid_bst(root):
    def check(node, low, high):
        if node is None:
            return True
        if not (low < node.val < high):
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)

    return check(root, float("-inf"), float("inf"))
`,
    approach: `A node can look correct next to its parent and still break the rule for a grandparent higher up. So instead of comparing neighbours, carry an open interval (low, high) down the tree. The root may be anything; stepping left caps values below the current node, stepping right forces values above it. If any node falls outside its interval, the tree is invalid. An in-order traversal that checks the values are strictly increasing is an equally good alternative.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) for the recursion stack',
    leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/',
  },
  {
    id: 'kth-smallest-bst',
    title: 'Kth Smallest Element in a BST',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'tree_traversal',
    statement: `A leaderboard keeps scores in a binary search tree. You want the score that would sit in position \`k\` if all scores were listed from lowest to highest (positions count from 1).

Write \`kth_smallest(root, k)\` that returns that value. You may assume \`1 <= k <=\` the number of nodes.`,
    examples: [
      {
        input: 'root = [5,3,7,2,4,6,8], k = 3',
        output: '4',
        explanation: 'Sorted, the values are 2, 3, 4, 5, 6, 7, 8; the third one is 4.',
      },
      {
        input: 'root = [3,1,4,null,2], k = 2',
        output: '2',
        explanation: 'Sorted order is 1, 2, 3, 4, so the second smallest is 2.',
      },
    ],
    constraints: ['1 <= k <= number of nodes <= 10^4', 'All values are distinct', '0 <= node value <= 10^4'],
    functionName: 'kth_smallest',
    starterCode: `def kth_smallest(root, k):
    """Return the k-th smallest value (1-indexed) in the BST."""
    pass
`,
    paramKinds: ['tree_node', 'plain'],
    tests: [
      { args: [[5, 3, 7, 2, 4, 6, 8], 3], expected: 4 },
      { args: [[2, 1, 3], 1], expected: 1 },
      { args: [[1], 1], expected: 1 },
      { args: [[5, 3, 7, 2, 4, 6, 8], 7], expected: 8 },
      { args: [[3, 1, 4, null, 2], 2], expected: 2 },
      { args: [[6, 4, 8, 2, 5, 7, 9, 1, 3], 5], expected: 5, hidden: true },
      { args: [[4, 3, null, 2, null, 1], 4], expected: 4, hidden: true },
    ],
    hints: [
      'Which traversal order visits the values of a BST in sorted order?',
      'An in-order traversal (left, node, right) yields values smallest first.',
      'Use an explicit stack so you can stop as soon as you have visited k nodes.',
    ],
    solution: `def kth_smallest(root, k):
    stack = []
    node = root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
`,
    approach: `In a binary search tree, an in-order traversal emits values in ascending order. Running it iteratively with a stack lets you count nodes as they are emitted and stop the moment you reach the k-th, without visiting the rest of the tree. You first slide as far left as possible, pushing nodes on the way, then pop, count, and move to the right subtree.`,
    timeComplexity: 'O(h + k)',
    spaceComplexity: 'O(h)',
    leetcodeUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
  },

  // ───────────────────────── Heap / Priority Queue ─────────────────────────
  {
    id: 'kth-largest-element',
    title: 'Kth Largest Element in an Array',
    difficulty: 'Medium',
    topic: 'Heap / Priority Queue',
    pattern: 'hash_map',
    statement: `A contest has finished and you have the list of final scores, in no particular order. You need the score that ranks \`k\`-th from the top. Equal scores still take separate ranks, so this is the k-th value in descending sorted order, not the k-th distinct value.

Write \`find_kth_largest(nums, k)\`. Try to beat a full sort.`,
    examples: [
      {
        input: 'nums = [4,1,7,3,9,2], k = 2',
        output: '7',
        explanation: 'From the top the scores are 9, 7, 4, ... so second place is 7.',
      },
      {
        input: 'nums = [5,5,4,4,3], k = 3',
        output: '4',
        explanation: 'Descending order is 5, 5, 4, 4, 3. The two 5s fill ranks 1 and 2, so rank 3 is a 4.',
      },
    ],
    constraints: ['1 <= k <= len(nums) <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    functionName: 'find_kth_largest',
    starterCode: `def find_kth_largest(nums, k):
    """Return the k-th largest value in nums."""
    pass
`,
    tests: [
      { args: [[4, 1, 7, 3, 9, 2], 2], expected: 7 },
      { args: [[5, 5, 4, 4, 3], 3], expected: 4 },
      { args: [[1], 1], expected: 1 },
      { args: [[-3, -1, -2], 1], expected: -1 },
      { args: [[2, 2, 2, 2], 4], expected: 2 },
      { args: [[10, 9, 8, 7, 6, 5], 6], expected: 5, hidden: true },
      { args: [[3, 6, 1, 8, 8, 2, 5], 3], expected: 6, hidden: true },
    ],
    hints: [
      'Sorting works, but you only care about the top k values.',
      'Keep a min-heap that never holds more than k elements.',
      'Whenever the heap grows past k, drop its smallest element. What sits at the top at the end?',
    ],
    solution: `import heapq


def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]
`,
    approach: `Maintain a min-heap holding the k largest values seen so far. Each new value is pushed, and if the heap now has k + 1 items, the smallest one is evicted because it can no longer be in the top k. After the scan, the heap contains exactly the k largest values and its minimum, at index 0, is the k-th largest overall. Quickselect can achieve O(n) on average, but the heap is simpler and has a dependable bound.`,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
  },
  {
    id: 'last-stone-weight',
    title: 'Last Stone Weight',
    difficulty: 'Easy',
    topic: 'Heap / Priority Queue',
    pattern: 'hash_map',
    statement: `A pile of rocks is fed into a crusher, two at a time. Each round, the crusher grabs the two heaviest rocks and smashes them together. If they weigh the same, both turn to dust. If not, the lighter one is destroyed and the heavier one survives with its weight reduced by the lighter one's weight.

Rounds continue while at least two rocks remain. Write \`last_stone_weight(stones)\` that returns the weight of the rock left at the end, or \`0\` if nothing is left.`,
    examples: [
      {
        input: 'stones = [3,7,2,8,1]',
        output: '1',
        explanation: '8 and 7 leave a 1. Then 3 and 2 leave a 1. Then two 1s cancel, and the last remaining 1 is the answer.',
      },
      {
        input: 'stones = [4,4]',
        output: '0',
        explanation: 'The two equal rocks destroy each other, so nothing remains.',
      },
    ],
    constraints: ['1 <= len(stones) <= 30', '1 <= stones[i] <= 1000'],
    functionName: 'last_stone_weight',
    starterCode: `def last_stone_weight(stones):
    """Return the weight of the final rock, or 0 if none remain."""
    pass
`,
    tests: [
      { args: [[3, 7, 2, 8, 1]], expected: 1 },
      { args: [[5]], expected: 5 },
      { args: [[4, 4]], expected: 0 },
      { args: [[10, 4]], expected: 6 },
      { args: [[1, 1, 1]], expected: 1 },
      { args: [[9, 3, 2, 10]], expected: 0, hidden: true },
      { args: [[6, 6, 2]], expected: 2, hidden: true },
    ],
    hints: [
      'Each round you need the two largest values from a collection that keeps changing.',
      "A max-heap gives you the largest element quickly. Python's heapq is a min-heap, so store negated weights.",
    ],
    solution: `import heapq


def last_stone_weight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        first = -heapq.heappop(heap)
        second = -heapq.heappop(heap)
        if first != second:
            heapq.heappush(heap, -(first - second))
    return -heap[0] if heap else 0
`,
    approach: `The simulation is straightforward; the only question is how to find the two heaviest rocks quickly each round. A max-heap does that in logarithmic time. Python only ships a min-heap, so the weights are stored as negatives. Pop two, push back the difference if it is non-zero, and repeat until at most one rock is left.`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/last-stone-weight/',
  },
  {
    id: 'k-closest-points',
    title: 'K Closest Points to Origin',
    difficulty: 'Medium',
    topic: 'Heap / Priority Queue',
    pattern: 'hash_map',
    statement: `A delivery hub sits at the origin \`(0, 0)\` of a city grid, and \`points\` lists the coordinates of customers as \`[x, y]\` pairs. Dispatch wants the \`k\` customers nearest to the hub by straight-line (Euclidean) distance.

Write \`k_closest(points, k)\` that returns those \`k\` points in any order. The inputs are chosen so the answer is unique.`,
    examples: [
      {
        input: 'points = [[1,2],[3,4],[-1,0]], k = 2',
        output: '[[1,2],[-1,0]]',
        explanation: 'Squared distances are 5, 25 and 1, so the two nearest are [-1,0] and [1,2].',
      },
      {
        input: 'points = [[-5,4],[3,-3],[1,6],[0,2]], k = 1',
        output: '[[0,2]]',
        explanation: '[0,2] is only 2 units away; every other point is farther than 4.',
      },
    ],
    constraints: ['1 <= k <= len(points) <= 10^4', '-10^4 <= x, y <= 10^4', 'The k nearest points are uniquely determined'],
    functionName: 'k_closest',
    starterCode: `def k_closest(points, k):
    """Return the k points nearest to the origin, in any order."""
    pass
`,
    compare: 'unordered',
    tests: [
      { args: [[[1, 2], [3, 4], [-1, 0]], 2], expected: [[1, 2], [-1, 0]] },
      { args: [[[0, 0]], 1], expected: [[0, 0]] },
      { args: [[[2, 2], [-1, -1], [5, 0], [0, 3]], 3], expected: [[2, 2], [-1, -1], [0, 3]] },
      { args: [[[1, 1], [2, 2]], 2], expected: [[1, 1], [2, 2]] },
      { args: [[[-5, 4], [3, -3], [1, 6], [0, 2]], 1], expected: [[0, 2]] },
      { args: [[[6, 1], [-2, -2], [4, 4], [1, -3], [7, 7]], 2], expected: [[-2, -2], [1, -3]], hidden: true },
      { args: [[[3, 3], [3, 3], [1, 1]], 2], expected: [[1, 1], [3, 3]], hidden: true },
    ],
    hints: [
      'You never need the actual square root: comparing x*x + y*y gives the same ordering.',
      'Sorting all points works in O(n log n). Can you keep only k candidates at a time?',
      'A heap of size k (or heapq.nsmallest with a key) keeps the k best seen so far.',
    ],
    solution: `import heapq


def k_closest(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] * p[0] + p[1] * p[1])
`,
    approach: `Distance comparisons can use the squared distance x² + y², which avoids floating point and preserves order. heapq.nsmallest keeps a bounded heap of the k best candidates while scanning, so each point costs O(log k). Writing it by hand looks the same: push each point into a max-heap keyed by distance and pop whenever the heap exceeds k.`,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    leetcodeUrl: 'https://leetcode.com/problems/k-closest-points-to-origin/',
  },

  // ───────────────────────────── Backtracking ─────────────────────────────
  {
    id: 'subsets',
    title: 'Subsets',
    difficulty: 'Medium',
    topic: 'Backtracking',
    pattern: 'tree_traversal',
    statement: `You are building a pizza and \`nums\` lists the available toppings (all distinct). You want to see every possible pizza: any selection of toppings, including the plain one with nothing on it and the one with everything.

Write \`subsets(nums)\` that returns every subset of \`nums\` exactly once. The subsets, and the items within each subset, may come in any order.`,
    examples: [
      {
        input: 'nums = [1,2]',
        output: '[[],[1],[2],[1,2]]',
        explanation: 'Each of the two items is either in or out, giving 2 × 2 = 4 subsets.',
      },
      {
        input: 'nums = [0]',
        output: '[[],[0]]',
        explanation: 'The empty selection plus the selection containing the single item.',
      },
    ],
    constraints: ['0 <= len(nums) <= 10', '-10 <= nums[i] <= 10', 'All values in nums are distinct'],
    functionName: 'subsets',
    starterCode: `def subsets(nums):
    """Return every subset of nums."""
    pass
`,
    compare: 'nested_unordered',
    tests: [
      { args: [[1, 2]], expected: [[], [1], [2], [1, 2]] },
      { args: [[]], expected: [[]] },
      { args: [[0]], expected: [[], [0]] },
      { args: [[1, 2, 3]], expected: [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]] },
      { args: [[4, -1, 7]], expected: [[], [4], [-1], [7], [4, -1], [4, 7], [-1, 7], [4, -1, 7]], hidden: true },
      {
        args: [[5, 6, 7, 8]],
        expected: [
          [], [5], [6], [7], [8], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [7, 8],
          [5, 6, 7], [5, 6, 8], [5, 7, 8], [6, 7, 8], [5, 6, 7, 8],
        ],
        hidden: true,
      },
    ],
    hints: [
      'For each item there are exactly two choices: include it or skip it.',
      'Walk through the items with an index, branching on include/skip, and record the current selection when you run out of items.',
      'Alternatively, start from [[]] and, for each item, add a copy of every existing subset with that item appended.',
    ],
    solution: `def subsets(nums):
    result = []
    chosen = []

    def backtrack(start):
        result.append(chosen[:])
        for i in range(start, len(nums)):
            chosen.append(nums[i])
            backtrack(i + 1)
            chosen.pop()

    backtrack(0)
    return result
`,
    approach: `Think of a decision tree where each level decides about one more item. The backtracking function records the current selection, then tries extending it with each item after the last one chosen, recursing and undoing the choice afterwards. Only moving forward through the list guarantees each subset is produced once and never in two different orders. There are 2^n subsets and copying each costs up to n.`,
    timeComplexity: 'O(n · 2^n)',
    spaceComplexity: 'O(n) besides the output',
    leetcodeUrl: 'https://leetcode.com/problems/subsets/',
  },
  {
    id: 'permutations',
    title: 'Permutations',
    difficulty: 'Medium',
    topic: 'Backtracking',
    pattern: 'tree_traversal',
    statement: `A band has a set of songs (given as distinct numbers in \`nums\`) and wants to consider every possible running order for the setlist, using each song exactly once.

Write \`permute(nums)\` that returns all orderings of \`nums\`. The orderings themselves may be listed in any order, but each ordering must be the sequence as played.`,
    examples: [
      {
        input: 'nums = [1,2]',
        output: '[[1,2],[2,1]]',
        explanation: 'Either song can open, and the other closes.',
      },
      {
        input: 'nums = [1,2,3]',
        output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]',
        explanation: 'Three choices for the opener, two for the middle, one for the closer: 3! = 6.',
      },
    ],
    constraints: ['1 <= len(nums) <= 6', '-10 <= nums[i] <= 10', 'All values in nums are distinct'],
    functionName: 'permute',
    starterCode: `def permute(nums):
    """Return every ordering of nums."""
    pass
`,
    compare: 'unordered',
    tests: [
      { args: [[1, 2]], expected: [[1, 2], [2, 1]] },
      { args: [[0]], expected: [[0]] },
      { args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
      { args: [[-1, 4]], expected: [[-1, 4], [4, -1]] },
      { args: [[5, -1, 0]], expected: [[5, -1, 0], [5, 0, -1], [-1, 5, 0], [-1, 0, 5], [0, 5, -1], [0, -1, 5]], hidden: true },
      {
        args: [[1, 2, 3, 4]],
        expected: [
          [1, 2, 3, 4], [1, 2, 4, 3], [1, 3, 2, 4], [1, 3, 4, 2], [1, 4, 2, 3], [1, 4, 3, 2],
          [2, 1, 3, 4], [2, 1, 4, 3], [2, 3, 1, 4], [2, 3, 4, 1], [2, 4, 1, 3], [2, 4, 3, 1],
          [3, 1, 2, 4], [3, 1, 4, 2], [3, 2, 1, 4], [3, 2, 4, 1], [3, 4, 1, 2], [3, 4, 2, 1],
          [4, 1, 2, 3], [4, 1, 3, 2], [4, 2, 1, 3], [4, 2, 3, 1], [4, 3, 1, 2], [4, 3, 2, 1],
        ],
        hidden: true,
      },
    ],
    hints: [
      'Fill the setlist one slot at a time. Which songs are still available for the next slot?',
      'Track which items are already used; try each unused one, recurse, then undo the choice.',
      'When the current ordering has the same length as nums, record a copy of it.',
    ],
    solution: `def permute(nums):
    result = []
    order = []
    used = [False] * len(nums)

    def backtrack():
        if len(order) == len(nums):
            result.append(order[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                order.append(x)
                backtrack()
                order.pop()
                used[i] = False

    backtrack()
    return result
`,
    approach: `Build each ordering position by position. At every step, any item not yet placed can go next, so the function loops over unused items, places one, recurses to fill the remaining positions, and then removes it so the next candidate can be tried. A boolean array marks which items are in use. When all positions are filled, a copy of the ordering is saved. There are n! orderings, each of length n.`,
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n) besides the output',
    leetcodeUrl: 'https://leetcode.com/problems/permutations/',
  },
  {
    id: 'combination-sum',
    title: 'Combination Sum',
    difficulty: 'Medium',
    topic: 'Backtracking',
    pattern: 'tree_traversal',
    statement: `A vending machine accepts coins whose values are listed in \`candidates\` (distinct positive integers), and you have an unlimited supply of each. List every distinct multiset of coins whose values add up to exactly \`target\`.

Write \`combination_sum(candidates, target)\`. Two combinations are the same if they use the same coins the same number of times, regardless of order. Return them in any order; return \`[]\` if no combination works.`,
    examples: [
      {
        input: 'candidates = [3,4,5], target = 8',
        output: '[[3,5],[4,4]]',
        explanation: '3 + 5 = 8 and 4 + 4 = 8. Nothing else works: 3 + 3 = 6 falls short and 3 + 3 + 3 = 9 overshoots.',
      },
      {
        input: 'candidates = [2,4], target = 7',
        output: '[]',
        explanation: 'Any mix of 2s and 4s is even, so an odd target is impossible.',
      },
    ],
    constraints: ['1 <= len(candidates) <= 30', '1 <= candidates[i] <= 40, all distinct', '1 <= target <= 40'],
    functionName: 'combination_sum',
    starterCode: `def combination_sum(candidates, target):
    """Return every combination of candidates (reuse allowed) summing to target."""
    pass
`,
    compare: 'nested_unordered',
    tests: [
      { args: [[3, 4, 5], 8], expected: [[3, 5], [4, 4]] },
      { args: [[2], 1], expected: [] },
      { args: [[1], 3], expected: [[1, 1, 1]] },
      { args: [[7], 7], expected: [[7]] },
      { args: [[2, 4], 7], expected: [] },
      { args: [[2, 5, 3], 10], expected: [[2, 2, 2, 2, 2], [2, 2, 3, 3], [2, 3, 5], [5, 5]], hidden: true },
      { args: [[4, 6, 9], 12], expected: [[4, 4, 4], [6, 6]], hidden: true },
    ],
    hints: [
      'To avoid listing [3,5] and [5,3] separately, only ever pick coins in a fixed order.',
      'Recurse with a starting index: you may reuse the current coin, or move on to later ones, but never go back.',
      'Stop a branch as soon as the remaining amount goes below zero; sorting first lets you break out of the loop early.',
    ],
    solution: `def combination_sum(candidates, target):
    candidates = sorted(candidates)
    result = []
    chosen = []

    def backtrack(start, remaining):
        if remaining == 0:
            result.append(chosen[:])
            return
        for i in range(start, len(candidates)):
            coin = candidates[i]
            if coin > remaining:
                break
            chosen.append(coin)
            backtrack(i, remaining - coin)
            chosen.pop()

    backtrack(0, target)
    return result
`,
    approach: `Explore combinations with backtracking, keeping track of how much of the target is still left. To make each multiset appear only once, coins are chosen in non-decreasing index order: after picking coin i you may pick coin i again or any later coin, but never an earlier one. Sorting the candidates means that once a coin is larger than the remaining amount, every later coin is too, so the loop can stop. A branch that reaches exactly zero is recorded.`,
    timeComplexity: 'O(n^(t/m)) in the worst case, where t is the target and m the smallest coin',
    spaceComplexity: 'O(t/m) for the recursion depth, besides the output',
    leetcodeUrl: 'https://leetcode.com/problems/combination-sum/',
  },

  // ─────────────────────────────── Graphs ───────────────────────────────
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A satellite photo of an archipelago has been turned into a grid of characters: \`"1"\` marks land and \`"0"\` marks water. Land cells belong to the same island when they touch horizontally or vertically (diagonal contact does not count). Everything outside the grid is water.

Write \`num_islands(grid)\` that returns how many separate islands appear in the photo.`,
    examples: [
      {
        input: 'grid = [["1","1","0"],["0","1","0"],["0","0","1"]]',
        output: '2',
        explanation: 'The three connected land cells in the top-left form one island; the bottom-right cell is a second one.',
      },
      {
        input: 'grid = [["1","0","1"],["0","1","0"],["1","0","1"]]',
        output: '5',
        explanation: 'The land cells only touch diagonally, so each one is its own island.',
      },
    ],
    constraints: ['1 <= rows, cols <= 300', 'grid[r][c] is "0" or "1"'],
    functionName: 'num_islands',
    starterCode: `def num_islands(grid):
    """Return the number of islands of "1" cells in the grid."""
    pass
`,
    tests: [
      { args: [[['1', '1', '0'], ['0', '1', '0'], ['0', '0', '1']]], expected: 2 },
      { args: [[['0']]], expected: 0 },
      { args: [[['1']]], expected: 1 },
      { args: [[['1', '0', '1', '0', '1']]], expected: 3 },
      { args: [[['1', '1'], ['1', '1']]], expected: 1 },
      { args: [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]], expected: 5, hidden: true },
      { args: [[['1', '1', '1'], ['1', '0', '1'], ['1', '1', '1']]], expected: 1, hidden: true },
      { args: [[['0', '0'], ['0', '0']]], expected: 0, hidden: true },
    ],
    hints: [
      'Treat each land cell as a graph node with edges to its land neighbours.',
      'Scan the grid. Each time you find land you have not seen, you have found a new island.',
      'From that cell, flood-fill (DFS or BFS) the whole island and mark it visited, for example by turning it into "0".',
    ],
    solution: `def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1":
                continue
            count += 1
            grid[r][c] = "0"
            stack = [(r, c)]
            while stack:
                i, j = stack.pop()
                for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= x < rows and 0 <= y < cols and grid[x][y] == "1":
                        grid[x][y] = "0"
                        stack.append((x, y))
    return count
`,
    approach: `The grid is an implicit graph and each island is one connected component. Scan every cell; when you hit land, count a new island and immediately flood-fill everything connected to it, sinking each cell to water so it is never counted again. The flood fill uses an explicit stack, which avoids Python's recursion limit on large islands. Every cell is visited a constant number of times.`,
    timeComplexity: 'O(rows · cols)',
    spaceComplexity: 'O(rows · cols) in the worst case for the stack',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/',
  },
  {
    id: 'course-schedule',
    title: 'Course Schedule',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A university offers \`num_courses\` courses numbered \`0\` to \`num_courses - 1\`. Each pair \`[a, b]\` in \`prerequisites\` means course \`b\` must be completed before you can enroll in course \`a\`.

Write \`can_finish(num_courses, prerequisites)\` that returns \`True\` if there is some order in which a student can complete every course, and \`False\` if the requirements make that impossible.`,
    examples: [
      {
        input: 'num_courses = 3, prerequisites = [[1,0],[2,1]]',
        output: 'True',
        explanation: 'Take 0, then 1, then 2.',
      },
      {
        input: 'num_courses = 2, prerequisites = [[0,1],[1,0]]',
        output: 'False',
        explanation: 'Each course waits on the other, so neither can ever be started.',
      },
    ],
    constraints: ['1 <= num_courses <= 2000', '0 <= len(prerequisites) <= 5000', '0 <= a, b < num_courses'],
    functionName: 'can_finish',
    starterCode: `def can_finish(num_courses, prerequisites):
    """Return True if every course can be completed."""
    pass
`,
    tests: [
      { args: [3, [[1, 0], [2, 1]]], expected: true },
      { args: [2, [[0, 1], [1, 0]]], expected: false },
      { args: [1, []], expected: true },
      { args: [4, [[1, 0], [2, 1], [3, 2], [1, 3]]], expected: false },
      { args: [3, []], expected: true },
      { args: [5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]]], expected: true, hidden: true },
      { args: [2, [[0, 0]]], expected: false, hidden: true },
      { args: [6, [[1, 0], [2, 1], [4, 3], [5, 4], [3, 5]]], expected: false, hidden: true },
    ],
    hints: [
      'Model courses as nodes and each prerequisite as a directed edge b -> a. When is finishing impossible?',
      'It is impossible exactly when the graph contains a cycle.',
      'Repeatedly take any course with no unmet prerequisites and remove its outgoing edges. Did you manage to take all of them?',
    ],
    solution: `from collections import deque


def can_finish(num_courses, prerequisites):
    unlocks = [[] for _ in range(num_courses)]
    waiting_on = [0] * num_courses
    for course, before in prerequisites:
        unlocks[before].append(course)
        waiting_on[course] += 1

    ready = deque(c for c in range(num_courses) if waiting_on[c] == 0)
    taken = 0
    while ready:
        c = ready.popleft()
        taken += 1
        for nxt in unlocks[c]:
            waiting_on[nxt] -= 1
            if waiting_on[nxt] == 0:
                ready.append(nxt)
    return taken == num_courses
`,
    approach: `Draw an arrow from each prerequisite to the course it unlocks; finishing everything is possible exactly when this directed graph has no cycle. Kahn's algorithm checks that by simulating a semester plan: start with every course that has no prerequisites, and each time you take one, decrement the waiting count of the courses it unlocks. Courses whose count drops to zero become available. If a cycle exists, the courses on it never reach zero, so fewer than num_courses get taken.`,
    timeComplexity: 'O(V + E), courses plus prerequisites',
    spaceComplexity: 'O(V + E)',
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule/',
  },
  {
    id: 'rotting-oranges',
    title: 'Rotting Oranges',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A crate of fruit is laid out as a grid. Each cell is \`0\` (empty), \`1\` (a fresh orange) or \`2\` (a rotten orange). Every minute, each rotten orange spoils any fresh orange directly above, below, left or right of it.

Write \`oranges_rotting(grid)\` that returns how many minutes pass until no fresh orange remains. If some fresh orange can never be reached by the rot, return \`-1\`. If there are no fresh oranges to begin with, the answer is \`0\`.`,
    examples: [
      {
        input: 'grid = [[2,1,1,1]]',
        output: '3',
        explanation: 'The rot travels one cell to the right each minute and needs three minutes to reach the far end.',
      },
      {
        input: 'grid = [[2,0,1]]',
        output: '-1',
        explanation: 'The empty cell blocks the spread, so the orange on the right stays fresh forever.',
      },
    ],
    constraints: ['1 <= rows, cols <= 10', 'grid[r][c] is 0, 1 or 2'],
    functionName: 'oranges_rotting',
    starterCode: `def oranges_rotting(grid):
    """Return minutes until no fresh orange remains, or -1 if impossible."""
    pass
`,
    tests: [
      { args: [[[2, 1, 1, 1]]], expected: 3 },
      { args: [[[2, 0, 1]]], expected: -1 },
      { args: [[[0]]], expected: 0 },
      { args: [[[2]]], expected: 0 },
      { args: [[[1]]], expected: -1 },
      { args: [[[2, 1, 0], [1, 1, 0], [0, 1, 1]]], expected: 4 },
      { args: [[[2, 1, 1], [0, 0, 1], [1, 1, 1]]], expected: 6, hidden: true },
      { args: [[[2, 1], [1, 2]]], expected: 1, hidden: true },
      { args: [[[1, 1, 0], [0, 0, 0], [0, 1, 2]]], expected: -1, hidden: true },
    ],
    hints: [
      'The rot spreads outward from all rotten oranges at once, one step per minute. Which search explores in layers?',
      'Put every initially rotten orange in a queue, then run BFS one layer (one minute) at a time.',
      'Count fresh oranges up front and decrement as they rot; if any are left when the queue empties, return -1.',
    ],
    solution: `from collections import deque


def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1

    minutes = 0
    while queue and fresh:
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < rows and 0 <= y < cols and grid[x][y] == 1:
                    grid[x][y] = 2
                    fresh -= 1
                    queue.append((x, y))
        minutes += 1
    return minutes if fresh == 0 else -1
`,
    approach: `This is a multi-source breadth-first search. All initially rotten oranges start in the queue together, and each BFS layer corresponds to one minute of spreading. While processing a layer, every fresh neighbour is marked rotten and queued for the next minute. Tracking the number of fresh oranges lets you stop as soon as none remain and detect unreachable ones at the end.`,
    timeComplexity: 'O(rows · cols)',
    spaceComplexity: 'O(rows · cols)',
    leetcodeUrl: 'https://leetcode.com/problems/rotting-oranges/',
  },

  // ─────────────────────── 1-D Dynamic Programming ───────────────────────
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: '1-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `You are walking up a staircase with \`n\` steps. With each stride you can go up either one step or two steps.

Write \`climb_stairs(n)\` that returns how many different sequences of strides take you from the bottom to exactly the top step.`,
    examples: [
      {
        input: 'n = 3',
        output: '3',
        explanation: 'The sequences are 1+1+1, 1+2 and 2+1.',
      },
      {
        input: 'n = 4',
        output: '5',
        explanation: '1+1+1+1, 1+1+2, 1+2+1, 2+1+1 and 2+2.',
      },
    ],
    constraints: ['1 <= n <= 45'],
    functionName: 'climb_stairs',
    starterCode: `def climb_stairs(n):
    """Return the number of ways to climb n steps taking 1 or 2 at a time."""
    pass
`,
    tests: [
      { args: [1], expected: 1 },
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [4], expected: 5 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
      { args: [20], expected: 10946, hidden: true },
      { args: [35], expected: 14930352, hidden: true },
    ],
    hints: [
      'Think about your very last stride onto step n. Where could you have been standing just before it?',
      'ways(n) = ways(n - 1) + ways(n - 2).',
      'You only ever need the previous two values, so two variables are enough.',
    ],
    solution: `def climb_stairs(n):
    one_back, two_back = 1, 1
    for _ in range(n - 1):
        one_back, two_back = one_back + two_back, one_back
    return one_back
`,
    approach: `Every way of reaching step n ends with either a one-step stride from step n - 1 or a two-step stride from step n - 2, and those two groups never overlap. So the count for n is the sum of the counts for the two steps below it, which is the Fibonacci recurrence. Building up from the bottom with two rolling variables avoids the exponential blow-up of naive recursion and uses constant memory.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/',
    visualProblemId: 'lc-70-climbing-stairs',
  },
  {
    id: 'house-robber',
    title: 'House Robber',
    difficulty: 'Medium',
    topic: '1-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `You are collecting donations along a street of houses, and \`nums[i]\` is what house \`i\` will give. The neighbours talk to each other, though: if you knock on two houses that are next to each other, both get annoyed and the whole street refuses. So you may never visit two adjacent houses.

Write \`rob(nums)\` that returns the largest total you can collect. An empty street yields \`0\`.`,
    examples: [
      {
        input: 'nums = [3,1,4,1,5]',
        output: '12',
        explanation: 'Visit houses 0, 2 and 4 for 3 + 4 + 5 = 12.',
      },
      {
        input: 'nums = [4,1,1,9]',
        output: '13',
        explanation: 'Skipping two houses in a row is allowed: take 4 and 9.',
      },
    ],
    constraints: ['0 <= len(nums) <= 100', '0 <= nums[i] <= 400'],
    functionName: 'rob',
    starterCode: `def rob(nums):
    """Return the maximum total from non-adjacent houses."""
    pass
`,
    tests: [
      { args: [[3, 1, 4, 1, 5]], expected: 12 },
      { args: [[5]], expected: 5 },
      { args: [[2, 9]], expected: 9 },
      { args: [[]], expected: 0 },
      { args: [[4, 1, 1, 9]], expected: 13 },
      { args: [[10, 1, 1, 10, 1, 1, 10]], expected: 30, hidden: true },
      { args: [[0, 0, 0]], expected: 0, hidden: true },
      { args: [[6, 7, 1, 30, 8, 2, 4]], expected: 41, hidden: true },
    ],
    hints: [
      'At each house you either take it or skip it. What does each choice imply about the previous house?',
      'best(i) = max(best(i - 1), best(i - 2) + nums[i]).',
      'Like climbing stairs, you only need to remember the last two best totals.',
    ],
    solution: `def rob(nums):
    skip, take = 0, 0
    for amount in nums:
        skip, take = take, max(take, skip + amount)
    return take
`,
    approach: `Walk down the street keeping two numbers: the best total up to the previous house, and the best total up to the house before that. At the current house you either skip it, keeping the previous best, or visit it, adding its amount to the best from two houses back. The larger of those is the new best. Greedy rules like "always take the bigger neighbour" fail, but this recurrence considers both options at every step.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'Medium',
    topic: '1-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `A cashier needs to hand out exactly \`amount\` in change using coins whose values are listed in \`coins\`. There is an unlimited supply of every coin type.

Write \`coin_change(coins, amount)\` that returns the fewest coins needed to make exactly \`amount\`, or \`-1\` if it cannot be done. Making \`0\` takes zero coins.`,
    examples: [
      {
        input: 'coins = [1,3,4], amount = 6',
        output: '2',
        explanation: '3 + 3 uses two coins. Grabbing the biggest coin first (4 + 1 + 1) would use three.',
      },
      {
        input: 'coins = [2], amount = 3',
        output: '-1',
        explanation: 'Only even totals can be made from 2s.',
      },
    ],
    constraints: ['1 <= len(coins) <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    functionName: 'coin_change',
    starterCode: `def coin_change(coins, amount):
    """Return the minimum number of coins to make amount, or -1."""
    pass
`,
    tests: [
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[2], 3], expected: -1 },
      { args: [[5], 0], expected: 0 },
      { args: [[1], 7], expected: 7 },
      { args: [[2, 5, 10], 27], expected: 4 },
      { args: [[3, 7], 5], expected: -1, hidden: true },
      { args: [[4, 9, 13], 30], expected: 3, hidden: true },
      { args: [[7], 14], expected: 2, hidden: true },
    ],
    hints: [
      'Always using the largest coin that fits can give the wrong answer. Try it on coins [1,3,4] and amount 6.',
      'Let best[x] be the fewest coins that make x. If the last coin used is c, the rest makes x - c.',
      'best[x] = 1 + min(best[x - c]) over every coin c <= x, with best[0] = 0. Unreachable amounts stay at infinity.',
    ],
    solution: `def coin_change(coins, amount):
    best = [0] + [float("inf")] * amount
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x and best[x - c] + 1 < best[x]:
                best[x] = best[x - c] + 1
    return best[amount] if best[amount] != float("inf") else -1
`,
    approach: `Build a table where best[x] is the minimum number of coins summing to x. Zero needs no coins. For any larger x, consider each coin c that fits: using it leaves x - c, which has already been solved, so best[x] is one more than the smallest of those. Amounts that no combination can reach stay at infinity, and that maps to -1. Filling the table bottom-up checks every amount against every coin once.`,
    timeComplexity: 'O(amount · len(coins))',
    spaceComplexity: 'O(amount)',
    leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
  },
  {
    id: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    topic: '1-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `You have a log of daily readings in \`nums\`. You may cross out any readings you like, but you cannot reorder the rest. What is the longest sequence you can keep in which every reading is strictly greater than the one before it?

Write \`length_of_lis(nums)\` that returns that length.`,
    examples: [
      {
        input: 'nums = [3,1,8,2,5,9]',
        output: '4',
        explanation: 'Keep 1, 2, 5, 9. No strictly increasing selection of five readings exists.',
      },
      {
        input: 'nums = [5,5,5]',
        output: '1',
        explanation: 'Equal values do not count as increasing, so only one reading can be kept.',
      },
    ],
    constraints: ['1 <= len(nums) <= 2500', '-10^4 <= nums[i] <= 10^4'],
    functionName: 'length_of_lis',
    starterCode: `def length_of_lis(nums):
    """Return the length of the longest strictly increasing subsequence."""
    pass
`,
    tests: [
      { args: [[3, 1, 8, 2, 5, 9]], expected: 4 },
      { args: [[5, 5, 5]], expected: 1 },
      { args: [[1]], expected: 1 },
      { args: [[9, 7, 5, 3]], expected: 1 },
      { args: [[1, 2, 3, 4, 5]], expected: 5 },
      { args: [[4, 10, 4, 3, 8, 9]], expected: 3, hidden: true },
      { args: [[0, 8, 4, 12, 2, 10, 6, 14, 1, 9]], expected: 4, hidden: true },
    ],
    hints: [
      'A quadratic DP works: for each index, the longest run ending there is 1 + the best run ending at an earlier, smaller value.',
      'For O(n log n): keep tails[L] = the smallest possible last value of an increasing run of length L + 1.',
      'For each number, binary-search the first tail that is >= it and replace it, or append if none is.',
    ],
    solution: `from bisect import bisect_left


def length_of_lis(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
`,
    approach: `Keep a list tails where tails[L] is the smallest value that can end a strictly increasing run of length L + 1. A smaller ending is always better because it leaves more room to extend. This list stays sorted, so for each new number a binary search finds the first tail that is not smaller: replacing it records a cheaper way to reach that length, and if no such tail exists the number extends the longest run. The length of tails is the answer, although the list itself is not necessarily a valid subsequence.`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/',
  },
  {
    id: 'word-break',
    title: 'Word Break',
    difficulty: 'Medium',
    topic: '1-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `Someone typed a sentence without spaces, giving you the string \`s\`. You have a dictionary \`words\`. Decide whether \`s\` can be cut into pieces so that every piece is a dictionary word. Words may be used any number of times.

Write \`word_break(s, words)\` that returns \`True\` or \`False\`.`,
    examples: [
      {
        input: 's = "sunflowerfield", words = ["sun","flower","field"]',
        output: 'True',
        explanation: 'It splits as "sun" + "flower" + "field".',
      },
      {
        input: 's = "abcd", words = ["ab","abc","d"]',
        output: 'True',
        explanation: 'Taking "ab" first leaves "cd", which fails, but "abc" + "d" works. Greedy choices are not enough.',
      },
    ],
    constraints: ['1 <= len(s) <= 300', '1 <= len(words) <= 1000', 'Only lowercase English letters'],
    functionName: 'word_break',
    starterCode: `def word_break(s, words):
    """Return True if s can be split into dictionary words."""
    pass
`,
    tests: [
      { args: ['sunflowerfield', ['sun', 'flower', 'field']], expected: true },
      { args: ['applepie', ['apple', 'pi']], expected: false },
      { args: ['abab', ['ab']], expected: true },
      { args: ['abc', ['a', 'b', 'c']], expected: true },
      { args: ['abcd', ['ab', 'abc', 'd']], expected: true },
      { args: ['carpetcar', ['car', 'pet', 'carp']], expected: true, hidden: true },
      { args: ['ladder', ['lad', 'adder', 'la']], expected: false, hidden: true },
      { args: ['xyz', ['xy', 'yz']], expected: false, hidden: true },
    ],
    hints: [
      'Ask a smaller question: can the first i characters be split into words?',
      'Prefix i is splittable if some earlier prefix j is splittable and s[j:i] is a dictionary word.',
      'Put the words in a set, and only look back as far as the longest word.',
    ],
    solution: `def word_break(s, words):
    vocab = set(words)
    longest = max(map(len, vocab), default=0)
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(max(0, i - longest), i):
            if ok[j] and s[j:i] in vocab:
                ok[i] = True
                break
    return ok[len(s)]
`,
    approach: `Let ok[i] mean that the first i characters can be split into dictionary words; the empty prefix trivially can. For each end position i, look for a cut point j where ok[j] is already true and the piece s[j:i] is in the dictionary. Storing the words in a set makes each lookup fast, and limiting j to the longest word length skips pointless checks. The answer is ok[len(s)].`,
    timeComplexity: 'O(n · L²), where L is the longest word length (each slice costs O(L))',
    spaceComplexity: 'O(n + total dictionary size)',
    leetcodeUrl: 'https://leetcode.com/problems/word-break/',
  },

  // ─────────────────────── 2-D Dynamic Programming ───────────────────────
  {
    id: 'unique-paths',
    title: 'Unique Paths',
    difficulty: 'Medium',
    topic: '2-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `A warehouse robot starts in the top-left corner of an \`m\` by \`n\` grid of aisles (\`m\` rows, \`n\` columns) and must reach the bottom-right corner. It can only move one cell right or one cell down at a time.

Write \`unique_paths(m, n)\` that returns how many distinct routes the robot can take.`,
    examples: [
      {
        input: 'm = 2, n = 3',
        output: '3',
        explanation: 'The routes are right-right-down, right-down-right and down-right-right.',
      },
      {
        input: 'm = 1, n = 5',
        output: '1',
        explanation: 'With a single row, the only option is to keep moving right.',
      },
    ],
    constraints: ['1 <= m, n <= 100', 'The answer fits in a 32-bit signed integer'],
    functionName: 'unique_paths',
    starterCode: `def unique_paths(m, n):
    """Return the number of right/down routes across an m x n grid."""
    pass
`,
    tests: [
      { args: [3, 3], expected: 6 },
      { args: [1, 1], expected: 1 },
      { args: [1, 5], expected: 1 },
      { args: [2, 3], expected: 3 },
      { args: [4, 4], expected: 20 },
      { args: [3, 6], expected: 21, hidden: true },
      { args: [10, 10], expected: 48620, hidden: true },
      { args: [5, 1], expected: 1, hidden: true },
    ],
    hints: [
      'The robot reaches any cell either from the cell above or from the cell to its left.',
      'paths[r][c] = paths[r - 1][c] + paths[r][c - 1], and every cell in the first row or column has exactly one path.',
      'You can keep just one row and update it in place from left to right.',
    ],
    solution: `def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]
`,
    approach: `Every route into a cell arrives from directly above or directly to the left, so the number of routes to a cell is the sum of those two neighbours. Cells along the top row and left column can only be reached one way. Processing the grid row by row, a single array is enough: before the update row[c] holds the value from above, and row[c - 1] already holds the new value to the left. (The count also equals the binomial coefficient C(m + n - 2, m - 1).)`,
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/unique-paths/',
  },
  {
    id: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    topic: '2-D Dynamic Programming',
    pattern: 'dynamic_programming',
    statement: `A diff tool compares two versions of a text. A subsequence is what you get by deleting zero or more characters from a string while keeping the rest in order. The longest subsequence the two strings share tells you how much of the text survived unchanged.

Write \`longest_common_subsequence(a, b)\` that returns the length of the longest subsequence common to both strings. If they share nothing, return \`0\`.`,
    examples: [
      {
        input: 'a = "planet", b = "plant"',
        output: '5',
        explanation: 'Deleting the "e" from "planet" gives "plant", which is all of b.',
      },
      {
        input: 'a = "kitten", b = "sitting"',
        output: '4',
        explanation: '"ittn" appears in order inside both strings, and nothing longer does.',
      },
    ],
    constraints: ['0 <= len(a), len(b) <= 1000', 'Only lowercase English letters'],
    functionName: 'longest_common_subsequence',
    starterCode: `def longest_common_subsequence(a, b):
    """Return the length of the longest common subsequence of a and b."""
    pass
`,
    tests: [
      { args: ['planet', 'plant'], expected: 5 },
      { args: ['abc', 'xyz'], expected: 0 },
      { args: ['same', 'same'], expected: 4 },
      { args: ['a', ''], expected: 0 },
      { args: ['kitten', 'sitting'], expected: 4 },
      { args: ['abcbdab', 'bdcaba'], expected: 4, hidden: true },
      { args: ['aaaa', 'aa'], expected: 2, hidden: true },
      { args: ['xmjyauz', 'mzjawxu'], expected: 4, hidden: true },
    ],
    hints: [
      'Compare the last characters of two prefixes. What happens when they match, and when they do not?',
      'If a[i] == b[j], extend the answer for the shorter prefixes by 1. Otherwise drop one character from either string and take the better result.',
      'A table of size (len(a) + 1) x (len(b) + 1) holds every prefix pair; one row at a time is enough.',
    ],
    solution: `def longest_common_subsequence(a, b):
    prev = [0] * (len(b) + 1)
    for ch in a:
        cur = [0] * (len(b) + 1)
        for j, other in enumerate(b, 1):
            if ch == other:
                cur[j] = prev[j - 1] + 1
            else:
                cur[j] = max(prev[j], cur[j - 1])
        prev = cur
    return prev[-1]
`,
    approach: `Define L(i, j) as the answer for the first i characters of a and the first j characters of b. If the last characters of those prefixes match, they can both be used, giving L(i - 1, j - 1) + 1. If they differ, at least one of them is not in the common subsequence, so take the better of dropping one from a or one from b. Empty prefixes give 0. Each row only depends on the previous row, so two rows of length len(b) + 1 are enough.`,
    timeComplexity: 'O(len(a) · len(b))',
    spaceComplexity: 'O(len(b))',
    leetcodeUrl: 'https://leetcode.com/problems/longest-common-subsequence/',
  },

  // ───────────────────────── Greedy & Intervals ─────────────────────────
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'dynamic_programming',
    statement: `A shop records its daily profit (negative on bad days) in \`nums\`. Find the best streak: the run of one or more consecutive days whose profits add up to the largest total.

Write \`max_subarray(nums)\` that returns that largest total. The streak must contain at least one day, so if every day lost money the answer is the smallest loss.`,
    examples: [
      {
        input: 'nums = [2,-5,3,4,-1,2,-8,1]',
        output: '8',
        explanation: 'Days 2 through 5 give 3 + 4 - 1 + 2 = 8. Including the dip of -1 is worth it to reach the 2.',
      },
      {
        input: 'nums = [-4,-2,-7]',
        output: '-2',
        explanation: 'Every streak loses money, so the best you can do is the single day with -2.',
      },
    ],
    constraints: ['1 <= len(nums) <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    functionName: 'max_subarray',
    starterCode: `def max_subarray(nums):
    """Return the largest sum of a non-empty contiguous run."""
    pass
`,
    tests: [
      { args: [[2, -5, 3, 4, -1, 2, -8, 1]], expected: 8 },
      { args: [[-3]], expected: -3 },
      { args: [[-4, -2, -7]], expected: -2 },
      { args: [[1, 2, 3]], expected: 6 },
      { args: [[5, -9, 6]], expected: 6 },
      { args: [[0, -1, 0]], expected: 0, hidden: true },
      { args: [[8, -3, -4, 9, -20, 5]], expected: 10, hidden: true },
    ],
    hints: [
      'Consider the best streak that ends exactly on today. How does it relate to the best one ending yesterday?',
      "Either today extends yesterday's best streak, or today starts a fresh streak. Pick whichever is larger.",
      'If the running sum ever drops below zero, carrying it forward can only hurt.',
    ],
    solution: `def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best
`,
    approach: `This is Kadane's algorithm. Scan left to right while tracking the best sum of a run that ends at the current element. That run either extends the previous one or starts fresh at the current element, whichever is bigger; starting fresh wins exactly when the previous run had gone negative. The overall answer is the largest of these running values. Starting from nums[0] rather than 0 correctly handles arrays that are all negative.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-subarray/',
  },
  {
    id: 'jump-game',
    title: 'Jump Game',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'two_pointers',
    statement: `A frog sits on the first of a row of lily pads. The number on pad \`i\`, \`nums[i]\`, is the farthest the frog can jump forward from that pad: it may land on any pad from \`i + 1\` up to \`i + nums[i]\`. A \`0\` means the frog cannot move from that pad.

Write \`can_jump(nums)\` that returns \`True\` if the frog can reach the last pad, otherwise \`False\`.`,
    examples: [
      {
        input: 'nums = [1,2,0,1]',
        output: 'True',
        explanation: 'Hop 1 to pad 1, then jump 2 to pad 3, the last one.',
      },
      {
        input: 'nums = [2,0,1,0,4]',
        output: 'False',
        explanation: 'From the first three pads the frog can reach at most pad 3, which has a 0, so pad 4 is out of reach.',
      },
    ],
    constraints: ['1 <= len(nums) <= 10^4', '0 <= nums[i] <= 10^5'],
    functionName: 'can_jump',
    starterCode: `def can_jump(nums):
    """Return True if the last index is reachable from index 0."""
    pass
`,
    tests: [
      { args: [[1, 2, 0, 1]], expected: true },
      { args: [[2, 0, 1, 0, 4]], expected: false },
      { args: [[0]], expected: true },
      { args: [[0, 1]], expected: false },
      { args: [[3, 0, 0, 0]], expected: true },
      { args: [[1, 1, 1, 0, 1]], expected: false, hidden: true },
      { args: [[4, 0, 0, 0, 0, 0]], expected: false, hidden: true },
      { args: [[2, 5, 0, 0, 0, 0, 1]], expected: true, hidden: true },
    ],
    hints: [
      'You do not need the exact route, only how far the frog could possibly get.',
      'Walk left to right keeping the farthest index reachable so far.',
      'If you ever step onto an index beyond that farthest point, you are stuck.',
    ],
    solution: `def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
    return True
`,
    approach: `Keep one number: the farthest pad reachable using the pads seen so far. Walk forward through the pads; if the current index is beyond that frontier, there is a gap the frog can never cross, so the answer is False. Otherwise, the frog could stand here, so extend the frontier to i + nums[i] if that is farther. Surviving the whole scan means the last pad is within reach.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/jump-game/',
  },
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'stack',
    statement: `A meeting-room calendar holds bookings as \`[start, end]\` pairs, in no particular order. You want a clean view of when the room is busy, so combine any bookings that overlap into a single block. Bookings that merely touch, where one ends exactly when the next starts, also combine.

Write \`merge_intervals(intervals)\` that returns the merged blocks sorted by start time.`,
    examples: [
      {
        input: 'intervals = [[6,8],[1,3],[2,4]]',
        output: '[[1,4],[6,8]]',
        explanation: '[1,3] and [2,4] overlap and become [1,4]; [6,8] stands alone.',
      },
      {
        input: 'intervals = [[1,2],[2,3]]',
        output: '[[1,3]]',
        explanation: 'The two bookings touch at time 2, so they form one continuous block.',
      },
    ],
    constraints: ['0 <= len(intervals) <= 10^4', '0 <= start <= end <= 10^4'],
    functionName: 'merge_intervals',
    starterCode: `def merge_intervals(intervals):
    """Merge overlapping intervals and return them sorted by start."""
    pass
`,
    tests: [
      { args: [[[1, 4], [2, 6], [8, 10]]], expected: [[1, 6], [8, 10]] },
      { args: [[[5, 7]]], expected: [[5, 7]] },
      { args: [[[1, 2], [2, 3]]], expected: [[1, 3]] },
      { args: [[[6, 8], [1, 3], [2, 4]]], expected: [[1, 4], [6, 8]] },
      { args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]] },
      { args: [[]], expected: [] },
      { args: [[[0, 0], [1, 1]]], expected: [[0, 0], [1, 1]], hidden: true },
      { args: [[[3, 5], [1, 2], [6, 9], [4, 6]]], expected: [[1, 2], [3, 9]], hidden: true },
    ],
    hints: [
      'Overlaps are hard to spot in random order. What ordering makes overlapping intervals sit next to each other?',
      'Sort by start. Then each interval can only overlap the last block you have built.',
      "If the next start is <= the last block's end, stretch that block's end; otherwise start a new block.",
    ],
    solution: `def merge_intervals(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
`,
    approach: `Sorting by start time lines intervals up so that anything overlapping the current block must come right after it. Walk the sorted list while building the output: if an interval starts no later than the end of the last block, it overlaps (or touches), so extend that block's end to the larger of the two ends. Otherwise there is a gap, and the interval begins a new block. Remember to take the max, because an interval can be completely contained in the current block.`,
    timeComplexity: 'O(n log n) for the sort',
    spaceComplexity: 'O(n) for the output',
    leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/',
  },

  // ─────────────────────────── Bit Manipulation ───────────────────────────
  {
    id: 'single-number',
    title: 'Single Number',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    pattern: 'hash_map',
    statement: `A coat check hands out tickets in matching pairs, one for the coat and one for the guest. At closing time you dump all the ticket numbers into \`nums\`: every number shows up exactly twice except one, whose partner went missing.

Write \`single_number(nums)\` that returns the unpaired number. Aim for linear time and constant extra memory.`,
    examples: [
      {
        input: 'nums = [2,3,5,3,2]',
        output: '5',
        explanation: '2 and 3 each appear twice; 5 appears once.',
      },
      {
        input: 'nums = [-1,-1,-6]',
        output: '-6',
        explanation: 'Negative numbers work the same way.',
      },
    ],
    constraints: ['1 <= len(nums) <= 3 · 10^4 (always odd)', '-3 · 10^4 <= nums[i] <= 3 · 10^4', 'Exactly one value appears once; all others appear exactly twice'],
    functionName: 'single_number',
    starterCode: `def single_number(nums):
    """Return the value that appears only once."""
    pass
`,
    tests: [
      { args: [[4, 1, 4]], expected: 1 },
      { args: [[7]], expected: 7 },
      { args: [[2, 3, 5, 3, 2]], expected: 5 },
      { args: [[-1, -1, -6]], expected: -6 },
      { args: [[0, 9, 9]], expected: 0 },
      { args: [[10, 20, 30, 20, 10]], expected: 30, hidden: true },
      { args: [[-3, 8, -3]], expected: 8, hidden: true },
    ],
    hints: [
      'A set or counter solves it, but uses extra memory. Is there an operation where pairs cancel out?',
      'XOR has x ^ x == 0 and x ^ 0 == x, and the order of operations does not matter.',
      'XOR all the numbers together; every pair vanishes and only the single value remains.',
    ],
    solution: `def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result
`,
    approach: `Exclusive-or has three handy properties: any number XORed with itself is 0, XOR with 0 changes nothing, and the order of the operations does not matter. So if you XOR every number in the list together, each duplicated pair cancels to 0 no matter where its two copies appear, leaving only the unpaired value. This uses a single integer of state instead of a set.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/single-number/',
  },
];

// The AlgoStage DSA Sheet: one list, 12 topics, every problem verified.
// Core problems are the must-dos for each topic; "extra" problems are additional
// practice that fits the same topic. A problem may appear under more than one
// topic (e.g. Two Sum under Arrays and Hashing); progress is tracked per problem.

export interface SheetEntry {
  id: string;
  extra?: boolean;
}

export interface SheetTopic {
  id: string;
  title: string;
  subtopics: string[];
  problems: SheetEntry[];
}

const core = (...ids: string[]): SheetEntry[] => ids.map((id) => ({ id }));
const extra = (...ids: string[]): SheetEntry[] => ids.map((id) => ({ id, extra: true }));

export const DSA_SHEET: SheetTopic[] = [
  {
    id: 'arrays',
    title: 'Arrays',
    subtopics: ['Array traversal', 'Two pointers', 'Sliding window', 'Prefix sums', "Kadane's Algorithm", 'In-place modification', 'Matrix traversal', 'Intervals'],
    problems: [
      ...core('two-sum', 'best-time-stock', 'product-except-self', 'maximum-subarray', 'three-sum', 'container-most-water', 'subarray-sum-equals-k'),
      ...extra('two-sum-sorted', 'jump-game'),
    ],
  },
  {
    id: 'strings',
    title: 'Strings',
    subtopics: ['Character frequency counting', 'Two pointers', 'Sliding window', 'String parsing', 'Palindromes', 'Anagrams', 'Substrings'],
    problems: [
      ...core('valid-anagram', 'valid-palindrome', 'longest-substring-no-repeat', 'longest-repeating-replacement', 'group-anagrams', 'longest-palindromic-substring'),
      ...extra('min-window-substring'),
    ],
  },
  {
    id: 'linked-lists',
    title: 'Linked Lists',
    subtopics: ['Traversal', 'Slow and fast pointers', 'Cycle detection', 'Reversing a linked list', 'Merging linked lists', 'Finding the middle', 'Dummy node technique', 'Pointer manipulation'],
    problems: core('reverse-linked-list', 'linked-list-cycle', 'middle-of-linked-list', 'merge-two-sorted-lists', 'remove-nth-from-end', 'reorder-list'),
  },
  {
    id: 'trees-tries',
    title: 'Trees and Tries',
    subtopics: ['DFS', 'BFS / level-order traversal', 'Preorder traversal', 'Inorder traversal', 'Postorder traversal', 'Binary Search Trees', 'Tree height and depth', 'Lowest Common Ancestor', 'Tree construction', 'Trie insertion', 'Prefix search', 'Word search'],
    problems: [
      ...core('max-depth', 'invert-tree', 'level-order', 'validate-bst', 'lca-bst', 'diameter-binary-tree', 'implement-trie', 'word-search-ii'),
      ...extra('same-tree', 'kth-smallest-bst'),
    ],
  },
  {
    id: 'stacks-queues',
    title: 'Stacks and Queues',
    subtopics: ['Stack operations', 'Queue operations', 'Monotonic stack', 'Parentheses matching', 'Expression evaluation', 'BFS queues', 'Min/max tracking'],
    problems: core('valid-parentheses', 'min-stack', 'eval-rpn', 'daily-temperatures', 'largest-rectangle-histogram', 'queue-using-stacks'),
  },
  {
    id: 'graphs',
    title: 'Graphs',
    subtopics: ['Graph representation', 'Adjacency lists', 'BFS', 'DFS', 'Connected components', 'Cycle detection', 'Topological sort', 'Shortest path', 'Multi-source BFS', 'Union Find', "Dijkstra's Algorithm"],
    problems: core('number-of-islands', 'clone-graph', 'course-schedule', 'rotting-oranges', 'pacific-atlantic', 'network-delay-time', 'redundant-connection', 'word-ladder'),
  },
  {
    id: 'dp-recursion',
    title: 'Dynamic Programming and Recursion',
    subtopics: ['Base cases', 'Recursive calls', 'Backtracking', 'Subsets', 'Permutations', 'Combinations', 'Memoization', 'Tabulation', '1D DP', '2D DP', 'Knapsack', 'Subsequences', 'State transitions'],
    problems: [
      ...core('climbing-stairs', 'house-robber', 'coin-change', 'longest-increasing-subsequence', 'longest-common-subsequence', 'unique-paths', 'subsets', 'permutations', 'combination-sum'),
      ...extra('word-break'),
    ],
  },
  {
    id: 'heaps',
    title: 'Heaps',
    subtopics: ['Min heap', 'Max heap', 'Top K elements', 'Kth largest / smallest', 'Running median', 'Merging sorted data', 'Two-heap pattern'],
    problems: [
      ...core('kth-largest-element', 'top-k-frequent', 'k-closest-points', 'merge-k-sorted-lists', 'find-median-data-stream', 'task-scheduler'),
      ...extra('last-stone-weight'),
    ],
  },
  {
    id: 'hashing',
    title: 'Hashing',
    subtopics: ['HashMaps', 'HashSets', 'Frequency counting', 'Duplicate detection', 'Value-to-index mapping', 'Grouping', 'Prefix sum + hashmap', 'Caching previously seen values'],
    problems: core('two-sum', 'contains-duplicate', 'valid-anagram', 'group-anagrams', 'longest-consecutive', 'subarray-sum-equals-k'),
  },
  {
    id: 'bits',
    title: 'Bit Manipulation',
    subtopics: ['AND', 'OR', 'XOR', 'NOT', 'Left shift', 'Right shift', 'Checking bits', 'Setting bits', 'Clearing bits', 'XOR cancellation', 'Counting set bits'],
    problems: core('single-number', 'number-of-1-bits', 'counting-bits', 'reverse-bits', 'missing-number', 'sum-of-two-integers'),
  },
  {
    id: 'sorting',
    title: 'Sorting',
    subtopics: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Counting Sort', 'Bucket Sort', 'Custom comparators', 'Interval sorting'],
    problems: core('sort-an-array', 'merge-intervals', 'insert-interval', 'meeting-rooms-ii', 'largest-number'),
  },
  {
    id: 'searching',
    title: 'Searching',
    subtopics: ['Linear search', 'Binary search', 'Binary search on sorted arrays', 'Binary search on answer', 'Rotated arrays', 'Lower bound', 'Upper bound', 'Matrix search'],
    problems: core('binary-search', 'search-rotated-array', 'find-min-rotated', 'search-2d-matrix', 'koko-bananas', 'first-last-position'),
  },
];

/** Every unique problem id on the sheet, in sheet order. */
export const SHEET_PROBLEM_IDS: string[] = Array.from(new Set(DSA_SHEET.flatMap((t) => t.problems.map((p) => p.id))));

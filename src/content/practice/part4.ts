import type { PracticeProblem } from '../types';

// Practice set, part 4: Graphs (second half), Heap / Priority Queue (second half)
// and Binary Search (second half). All statements, hints and explanations are original.

export const PRACTICE_PART4: PracticeProblem[] = [
  // ───────────────────────────────── Graphs ─────────────────────────────────
  {
    id: 'clone-graph',
    title: 'Clone Graph',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A social app stores friendships as an undirected graph. Each person is a \`Node\` with an integer \`val\` and a list \`neighbors\` of the other \`Node\` objects they are friends with. The class is already defined for you as \`Node(val, neighbors)\`, where \`neighbors\` defaults to an empty list.

You are handed one node of a connected graph (or \`None\` for an empty graph). Write \`clone_graph(node)\` that builds a completely independent copy: a brand-new \`Node\` for every person, wired up with the same friendships, and return the copy of the node you were given.

The result must not reuse any of the original \`Node\` objects. In the tests a graph is written as an adjacency list where people are numbered \`1..n\` and you receive person \`1\`.`,
    examples: [
      {
        input: 'adjacency = [[2,4],[1,3],[2,4],[1,3]]',
        output: '[[2,4],[1,3],[2,4],[1,3]]',
        explanation: 'Four people in a ring: 1-2-3-4-1. The copy has the same four friendships, built from new nodes.',
      },
      {
        input: 'adjacency = [[]]',
        output: '[[]]',
        explanation: 'One person with no friends. The copy is a single new node with an empty neighbor list.',
      },
    ],
    constraints: [
      '0 <= number of nodes <= 100',
      'Node values are 1..n and unique; the graph is connected and has no self-loops or repeated edges.',
    ],
    functionName: 'clone_graph',
    starterCode: `def clone_graph(node):
    """Return a deep copy of the graph reachable from node (a Node, or None)."""
    pass
`,
    paramKinds: ['graph'],
    returnKind: 'graph',
    tests: [
      { args: [[[2, 4], [1, 3], [2, 4], [1, 3]]], expected: [[2, 4], [1, 3], [2, 4], [1, 3]] },
      { args: [[[]]], expected: [[]] },
      { args: [[]], expected: [] },
      { args: [[[2], [1]]], expected: [[2], [1]] },
      { args: [[[2, 3], [1, 3], [1, 2]]], expected: [[2, 3], [1, 3], [1, 2]] },
      { args: [[[2], [1, 3], [2, 4], [3, 5], [4]]], expected: [[2], [1, 3], [2, 4], [3, 5], [4]] },
      { args: [[[2, 3, 4], [1], [1], [1]]], expected: [[2, 3, 4], [1], [1], [1]], hidden: true },
      {
        args: [[[2, 3, 4], [1, 3, 4], [1, 2, 4], [1, 2, 3]]],
        expected: [[2, 3, 4], [1, 3, 4], [1, 2, 4], [1, 2, 3]],
        hidden: true,
      },
    ],
    hints: [
      'Every original node needs exactly one copy. How will you find the copy of a node you have already made?',
      'Keep a dictionary from each original node to its clone. It doubles as your "visited" set.',
      "Traverse the graph (BFS or DFS). For each neighbor, create its clone if it does not exist yet, then append that clone to the current clone's neighbor list.",
    ],
    solution: `from collections import deque


def clone_graph(node):
    if node is None:
        return None
    copies = {node: Node(node.val)}
    queue = deque([node])
    while queue:
        cur = queue.popleft()
        for nb in cur.neighbors:
            if nb not in copies:
                copies[nb] = Node(nb.val)
                queue.append(nb)
            copies[cur].neighbors.append(copies[nb])
    return copies[node]
`,
    approach:
      "Walk the graph breadth-first from the given node while keeping a dictionary from each original node to its clone. When you meet a neighbor for the first time, create its clone and queue the original so its edges get copied later. Either way, append the neighbor's clone to the current clone's neighbor list. Because each original is cloned exactly once, cycles do not cause infinite loops and shared friends stay shared in the copy. Each node and edge is processed once.",
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    leetcodeUrl: 'https://leetcode.com/problems/clone-graph/',
  },
  {
    id: 'pacific-atlantic',
    title: 'Pacific Atlantic Water Flow',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `An island is mapped as a grid \`heights\`, where \`heights[r][c]\` is the elevation of that square. The Pacific Ocean touches the island's top row and left column; the Atlantic Ocean touches its bottom row and right column.

When rain falls on a square, the water can run to any of the four neighbouring squares (up, down, left, right) whose elevation is less than or equal to the current one, and from there keep going by the same rule. Water on an edge square can spill straight into the ocean that edge touches.

Write \`pacific_atlantic(heights)\` that returns every cell \`[r, c]\` from which rain can reach both oceans. The cells may be listed in any order.`,
    examples: [
      {
        input: 'heights = [[1,2,3],[8,9,4],[7,6,5]]',
        output: '[[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]',
        explanation:
          'The top-left 1 and top-middle 2 can only drain north or west. Every other cell can run down a slope to both sides.',
      },
      {
        input: 'heights = [[4],[2],[6]]',
        output: '[[0,0],[1,0],[2,0]]',
        explanation: 'In a single column every cell touches both the left (Pacific) and right (Atlantic) edge.',
      },
    ],
    constraints: ['1 <= rows, cols <= 200', '0 <= heights[r][c] <= 10^5'],
    functionName: 'pacific_atlantic',
    starterCode: `def pacific_atlantic(heights):
    """Return the [r, c] cells whose rainwater can reach both oceans."""
    pass
`,
    compare: 'unordered',
    tests: [
      {
        args: [[[1, 2, 3], [8, 9, 4], [7, 6, 5]]],
        expected: [[0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
      },
      { args: [[[1]]], expected: [[0, 0]] },
      { args: [[[3, 3], [3, 3]]], expected: [[0, 0], [0, 1], [1, 0], [1, 1]] },
      { args: [[[5, 4, 3], [4, 3, 2], [3, 2, 1]]], expected: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]] },
      { args: [[[1, 2, 2, 3, 1]]], expected: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]] },
      { args: [[[4], [2], [6]]], expected: [[0, 0], [1, 0], [2, 0]] },
      {
        args: [[[1, 2, 3, 4], [2, 9, 9, 3], [3, 9, 1, 2], [4, 3, 2, 1]]],
        expected: [[0, 3], [1, 1], [1, 2], [2, 1], [3, 0]],
        hidden: true,
      },
      {
        args: [[[10, 10, 10], [10, 1, 10], [10, 10, 10]]],
        expected: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]],
        hidden: true,
      },
    ],
    hints: [
      "Simulating the rain from every cell repeats a lot of work. Try thinking about it from the oceans' side instead.",
      'Water flows downhill, so walk uphill: start from every Pacific edge cell and move to neighbours that are at least as high. Everything you reach can drain to the Pacific.',
      'Do the same from the Atlantic edges, then return the cells that appear in both reachable sets.',
    ],
    solution: `def pacific_atlantic(heights):
    rows, cols = len(heights), len(heights[0])

    def climb(starts):
        seen = set(starts)
        stack = list(starts)
        while stack:
            r, c = stack.pop()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if (0 <= x < rows and 0 <= y < cols and (x, y) not in seen
                        and heights[x][y] >= heights[r][c]):
                    seen.add((x, y))
                    stack.append((x, y))
        return seen

    pacific = climb([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    atlantic = climb([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return [[r, c] for r, c in pacific & atlantic]
`,
    approach:
      'Instead of asking where each drop of rain ends up, reverse the flow. Start a search from every cell on the Pacific edges and only step to neighbours that are the same height or higher; every cell reached this way can drain into the Pacific. Run the same uphill search from the Atlantic edges. The answer is the intersection of the two visited sets. Each search touches every cell at most once, so the whole thing is linear in the grid size.',
    timeComplexity: 'O(rows · cols)',
    spaceComplexity: 'O(rows · cols)',
    leetcodeUrl: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
  },
  {
    id: 'network-delay-time',
    title: 'Network Delay Time',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A data center has \`n\` servers labelled \`1\` to \`n\`. The list \`times\` describes one-way cables: \`[u, v, w]\` means a message sent from server \`u\` arrives at server \`v\` after \`w\` milliseconds.

Server \`k\` broadcasts an update. Each server forwards it along all of its outgoing cables the moment it first receives it.

Write \`network_delay_time(times, n, k)\` that returns how many milliseconds pass until every server has the update. If some server can never receive it, return \`-1\`.`,
    examples: [
      {
        input: 'times = [[1,2,4],[1,3,1],[3,2,2]], n = 3, k = 1',
        output: '3',
        explanation:
          'Server 3 hears at time 1. Server 2 hears at time 3 via 1 -> 3 -> 2, which beats the direct 4 ms cable. The last server is reached at 3.',
      },
      {
        input: 'times = [[1,2,1]], n = 2, k = 2',
        output: '-1',
        explanation: 'The only cable points from 1 to 2, so a broadcast from 2 never reaches server 1.',
      },
    ],
    constraints: [
      '1 <= n <= 100',
      '0 <= len(times) <= 6000, 1 <= u, v <= n, u != v',
      '0 <= w <= 100, and no (u, v) pair repeats',
    ],
    functionName: 'network_delay_time',
    starterCode: `def network_delay_time(times, n, k):
    """Return the time for a broadcast from k to reach all n servers, or -1."""
    pass
`,
    tests: [
      { args: [[[1, 2, 4], [1, 3, 1], [3, 2, 2]], 3, 1], expected: 3 },
      { args: [[[1, 2, 1]], 2, 2], expected: -1 },
      { args: [[], 1, 1], expected: 0 },
      { args: [[[1, 2, 5], [2, 3, 5], [1, 3, 20]], 3, 1], expected: 10 },
      { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 },
      { args: [[[1, 2, 1], [2, 1, 3]], 2, 2], expected: 3 },
      {
        args: [[[1, 2, 1], [2, 3, 2], [1, 3, 4], [3, 4, 1], [4, 5, 3], [2, 5, 9]], 5, 1],
        expected: 7,
        hidden: true,
      },
      { args: [[[1, 2, 1], [3, 2, 1]], 3, 1], expected: -1, hidden: true },
    ],
    hints: [
      'Each server receives the update at the length of the shortest path from k. The answer is the largest of those shortest paths.',
      "All weights are non-negative, which is exactly when Dijkstra's algorithm applies.",
      'Use a min-heap of (time, server). Pop the earliest, skip it if already settled, and push its neighbours with time + w. If fewer than n servers get settled, return -1.',
    ],
    solution: `import heapq
from collections import defaultdict


def network_delay_time(times, n, k):
    graph = defaultdict(list)
    for u, v, w in times:
        graph[u].append((v, w))

    arrival = {}
    heap = [(0, k)]
    while heap:
        t, node = heapq.heappop(heap)
        if node in arrival:
            continue
        arrival[node] = t
        for nxt, w in graph[node]:
            if nxt not in arrival:
                heapq.heappush(heap, (t + w, nxt))

    return max(arrival.values()) if len(arrival) == n else -1
`,
    approach:
      "The moment a server first hears the update is its shortest-path distance from k, and the whole network is done when the farthest server hears it. Because every delay is non-negative, Dijkstra's algorithm finds all those distances. Keep a min-heap of (arrival time, server); the first time a server is popped, its time is final, so record it and push its neighbours. Finally, if every server was reached, return the largest recorded time, otherwise -1.",
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V + E)',
    leetcodeUrl: 'https://leetcode.com/problems/network-delay-time/',
  },
  {
    id: 'redundant-connection',
    title: 'Redundant Connection',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `A village has \`n\` houses labelled \`1\` to \`n\`, joined by footpaths. The paths used to form a tree (every house reachable, no loops), but then one extra path was built. The list \`edges\` has all \`n\` paths, each as \`[a, b]\` meaning a two-way path between houses \`a\` and \`b\`.

Exactly one loop now exists, and removing any single path on that loop would turn the network back into a tree. Write \`find_redundant_connection(edges)\` that returns the path to remove: of all the paths on the loop, return the one that appears **last** in \`edges\`, exactly as it is written there.`,
    examples: [
      {
        input: 'edges = [[1,2],[1,3],[2,3]]',
        output: '[2,3]',
        explanation: 'All three paths form the loop 1-2-3-1. Removing any of them leaves a tree, and [2,3] is listed last.',
      },
      {
        input: 'edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]',
        output: '[1,4]',
        explanation: 'The loop is 1-2-3-4-1. [1,5] comes later but is not on the loop, so the answer is [1,4].',
      },
    ],
    constraints: [
      '3 <= n == len(edges) <= 1000',
      '1 <= a < b <= n, and no path is listed twice',
      'The paths form a tree plus exactly one extra path.',
    ],
    functionName: 'find_redundant_connection',
    starterCode: `def find_redundant_connection(edges):
    """Return the last edge in edges that lies on the single cycle."""
    pass
`,
    tests: [
      { args: [[[1, 2], [1, 3], [2, 3]]], expected: [2, 3] },
      { args: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], expected: [1, 4] },
      { args: [[[2, 3], [1, 3], [1, 2]]], expected: [1, 2] },
      { args: [[[1, 4], [3, 4], [1, 3], [1, 2], [4, 5]]], expected: [1, 3] },
      { args: [[[3, 4], [1, 2], [2, 4], [3, 5], [2, 5]]], expected: [2, 5] },
      { args: [[[1, 2], [3, 4], [2, 3], [4, 5], [5, 6], [1, 6]]], expected: [1, 6], hidden: true },
      { args: [[[1, 5], [3, 4], [3, 5], [4, 5], [2, 4]]], expected: [4, 5], hidden: true },
      { args: [[[1, 2], [1, 3], [3, 4], [2, 4]]], expected: [2, 4], hidden: true },
    ],
    hints: [
      'Add the paths one at a time. When does a new path create a loop?',
      'A path creates a loop exactly when its two houses are already connected by earlier paths.',
      'Union-find tracks connected groups cheaply. The first path whose endpoints already share a group closes the loop, and it is also the latest path on that loop.',
    ],
    solution: `def find_redundant_connection(edges):
    parent = list(range(len(edges) + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]  # path halving
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []
`,
    approach:
      'Process the paths in input order with a union-find structure that groups houses already connected to each other. For each path, look up the group of both endpoints. If they are already in the same group, this path closes the loop. Every other path on the loop was added earlier, so this one is the latest of them and is the answer. Otherwise merge the two groups and continue. With path compression, each lookup is nearly constant time.',
    timeComplexity: 'O(n · α(n)), effectively O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/redundant-connection/',
  },
  {
    id: 'word-ladder',
    title: 'Word Ladder',
    difficulty: 'Hard',
    topic: 'Graphs',
    pattern: 'tree_traversal',
    statement: `In a word puzzle you turn \`begin_word\` into \`end_word\` one letter at a time. Each step changes exactly one character, and every word you land on (including \`end_word\`) must appear in the dictionary \`word_list\`. The starting word does not need to be in the dictionary.

Write \`ladder_length(begin_word, end_word, word_list)\` that returns the number of words in the shortest such chain, counting both \`begin_word\` and \`end_word\`. If no chain exists, return \`0\`.`,
    examples: [
      {
        input: 'begin_word = "lead", end_word = "gold", word_list = ["load","goad","gold"]',
        output: '4',
        explanation: 'lead -> load -> goad -> gold uses four words.',
      },
      {
        input: 'begin_word = "cold", end_word = "warm", word_list = ["cord","card","ward","worm","word"]',
        output: '0',
        explanation: '"warm" is not in the dictionary, so no chain can end there.',
      },
    ],
    constraints: [
      '1 <= len(begin_word) <= 10, and all words have the same length',
      '1 <= len(word_list) <= 5000',
      'All words are lowercase English letters; begin_word != end_word; word_list has no duplicates.',
    ],
    functionName: 'ladder_length',
    starterCode: `def ladder_length(begin_word, end_word, word_list):
    """Return the number of words in the shortest chain, or 0 if none exists."""
    pass
`,
    tests: [
      { args: ['lead', 'gold', ['load', 'goad', 'gold']], expected: 4 },
      { args: ['cold', 'warm', ['cord', 'card', 'ward', 'worm', 'word']], expected: 0 },
      { args: ['cold', 'warm', ['cord', 'card', 'ward', 'warm', 'worm', 'word', 'wore']], expected: 5 },
      { args: ['a', 'c', ['a', 'b', 'c']], expected: 2 },
      { args: ['hot', 'dog', ['hot', 'dog']], expected: 0 },
      { args: ['ab', 'cd', ['ad', 'cd']], expected: 3 },
      { args: ['abc', 'xyz', ['xbc', 'xyc', 'xyz', 'abz']], expected: 4, hidden: true },
      { args: ['toon', 'plea', ['poon', 'plee', 'same', 'poie', 'plie', 'poin', 'plea']], expected: 7, hidden: true },
    ],
    hints: [
      'Think of each word as a node, with an edge between words that differ in one letter. You want the shortest path.',
      'Shortest path in an unweighted graph means breadth-first search, level by level.',
      'Comparing every pair of words is slow. Instead, from each word try all 26 letters in each position and keep the results that are in a set of unused dictionary words.',
    ],
    solution: `from collections import deque


def ladder_length(begin_word, end_word, word_list):
    unused = set(word_list)
    if end_word not in unused:
        return 0
    letters = "abcdefghijklmnopqrstuvwxyz"
    queue = deque([(begin_word, 1)])
    while queue:
        word, steps = queue.popleft()
        for i in range(len(word)):
            for ch in letters:
                nxt = word[:i] + ch + word[i + 1:]
                if nxt not in unused:
                    continue
                if nxt == end_word:
                    return steps + 1
                unused.remove(nxt)
                queue.append((nxt, steps + 1))
    return 0
`,
    approach:
      'Each word is a node and one-letter changes are edges, so the shortest chain is a shortest path in an unweighted graph: a job for breadth-first search. Put the dictionary in a set and start the BFS from begin_word. To find neighbours, replace each position with every letter and keep candidates that are still in the set, removing them as soon as they are queued so no word is visited twice. The first time end_word is generated, the current level plus one is the answer. If the queue empties first, there is no chain.',
    timeComplexity: 'O(N · L² · 26) for N words of length L',
    spaceComplexity: 'O(N · L)',
    leetcodeUrl: 'https://leetcode.com/problems/word-ladder/',
  },

  // ────────────────────────── Heap / Priority Queue ──────────────────────────
  {
    id: 'merge-k-sorted-lists',
    title: 'Merge k Sorted Lists',
    difficulty: 'Hard',
    topic: 'Heap / Priority Queue',
    pattern: 'linked_list',
    statement: `Several checkout lanes each print a receipt log as a linked list of amounts, already sorted from smallest to largest. You are given \`lists\`, a Python list of those linked-list heads (\`ListNode\` objects with \`val\` and \`next\`). Some lanes may be empty, represented by \`None\`.

Write \`merge_k_lists(lists)\` that combines all of them into one sorted linked list and returns its head (or \`None\` if there is nothing to merge).`,
    examples: [
      {
        input: 'lists = [[1,4,7],[2,5],[3,6,9]]',
        output: '[1,2,3,4,5,6,7,9]',
        explanation: 'Taking the smallest front value across the three lists each time produces one sorted list.',
      },
      {
        input: 'lists = [[],[1]]',
        output: '[1]',
        explanation: 'The empty list contributes nothing.',
      },
    ],
    constraints: [
      '0 <= k = len(lists) <= 10^4',
      'Each list is sorted ascending; total number of nodes <= 10^4',
      '-10^4 <= node value <= 10^4',
    ],
    functionName: 'merge_k_lists',
    starterCode: `def merge_k_lists(lists):
    """Merge the sorted linked lists in lists and return the head of the result."""
    pass
`,
    paramKinds: ['list_node_array'],
    returnKind: 'list_node',
    tests: [
      { args: [[[1, 4, 7], [2, 5], [3, 6, 9]]], expected: [1, 2, 3, 4, 5, 6, 7, 9] },
      { args: [[]], expected: [] },
      { args: [[[]]], expected: [] },
      { args: [[[], [1]]], expected: [1] },
      { args: [[[5]]], expected: [5] },
      { args: [[[1, 1, 3], [1, 2], [-2, 4]]], expected: [-2, 1, 1, 1, 2, 3, 4] },
      { args: [[[0], [0], [0]]], expected: [0, 0, 0], hidden: true },
      { args: [[[-5, -1], [], [-3, 10, 11], [2]]], expected: [-5, -3, -1, 2, 10, 11], hidden: true },
    ],
    hints: [
      'At every step the next node of the answer is the smallest of the current heads of the k lists.',
      'Finding that minimum by scanning all k heads costs O(k) each time. A min-heap gives it in O(log k).',
      'Push (value, index, node) for every non-empty head. Pop the smallest, attach it to your result, and push its next node if there is one. The index breaks ties so nodes are never compared directly.',
    ],
    solution: `import heapq


def merge_k_lists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
`,
    approach:
      "The merged list is built by repeatedly taking the smallest front node among all k lists. A min-heap keeps those k front nodes ordered so the smallest one is available in O(log k). Seed the heap with each non-empty head, then pop the minimum, link it after the result tail, and push that node's successor. The list index is stored alongside the value so ties never fall through to comparing ListNode objects. Every node is pushed and popped once.",
    timeComplexity: 'O(N log k) for N total nodes',
    spaceComplexity: 'O(k) for the heap',
    leetcodeUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/',
  },
  {
    id: 'find-median-data-stream',
    title: 'Find Median from Data Stream',
    difficulty: 'Hard',
    topic: 'Heap / Priority Queue',
    pattern: 'hash_map',
    statement: `A sensor sends readings one at a time, and a dashboard wants the median of everything received so far after any reading. The median is the middle value of the sorted readings; when there is an even number of readings it is the average of the two middle values.

Implement the class \`MedianFinder\`:

- \`MedianFinder()\` creates an empty tracker.
- \`addNum(num)\` records the integer \`num\`.
- \`findMedian()\` returns the median of all numbers recorded so far as a float.

Each test is a sequence of operations. The first creates the object; the expected output is \`None\` for the constructor and for \`addNum\`, and the median for each \`findMedian\` call. Answers within \`1e-5\` of the expected value are accepted.`,
    examples: [
      {
        input:
          'ops = ["MedianFinder","addNum","findMedian","addNum","findMedian","addNum","findMedian"], args = [[],[4],[],[10],[],[1],[]]',
        output: '[null,null,4.0,null,7.0,null,4.0]',
        explanation: 'After 4 the median is 4. After 4, 10 it is (4 + 10) / 2 = 7. After 1, 4, 10 it is 4.',
      },
      {
        input: 'ops = ["MedianFinder","addNum","addNum","findMedian"], args = [[],[-1],[-2],[]]',
        output: '[null,null,null,-1.5]',
        explanation: 'The two readings are -2 and -1, so the median is their average.',
      },
    ],
    constraints: [
      '-10^5 <= num <= 10^5',
      'findMedian is only called after at least one addNum.',
      'At most 5 * 10^4 calls in total.',
    ],
    mode: 'design',
    functionName: 'MedianFinder',
    starterCode: `class MedianFinder:
    def __init__(self):
        pass

    def addNum(self, num):
        pass

    def findMedian(self):
        pass
`,
    compare: 'float',
    tests: [
      {
        args: [
          ['MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian'],
          [[], [4], [], [10], [], [1], []],
        ],
        expected: [null, null, 4.0, null, 7.0, null, 4.0],
      },
      {
        args: [
          ['MedianFinder', 'addNum', 'findMedian'],
          [[], [-3], []],
        ],
        expected: [null, null, -3.0],
      },
      {
        args: [
          ['MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian'],
          [[], [2], [], [2], [], [2], []],
        ],
        expected: [null, null, 2.0, null, 2.0, null, 2.0],
      },
      {
        args: [
          ['MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian'],
          [[], [5], [], [4], [], [3], [], [2], []],
        ],
        expected: [null, null, 5.0, null, 4.5, null, 4.0, null, 3.5],
      },
      {
        args: [
          ['MedianFinder', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian'],
          [[], [-1], [-2], [], [3], [], [0], []],
        ],
        expected: [null, null, null, -1.5, null, -1.0, null, -0.5],
      },
      {
        args: [
          ['MedianFinder', 'addNum', 'findMedian', 'findMedian', 'addNum', 'findMedian', 'findMedian'],
          [[], [7], [], [], [8], [], []],
        ],
        expected: [null, null, 7.0, 7.0, null, 7.5, 7.5],
      },
      {
        args: [
          [
            'MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian',
            'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian',
          ],
          [[], [1], [], [2], [], [3], [], [4], [], [5], [], [6], []],
        ],
        expected: [null, null, 1.0, null, 1.5, null, 2.0, null, 2.5, null, 3.0, null, 3.5],
        hidden: true,
      },
      {
        args: [
          [
            'MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian',
            'addNum', 'findMedian', 'addNum', 'findMedian',
          ],
          [[], [100], [], [-100], [], [50], [], [-50], [], [0], []],
        ],
        expected: [null, null, 100.0, null, 0.0, null, 50.0, null, 0.0, null, 0.0],
        hidden: true,
      },
    ],
    hints: [
      'Keeping a sorted list works, but inserting into the middle costs O(n) per reading. You only ever need the one or two middle values.',
      'Split the readings into a lower half and an upper half. Which structure gives you the largest of the lower half and the smallest of the upper half quickly?',
      'Use a max-heap for the lower half (store negatives in heapq) and a min-heap for the upper half. After each insert, rebalance so the lower half has the same size or one more element.',
    ],
    solution: `import heapq


class MedianFinder:
    def __init__(self):
        self.low = []   # max-heap of the smaller half, stored as negatives
        self.high = []  # min-heap of the larger half

    def addNum(self, num):
        heapq.heappush(self.low, -num)
        # Move the largest of the low half up so every low <= every high.
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2
`,
    approach:
      "Keep the readings split into two heaps: a max-heap holding the smaller half and a min-heap holding the larger half, with the smaller half allowed one extra element. To add a number, push it into the smaller half, then move that heap's maximum over to the larger half, which keeps every value on the left no bigger than every value on the right. If that makes the right side bigger, move its minimum back. The median is then either the top of the left heap (odd count) or the average of the two tops (even count).",
    timeComplexity: 'O(log n) per addNum, O(1) per findMedian',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/find-median-from-data-stream/',
  },
  {
    id: 'task-scheduler',
    title: 'Task Scheduler',
    difficulty: 'Medium',
    topic: 'Heap / Priority Queue',
    pattern: 'hash_map',
    statement: `A single machine runs jobs, each labelled with an uppercase letter in the list \`tasks\`. Every job takes one time unit, and in each unit the machine either runs one job or sits idle. Jobs may be run in any order.

After running a job with some label, the machine has to cool down: two jobs with the same label must be separated by at least \`n\` time units (filled with other jobs or idling).

Write \`least_interval(tasks, n)\` that returns the minimum number of time units needed to finish every job.`,
    examples: [
      {
        input: 'tasks = ["A","A","A","B","B","B"], n = 2',
        output: '8',
        explanation:
          'One best order is A B idle A B idle A B. Between any two A jobs there are two other units, and the same holds for B.',
      },
      {
        input: 'tasks = ["A","B","C","D","E","F"], n = 3',
        output: '6',
        explanation: 'Every label appears once, so no waiting is ever needed.',
      },
    ],
    constraints: ['1 <= len(tasks) <= 10^4', 'tasks[i] is an uppercase English letter', '0 <= n <= 100'],
    functionName: 'least_interval',
    starterCode: `def least_interval(tasks, n):
    """Return the minimum number of time units to run every task."""
    pass
`,
    tests: [
      { args: [['A', 'A', 'A', 'B', 'B', 'B'], 2], expected: 8 },
      { args: [['A', 'A', 'A', 'B', 'B', 'B'], 0], expected: 6 },
      { args: [['A'], 5], expected: 1 },
      { args: [['A', 'A', 'A', 'A', 'B', 'C', 'D'], 2], expected: 10 },
      { args: [['A', 'B', 'C', 'D', 'E', 'F'], 3], expected: 6 },
      { args: [['A', 'A', 'B', 'B', 'C', 'C', 'D', 'D'], 1], expected: 8 },
      { args: [['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C', 'C', 'D', 'D', 'E'], 2], expected: 12, hidden: true },
      { args: [['X', 'X', 'X', 'X'], 3], expected: 13, hidden: true },
      { args: [['A', 'A', 'B'], 3], expected: 5, hidden: true },
    ],
    hints: [
      'Only the most frequent label really constrains the schedule. Think about how its copies must be spaced out.',
      'If the most frequent label appears m times, its copies create m - 1 gaps of length n between them, plus the final copy.',
      'Lay out (m - 1) blocks of n + 1 slots, then add one slot for every label that ties for the maximum count. If there are more jobs than that, no idling is needed and the answer is just len(tasks).',
    ],
    solution: `from collections import Counter


def least_interval(tasks, n):
    counts = Counter(tasks).values()
    top = max(counts)
    tied = sum(1 for c in counts if c == top)
    framed = (top - 1) * (n + 1) + tied
    return max(framed, len(tasks))
`,
    approach:
      "Let the most frequent label appear top times. Its copies must be at least n + 1 units apart, which forces a frame of (top - 1) blocks of n + 1 slots followed by a final row containing every label that ties for the top count. Other jobs fill the empty slots in those blocks without breaking any spacing rule. If the jobs outnumber the frame's slots, the blocks can simply be widened and no idle time is needed, so the answer is len(tasks). The result is the larger of the two quantities, computed from a single count of the labels.",
    timeComplexity: 'O(len(tasks))',
    spaceComplexity: 'O(1), at most 26 labels',
    leetcodeUrl: 'https://leetcode.com/problems/task-scheduler/',
  },

  // ────────────────────────────── Binary Search ──────────────────────────────
  {
    id: 'search-2d-matrix',
    title: 'Search a 2D Matrix',
    difficulty: 'Medium',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `A library numbers its books and shelves them in a grid \`matrix\`. Each row is sorted from left to right, and the first number on every row is larger than the last number on the row above it. Read row by row, the whole grid is therefore one sorted sequence.

Write \`search_matrix(matrix, target)\` that returns \`True\` if \`target\` is somewhere in the grid and \`False\` otherwise. Aim for O(log(rows · cols)) time.`,
    examples: [
      {
        input: 'matrix = [[1,4,6,9],[12,15,20,23],[31,35,40,51]], target = 15',
        output: 'True',
        explanation: '15 sits in row 1, column 1.',
      },
      {
        input: 'matrix = [[1,4,6,9],[12,15,20,23],[31,35,40,51]], target = 24',
        output: 'False',
        explanation: '24 would fall between 23 and 31, but it is not in the grid.',
      },
    ],
    constraints: ['1 <= rows, cols <= 100', '-10^4 <= matrix[r][c], target <= 10^4'],
    functionName: 'search_matrix',
    starterCode: `def search_matrix(matrix, target):
    """Return True if target is in the row-wise sorted matrix."""
    pass
`,
    tests: [
      { args: [[[1, 4, 6, 9], [12, 15, 20, 23], [31, 35, 40, 51]], 15], expected: true },
      { args: [[[1, 4, 6, 9], [12, 15, 20, 23], [31, 35, 40, 51]], 24], expected: false },
      { args: [[[5]], 5], expected: true },
      { args: [[[5]], 2], expected: false },
      { args: [[[1, 3]], 3], expected: true },
      { args: [[[1], [3], [5]], 4], expected: false },
      { args: [[[1, 4, 6, 9], [12, 15, 20, 23], [31, 35, 40, 51]], 51], expected: true, hidden: true },
      { args: [[[1, 4, 6, 9], [12, 15, 20, 23], [31, 35, 40, 51]], 1], expected: true, hidden: true },
      { args: [[[1, 4, 6, 9], [12, 15, 20, 23], [31, 35, 40, 51]], 0], expected: false, hidden: true },
      { args: [[[-8, -3], [2, 7]], 100], expected: false, hidden: true },
    ],
    hints: [
      'If you read the rows one after another, the numbers form a single sorted list.',
      'Binary search over positions 0 to rows · cols - 1 without building that list.',
      'Position p lives at row p // cols and column p % cols.',
    ],
    solution: `def search_matrix(matrix, target):
    rows, cols = len(matrix), len(matrix[0])
    lo, hi = 0, rows * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        value = matrix[mid // cols][mid % cols]
        if value == target:
            return True
        if value < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
`,
    approach:
      'Because each row starts after the previous one ends, the grid read row by row is one sorted list of rows · cols numbers. Run an ordinary binary search over the indices of that virtual list. To look at index p, convert it to grid coordinates with row p // cols and column p % cols. Each step halves the remaining range, so only a logarithmic number of cells are inspected.',
    timeComplexity: 'O(log(rows · cols))',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/search-a-2d-matrix/',
  },
  {
    id: 'first-last-position',
    title: 'Find First and Last Position of Element in Sorted Array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `A sorted list \`nums\` holds the timestamps of events in a log, and the same timestamp can appear several times in a row.

Write \`search_range(nums, target)\` that returns \`[first, last]\`: the index of the first and the last occurrence of \`target\`. If \`target\` does not appear, return \`[-1, -1]\`. Your solution should run in O(log n) time.`,
    examples: [
      {
        input: 'nums = [2,4,4,4,7,9], target = 4',
        output: '[1,3]',
        explanation: 'The value 4 occupies indices 1, 2 and 3.',
      },
      {
        input: 'nums = [2,4,4,4,7,9], target = 5',
        output: '[-1,-1]',
        explanation: '5 never appears.',
      },
    ],
    constraints: [
      '0 <= len(nums) <= 10^5',
      'nums is sorted in non-decreasing order',
      '-10^9 <= nums[i], target <= 10^9',
    ],
    functionName: 'search_range',
    starterCode: `def search_range(nums, target):
    """Return [first, last] indices of target in sorted nums, or [-1, -1]."""
    pass
`,
    tests: [
      { args: [[2, 4, 4, 4, 7, 9], 4], expected: [1, 3] },
      { args: [[2, 4, 4, 4, 7, 9], 5], expected: [-1, -1] },
      { args: [[], 3], expected: [-1, -1] },
      { args: [[6], 6], expected: [0, 0] },
      { args: [[1, 1, 1, 1], 1], expected: [0, 3] },
      { args: [[1, 2, 3], 3], expected: [2, 2] },
      { args: [[-5, -5, 0, 3, 3, 3, 8], 3], expected: [3, 5], hidden: true },
      { args: [[1, 3, 5], 0], expected: [-1, -1], hidden: true },
      { args: [[1, 2, 2], 2], expected: [1, 2], hidden: true },
    ],
    hints: [
      'Finding any copy of target is a normal binary search. The trick is not stopping at the first hit.',
      'Write a search for the first index whose value is >= target. Where does it land if target is missing?',
      'The last occurrence is one before the first index whose value is >= target + 1. Two calls to the same search give both ends.',
    ],
    solution: `def search_range(nums, target):
    def lower_bound(x):
        # First index whose value is >= x (len(nums) if there is none).
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo

    first = lower_bound(target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, lower_bound(target + 1) - 1]
`,
    approach:
      'Both ends of the run of target values can be found with one helper: a binary search for the first index whose value is at least x. Calling it with target gives the first occurrence, if there is one; check that the index is in range and actually holds target, otherwise return [-1, -1]. Calling it with target + 1 gives the first index past the run, so the last occurrence is one before that. That is two logarithmic searches in total.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/',
  },
];

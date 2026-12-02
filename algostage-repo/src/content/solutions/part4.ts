import type { LanguageSolutions } from '../types';

// LeetCode-submittable solutions for practice part 4. Each one is compiled and
// run against the matching practice problem's tests before it ships.

const PY_NODE_DEF = `"""
# Definition for a Node.
class Node:
    def __init__(self, val = 0, neighbors = None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
"""`;

const CPP_NODE_DEF = `/*
// Definition for a Node.
class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() {
        val = 0;
        neighbors = vector<Node*>();
    }
    Node(int _val) {
        val = _val;
        neighbors = vector<Node*>();
    }
    Node(int _val, vector<Node*> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
};
*/`;

const JAVA_NODE_DEF = `/*
// Definition for a Node.
class Node {
    public int val;
    public List<Node> neighbors;
    public Node() {
        val = 0;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val) {
        val = _val;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val, ArrayList<Node> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
}
*/`;

const PY_LIST_DEF = `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next`;

const CPP_LIST_DEF = `/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */`;

const JAVA_LIST_DEF = `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */`;

export const SOLUTIONS_PART4: Record<string, LanguageSolutions> = {
  'clone-graph': {
    leetcodeNumber: 133,
    python: `${PY_NODE_DEF}

from collections import deque
from typing import Optional


class Solution:
    def cloneGraph(self, node: Optional['Node']) -> Optional['Node']:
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
    cpp: `#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

${CPP_NODE_DEF}

class Solution {
public:
    Node* cloneGraph(Node* node) {
        if (node == nullptr) return nullptr;
        unordered_map<Node*, Node*> copies;
        copies[node] = new Node(node->val);
        queue<Node*> q;
        q.push(node);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            Node* curCopy = copies[cur];
            for (Node* nb : cur->neighbors) {
                auto it = copies.find(nb);
                if (it == copies.end()) {
                    it = copies.emplace(nb, new Node(nb->val)).first;
                    q.push(nb);
                }
                curCopy->neighbors.push_back(it->second);
            }
        }
        return copies[node];
    }
};
`,
    java: `import java.util.*;

${JAVA_NODE_DEF}

class Solution {
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        Map<Node, Node> copies = new HashMap<>();
        copies.put(node, new Node(node.val));
        Deque<Node> queue = new ArrayDeque<>();
        queue.add(node);
        while (!queue.isEmpty()) {
            Node cur = queue.poll();
            Node curCopy = copies.get(cur);
            for (Node nb : cur.neighbors) {
                Node nbCopy = copies.get(nb);
                if (nbCopy == null) {
                    nbCopy = new Node(nb.val);
                    copies.put(nb, nbCopy);
                    queue.add(nb);
                }
                curCopy.neighbors.add(nbCopy);
            }
        }
        return copies.get(node);
    }
}
`,
  },

  'pacific-atlantic': {
    leetcodeNumber: 417,
    python: `from typing import List


class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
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
    cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        int rows = heights.size(), cols = heights[0].size();
        vector<vector<char>> pacific(rows, vector<char>(cols, 0));
        vector<vector<char>> atlantic(rows, vector<char>(cols, 0));
        vector<pair<int, int>> pacificStarts, atlanticStarts;
        for (int c = 0; c < cols; ++c) {
            pacificStarts.push_back({0, c});
            atlanticStarts.push_back({rows - 1, c});
        }
        for (int r = 0; r < rows; ++r) {
            pacificStarts.push_back({r, 0});
            atlanticStarts.push_back({r, cols - 1});
        }
        climb(heights, pacificStarts, pacific);
        climb(heights, atlanticStarts, atlantic);

        vector<vector<int>> result;
        for (int r = 0; r < rows; ++r)
            for (int c = 0; c < cols; ++c)
                if (pacific[r][c] && atlantic[r][c]) result.push_back({r, c});
        return result;
    }

private:
    // Walk uphill from the ocean edges, marking every cell that can drain there.
    void climb(const vector<vector<int>>& h, vector<pair<int, int>>& stack, vector<vector<char>>& seen) {
        int rows = h.size(), cols = h[0].size();
        for (auto& p : stack) seen[p.first][p.second] = 1;
        const int dr[4] = {1, -1, 0, 0};
        const int dc[4] = {0, 0, 1, -1};
        while (!stack.empty()) {
            auto [r, c] = stack.back();
            stack.pop_back();
            for (int d = 0; d < 4; ++d) {
                int x = r + dr[d], y = c + dc[d];
                if (x < 0 || y < 0 || x >= rows || y >= cols) continue;
                if (seen[x][y] || h[x][y] < h[r][c]) continue;
                seen[x][y] = 1;
                stack.push_back({x, y});
            }
        }
    }
};
`,
    java: `import java.util.*;

class Solution {
    private static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int rows = heights.length, cols = heights[0].length;
        boolean[][] pacific = new boolean[rows][cols];
        boolean[][] atlantic = new boolean[rows][cols];
        Deque<int[]> pacificStack = new ArrayDeque<>();
        Deque<int[]> atlanticStack = new ArrayDeque<>();
        for (int c = 0; c < cols; c++) {
            mark(pacific, pacificStack, 0, c);
            mark(atlantic, atlanticStack, rows - 1, c);
        }
        for (int r = 0; r < rows; r++) {
            mark(pacific, pacificStack, r, 0);
            mark(atlantic, atlanticStack, r, cols - 1);
        }
        climb(heights, pacificStack, pacific);
        climb(heights, atlanticStack, atlantic);

        List<List<Integer>> result = new ArrayList<>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (pacific[r][c] && atlantic[r][c]) result.add(Arrays.asList(r, c));
        return result;
    }

    private void mark(boolean[][] seen, Deque<int[]> stack, int r, int c) {
        if (!seen[r][c]) {
            seen[r][c] = true;
            stack.push(new int[] {r, c});
        }
    }

    // Walk uphill from the ocean edges, marking every cell that can drain there.
    private void climb(int[][] h, Deque<int[]> stack, boolean[][] seen) {
        int rows = h.length, cols = h[0].length;
        while (!stack.isEmpty()) {
            int[] cell = stack.pop();
            for (int[] d : DIRS) {
                int x = cell[0] + d[0], y = cell[1] + d[1];
                if (x < 0 || y < 0 || x >= rows || y >= cols) continue;
                if (h[x][y] < h[cell[0]][cell[1]]) continue;
                mark(seen, stack, x, y);
            }
        }
    }
}
`,
  },

  'network-delay-time': {
    leetcodeNumber: 743,
    python: `import heapq
from collections import defaultdict
from typing import List


class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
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
    cpp: `#include <algorithm>
#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> graph(n + 1);
        for (auto& t : times) graph[t[0]].push_back({t[1], t[2]});

        vector<int> dist(n + 1, INT_MAX);
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
        dist[k] = 0;
        pq.push({0, k});
        while (!pq.empty()) {
            auto [d, node] = pq.top();
            pq.pop();
            if (d > dist[node]) continue;
            for (auto& [next, w] : graph[node]) {
                if (d + w < dist[next]) {
                    dist[next] = d + w;
                    pq.push({dist[next], next});
                }
            }
        }

        int latest = *max_element(dist.begin() + 1, dist.end());
        return latest == INT_MAX ? -1 : latest;
    }
};
`,
    java: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i <= n; i++) graph.add(new ArrayList<>());
        for (int[] t : times) graph.get(t[0]).add(new int[] {t[1], t[2]});

        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.add(new int[] {0, k});
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int d = top[0], node = top[1];
            if (d > dist[node]) continue;
            for (int[] edge : graph.get(node)) {
                int next = edge[0], nd = d + edge[1];
                if (nd < dist[next]) {
                    dist[next] = nd;
                    pq.add(new int[] {nd, next});
                }
            }
        }

        int latest = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == Integer.MAX_VALUE) return -1;
            latest = Math.max(latest, dist[i]);
        }
        return latest;
    }
}
`,
  },

  'redundant-connection': {
    leetcodeNumber: 684,
    python: `from typing import List


class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        parent = list(range(len(edges) + 1))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb:
                return [a, b]
            parent[ra] = rb
        return []
`,
    cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        parent.assign(edges.size() + 1, 0);
        iota(parent.begin(), parent.end(), 0);
        for (auto& e : edges) {
            int ra = find(e[0]), rb = find(e[1]);
            if (ra == rb) return e;
            parent[ra] = rb;
        }
        return {};
    }

private:
    vector<int> parent;

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
};
`,
    java: `class Solution {
    private int[] parent;

    public int[] findRedundantConnection(int[][] edges) {
        parent = new int[edges.length + 1];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges) {
            int ra = find(e[0]), rb = find(e[1]);
            if (ra == rb) return e;
            parent[ra] = rb;
        }
        return new int[0];
    }

    private int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
}
`,
  },

  'word-ladder': {
    leetcodeNumber: 127,
    python: `from collections import deque
from typing import List


class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        unused = set(wordList)
        if endWord not in unused:
            return 0
        letters = "abcdefghijklmnopqrstuvwxyz"
        queue = deque([(beginWord, 1)])
        while queue:
            word, steps = queue.popleft()
            for i in range(len(word)):
                for ch in letters:
                    nxt = word[:i] + ch + word[i + 1:]
                    if nxt not in unused:
                        continue
                    if nxt == endWord:
                        return steps + 1
                    unused.remove(nxt)
                    queue.append((nxt, steps + 1))
        return 0
`,
    cpp: `#include <queue>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> unused(wordList.begin(), wordList.end());
        if (!unused.count(endWord)) return 0;
        queue<string> q;
        q.push(beginWord);
        for (int steps = 1; !q.empty(); ++steps) {
            for (int size = q.size(); size > 0; --size) {
                string word = q.front();
                q.pop();
                for (size_t i = 0; i < word.size(); ++i) {
                    char original = word[i];
                    for (char ch = 'a'; ch <= 'z'; ++ch) {
                        word[i] = ch;
                        if (!unused.count(word)) continue;
                        if (word == endWord) return steps + 1;
                        unused.erase(word);
                        q.push(word);
                    }
                    word[i] = original;
                }
            }
        }
        return 0;
    }
};
`,
    java: `import java.util.*;

class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> unused = new HashSet<>(wordList);
        if (!unused.contains(endWord)) return 0;
        Deque<String> queue = new ArrayDeque<>();
        queue.add(beginWord);
        for (int steps = 1; !queue.isEmpty(); steps++) {
            for (int size = queue.size(); size > 0; size--) {
                char[] word = queue.poll().toCharArray();
                for (int i = 0; i < word.length; i++) {
                    char original = word[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        word[i] = ch;
                        String next = new String(word);
                        if (!unused.contains(next)) continue;
                        if (next.equals(endWord)) return steps + 1;
                        unused.remove(next);
                        queue.add(next);
                    }
                    word[i] = original;
                }
            }
        }
        return 0;
    }
}
`,
  },

  'merge-k-sorted-lists': {
    leetcodeNumber: 23,
    python: `${PY_LIST_DEF}

import heapq
from typing import List, Optional


class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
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
    cpp: `#include <queue>
#include <vector>
using namespace std;

${CPP_LIST_DEF}

class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
        for (ListNode* head : lists)
            if (head) pq.push(head);

        ListNode dummy;
        ListNode* tail = &dummy;
        while (!pq.empty()) {
            ListNode* node = pq.top();
            pq.pop();
            tail->next = node;
            tail = node;
            if (node->next) pq.push(node->next);
        }
        return dummy.next;
    }
};
`,
    java: `import java.util.*;

${JAVA_LIST_DEF}

class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode head : lists)
            if (head != null) pq.add(head);

        ListNode dummy = new ListNode();
        ListNode tail = dummy;
        while (!pq.isEmpty()) {
            ListNode node = pq.poll();
            tail.next = node;
            tail = node;
            if (node.next != null) pq.add(node.next);
        }
        return dummy.next;
    }
}
`,
  },

  'find-median-data-stream': {
    leetcodeNumber: 295,
    python: `import heapq


class MedianFinder:

    def __init__(self):
        self.low = []   # max-heap of the smaller half, stored as negatives
        self.high = []  # min-heap of the larger half

    def addNum(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2
`,
    cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class MedianFinder {
public:
    MedianFinder() {}

    void addNum(int num) {
        low.push(num);
        high.push(low.top());
        low.pop();
        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }

    double findMedian() {
        if (low.size() > high.size()) return low.top();
        return (static_cast<double>(low.top()) + high.top()) / 2.0;
    }

private:
    priority_queue<int> low;                             // smaller half, max on top
    priority_queue<int, vector<int>, greater<int>> high; // larger half, min on top
};
`,
    java: `import java.util.*;

class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();

    public MedianFinder() {
    }

    public void addNum(int num) {
        low.add(num);
        high.add(low.poll());
        if (high.size() > low.size()) low.add(high.poll());
    }

    public double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return ((double) low.peek() + high.peek()) / 2.0;
    }
}
`,
  },

  'task-scheduler': {
    leetcodeNumber: 621,
    python: `from collections import Counter
from typing import List


class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        counts = Counter(tasks).values()
        top = max(counts)
        tied = sum(1 for c in counts if c == top)
        return max((top - 1) * (n + 1) + tied, len(tasks))
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int counts[26] = {0};
        for (char t : tasks) ++counts[t - 'A'];
        int top = *max_element(counts, counts + 26);
        int tied = count(counts, counts + 26, top);
        return max((top - 1) * (n + 1) + tied, static_cast<int>(tasks.size()));
    }
};
`,
    java: `class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] counts = new int[26];
        for (char t : tasks) counts[t - 'A']++;
        int top = 0, tied = 0;
        for (int c : counts) {
            if (c > top) {
                top = c;
                tied = 1;
            } else if (c == top) {
                tied++;
            }
        }
        return Math.max((top - 1) * (n + 1) + tied, tasks.length);
    }
}
`,
  },

  'search-2d-matrix': {
    leetcodeNumber: 74,
    python: `from typing import List


class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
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
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int rows = matrix.size(), cols = matrix[0].size();
        int lo = 0, hi = rows * cols - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int value = matrix[mid / cols][mid % cols];
            if (value == target) return true;
            if (value < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
};
`,
    java: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int rows = matrix.length, cols = matrix[0].length;
        int lo = 0, hi = rows * cols - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int value = matrix[mid / cols][mid % cols];
            if (value == target) return true;
            if (value < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}
`,
  },

  'first-last-position': {
    leetcodeNumber: 34,
    python: `from typing import List


class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        def lower_bound(x):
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
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> searchRange(vector<int>& nums, int target) {
        auto first = lower_bound(nums.begin(), nums.end(), target);
        if (first == nums.end() || *first != target) return {-1, -1};
        auto past = upper_bound(first, nums.end(), target);
        return {static_cast<int>(first - nums.begin()), static_cast<int>(past - nums.begin()) - 1};
    }
};
`,
    java: `class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = lowerBound(nums, target);
        if (first == nums.length || nums[first] != target) return new int[] {-1, -1};
        return new int[] {first, lowerBound(nums, (long) target + 1) - 1};
    }

    // First index whose value is >= x (nums.length if there is none).
    private int lowerBound(int[] nums, long x) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
`,
  },
};

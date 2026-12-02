import type { LanguageSolutions } from '../types';

// LeetCode-submittable solutions for the part 2 practice set (Trees through Bit Manipulation).
// Each one uses LeetCode's exact class/method signature and has been run against the
// problem's tests in Python 3, C++17 and Java 11.

export const SOLUTIONS_PART2: Record<string, LanguageSolutions> = {
  // ───────────────────────────── Trees ─────────────────────────────
  'invert-tree': {
    leetcodeNumber: 226,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from typing import Optional


class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if root is None:
            return None
        # Mirror both subtrees, then attach them crosswise.
        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root
`,
    cpp: String.raw`/**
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
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (root == nullptr) return nullptr;
        // Mirror both subtrees, then attach them crosswise.
        TreeNode* mirroredLeft = invertTree(root->left);
        root->left = invertTree(root->right);
        root->right = mirroredLeft;
        return root;
    }
};
`,
    java: String.raw`/**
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
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        // Mirror both subtrees, then attach them crosswise.
        TreeNode mirroredLeft = invertTree(root.left);
        root.left = invertTree(root.right);
        root.right = mirroredLeft;
        return root;
    }
}
`,
  },

  'max-depth': {
    leetcodeNumber: 104,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from typing import Optional


class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:
            return 0  # an empty subtree adds no levels
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
`,
    cpp: String.raw`/**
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
#include <algorithm>
using namespace std;

class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) return 0;  // an empty subtree adds no levels
        return 1 + max(maxDepth(root->left), maxDepth(root->right));
    }
};
`,
    java: String.raw`/**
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
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;  // an empty subtree adds no levels
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
`,
  },

  'same-tree': {
    leetcodeNumber: 100,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from typing import Optional


class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if p is None or q is None:
            return p is q  # equal only if both are missing
        return (
            p.val == q.val
            and self.isSameTree(p.left, q.left)
            and self.isSameTree(p.right, q.right)
        )
`,
    cpp: String.raw`/**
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
class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        if (p == nullptr || q == nullptr) return p == q;  // equal only if both are missing
        return p->val == q->val
            && isSameTree(p->left, q->left)
            && isSameTree(p->right, q->right);
    }
};
`,
    java: String.raw`/**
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
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null || q == null) return p == q;  // equal only if both are missing
        return p.val == q.val
            && isSameTree(p.left, q.left)
            && isSameTree(p.right, q.right);
    }
}
`,
  },

  'level-order': {
    leetcodeNumber: 102,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from collections import deque
from typing import List, Optional


class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        if root is None:
            return []
        levels = []
        queue = deque([root])
        while queue:
            # The queue holds exactly one full level at this point.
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
    cpp: String.raw`/**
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
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> levels;
        if (root == nullptr) return levels;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            // The queue holds exactly one full level at this point.
            int size = q.size();
            vector<int> level;
            for (int i = 0; i < size; ++i) {
                TreeNode* node = q.front();
                q.pop();
                level.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            levels.push_back(level);
        }
        return levels;
    }
};
`,
    java: String.raw`/**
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
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        if (root == null) return levels;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            // The queue holds exactly one full level at this point.
            int size = queue.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            levels.add(level);
        }
        return levels;
    }
}
`,
  },

  'validate-bst': {
    leetcodeNumber: 98,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from typing import Optional


class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node: Optional[TreeNode], low: float, high: float) -> bool:
            if node is None:
                return True
            # Every value must sit strictly inside the open interval (low, high).
            if not low < node.val < high:
                return False
            return valid(node.left, low, node.val) and valid(node.right, node.val, high)

        return valid(root, float("-inf"), float("inf"))
`,
    cpp: String.raw`/**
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
#include <climits>

class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // long long bounds so nodes holding INT_MIN or INT_MAX are still allowed.
        return valid(root, LLONG_MIN, LLONG_MAX);
    }

private:
    bool valid(TreeNode* node, long long low, long long high) {
        if (node == nullptr) return true;
        // Every value must sit strictly inside the open interval (low, high).
        if (node->val <= low || node->val >= high) return false;
        return valid(node->left, low, node->val) && valid(node->right, node->val, high);
    }
};
`,
    java: String.raw`/**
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
class Solution {
    public boolean isValidBST(TreeNode root) {
        // long bounds so nodes holding Integer.MIN_VALUE or MAX_VALUE are still allowed.
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean valid(TreeNode node, long low, long high) {
        if (node == null) return true;
        // Every value must sit strictly inside the open interval (low, high).
        if (node.val <= low || node.val >= high) return false;
        return valid(node.left, low, node.val) && valid(node.right, node.val, high);
    }
}
`,
  },

  'kth-smallest-bst': {
    leetcodeNumber: 230,
    python: String.raw`# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
from typing import Optional


class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        stack = []
        node = root
        while True:
            # Slide as far left as possible; those are the smallest values.
            while node:
                stack.append(node)
                node = node.left
            node = stack.pop()
            k -= 1
            if k == 0:
                return node.val
            node = node.right
`,
    cpp: String.raw`/**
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
#include <stack>
using namespace std;

class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        stack<TreeNode*> st;
        TreeNode* node = root;
        while (true) {
            // Slide as far left as possible; those are the smallest values.
            while (node != nullptr) {
                st.push(node);
                node = node->left;
            }
            node = st.top();
            st.pop();
            if (--k == 0) return node->val;
            node = node->right;
        }
    }
};
`,
    java: String.raw`/**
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
import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode node = root;
        while (true) {
            // Slide as far left as possible; those are the smallest values.
            while (node != null) {
                stack.push(node);
                node = node.left;
            }
            node = stack.pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}
`,
  },

  // ───────────────────────── Heap / Priority Queue ─────────────────────────
  'kth-largest-element': {
    leetcodeNumber: 215,
    python: String.raw`import heapq
from typing import List


class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        heap = []  # min-heap holding the k largest values seen so far
        for num in nums:
            heapq.heappush(heap, num)
            if len(heap) > k:
                heapq.heappop(heap)  # the smallest can no longer be in the top k
        return heap[0]
`,
    cpp: String.raw`#include <functional>
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        // Min-heap holding the k largest values seen so far.
        priority_queue<int, vector<int>, greater<int>> heap;
        for (int num : nums) {
            heap.push(num);
            if ((int)heap.size() > k) heap.pop();  // the smallest can no longer be in the top k
        }
        return heap.top();
    }
};
`,
    java: String.raw`import java.util.PriorityQueue;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        // Min-heap holding the k largest values seen so far.
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int num : nums) {
            heap.offer(num);
            if (heap.size() > k) heap.poll();  // the smallest can no longer be in the top k
        }
        return heap.peek();
    }
}
`,
  },

  'last-stone-weight': {
    leetcodeNumber: 1046,
    python: String.raw`import heapq
from typing import List


class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        # heapq is a min-heap, so store negated weights to pop the heaviest first.
        heap = [-s for s in stones]
        heapq.heapify(heap)
        while len(heap) > 1:
            first = -heapq.heappop(heap)
            second = -heapq.heappop(heap)
            if first != second:
                heapq.heappush(heap, -(first - second))
        return -heap[0] if heap else 0
`,
    cpp: String.raw`#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        priority_queue<int> heap(stones.begin(), stones.end());  // max-heap
        while (heap.size() > 1) {
            int first = heap.top(); heap.pop();
            int second = heap.top(); heap.pop();
            if (first != second) heap.push(first - second);
        }
        return heap.empty() ? 0 : heap.top();
    }
};
`,
    java: String.raw`import java.util.Collections;
import java.util.PriorityQueue;

class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());  // max-heap
        for (int stone : stones) heap.offer(stone);
        while (heap.size() > 1) {
            int first = heap.poll();
            int second = heap.poll();
            if (first != second) heap.offer(first - second);
        }
        return heap.isEmpty() ? 0 : heap.peek();
    }
}
`,
  },

  'k-closest-points': {
    leetcodeNumber: 973,
    python: String.raw`import heapq
from typing import List


class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        # Squared distance keeps the same order as real distance, with no floats.
        # nsmallest keeps a bounded heap of the k best points while scanning.
        return heapq.nsmallest(k, points, key=lambda p: p[0] * p[0] + p[1] * p[1])
`,
    cpp: String.raw`#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        // Max-heap of (squared distance, index): the farthest kept point sits on top.
        priority_queue<pair<int, int>> heap;
        for (int i = 0; i < (int)points.size(); ++i) {
            int dist = points[i][0] * points[i][0] + points[i][1] * points[i][1];
            heap.push({dist, i});
            if ((int)heap.size() > k) heap.pop();  // drop the farthest
        }
        vector<vector<int>> result;
        while (!heap.empty()) {
            result.push_back(points[heap.top().second]);
            heap.pop();
        }
        return result;
    }
};
`,
    java: String.raw`import java.util.PriorityQueue;

class Solution {
    public int[][] kClosest(int[][] points, int k) {
        // Max-heap by squared distance: the farthest kept point sits on top.
        PriorityQueue<int[]> heap = new PriorityQueue<>(
            (a, b) -> Integer.compare(dist(b), dist(a)));
        for (int[] point : points) {
            heap.offer(point);
            if (heap.size() > k) heap.poll();  // drop the farthest
        }
        int[][] result = new int[heap.size()][];
        for (int i = 0; i < result.length; i++) result[i] = heap.poll();
        return result;
    }

    private int dist(int[] p) {
        return p[0] * p[0] + p[1] * p[1];
    }
}
`,
  },

  // ───────────────────────────── Backtracking ─────────────────────────────
  subsets: {
    leetcodeNumber: 78,
    python: String.raw`from typing import List


class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        result = []
        current = []

        def backtrack(start: int) -> None:
            result.append(current[:])  # every partial selection is a subset
            # Only look forward, so each subset is built in exactly one order.
            for i in range(start, len(nums)):
                current.append(nums[i])
                backtrack(i + 1)
                current.pop()  # undo the choice

        backtrack(0)
        return result
`,
    cpp: String.raw`#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        backtrack(nums, 0, current, result);
        return result;
    }

private:
    void backtrack(const vector<int>& nums, int start, vector<int>& current,
                   vector<vector<int>>& result) {
        result.push_back(current);  // every partial selection is a subset
        // Only look forward, so each subset is built in exactly one order.
        for (int i = start; i < (int)nums.size(); ++i) {
            current.push_back(nums[i]);
            backtrack(nums, i + 1, current, result);
            current.pop_back();  // undo the choice
        }
    }
};
`,
    java: String.raw`import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, List<Integer> current,
                           List<List<Integer>> result) {
        result.add(new ArrayList<>(current));  // every partial selection is a subset
        // Only look forward, so each subset is built in exactly one order.
        for (int i = start; i < nums.length; i++) {
            current.add(nums[i]);
            backtrack(nums, i + 1, current, result);
            current.remove(current.size() - 1);  // undo the choice
        }
    }
}
`,
  },

  permutations: {
    leetcodeNumber: 46,
    python: String.raw`from typing import List


class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        result = []
        current = []
        used = [False] * len(nums)

        def backtrack() -> None:
            if len(current) == len(nums):
                result.append(current[:])
                return
            for i, num in enumerate(nums):
                if used[i]:
                    continue
                # Place nums[i] next, fill the rest, then take it back out.
                used[i] = True
                current.append(num)
                backtrack()
                current.pop()
                used[i] = False

        backtrack()
        return result
`,
    cpp: String.raw`#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        vector<bool> used(nums.size(), false);
        backtrack(nums, used, current, result);
        return result;
    }

private:
    void backtrack(const vector<int>& nums, vector<bool>& used, vector<int>& current,
                   vector<vector<int>>& result) {
        if (current.size() == nums.size()) {
            result.push_back(current);
            return;
        }
        for (int i = 0; i < (int)nums.size(); ++i) {
            if (used[i]) continue;
            // Place nums[i] next, fill the rest, then take it back out.
            used[i] = true;
            current.push_back(nums[i]);
            backtrack(nums, used, current, result);
            current.pop_back();
            used[i] = false;
        }
    }
};
`,
    java: String.raw`import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> current,
                           List<List<Integer>> result) {
        if (current.size() == nums.length) {
            result.add(new ArrayList<>(current));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            // Place nums[i] next, fill the rest, then take it back out.
            used[i] = true;
            current.add(nums[i]);
            backtrack(nums, used, current, result);
            current.remove(current.size() - 1);
            used[i] = false;
        }
    }
}
`,
  },

  'combination-sum': {
    leetcodeNumber: 39,
    python: String.raw`from typing import List


class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        candidates.sort()
        result = []
        current = []

        def backtrack(start: int, remaining: int) -> None:
            if remaining == 0:
                result.append(current[:])
                return
            # Reuse coin i or move to a later one, never an earlier one,
            # so each combination is produced only once.
            for i in range(start, len(candidates)):
                coin = candidates[i]
                if coin > remaining:
                    break  # sorted, so every later coin is too big as well
                current.append(coin)
                backtrack(i, remaining - coin)
                current.pop()

        backtrack(0, target)
        return result
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> result;
        vector<int> current;
        backtrack(candidates, 0, target, current, result);
        return result;
    }

private:
    void backtrack(const vector<int>& candidates, int start, int remaining,
                   vector<int>& current, vector<vector<int>>& result) {
        if (remaining == 0) {
            result.push_back(current);
            return;
        }
        // Reuse coin i or move to a later one, never an earlier one,
        // so each combination is produced only once.
        for (int i = start; i < (int)candidates.size(); ++i) {
            if (candidates[i] > remaining) break;  // sorted, so every later coin is too big
            current.push_back(candidates[i]);
            backtrack(candidates, i, remaining - candidates[i], current, result);
            current.pop_back();
        }
    }
};
`,
    java: String.raw`import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> result = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] candidates, int start, int remaining,
                           List<Integer> current, List<List<Integer>> result) {
        if (remaining == 0) {
            result.add(new ArrayList<>(current));
            return;
        }
        // Reuse coin i or move to a later one, never an earlier one,
        // so each combination is produced only once.
        for (int i = start; i < candidates.length; i++) {
            if (candidates[i] > remaining) break;  // sorted, so every later coin is too big
            current.add(candidates[i]);
            backtrack(candidates, i, remaining - candidates[i], current, result);
            current.remove(current.size() - 1);
        }
    }
}
`,
  },

  // ───────────────────────────── Graphs ─────────────────────────────
  'number-of-islands': {
    leetcodeNumber: 200,
    python: String.raw`from typing import List


class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        islands = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != "1":
                    continue
                # New island: sink every land cell connected to it.
                islands += 1
                grid[r][c] = "0"
                stack = [(r, c)]
                while stack:
                    cr, cc = stack.pop()
                    for nr, nc in ((cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1)):
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                            grid[nr][nc] = "0"
                            stack.append((nr, nc))
        return islands
`,
    cpp: String.raw`#include <stack>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int rows = grid.size(), cols = grid[0].size();
        const int dr[] = {1, -1, 0, 0};
        const int dc[] = {0, 0, 1, -1};
        int islands = 0;
        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                if (grid[r][c] != '1') continue;
                // New island: sink every land cell connected to it.
                ++islands;
                grid[r][c] = '0';
                stack<pair<int, int>> st;
                st.push({r, c});
                while (!st.empty()) {
                    auto [cr, cc] = st.top();
                    st.pop();
                    for (int d = 0; d < 4; ++d) {
                        int nr = cr + dr[d], nc = cc + dc[d];
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {
                            grid[nr][nc] = '0';
                            st.push({nr, nc});
                        }
                    }
                }
            }
        }
        return islands;
    }
};
`,
    java: String.raw`import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    private static final int[][] DIRECTIONS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public int numIslands(char[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        int islands = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] != '1') continue;
                // New island: sink every land cell connected to it.
                islands++;
                grid[r][c] = '0';
                Deque<int[]> stack = new ArrayDeque<>();
                stack.push(new int[]{r, c});
                while (!stack.isEmpty()) {
                    int[] cell = stack.pop();
                    for (int[] d : DIRECTIONS) {
                        int nr = cell[0] + d[0], nc = cell[1] + d[1];
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {
                            grid[nr][nc] = '0';
                            stack.push(new int[]{nr, nc});
                        }
                    }
                }
            }
        }
        return islands;
    }
}
`,
  },

  'course-schedule': {
    leetcodeNumber: 207,
    python: String.raw`from collections import deque
from typing import List


class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        unlocks = [[] for _ in range(numCourses)]
        waiting = [0] * numCourses  # number of unfinished prerequisites per course
        for course, prereq in prerequisites:
            unlocks[prereq].append(course)
            waiting[course] += 1

        # Kahn's algorithm: start with every course that has no prerequisites.
        queue = deque(c for c in range(numCourses) if waiting[c] == 0)
        taken = 0
        while queue:
            course = queue.popleft()
            taken += 1
            for nxt in unlocks[course]:
                waiting[nxt] -= 1
                if waiting[nxt] == 0:
                    queue.append(nxt)
        # Courses on a cycle never become available.
        return taken == numCourses
`,
    cpp: String.raw`#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> unlocks(numCourses);
        vector<int> waiting(numCourses, 0);  // number of unfinished prerequisites per course
        for (const auto& pre : prerequisites) {
            unlocks[pre[1]].push_back(pre[0]);
            ++waiting[pre[0]];
        }

        // Kahn's algorithm: start with every course that has no prerequisites.
        queue<int> q;
        for (int c = 0; c < numCourses; ++c) {
            if (waiting[c] == 0) q.push(c);
        }
        int taken = 0;
        while (!q.empty()) {
            int course = q.front();
            q.pop();
            ++taken;
            for (int next : unlocks[course]) {
                if (--waiting[next] == 0) q.push(next);
            }
        }
        // Courses on a cycle never become available.
        return taken == numCourses;
    }
};
`,
    java: String.raw`import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> unlocks = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) unlocks.add(new ArrayList<>());
        int[] waiting = new int[numCourses];  // number of unfinished prerequisites per course
        for (int[] pre : prerequisites) {
            unlocks.get(pre[1]).add(pre[0]);
            waiting[pre[0]]++;
        }

        // Kahn's algorithm: start with every course that has no prerequisites.
        Queue<Integer> queue = new ArrayDeque<>();
        for (int c = 0; c < numCourses; c++) {
            if (waiting[c] == 0) queue.offer(c);
        }
        int taken = 0;
        while (!queue.isEmpty()) {
            int course = queue.poll();
            taken++;
            for (int next : unlocks.get(course)) {
                if (--waiting[next] == 0) queue.offer(next);
            }
        }
        // Courses on a cycle never become available.
        return taken == numCourses;
    }
}
`,
  },

  'rotting-oranges': {
    leetcodeNumber: 994,
    python: String.raw`from collections import deque
from typing import List


class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        rows, cols = len(grid), len(grid[0])
        queue = deque()
        fresh = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == 2:
                    queue.append((r, c))  # every rotten orange is a starting point
                elif grid[r][c] == 1:
                    fresh += 1

        minutes = 0
        while queue and fresh > 0:
            minutes += 1
            # Process one BFS layer: everything that rots during this minute.
            for _ in range(len(queue)):
                r, c = queue.popleft()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 2
                        fresh -= 1
                        queue.append((nr, nc))
        return minutes if fresh == 0 else -1
`,
    cpp: String.raw`#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int rows = grid.size(), cols = grid[0].size();
        queue<pair<int, int>> q;
        int fresh = 0;
        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                if (grid[r][c] == 2) q.push({r, c});  // every rotten orange is a starting point
                else if (grid[r][c] == 1) ++fresh;
            }
        }

        const int dr[] = {1, -1, 0, 0};
        const int dc[] = {0, 0, 1, -1};
        int minutes = 0;
        while (!q.empty() && fresh > 0) {
            ++minutes;
            // Process one BFS layer: everything that rots during this minute.
            int size = q.size();
            for (int i = 0; i < size; ++i) {
                auto [r, c] = q.front();
                q.pop();
                for (int d = 0; d < 4; ++d) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        --fresh;
                        q.push({nr, nc});
                    }
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
};
`,
    java: String.raw`import java.util.ArrayDeque;
import java.util.Queue;

class Solution {
    private static final int[][] DIRECTIONS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public int orangesRotting(int[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        Queue<int[]> queue = new ArrayDeque<>();
        int fresh = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) queue.offer(new int[]{r, c});  // every rotten orange is a starting point
                else if (grid[r][c] == 1) fresh++;
            }
        }

        int minutes = 0;
        while (!queue.isEmpty() && fresh > 0) {
            minutes++;
            // Process one BFS layer: everything that rots during this minute.
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                int[] cell = queue.poll();
                for (int[] d : DIRECTIONS) {
                    int nr = cell[0] + d[0], nc = cell[1] + d[1];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        queue.offer(new int[]{nr, nc});
                    }
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
}
`,
  },

  // ───────────────────────── 1-D Dynamic Programming ─────────────────────────
  'climbing-stairs': {
    leetcodeNumber: 70,
    python: String.raw`class Solution:
    def climbStairs(self, n: int) -> int:
        # ways(i) = ways(i - 1) + ways(i - 2); keep only the last two values.
        two_below, one_below = 1, 1  # ways to reach step 0 and step 1
        for _ in range(2, n + 1):
            two_below, one_below = one_below, one_below + two_below
        return one_below
`,
    cpp: String.raw`class Solution {
public:
    int climbStairs(int n) {
        // ways(i) = ways(i - 1) + ways(i - 2); keep only the last two values.
        int twoBelow = 1, oneBelow = 1;  // ways to reach step 0 and step 1
        for (int i = 2; i <= n; ++i) {
            int current = oneBelow + twoBelow;
            twoBelow = oneBelow;
            oneBelow = current;
        }
        return oneBelow;
    }
};
`,
    java: String.raw`class Solution {
    public int climbStairs(int n) {
        // ways(i) = ways(i - 1) + ways(i - 2); keep only the last two values.
        int twoBelow = 1, oneBelow = 1;  // ways to reach step 0 and step 1
        for (int i = 2; i <= n; i++) {
            int current = oneBelow + twoBelow;
            twoBelow = oneBelow;
            oneBelow = current;
        }
        return oneBelow;
    }
}
`,
  },

  'house-robber': {
    leetcodeNumber: 198,
    python: String.raw`from typing import List


class Solution:
    def rob(self, nums: List[int]) -> int:
        # Best totals up to two houses back and up to the previous house.
        two_back, prev = 0, 0
        for amount in nums:
            # Either skip this house, or rob it on top of the best from two back.
            two_back, prev = prev, max(prev, two_back + amount)
        return prev
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int rob(vector<int>& nums) {
        // Best totals up to two houses back and up to the previous house.
        int twoBack = 0, prev = 0;
        for (int amount : nums) {
            // Either skip this house, or rob it on top of the best from two back.
            int current = max(prev, twoBack + amount);
            twoBack = prev;
            prev = current;
        }
        return prev;
    }
};
`,
    java: String.raw`class Solution {
    public int rob(int[] nums) {
        // Best totals up to two houses back and up to the previous house.
        int twoBack = 0, prev = 0;
        for (int amount : nums) {
            // Either skip this house, or rob it on top of the best from two back.
            int current = Math.max(prev, twoBack + amount);
            twoBack = prev;
            prev = current;
        }
        return prev;
    }
}
`,
  },

  'coin-change': {
    leetcodeNumber: 322,
    python: String.raw`from typing import List


class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        # best[x] = fewest coins summing to x; amount + 1 acts as "unreachable".
        unreachable = amount + 1
        best = [0] + [unreachable] * amount
        for x in range(1, amount + 1):
            for coin in coins:
                if coin <= x and best[x - coin] + 1 < best[x]:
                    best[x] = best[x - coin] + 1
        return best[amount] if best[amount] != unreachable else -1
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // best[x] = fewest coins summing to x; amount + 1 acts as "unreachable".
        const int unreachable = amount + 1;
        vector<int> best(amount + 1, unreachable);
        best[0] = 0;
        for (int x = 1; x <= amount; ++x) {
            for (int coin : coins) {
                if (coin <= x) best[x] = min(best[x], best[x - coin] + 1);
            }
        }
        return best[amount] == unreachable ? -1 : best[amount];
    }
};
`,
    java: String.raw`import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        // best[x] = fewest coins summing to x; amount + 1 acts as "unreachable".
        int unreachable = amount + 1;
        int[] best = new int[amount + 1];
        Arrays.fill(best, unreachable);
        best[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int coin : coins) {
                if (coin <= x) best[x] = Math.min(best[x], best[x - coin] + 1);
            }
        }
        return best[amount] == unreachable ? -1 : best[amount];
    }
}
`,
  },

  'longest-increasing-subsequence': {
    leetcodeNumber: 300,
    python: String.raw`from bisect import bisect_left
from typing import List


class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        # tails[L] = smallest value that can end an increasing run of length L + 1.
        tails = []
        for num in nums:
            i = bisect_left(tails, num)  # first tail that is not smaller than num
            if i == len(tails):
                tails.append(num)  # num extends the longest run
            else:
                tails[i] = num  # a cheaper ending for runs of length i + 1
        return len(tails)
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        // tails[L] = smallest value that can end an increasing run of length L + 1.
        vector<int> tails;
        for (int num : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), num);  // first tail >= num
            if (it == tails.end()) tails.push_back(num);  // num extends the longest run
            else *it = num;  // a cheaper ending for that length
        }
        return tails.size();
    }
};
`,
    java: String.raw`class Solution {
    public int lengthOfLIS(int[] nums) {
        // tails[L] = smallest value that can end an increasing run of length L + 1.
        int[] tails = new int[nums.length];
        int size = 0;
        for (int num : nums) {
            // Binary search for the first tail that is not smaller than num.
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (tails[mid] < num) lo = mid + 1;
                else hi = mid;
            }
            tails[lo] = num;
            if (lo == size) size++;  // num extended the longest run
        }
        return size;
    }
}
`,
  },

  'word-break': {
    leetcodeNumber: 139,
    python: String.raw`from typing import List


class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        words = set(wordDict)
        longest = max(map(len, words), default=0)
        n = len(s)
        ok = [False] * (n + 1)  # ok[i]: the first i characters can be split
        ok[0] = True
        for i in range(1, n + 1):
            # The last word can be at most "longest" characters long.
            for j in range(max(0, i - longest), i):
                if ok[j] and s[j:i] in words:
                    ok[i] = True
                    break
        return ok[n]
`,
    cpp: String.raw`#include <algorithm>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> words(wordDict.begin(), wordDict.end());
        int longest = 0;
        for (const string& w : wordDict) longest = max(longest, (int)w.size());
        int n = s.size();
        vector<bool> ok(n + 1, false);  // ok[i]: the first i characters can be split
        ok[0] = true;
        for (int i = 1; i <= n; ++i) {
            // The last word can be at most "longest" characters long.
            for (int j = max(0, i - longest); j < i; ++j) {
                if (ok[j] && words.count(s.substr(j, i - j))) {
                    ok[i] = true;
                    break;
                }
            }
        }
        return ok[n];
    }
};
`,
    java: String.raw`import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        int longest = 0;
        for (String w : wordDict) longest = Math.max(longest, w.length());
        int n = s.length();
        boolean[] ok = new boolean[n + 1];  // ok[i]: the first i characters can be split
        ok[0] = true;
        for (int i = 1; i <= n; i++) {
            // The last word can be at most "longest" characters long.
            for (int j = Math.max(0, i - longest); j < i; j++) {
                if (ok[j] && words.contains(s.substring(j, i))) {
                    ok[i] = true;
                    break;
                }
            }
        }
        return ok[n];
    }
}
`,
  },

  // ───────────────────────── 2-D Dynamic Programming ─────────────────────────
  'unique-paths': {
    leetcodeNumber: 62,
    python: String.raw`class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        row = [1] * n  # the top row can only be reached one way
        for _ in range(1, m):
            for c in range(1, n):
                # row[c] still holds the count from above; row[c - 1] is the new left value.
                row[c] += row[c - 1]
        return row[-1]
`,
    cpp: String.raw`#include <vector>
using namespace std;

class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> row(n, 1);  // the top row can only be reached one way
        for (int r = 1; r < m; ++r) {
            for (int c = 1; c < n; ++c) {
                // row[c] still holds the count from above; row[c - 1] is the new left value.
                row[c] += row[c - 1];
            }
        }
        return row[n - 1];
    }
};
`,
    java: String.raw`import java.util.Arrays;

class Solution {
    public int uniquePaths(int m, int n) {
        int[] row = new int[n];
        Arrays.fill(row, 1);  // the top row can only be reached one way
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                // row[c] still holds the count from above; row[c - 1] is the new left value.
                row[c] += row[c - 1];
            }
        }
        return row[n - 1];
    }
}
`,
  },

  'longest-common-subsequence': {
    leetcodeNumber: 1143,
    python: String.raw`class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        # prev[j] = LCS of the previous prefix of text1 and the first j chars of text2.
        prev = [0] * (len(text2) + 1)
        for ch1 in text1:
            curr = [0] * (len(text2) + 1)
            for j, ch2 in enumerate(text2, start=1):
                if ch1 == ch2:
                    curr[j] = prev[j - 1] + 1  # both last characters are used
                else:
                    curr[j] = max(prev[j], curr[j - 1])  # drop one of them
            prev = curr
        return prev[-1]
`,
    cpp: String.raw`#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int m = text1.size(), n = text2.size();
        // prev[j] = LCS of the previous prefix of text1 and the first j chars of text2.
        vector<int> prev(n + 1, 0), curr(n + 1, 0);
        for (int i = 1; i <= m; ++i) {
            for (int j = 1; j <= n; ++j) {
                if (text1[i - 1] == text2[j - 1]) {
                    curr[j] = prev[j - 1] + 1;  // both last characters are used
                } else {
                    curr[j] = max(prev[j], curr[j - 1]);  // drop one of them
                }
            }
            swap(prev, curr);
        }
        return prev[n];
    }
};
`,
    java: String.raw`class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        // prev[j] = LCS of the previous prefix of text1 and the first j chars of text2.
        int[] prev = new int[n + 1];
        int[] curr = new int[n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) {
                    curr[j] = prev[j - 1] + 1;  // both last characters are used
                } else {
                    curr[j] = Math.max(prev[j], curr[j - 1]);  // drop one of them
                }
            }
            int[] temp = prev;
            prev = curr;
            curr = temp;
        }
        return prev[n];
    }
}
`,
  },

  // ───────────────────────── Greedy & Intervals ─────────────────────────
  'maximum-subarray': {
    leetcodeNumber: 53,
    python: String.raw`from typing import List


class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        # Kadane's algorithm: best sum of a run ending at the current element.
        best = nums[0]
        current = 0
        for num in nums:
            current = max(num, current + num)  # extend the run or start fresh
            best = max(best, current)
        return best
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // Kadane's algorithm: best sum of a run ending at the current element.
        int current = nums[0], best = nums[0];
        for (int i = 1; i < (int)nums.size(); ++i) {
            current = max(nums[i], current + nums[i]);  // extend the run or start fresh
            best = max(best, current);
        }
        return best;
    }
};
`,
    java: String.raw`class Solution {
    public int maxSubArray(int[] nums) {
        // Kadane's algorithm: best sum of a run ending at the current element.
        int current = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]);  // extend the run or start fresh
            best = Math.max(best, current);
        }
        return best;
    }
}
`,
  },

  'jump-game': {
    leetcodeNumber: 55,
    python: String.raw`from typing import List


class Solution:
    def canJump(self, nums: List[int]) -> bool:
        farthest = 0  # farthest index reachable so far
        for i, jump in enumerate(nums):
            if i > farthest:
                return False  # a gap we can never cross
            farthest = max(farthest, i + jump)
        return True
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    bool canJump(vector<int>& nums) {
        int farthest = 0;  // farthest index reachable so far
        for (int i = 0; i < (int)nums.size(); ++i) {
            if (i > farthest) return false;  // a gap we can never cross
            farthest = max(farthest, i + nums[i]);
        }
        return true;
    }
};
`,
    java: String.raw`class Solution {
    public boolean canJump(int[] nums) {
        int farthest = 0;  // farthest index reachable so far
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false;  // a gap we can never cross
            farthest = Math.max(farthest, i + nums[i]);
        }
        return true;
    }
}
`,
  },

  'merge-intervals': {
    leetcodeNumber: 56,
    python: String.raw`from typing import List


class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort(key=lambda interval: interval[0])
        merged = []
        for start, end in intervals:
            if merged and start <= merged[-1][1]:
                # Overlaps (or touches) the last block; max handles full containment.
                merged[-1][1] = max(merged[-1][1], end)
            else:
                merged.append([start, end])
        return merged
`,
    cpp: String.raw`#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(),
             [](const vector<int>& a, const vector<int>& b) { return a[0] < b[0]; });
        vector<vector<int>> merged;
        for (const auto& interval : intervals) {
            if (!merged.empty() && interval[0] <= merged.back()[1]) {
                // Overlaps (or touches) the last block; max handles full containment.
                merged.back()[1] = max(merged.back()[1], interval[1]);
            } else {
                merged.push_back(interval);
            }
        }
        return merged;
    }
};
`,
    java: String.raw`import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] interval : intervals) {
            if (!merged.isEmpty() && interval[0] <= merged.get(merged.size() - 1)[1]) {
                // Overlaps (or touches) the last block; max handles full containment.
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], interval[1]);
            } else {
                merged.add(new int[]{interval[0], interval[1]});
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}
`,
  },

  // ───────────────────────────── Bit Manipulation ─────────────────────────────
  'single-number': {
    leetcodeNumber: 136,
    python: String.raw`from typing import List


class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        result = 0
        for num in nums:
            result ^= num  # pairs cancel out (x ^ x == 0), leaving the single value
        return result
`,
    cpp: String.raw`#include <vector>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int result = 0;
        for (int num : nums) result ^= num;  // pairs cancel out (x ^ x == 0)
        return result;
    }
};
`,
    java: String.raw`class Solution {
    public int singleNumber(int[] nums) {
        int result = 0;
        for (int num : nums) result ^= num;  // pairs cancel out (x ^ x == 0)
        return result;
    }
}
`,
  },
};

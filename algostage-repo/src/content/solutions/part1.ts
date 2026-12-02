import type { LanguageSolutions } from '../types';

// LeetCode-submittable solutions for practice set part 1, in LeetCode's exact
// `class Solution` format. Every solution is run against the problem's tests.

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

export const SOLUTIONS_PART1: Record<string, LanguageSolutions> = {
  // ───────────────────────────── Arrays & Hashing ─────────────────────────────
  'two-sum': {
    leetcodeNumber: 1,
    python: `from typing import List


class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}  # value -> index where we saw it
        for i, num in enumerate(nums):
            need = target - num
            # Check before storing num, so a value never pairs with itself
            if need in seen:
                return [seen[need], i]
            seen[num] = i
        return []
`,
    cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // value -> index where we saw it. long long keys, because
        // target - nums[i] can overflow int when the signs differ.
        unordered_map<long long, int> seen;
        for (int i = 0; i < (int)nums.size(); i++) {
            long long need = (long long)target - nums[i];
            auto it = seen.find(need);
            if (it != seen.end()) {
                return {it->second, i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
`,
    java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // value -> index where we saw it. Long keys, because
        // target - nums[i] can overflow int when the signs differ.
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            long need = (long) target - nums[i];
            Integer j = seen.get(need);
            if (j != null) {
                return new int[] {j, i};
            }
            seen.put((long) nums[i], i);
        }
        return new int[0];
    }
}
`,
  },
  'contains-duplicate': {
    leetcodeNumber: 217,
    python: `from typing import List


class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()
        for num in nums:
            if num in seen:
                return True  # second sighting: a repeat
            seen.add(num)
        return False
`,
    cpp: `#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int num : nums) {
            if (seen.count(num)) {
                return true;  // second sighting: a repeat
            }
            seen.insert(num);
        }
        return false;
    }
};
`,
    java: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            // add() returns false if num was already in the set
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}
`,
  },
  'valid-anagram': {
    leetcodeNumber: 242,
    python: `from collections import Counter


class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        # Anagrams have exactly the same letter counts
        return Counter(s) == Counter(t)
`,
    cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) {
            return false;
        }
        int counts[26] = {0};
        for (int i = 0; i < (int)s.size(); i++) {
            counts[s[i] - 'a']++;  // s adds a letter
            counts[t[i] - 'a']--;  // t takes one away
        }
        for (int c : counts) {
            if (c != 0) {
                return false;
            }
        }
        return true;
    }
};
`,
    java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) {
            return false;
        }
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;  // s adds a letter
            counts[t.charAt(i) - 'a']--;  // t takes one away
        }
        for (int c : counts) {
            if (c != 0) {
                return false;
            }
        }
        return true;
    }
}
`,
  },
  'group-anagrams': {
    leetcodeNumber: 49,
    python: `from collections import defaultdict
from typing import List


class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)  # sorted letters -> words with those letters
        for word in strs:
            key = "".join(sorted(word))
            groups[key].append(word)
        return list(groups.values())
`,
    cpp: `#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        // sorted letters -> words with those letters
        unordered_map<string, vector<string>> groups;
        for (const string& word : strs) {
            string key = word;
            sort(key.begin(), key.end());
            groups[key].push_back(word);
        }
        vector<vector<string>> result;
        for (auto& entry : groups) {
            result.push_back(entry.second);
        }
        return result;
    }
};
`,
    java: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        // sorted letters -> words with those letters
        Map<String, List<String>> groups = new HashMap<>();
        for (String word : strs) {
            char[] letters = word.toCharArray();
            Arrays.sort(letters);
            String key = new String(letters);
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
    }
}
`,
  },
  'top-k-frequent': {
    leetcodeNumber: 347,
    python: `from collections import Counter
from typing import List


class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = Counter(nums)
        # buckets[f] holds every value that appears exactly f times
        buckets = [[] for _ in range(len(nums) + 1)]
        for num, freq in count.items():
            buckets[freq].append(num)

        result = []
        for freq in range(len(nums), 0, -1):  # most frequent first
            for num in buckets[freq]:
                result.append(num)
                if len(result) == k:
                    return result
        return result
`,
    cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int num : nums) {
            count[num]++;
        }
        // buckets[f] holds every value that appears exactly f times
        vector<vector<int>> buckets(nums.size() + 1);
        for (auto& entry : count) {
            buckets[entry.second].push_back(entry.first);
        }

        vector<int> result;
        for (int freq = (int)nums.size(); freq >= 1; freq--) {  // most frequent first
            for (int num : buckets[freq]) {
                result.push_back(num);
                if ((int)result.size() == k) {
                    return result;
                }
            }
        }
        return result;
    }
};
`,
    java: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int num : nums) {
            count.merge(num, 1, Integer::sum);
        }
        // buckets.get(f) holds every value that appears exactly f times
        List<List<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i <= nums.length; i++) {
            buckets.add(new ArrayList<>());
        }
        for (Map.Entry<Integer, Integer> entry : count.entrySet()) {
            buckets.get(entry.getValue()).add(entry.getKey());
        }

        int[] result = new int[k];
        int filled = 0;
        for (int freq = nums.length; freq >= 1 && filled < k; freq--) {  // most frequent first
            for (int num : buckets.get(freq)) {
                result[filled++] = num;
                if (filled == k) {
                    break;
                }
            }
        }
        return result;
    }
}
`,
  },
  'product-except-self': {
    leetcodeNumber: 238,
    python: `from typing import List


class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        answer = [1] * n

        # Pass 1: answer[i] = product of everything to the left of i
        prefix = 1
        for i in range(n):
            answer[i] = prefix
            prefix *= nums[i]

        # Pass 2: multiply in the product of everything to the right of i
        suffix = 1
        for i in range(n - 1, -1, -1):
            answer[i] *= suffix
            suffix *= nums[i]
        return answer
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n, 1);

        // Pass 1: answer[i] = product of everything to the left of i
        int prefix = 1;
        for (int i = 0; i < n; i++) {
            answer[i] = prefix;
            prefix *= nums[i];
        }

        // Pass 2: multiply in the product of everything to the right of i
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
};
`,
    java: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];

        // Pass 1: answer[i] = product of everything to the left of i
        int prefix = 1;
        for (int i = 0; i < n; i++) {
            answer[i] = prefix;
            prefix *= nums[i];
        }

        // Pass 2: multiply in the product of everything to the right of i
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
}
`,
  },
  'longest-consecutive': {
    leetcodeNumber: 128,
    python: `from typing import List


class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        values = set(nums)
        best = 0
        for num in values:
            # Only start counting at the beginning of a run
            if num - 1 not in values:
                length = 1
                while num + length in values:
                    length += 1
                best = max(best, length)
        return best
`,
    cpp: `#include <algorithm>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> values(nums.begin(), nums.end());
        int best = 0;
        for (int num : values) {
            // Only start counting at the beginning of a run
            if (!values.count(num - 1)) {
                int length = 1;
                while (values.count(num + length)) {
                    length++;
                }
                best = max(best, length);
            }
        }
        return best;
    }
};
`,
    java: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> values = new HashSet<>();
        for (int num : nums) {
            values.add(num);
        }
        int best = 0;
        for (int num : values) {
            // Only start counting at the beginning of a run
            if (!values.contains(num - 1)) {
                int length = 1;
                while (values.contains(num + length)) {
                    length++;
                }
                best = Math.max(best, length);
            }
        }
        return best;
    }
}
`,
  },

  // ─────────────────────────────── Two Pointers ───────────────────────────────
  'valid-palindrome': {
    leetcodeNumber: 125,
    python: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            # Skip anything that is not a letter or digit
            if not s[left].isalnum():
                left += 1
            elif not s[right].isalnum():
                right -= 1
            elif s[left].lower() != s[right].lower():
                return False
            else:
                left += 1
                right -= 1
        return True
`,
    cpp: `#include <cctype>
#include <string>
using namespace std;

class Solution {
public:
    bool isPalindrome(string s) {
        int left = 0, right = (int)s.size() - 1;
        while (left < right) {
            // Skip anything that is not a letter or digit
            if (!isalnum((unsigned char)s[left])) {
                left++;
            } else if (!isalnum((unsigned char)s[right])) {
                right--;
            } else if (tolower((unsigned char)s[left]) != tolower((unsigned char)s[right])) {
                return false;
            } else {
                left++;
                right--;
            }
        }
        return true;
    }
};
`,
    java: `class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            char a = s.charAt(left), b = s.charAt(right);
            // Skip anything that is not a letter or digit
            if (!Character.isLetterOrDigit(a)) {
                left++;
            } else if (!Character.isLetterOrDigit(b)) {
                right--;
            } else if (Character.toLowerCase(a) != Character.toLowerCase(b)) {
                return false;
            } else {
                left++;
                right--;
            }
        }
        return true;
    }
}
`,
  },
  'two-sum-sorted': {
    leetcodeNumber: 167,
    python: `from typing import List


class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        left, right = 0, len(numbers) - 1
        while left < right:
            total = numbers[left] + numbers[right]
            if total == target:
                return [left + 1, right + 1]  # LeetCode wants 1-based indices
            if total < target:
                left += 1  # need a bigger sum
            else:
                right -= 1  # need a smaller sum
        return []
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int left = 0, right = (int)numbers.size() - 1;
        while (left < right) {
            int total = numbers[left] + numbers[right];
            if (total == target) {
                return {left + 1, right + 1};  // LeetCode wants 1-based indices
            }
            if (total < target) {
                left++;  // need a bigger sum
            } else {
                right--;  // need a smaller sum
            }
        }
        return {};
    }
};
`,
    java: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int left = 0, right = numbers.length - 1;
        while (left < right) {
            int total = numbers[left] + numbers[right];
            if (total == target) {
                return new int[] {left + 1, right + 1};  // LeetCode wants 1-based indices
            }
            if (total < target) {
                left++;  // need a bigger sum
            } else {
                right--;  // need a smaller sum
            }
        }
        return new int[0];
    }
}
`,
  },
  'three-sum': {
    leetcodeNumber: 15,
    python: `from typing import List


class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        nums.sort()
        result = []
        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i - 1]:
                continue  # same smallest value as before: skip duplicates
            left, right = i + 1, len(nums) - 1
            while left < right:
                total = nums[i] + nums[left] + nums[right]
                if total < 0:
                    left += 1
                elif total > 0:
                    right -= 1
                else:
                    result.append([nums[i], nums[left], nums[right]])
                    left += 1
                    right -= 1
                    # Step past repeats so the same triple is not added twice
                    while left < right and nums[left] == nums[left - 1]:
                        left += 1
        return result
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> result;
        int n = nums.size();
        for (int i = 0; i + 2 < n; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) {
                continue;  // same smallest value as before: skip duplicates
            }
            int left = i + 1, right = n - 1;
            while (left < right) {
                int total = nums[i] + nums[left] + nums[right];
                if (total < 0) {
                    left++;
                } else if (total > 0) {
                    right--;
                } else {
                    result.push_back({nums[i], nums[left], nums[right]});
                    left++;
                    right--;
                    // Step past repeats so the same triple is not added twice
                    while (left < right && nums[left] == nums[left - 1]) {
                        left++;
                    }
                }
            }
        }
        return result;
    }
};
`,
    java: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        int n = nums.length;
        for (int i = 0; i + 2 < n; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) {
                continue;  // same smallest value as before: skip duplicates
            }
            int left = i + 1, right = n - 1;
            while (left < right) {
                int total = nums[i] + nums[left] + nums[right];
                if (total < 0) {
                    left++;
                } else if (total > 0) {
                    right--;
                } else {
                    result.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    left++;
                    right--;
                    // Step past repeats so the same triple is not added twice
                    while (left < right && nums[left] == nums[left - 1]) {
                        left++;
                    }
                }
            }
        }
        return result;
    }
}
`,
  },
  'container-most-water': {
    leetcodeNumber: 11,
    python: `from typing import List


class Solution:
    def maxArea(self, height: List[int]) -> int:
        left, right = 0, len(height) - 1
        best = 0
        while left < right:
            water = min(height[left], height[right]) * (right - left)
            best = max(best, water)
            # The shorter post limits the water, so move it inward
            if height[left] < height[right]:
                left += 1
            else:
                right -= 1
        return best
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxArea(vector<int>& height) {
        int left = 0, right = (int)height.size() - 1;
        int best = 0;
        while (left < right) {
            int water = min(height[left], height[right]) * (right - left);
            best = max(best, water);
            // The shorter post limits the water, so move it inward
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        return best;
    }
};
`,
    java: `class Solution {
    public int maxArea(int[] height) {
        int left = 0, right = height.length - 1;
        int best = 0;
        while (left < right) {
            int water = Math.min(height[left], height[right]) * (right - left);
            best = Math.max(best, water);
            // The shorter post limits the water, so move it inward
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        return best;
    }
}
`,
  },

  // ────────────────────────────── Sliding Window ──────────────────────────────
  'best-time-stock': {
    leetcodeNumber: 121,
    python: `from typing import List


class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        cheapest = float("inf")  # lowest price seen so far
        best = 0
        for price in prices:
            if price < cheapest:
                cheapest = price  # better day to buy
            else:
                best = max(best, price - cheapest)  # sell today?
        return best
`,
    cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int cheapest = INT_MAX;  // lowest price seen so far
        int best = 0;
        for (int price : prices) {
            if (price < cheapest) {
                cheapest = price;  // better day to buy
            } else {
                best = max(best, price - cheapest);  // sell today?
            }
        }
        return best;
    }
};
`,
    java: `class Solution {
    public int maxProfit(int[] prices) {
        int cheapest = Integer.MAX_VALUE;  // lowest price seen so far
        int best = 0;
        for (int price : prices) {
            if (price < cheapest) {
                cheapest = price;  // better day to buy
            } else {
                best = Math.max(best, price - cheapest);  // sell today?
            }
        }
        return best;
    }
}
`,
  },
  'longest-substring-no-repeat': {
    leetcodeNumber: 3,
    python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last_seen = {}  # character -> latest index
        left = 0
        best = 0
        for right, ch in enumerate(s):
            # If ch repeats inside the window, jump left past its old copy
            if ch in last_seen and last_seen[ch] >= left:
                left = last_seen[ch] + 1
            last_seen[ch] = right
            best = max(best, right - left + 1)
        return best
`,
    cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        vector<int> lastSeen(128, -1);  // ASCII character -> latest index
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            char ch = s[right];
            // If ch repeats inside the window, jump left past its old copy
            if (lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            best = max(best, right - left + 1);
        }
        return best;
    }
};
`,
    java: `import java.util.Arrays;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        int[] lastSeen = new int[128];  // ASCII character -> latest index
        Arrays.fill(lastSeen, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            // If ch repeats inside the window, jump left past its old copy
            if (lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
`,
  },
  'longest-repeating-replacement': {
    leetcodeNumber: 424,
    python: `class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        counts = {}
        left = 0
        top = 0  # highest single-letter count seen in a window
        best = 0
        for right, ch in enumerate(s):
            counts[ch] = counts.get(ch, 0) + 1
            top = max(top, counts[ch])
            # Edits needed = window length - most common letter count
            while (right - left + 1) - top > k:
                counts[s[left]] -= 1
                left += 1
            best = max(best, right - left + 1)
        return best
`,
    cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
public:
    int characterReplacement(string s, int k) {
        int counts[26] = {0};
        int left = 0;
        int top = 0;  // highest single-letter count seen in a window
        int best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            top = max(top, ++counts[s[right] - 'A']);
            // Edits needed = window length - most common letter count
            while ((right - left + 1) - top > k) {
                counts[s[left] - 'A']--;
                left++;
            }
            best = max(best, right - left + 1);
        }
        return best;
    }
};
`,
    java: `class Solution {
    public int characterReplacement(String s, int k) {
        int[] counts = new int[26];
        int left = 0;
        int top = 0;  // highest single-letter count seen in a window
        int best = 0;
        for (int right = 0; right < s.length(); right++) {
            top = Math.max(top, ++counts[s.charAt(right) - 'A']);
            // Edits needed = window length - most common letter count
            while ((right - left + 1) - top > k) {
                counts[s.charAt(left) - 'A']--;
                left++;
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
`,
  },
  'min-window-substring': {
    leetcodeNumber: 76,
    python: `from collections import Counter


class Solution:
    def minWindow(self, s: str, t: str) -> str:
        owed = Counter(t)  # how many of each character the window still needs
        missing = len(t)  # total characters still needed
        left = 0
        best_start, best_len = 0, float("inf")
        for right, ch in enumerate(s):
            if owed[ch] > 0:
                missing -= 1
            owed[ch] -= 1
            # Window covers t: record it, then shrink from the left
            while missing == 0:
                if right - left + 1 < best_len:
                    best_start, best_len = left, right - left + 1
                out = s[left]
                owed[out] += 1
                if owed[out] > 0:
                    missing += 1  # we just gave up a needed character
                left += 1
        return "" if best_len == float("inf") else s[best_start:best_start + best_len]
`,
    cpp: `#include <climits>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> owed(128, 0);  // how many of each character the window still needs
        for (char ch : t) {
            owed[ch]++;
        }
        int missing = t.size();  // total characters still needed
        int left = 0, bestStart = 0, bestLen = INT_MAX;
        for (int right = 0; right < (int)s.size(); right++) {
            if (owed[s[right]]-- > 0) {
                missing--;
            }
            // Window covers t: record it, then shrink from the left
            while (missing == 0) {
                if (right - left + 1 < bestLen) {
                    bestStart = left;
                    bestLen = right - left + 1;
                }
                if (++owed[s[left]] > 0) {
                    missing++;  // we just gave up a needed character
                }
                left++;
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};
`,
    java: `class Solution {
    public String minWindow(String s, String t) {
        int[] owed = new int[128];  // how many of each character the window still needs
        for (char ch : t.toCharArray()) {
            owed[ch]++;
        }
        int missing = t.length();  // total characters still needed
        int left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (owed[s.charAt(right)]-- > 0) {
                missing--;
            }
            // Window covers t: record it, then shrink from the left
            while (missing == 0) {
                if (right - left + 1 < bestLen) {
                    bestStart = left;
                    bestLen = right - left + 1;
                }
                if (++owed[s.charAt(left)] > 0) {
                    missing++;  // we just gave up a needed character
                }
                left++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}
`,
  },

  // ─────────────────────────────────── Stack ──────────────────────────────────
  'valid-parentheses': {
    leetcodeNumber: 20,
    python: `class Solution:
    def isValid(self, s: str) -> bool:
        pairs = {")": "(", "]": "[", "}": "{"}  # closer -> matching opener
        stack = []
        for ch in s:
            if ch in pairs:
                if not stack or stack[-1] != pairs[ch]:
                    return False
                stack.pop()
            else:
                stack.append(ch)
        return not stack  # anything left open is unmatched
`,
    cpp: `#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        stack<char> open;
        for (char ch : s) {
            if (ch == '(' || ch == '[' || ch == '{') {
                open.push(ch);
                continue;
            }
            // ch is a closer: it must match the most recent opener
            if (open.empty()) {
                return false;
            }
            char top = open.top();
            open.pop();
            if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{')) {
                return false;
            }
        }
        return open.empty();  // anything left open is unmatched
    }
};
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean isValid(String s) {
        Deque<Character> open = new ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') {
                open.push(ch);
                continue;
            }
            // ch is a closer: it must match the most recent opener
            if (open.isEmpty()) {
                return false;
            }
            char top = open.pop();
            if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{')) {
                return false;
            }
        }
        return open.isEmpty();  // anything left open is unmatched
    }
}
`,
  },
  'daily-temperatures': {
    leetcodeNumber: 739,
    python: `from typing import List


class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        answer = [0] * len(temperatures)
        waiting = []  # indices still waiting for a warmer day
        for i, temp in enumerate(temperatures):
            # Today resolves every colder day on top of the stack
            while waiting and temperatures[waiting[-1]] < temp:
                j = waiting.pop()
                answer[j] = i - j
            waiting.append(i)
        return answer
`,
    cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> answer(n, 0);
        stack<int> waiting;  // indices still waiting for a warmer day
        for (int i = 0; i < n; i++) {
            // Today resolves every colder day on top of the stack
            while (!waiting.empty() && temperatures[waiting.top()] < temperatures[i]) {
                int j = waiting.top();
                waiting.pop();
                answer[j] = i - j;
            }
            waiting.push(i);
        }
        return answer;
    }
};
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] answer = new int[n];
        Deque<Integer> waiting = new ArrayDeque<>();  // indices still waiting for a warmer day
        for (int i = 0; i < n; i++) {
            // Today resolves every colder day on top of the stack
            while (!waiting.isEmpty() && temperatures[waiting.peek()] < temperatures[i]) {
                int j = waiting.pop();
                answer[j] = i - j;
            }
            waiting.push(i);
        }
        return answer;
    }
}
`,
  },
  'eval-rpn': {
    leetcodeNumber: 150,
    python: `from typing import List


class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        stack = []
        for token in tokens:
            if token in ("+", "-", "*", "/"):
                b = stack.pop()  # right operand is popped first
                a = stack.pop()
                if token == "+":
                    stack.append(a + b)
                elif token == "-":
                    stack.append(a - b)
                elif token == "*":
                    stack.append(a * b)
                else:
                    stack.append(int(a / b))  # truncate toward zero
            else:
                stack.append(int(token))
        return stack[-1]
`,
    cpp: `#include <stack>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        stack<int> values;
        for (const string& token : tokens) {
            if (token == "+" || token == "-" || token == "*" || token == "/") {
                int b = values.top();  // right operand is popped first
                values.pop();
                int a = values.top();
                values.pop();
                if (token == "+") values.push(a + b);
                else if (token == "-") values.push(a - b);
                else if (token == "*") values.push(a * b);
                else values.push(a / b);  // C++ division truncates toward zero
            } else {
                values.push(stoi(token));
            }
        }
        return values.top();
    }
};
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> values = new ArrayDeque<>();
        for (String token : tokens) {
            switch (token) {
                case "+":
                case "-":
                case "*":
                case "/": {
                    int b = values.pop();  // right operand is popped first
                    int a = values.pop();
                    if (token.equals("+")) values.push(a + b);
                    else if (token.equals("-")) values.push(a - b);
                    else if (token.equals("*")) values.push(a * b);
                    else values.push(a / b);  // Java division truncates toward zero
                    break;
                }
                default:
                    values.push(Integer.parseInt(token));
            }
        }
        return values.peek();
    }
}
`,
  },
  'largest-rectangle-histogram': {
    leetcodeNumber: 84,
    python: `from typing import List


class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        stack = []  # (start index, height), heights increasing bottom to top
        best = 0
        for i, h in enumerate(heights):
            start = i
            # Taller bars cannot extend past i: measure them and pop
            while stack and stack[-1][1] >= h:
                s, height = stack.pop()
                best = max(best, height * (i - s))
                start = s  # the new bar can reach back to here
            stack.append((start, h))
        # Bars still on the stack extend to the end of the chart
        for s, height in stack:
            best = max(best, height * (len(heights) - s))
        return best
`,
    cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        vector<pair<int, int>> stk;  // (start index, height), heights increasing
        int best = 0;
        for (int i = 0; i < n; i++) {
            int start = i;
            // Taller bars cannot extend past i: measure them and pop
            while (!stk.empty() && stk.back().second >= heights[i]) {
                auto [s, height] = stk.back();
                stk.pop_back();
                best = max(best, height * (i - s));
                start = s;  // the new bar can reach back to here
            }
            stk.push_back({start, heights[i]});
        }
        // Bars still on the stack extend to the end of the chart
        for (auto [s, height] : stk) {
            best = max(best, height * (n - s));
        }
        return best;
    }
};
`,
    java: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        Deque<int[]> stack = new ArrayDeque<>();  // {start index, height}, heights increasing
        int best = 0;
        for (int i = 0; i < n; i++) {
            int start = i;
            // Taller bars cannot extend past i: measure them and pop
            while (!stack.isEmpty() && stack.peek()[1] >= heights[i]) {
                int[] bar = stack.pop();
                best = Math.max(best, bar[1] * (i - bar[0]));
                start = bar[0];  // the new bar can reach back to here
            }
            stack.push(new int[] {start, heights[i]});
        }
        // Bars still on the stack extend to the end of the chart
        for (int[] bar : stack) {
            best = Math.max(best, bar[1] * (n - bar[0]));
        }
        return best;
    }
}
`,
  },

  // ─────────────────────────────── Binary Search ──────────────────────────────
  'binary-search': {
    leetcodeNumber: 704,
    python: `from typing import List


class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:  # target can only be in nums[lo..hi]
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {  // target can only be in nums[lo..hi]
            int mid = lo + (hi - lo) / 2;  // avoids overflow of lo + hi
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[mid] < target) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return -1;
    }
};
`,
    java: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {  // target can only be in nums[lo..hi]
            int mid = lo + (hi - lo) / 2;  // avoids overflow of lo + hi
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[mid] < target) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return -1;
    }
}
`,
  },
  'search-rotated-array': {
    leetcodeNumber: 33,
    python: `from typing import List


class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[lo] <= nums[mid]:
                # Left half nums[lo..mid] is sorted
                if nums[lo] <= target < nums[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:
                # Right half nums[mid..hi] is sorted
                if nums[mid] < target <= nums[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        return -1
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[lo] <= nums[mid]) {
                // Left half nums[lo..mid] is sorted
                if (nums[lo] <= target && target < nums[mid]) {
                    hi = mid - 1;
                } else {
                    lo = mid + 1;
                }
            } else {
                // Right half nums[mid..hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) {
                    lo = mid + 1;
                } else {
                    hi = mid - 1;
                }
            }
        }
        return -1;
    }
};
`,
    java: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[lo] <= nums[mid]) {
                // Left half nums[lo..mid] is sorted
                if (nums[lo] <= target && target < nums[mid]) {
                    hi = mid - 1;
                } else {
                    lo = mid + 1;
                }
            } else {
                // Right half nums[mid..hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) {
                    lo = mid + 1;
                } else {
                    hi = mid - 1;
                }
            }
        }
        return -1;
    }
}
`,
  },
  'find-min-rotated': {
    leetcodeNumber: 153,
    python: `from typing import List


class Solution:
    def findMin(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] > nums[hi]:
                lo = mid + 1  # the wrap point (and minimum) is right of mid
            else:
                hi = mid  # mid..hi is sorted, so the minimum is at mid or left
        return nums[lo]
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int findMin(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) {
                lo = mid + 1;  // the wrap point (and minimum) is right of mid
            } else {
                hi = mid;  // mid..hi is sorted, so the minimum is at mid or left
            }
        }
        return nums[lo];
    }
};
`,
    java: `class Solution {
    public int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) {
                lo = mid + 1;  // the wrap point (and minimum) is right of mid
            } else {
                hi = mid;  // mid..hi is sorted, so the minimum is at mid or left
            }
        }
        return nums[lo];
    }
}
`,
  },
  'koko-bananas': {
    leetcodeNumber: 875,
    python: `from typing import List


class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        lo, hi = 1, max(piles)
        while lo < hi:
            speed = (lo + hi) // 2
            # ceil(pile / speed) hours per pile
            hours = sum((pile + speed - 1) // speed for pile in piles)
            if hours <= h:
                hi = speed  # fast enough: try slower
            else:
                lo = speed + 1  # too slow
        return lo
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1, hi = *max_element(piles.begin(), piles.end());
        while (lo < hi) {
            int speed = lo + (hi - lo) / 2;
            long long hours = 0;  // can exceed int for many large piles
            for (int pile : piles) {
                hours += (pile + speed - 1LL) / speed;  // ceil(pile / speed)
            }
            if (hours <= h) {
                hi = speed;  // fast enough: try slower
            } else {
                lo = speed + 1;  // too slow
            }
        }
        return lo;
    }
};
`,
    java: `class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = 0;
        for (int pile : piles) {
            hi = Math.max(hi, pile);
        }
        while (lo < hi) {
            int speed = lo + (hi - lo) / 2;
            long hours = 0;  // can exceed int for many large piles
            for (int pile : piles) {
                hours += (pile + speed - 1L) / speed;  // ceil(pile / speed)
            }
            if (hours <= h) {
                hi = speed;  // fast enough: try slower
            } else {
                lo = speed + 1;  // too slow
            }
        }
        return lo;
    }
}
`,
  },

  // ──────────────────────────────── Linked List ───────────────────────────────
  'reverse-linked-list': {
    leetcodeNumber: 206,
    python: `${PY_LIST_NODE}from typing import Optional


class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None  # head of the already-reversed part
        cur = head
        while cur:
            nxt = cur.next  # remember the rest before rewiring
            cur.next = prev
            prev = cur
            cur = nxt
        return prev
`,
    cpp: `${CPP_LIST_NODE}class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;  // head of the already-reversed part
        ListNode* cur = head;
        while (cur) {
            ListNode* nxt = cur->next;  // remember the rest before rewiring
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
};
`,
    java: `${JAVA_LIST_NODE}class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;  // head of the already-reversed part
        ListNode cur = head;
        while (cur != null) {
            ListNode nxt = cur.next;  // remember the rest before rewiring
            cur.next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
}
`,
  },
  'merge-two-sorted-lists': {
    leetcodeNumber: 21,
    python: `${PY_LIST_NODE}from typing import Optional


class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode()  # placeholder in front of the merged list
        tail = dummy
        while list1 and list2:
            if list1.val <= list2.val:
                tail.next = list1
                list1 = list1.next
            else:
                tail.next = list2
                list2 = list2.next
            tail = tail.next
        # One list is used up; the other is already sorted
        tail.next = list1 if list1 else list2
        return dummy.next
`,
    cpp: `${CPP_LIST_NODE}class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy;  // placeholder in front of the merged list
        ListNode* tail = &dummy;
        while (list1 && list2) {
            if (list1->val <= list2->val) {
                tail->next = list1;
                list1 = list1->next;
            } else {
                tail->next = list2;
                list2 = list2->next;
            }
            tail = tail->next;
        }
        // One list is used up; the other is already sorted
        tail->next = list1 ? list1 : list2;
        return dummy.next;
    }
};
`,
    java: `${JAVA_LIST_NODE}class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode();  // placeholder in front of the merged list
        ListNode tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }
        // One list is used up; the other is already sorted
        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}
`,
  },
  'remove-nth-from-end': {
    leetcodeNumber: 19,
    python: `${PY_LIST_NODE}from typing import Optional


class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)  # makes removing the head a normal case
        lead = trail = dummy
        for _ in range(n):
            lead = lead.next  # open a gap of n nodes
        while lead.next:
            lead = lead.next
            trail = trail.next
        # trail is now just before the node to delete
        trail.next = trail.next.next
        return dummy.next
`,
    cpp: `${CPP_LIST_NODE}class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);  // makes removing the head a normal case
        ListNode* lead = &dummy;
        ListNode* trail = &dummy;
        for (int i = 0; i < n; i++) {
            lead = lead->next;  // open a gap of n nodes
        }
        while (lead->next) {
            lead = lead->next;
            trail = trail->next;
        }
        // trail is now just before the node to delete
        trail->next = trail->next->next;
        return dummy.next;
    }
};
`,
    java: `${JAVA_LIST_NODE}class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);  // makes removing the head a normal case
        ListNode lead = dummy, trail = dummy;
        for (int i = 0; i < n; i++) {
            lead = lead.next;  // open a gap of n nodes
        }
        while (lead.next != null) {
            lead = lead.next;
            trail = trail.next;
        }
        // trail is now just before the node to delete
        trail.next = trail.next.next;
        return dummy.next;
    }
}
`,
  },
  'reorder-list': {
    leetcodeNumber: 143,
    python: `${PY_LIST_NODE}from typing import Optional


class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        """
        Do not return anything, modify head in-place instead.
        """
        if not head or not head.next:
            return

        # 1. Find the middle: slow stops at the end of the first half
        slow = fast = head
        while fast.next and fast.next.next:
            slow = slow.next
            fast = fast.next.next
        second = slow.next
        slow.next = None  # cut the list in two

        # 2. Reverse the second half
        prev = None
        while second:
            nxt = second.next
            second.next = prev
            prev = second
            second = nxt

        # 3. Weave the halves together: front, back, front, back, ...
        first, second = head, prev
        while second:
            first_next, second_next = first.next, second.next
            first.next = second
            second.next = first_next
            first, second = first_next, second_next
`,
    cpp: `${CPP_LIST_NODE}class Solution {
public:
    void reorderList(ListNode* head) {
        if (!head || !head->next) {
            return;
        }

        // 1. Find the middle: slow stops at the end of the first half
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast->next && fast->next->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        ListNode* second = slow->next;
        slow->next = nullptr;  // cut the list in two

        // 2. Reverse the second half
        ListNode* prev = nullptr;
        while (second) {
            ListNode* nxt = second->next;
            second->next = prev;
            prev = second;
            second = nxt;
        }

        // 3. Weave the halves together: front, back, front, back, ...
        ListNode* first = head;
        second = prev;
        while (second) {
            ListNode* firstNext = first->next;
            ListNode* secondNext = second->next;
            first->next = second;
            second->next = firstNext;
            first = firstNext;
            second = secondNext;
        }
    }
};
`,
    java: `${JAVA_LIST_NODE}class Solution {
    public void reorderList(ListNode head) {
        if (head == null || head.next == null) {
            return;
        }

        // 1. Find the middle: slow stops at the end of the first half
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        ListNode second = slow.next;
        slow.next = null;  // cut the list in two

        // 2. Reverse the second half
        ListNode prev = null;
        while (second != null) {
            ListNode nxt = second.next;
            second.next = prev;
            prev = second;
            second = nxt;
        }

        // 3. Weave the halves together: front, back, front, back, ...
        ListNode first = head;
        second = prev;
        while (second != null) {
            ListNode firstNext = first.next;
            ListNode secondNext = second.next;
            first.next = second;
            second.next = firstNext;
            first = firstNext;
            second = secondNext;
        }
    }
}
`,
  },
};

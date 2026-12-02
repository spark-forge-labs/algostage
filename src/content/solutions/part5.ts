import type { LanguageSolutions } from '../types';

// LeetCode-submittable solutions for practice part 5 (Bit Manipulation and
// Greedy, Sorting & Intervals). Original code; each one is run against the
// matching practice tests before it ships.

export const SOLUTIONS_PART5: Record<string, LanguageSolutions> = {
  'number-of-1-bits': {
    leetcodeNumber: 191,
    python: `class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= n - 1  # clear the lowest set bit
            count += 1
        return count
`,
    cpp: `#include <cstdint>

class Solution {
public:
    int hammingWeight(uint32_t n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;  // clear the lowest set bit
            ++count;
        }
        return count;
    }
};
`,
    java: `class Solution {
    // n holds 32 bits; a "negative" int just has its top bit set.
    public int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;  // clear the lowest set bit
            count++;
        }
        return count;
    }
}
`,
  },

  'counting-bits': {
    leetcodeNumber: 338,
    python: `from typing import List


class Solution:
    def countBits(self, n: int) -> List[int]:
        ans = [0] * (n + 1)
        for i in range(1, n + 1):
            ans[i] = ans[i >> 1] + (i & 1)
        return ans
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> ans(n + 1, 0);
        for (int i = 1; i <= n; ++i) {
            ans[i] = ans[i >> 1] + (i & 1);
        }
        return ans;
    }
};
`,
    java: `class Solution {
    public int[] countBits(int n) {
        int[] ans = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            ans[i] = ans[i >> 1] + (i & 1);
        }
        return ans;
    }
}
`,
  },

  'reverse-bits': {
    leetcodeNumber: 190,
    python: `class Solution:
    def reverseBits(self, n: int) -> int:
        result = 0
        for _ in range(32):
            result = (result << 1) | (n & 1)
            n >>= 1
        return result
`,
    cpp: `#include <cstdint>

class Solution {
public:
    uint32_t reverseBits(uint32_t n) {
        uint32_t result = 0;
        for (int i = 0; i < 32; ++i) {
            result = (result << 1) | (n & 1u);
            n >>= 1;
        }
        return result;
    }
};
`,
    java: `class Solution {
    // Treat n as unsigned: use >>> so the sign bit is not copied in.
    public int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;
        }
        return result;
    }
}
`,
  },

  'missing-number': {
    leetcodeNumber: 268,
    python: `from typing import List


class Solution:
    def missingNumber(self, nums: List[int]) -> int:
        result = len(nums)
        for i, x in enumerate(nums):
            result ^= i ^ x
        return result
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int result = static_cast<int>(nums.size());
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            result ^= i ^ nums[i];
        }
        return result;
    }
};
`,
    java: `class Solution {
    public int missingNumber(int[] nums) {
        int result = nums.length;
        for (int i = 0; i < nums.length; i++) {
            result ^= i ^ nums[i];
        }
        return result;
    }
}
`,
  },

  'sum-of-two-integers': {
    leetcodeNumber: 371,
    python: `class Solution:
    def getSum(self, a: int, b: int) -> int:
        mask = 0xFFFFFFFF
        a &= mask
        b &= mask
        while b:
            a, b = a ^ b, ((a & b) << 1) & mask
        # Bit 31 set means the 32-bit result is negative.
        return a if a <= 0x7FFFFFFF else ~(a ^ mask)
`,
    cpp: `class Solution {
public:
    int getSum(int a, int b) {
        // Work in unsigned so shifting a carry into bit 31 is well defined.
        unsigned int x = static_cast<unsigned int>(a);
        unsigned int y = static_cast<unsigned int>(b);
        while (y != 0) {
            unsigned int carry = (x & y) << 1;
            x ^= y;
            y = carry;
        }
        return static_cast<int>(x);
    }
};
`,
    java: `class Solution {
    public int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }
}
`,
  },

  'sort-an-array': {
    leetcodeNumber: 912,
    python: `from typing import List


class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        if len(nums) <= 1:
            return nums[:]
        mid = len(nums) // 2
        left = self.sortArray(nums[:mid])
        right = self.sortArray(nums[mid:])
        merged = []
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i])
                i += 1
            else:
                merged.append(right[j])
                j += 1
        merged.extend(left[i:])
        merged.extend(right[j:])
        return merged
`,
    cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        vector<int> buffer(nums.size());
        mergeSort(nums, buffer, 0, static_cast<int>(nums.size()));
        return nums;
    }

private:
    // Sorts a[lo, hi) using buf as scratch space.
    void mergeSort(vector<int>& a, vector<int>& buf, int lo, int hi) {
        if (hi - lo <= 1) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(a, buf, lo, mid);
        mergeSort(a, buf, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) buf[k++] = a[i++];
            else buf[k++] = a[j++];
        }
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        for (k = lo; k < hi; ++k) a[k] = buf[k];
    }
};
`,
    java: `class Solution {
    public int[] sortArray(int[] nums) {
        int[] buffer = new int[nums.length];
        mergeSort(nums, buffer, 0, nums.length);
        return nums;
    }

    // Sorts a[lo, hi) using buf as scratch space.
    private void mergeSort(int[] a, int[] buf, int lo, int hi) {
        if (hi - lo <= 1) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(a, buf, lo, mid);
        mergeSort(a, buf, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) buf[k++] = a[i++];
            else buf[k++] = a[j++];
        }
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        System.arraycopy(buf, lo, a, lo, hi - lo);
    }
}
`,
  },

  'insert-interval': {
    leetcodeNumber: 57,
    python: `from typing import List


class Solution:
    def insert(self, intervals: List[List[int]], newInterval: List[int]) -> List[List[int]]:
        start, end = newInterval
        result = []
        i, n = 0, len(intervals)
        while i < n and intervals[i][1] < start:
            result.append(intervals[i])
            i += 1
        while i < n and intervals[i][0] <= end:
            start = min(start, intervals[i][0])
            end = max(end, intervals[i][1])
            i += 1
        result.append([start, end])
        result.extend(intervals[i:])
        return result
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> result;
        int start = newInterval[0], end = newInterval[1];
        size_t i = 0, n = intervals.size();
        while (i < n && intervals[i][1] < start) {
            result.push_back(intervals[i++]);
        }
        while (i < n && intervals[i][0] <= end) {
            start = min(start, intervals[i][0]);
            end = max(end, intervals[i][1]);
            ++i;
        }
        result.push_back({start, end});
        while (i < n) {
            result.push_back(intervals[i++]);
        }
        return result;
    }
};
`,
    java: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> result = new ArrayList<>();
        int start = newInterval[0], end = newInterval[1];
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < start) {
            result.add(intervals[i++]);
        }
        while (i < n && intervals[i][0] <= end) {
            start = Math.min(start, intervals[i][0]);
            end = Math.max(end, intervals[i][1]);
            i++;
        }
        result.add(new int[] {start, end});
        while (i < n) {
            result.add(intervals[i++]);
        }
        return result.toArray(new int[0][]);
    }
}
`,
  },

  'meeting-rooms-ii': {
    leetcodeNumber: 253,
    python: `from typing import List


class Solution:
    def minMeetingRooms(self, intervals: List[List[int]]) -> int:
        starts = sorted(s for s, _ in intervals)
        ends = sorted(e for _, e in intervals)
        rooms = 0
        j = 0
        for s in starts:
            if ends[j] <= s:
                j += 1  # a meeting has ended; reuse its room
            else:
                rooms += 1
        return rooms
`,
    cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        vector<int> starts, ends;
        for (const auto& iv : intervals) {
            starts.push_back(iv[0]);
            ends.push_back(iv[1]);
        }
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());
        int rooms = 0;
        size_t j = 0;
        for (int s : starts) {
            if (ends[j] <= s) {
                ++j;  // a meeting has ended; reuse its room
            } else {
                ++rooms;
            }
        }
        return rooms;
    }
};
`,
    java: `import java.util.Arrays;

class Solution {
    public int minMeetingRooms(int[][] intervals) {
        int n = intervals.length;
        int[] starts = new int[n];
        int[] ends = new int[n];
        for (int i = 0; i < n; i++) {
            starts[i] = intervals[i][0];
            ends[i] = intervals[i][1];
        }
        Arrays.sort(starts);
        Arrays.sort(ends);
        int rooms = 0, j = 0;
        for (int s : starts) {
            if (ends[j] <= s) {
                j++;  // a meeting has ended; reuse its room
            } else {
                rooms++;
            }
        }
        return rooms;
    }
}
`,
  },

  'largest-number': {
    leetcodeNumber: 179,
    python: `from functools import cmp_to_key
from typing import List


class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        def compare(a: str, b: str) -> int:
            if a + b > b + a:
                return -1
            if a + b < b + a:
                return 1
            return 0

        digits = sorted((str(x) for x in nums), key=cmp_to_key(compare))
        result = "".join(digits)
        return "0" if result[0] == "0" else result
`,
    cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string largestNumber(vector<int>& nums) {
        vector<string> parts;
        for (int x : nums) parts.push_back(to_string(x));
        sort(parts.begin(), parts.end(), [](const string& a, const string& b) {
            return a + b > b + a;
        });
        if (parts[0] == "0") return "0";
        string result;
        for (const string& p : parts) result += p;
        return result;
    }
};
`,
    java: `import java.util.Arrays;

class Solution {
    public String largestNumber(int[] nums) {
        String[] parts = new String[nums.length];
        for (int i = 0; i < nums.length; i++) {
            parts[i] = String.valueOf(nums[i]);
        }
        Arrays.sort(parts, (a, b) -> (b + a).compareTo(a + b));
        if (parts[0].equals("0")) return "0";
        StringBuilder sb = new StringBuilder();
        for (String p : parts) sb.append(p);
        return sb.toString();
    }
}
`,
  },
};

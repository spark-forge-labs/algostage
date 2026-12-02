import type { PracticeProblem } from '../types';

// Practice set, part 1: Arrays & Hashing, Two Pointers, Sliding Window, Stack,
// Binary Search, Linked List. All statements, hints and explanations are original.

export const PRACTICE_PART1: PracticeProblem[] = [
  // ───────────────────────────── Arrays & Hashing ─────────────────────────────
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `You run a small gift shop and a customer wants to spend exactly \`target\` dollars on two different items. The list \`nums\` holds the price of each item on the shelf.

Return the positions (0-based indices) of the two items whose prices add up to \`target\`. You may return the two indices in either order.

Every input has exactly one valid pair, and an item cannot be picked twice (but two different items may share the same price).`,
    examples: [
      {
        input: 'nums = [3, 8, 11, 5], target = 16',
        output: '[2, 3]',
        explanation: 'The items at positions 2 and 3 cost 11 and 5, which sum to 16.',
      },
      {
        input: 'nums = [4, 4], target = 8',
        output: '[0, 1]',
        explanation: 'Two separate items both cost 4. Using each one once gives 8.',
      },
    ],
    constraints: [
      '2 <= len(nums) <= 10^4',
      '-10^9 <= nums[i], target <= 10^9',
      'Exactly one pair of indices adds up to target.',
    ],
    functionName: 'two_sum',
    starterCode: `def two_sum(nums, target):
    """Return the indices of the two numbers that add up to target."""
    pass
`,
    compare: 'unordered',
    tests: [
      { args: [[3, 8, 11, 5], 16], expected: [2, 3] },
      { args: [[4, 4], 8], expected: [0, 1] },
      { args: [[-3, 7, 2, 10], -1], expected: [0, 2] },
      { args: [[0, 5, 0], 0], expected: [0, 2] },
      { args: [[1, 2], 3], expected: [0, 1] },
      { args: [[6, 1, 9, 14, 2], 23], expected: [2, 3], hidden: true },
      { args: [[1000000000, -999999999, 5, 3], 8], expected: [2, 3], hidden: true },
      { args: [[5, 75, 25], 100], expected: [1, 2], hidden: true },
    ],
    hints: [
      'For each price p, the only partner that works is target - p. How fast can you check whether you have already seen it?',
      'Walk through the list once, remembering each value and its index in a dictionary.',
      'Before storing the current value, look up target - value in the dictionary. If it is there, you have your pair.',
    ],
    solution: `def two_sum(nums, target):
    seen = {}  # value -> index
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []
`,
    approach:
      'A brute-force check of every pair costs O(n^2). Instead, notice that once you fix one number, its partner is fully determined: it must be target minus that number. Scan the list from left to right and keep a dictionary from each value seen so far to its index. At each step, look up the partner first; if it is already in the dictionary, the two indices are the answer. Checking before inserting is what stops a value from pairing with itself.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
    visualProblemId: 'lc-1-two-sum',
  },
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `A ticket scanner logs the ID of every ticket it reads into the list \`nums\`. A ticket that shows up more than once means someone tried to reuse it.

Return \`True\` if any value appears at least twice in \`nums\`, and \`False\` if every value is unique.`,
    examples: [
      {
        input: 'nums = [4, 1, 7, 1]',
        output: 'True',
        explanation: 'The ID 1 was scanned twice.',
      },
      {
        input: 'nums = [1, 2, 3]',
        output: 'False',
        explanation: 'All three IDs are different.',
      },
    ],
    constraints: ['0 <= len(nums) <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    functionName: 'has_duplicate',
    starterCode: `def has_duplicate(nums):
    """Return True if any value appears more than once in nums."""
    pass
`,
    tests: [
      { args: [[4, 1, 7, 1]], expected: true },
      { args: [[1, 2, 3]], expected: false },
      { args: [[]], expected: false },
      { args: [[9]], expected: false },
      { args: [[-2, -2]], expected: true },
      { args: [[5, 5, 5, 5]], expected: true },
      { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 0]], expected: true, hidden: true },
      { args: [[1000000000, -1000000000, 0]], expected: false, hidden: true },
    ],
    hints: [
      'Comparing every pair works but is slow. What data structure answers "have I seen this before?" in constant time?',
      'Keep a set of values you have already passed. Stop as soon as the current value is already in it.',
    ],
    solution: `def has_duplicate(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False
`,
    approach:
      'Walk through the values once while keeping a set of everything seen so far. Set membership is an average O(1) check, so each step is cheap. The first time a value is already in the set, you know there is a repeat and can return immediately. If the loop finishes without a hit, every value was unique. (A one-liner, len(set(nums)) != len(nums), works too, but it cannot stop early.)',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/contains-duplicate/',
  },
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `Two words are anagrams when one can be formed by shuffling the letters of the other, using every letter exactly as many times as it appears.

Given two strings \`s\` and \`t\`, return \`True\` if \`t\` is an anagram of \`s\`, otherwise \`False\`.`,
    examples: [
      {
        input: 's = "listen", t = "silent"',
        output: 'True',
        explanation: 'Both words use one each of l, i, s, t, e and n.',
      },
      {
        input: 's = "rat", t = "car"',
        output: 'False',
        explanation: '"car" has a c where "rat" has a t, so the letter counts differ.',
      },
    ],
    constraints: ['0 <= len(s), len(t) <= 5 * 10^4', 's and t contain lowercase English letters only.'],
    functionName: 'is_anagram',
    starterCode: `def is_anagram(s, t):
    """Return True if t uses exactly the same letters as s."""
    pass
`,
    tests: [
      { args: ['listen', 'silent'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['', ''], expected: true },
      { args: ['a', 'ab'], expected: false },
      { args: ['aabb', 'abab'], expected: true },
      { args: ['x', 'x'], expected: true },
      { args: ['aab', 'abb'], expected: false, hidden: true },
      { args: ['dusty', 'study'], expected: true, hidden: true },
    ],
    hints: [
      'If the lengths differ, the answer is immediately False.',
      'Count how many times each letter appears in s, then do the same for t. Anagrams have identical counts.',
      'A single dictionary is enough: add 1 for each letter of s and subtract 1 for each letter of t, then check that everything is zero.',
    ],
    solution: `from collections import Counter

def is_anagram(s, t):
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)
`,
    approach:
      'Order does not matter for an anagram, only how many times each letter appears. So build a frequency table for each string and compare the tables. A length check first rules out the easy mismatches. Sorting both strings and comparing also works, but costs O(n log n) instead of O(n).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) — at most 26 distinct letters',
    leetcodeUrl: 'https://leetcode.com/problems/valid-anagram/',
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `You are tidying a word-game dictionary. Words that are rearrangements of each other (anagrams) should be filed together.

Given a list of lowercase strings \`words\`, return a list of groups, where each group is a list of words that are anagrams of one another. Every word goes in exactly one group, and duplicates stay as separate entries.

The groups may be returned in any order, and so may the words inside each group.`,
    examples: [
      {
        input: 'words = ["stop", "pots", "tops", "cat", "act", "dog"]',
        output: '[["stop", "pots", "tops"], ["cat", "act"], ["dog"]]',
        explanation: 'stop/pots/tops share the same four letters, cat/act share three, and dog has no partner.',
      },
      {
        input: 'words = ["aa", "a", "aa"]',
        output: '[["aa", "aa"], ["a"]]',
        explanation: 'The two copies of "aa" belong together. "a" has a different letter count, so it stands alone.',
      },
    ],
    constraints: [
      '0 <= len(words) <= 10^4',
      '0 <= len(words[i]) <= 100',
      'Words contain lowercase English letters only.',
    ],
    functionName: 'group_anagrams',
    starterCode: `def group_anagrams(words):
    """Return a list of groups, each holding words that are anagrams of each other."""
    pass
`,
    compare: 'nested_unordered',
    tests: [
      { args: [['stop', 'pots', 'tops', 'cat', 'act', 'dog']], expected: [['stop', 'pots', 'tops'], ['cat', 'act'], ['dog']] },
      { args: [['']], expected: [['']] },
      { args: [['a']], expected: [['a']] },
      { args: [[]], expected: [] },
      { args: [['no', 'on', 'non']], expected: [['no', 'on'], ['non']] },
      { args: [['ab', 'ba', 'abc', 'cab', 'bca', 'xyz']], expected: [['ab', 'ba'], ['abc', 'cab', 'bca'], ['xyz']], hidden: true },
      { args: [['aa', 'a', 'aa']], expected: [['aa', 'aa'], ['a']], hidden: true },
    ],
    hints: [
      'Anagrams look different but share something. What could you compute from a word that is identical for all of its anagrams?',
      'Sorting the letters of a word gives a canonical "signature": "pots" and "stop" both become "opst".',
      'Use a dictionary from signature to a list of words, then return the dictionary values.',
    ],
    solution: `from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())
`,
    approach:
      'Two words are anagrams exactly when their sorted letters match, so the sorted string works as a group label. Go through the words once, compute each label, and append the word to the list stored under that label in a dictionary. At the end the dictionary values are the groups. If words are long, a 26-slot letter-count tuple can replace sorting as the key, which drops the per-word cost from O(k log k) to O(k).',
    timeComplexity: 'O(n · k log k), where k is the longest word length',
    spaceComplexity: 'O(n · k)',
    leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
  },
  {
    id: 'top-k-frequent',
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `A music app logs the ID of every song played today into \`nums\`. For the "trending" shelf it needs the \`k\` songs that were played the most.

Return the \`k\` values that occur most often in \`nums\`, in any order. The inputs are chosen so the answer is unique (there is never a tie at the cut-off).`,
    examples: [
      {
        input: 'nums = [4, 4, 4, 2, 2, 9], k = 2',
        output: '[4, 2]',
        explanation: '4 appears three times and 2 appears twice; 9 appears only once.',
      },
      {
        input: 'nums = [7], k = 1',
        output: '[7]',
        explanation: 'There is only one distinct value.',
      },
    ],
    constraints: [
      '1 <= len(nums) <= 10^5',
      '1 <= k <= number of distinct values in nums',
      'The set of k most frequent values is unique.',
    ],
    functionName: 'top_k_frequent',
    starterCode: `def top_k_frequent(nums, k):
    """Return the k most frequent values in nums, in any order."""
    pass
`,
    compare: 'unordered',
    tests: [
      { args: [[4, 4, 4, 2, 2, 9], 2], expected: [4, 2] },
      { args: [[7], 1], expected: [7] },
      { args: [[1, 2, 3, 1, 2, 1], 1], expected: [1] },
      { args: [[-1, -1, 5, 5, 5, 3], 2], expected: [5, -1] },
      { args: [[5, 5, 5, 5], 1], expected: [5] },
      { args: [[8, 8, 6, 6, 6, 0, 0, 0, 0], 3], expected: [0, 6, 8], hidden: true },
      { args: [[2, 3, 4], 3], expected: [2, 3, 4], hidden: true },
    ],
    hints: [
      'Start by counting how often each value appears.',
      'Sorting the counts works in O(n log n). Can you avoid a full sort? A count can never be larger than len(nums).',
      'Make "buckets" indexed by frequency: bucket[c] holds every value seen exactly c times. Read buckets from the highest frequency down until you have k values.',
    ],
    solution: `from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, freq in counts.items():
        buckets[freq].append(num)
    result = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            result.append(num)
            if len(result) == k:
                return result
    return result
`,
    approach:
      'First count each value with a dictionary. Every frequency lies between 1 and n, so instead of sorting you can drop each value into a bucket labelled by its frequency. Then walk the buckets from n down to 1, collecting values until you have k of them. This "bucket sort" step is linear, so the whole thing runs in O(n). A heap of size k (O(n log k)) is another good option.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/top-k-frequent-elements/',
  },
  {
    id: 'product-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `Given a list of integers \`nums\`, build a new list \`answer\` of the same length where \`answer[i]\` is the product of every element of \`nums\` other than \`nums[i]\`.

Solve it without using division, in O(n) time. Every product fits in a normal integer.`,
    examples: [
      {
        input: 'nums = [2, 3, 4, 5]',
        output: '[60, 40, 30, 24]',
        explanation: 'For index 0: 3 × 4 × 5 = 60. For index 3: 2 × 3 × 4 = 24.',
      },
      {
        input: 'nums = [1, 0, 3]',
        output: '[0, 3, 0]',
        explanation: 'Only the slot that skips the 0 gets a non-zero product (1 × 3).',
      },
    ],
    constraints: ['2 <= len(nums) <= 10^5', '-30 <= nums[i] <= 30', 'Do not use the division operator.'],
    functionName: 'product_except_self',
    starterCode: `def product_except_self(nums):
    """Return a list where each slot is the product of all other elements."""
    pass
`,
    tests: [
      { args: [[2, 3, 4, 5]], expected: [60, 40, 30, 24] },
      { args: [[1, 0, 3]], expected: [0, 3, 0] },
      { args: [[0, 0, 2]], expected: [0, 0, 0] },
      { args: [[-1, 2, -3]], expected: [-6, 3, -2] },
      { args: [[5, 7]], expected: [7, 5] },
      { args: [[1, 1, 1, 1, 1]], expected: [1, 1, 1, 1, 1], hidden: true },
      { args: [[2, -2, 0, 4]], expected: [0, 0, -16, 0], hidden: true },
      { args: [[10, 10, 10]], expected: [100, 100, 100], hidden: true },
    ],
    hints: [
      'The product of "everything except i" splits into two pieces: everything to the left of i, and everything to the right of i.',
      'One left-to-right pass can fill answer[i] with the product of all elements before i.',
      'A second right-to-left pass can multiply in the product of all elements after i, using a single running variable.',
    ],
    solution: `def product_except_self(nums):
    n = len(nums)
    answer = [1] * n
    prefix = 1
    for i in range(n):
        answer[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= suffix
        suffix *= nums[i]
    return answer
`,
    approach:
      'For each position, the result is (product of everything before it) × (product of everything after it). Sweep left to right with a running product and store the "before" value in each slot. Then sweep right to left with a second running product and multiply the "after" value into each slot. No division is needed, so zeros are handled naturally, and apart from the output list only two variables are used.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) extra (not counting the output list)',
    leetcodeUrl: 'https://leetcode.com/problems/product-of-array-except-self/',
  },
  {
    id: 'longest-consecutive',
    title: 'Longest Consecutive Sequence',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'hash_map',
    statement: `Given an unsorted list of integers \`nums\`, find the length of the longest run of values that form consecutive integers (like 4, 5, 6, 7). The values can appear anywhere in the list and in any order; duplicates do not extend a run.

Aim for O(n) time.`,
    examples: [
      {
        input: 'nums = [10, 4, 20, 1, 3, 2]',
        output: '4',
        explanation: 'The values 1, 2, 3 and 4 are all present, giving a run of length 4.',
      },
      {
        input: 'nums = [0, -1, -2, 5, 6]',
        output: '3',
        explanation: '-2, -1, 0 is a run of 3; 5, 6 is only 2.',
      },
    ],
    constraints: ['0 <= len(nums) <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    functionName: 'longest_consecutive',
    starterCode: `def longest_consecutive(nums):
    """Return the length of the longest run of consecutive integers in nums."""
    pass
`,
    tests: [
      { args: [[10, 4, 20, 1, 3, 2]], expected: 4 },
      { args: [[]], expected: 0 },
      { args: [[7]], expected: 1 },
      { args: [[1, 2, 2, 3]], expected: 3 },
      { args: [[0, -1, -2, 5, 6]], expected: 3 },
      { args: [[100, 200, 300]], expected: 1 },
      { args: [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], expected: 7, hidden: true },
      { args: [[5, 5, 5]], expected: 1, hidden: true },
    ],
    hints: [
      'Sorting gives an O(n log n) answer. To do better, put every value in a set so you can ask "is x + 1 present?" instantly.',
      'Only start counting from a value that begins a run, meaning x - 1 is not in the set.',
      'From each run start, keep stepping x + 1, x + 2, ... while the values exist. Each value is visited by at most one such walk.',
    ],
    solution: `def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 not in values:  # x starts a run
            length = 1
            while x + length in values:
                length += 1
            best = max(best, length)
    return best
`,
    approach:
      'Load all values into a set for O(1) lookups. A value x is the start of a run exactly when x - 1 is missing. For each such start, count upward while the next integer is present and track the longest count. Although there is a loop inside a loop, every value is stepped over by only one run, so the total work is linear.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/',
  },

  // ─────────────────────────────── Two Pointers ───────────────────────────────
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    topic: 'Two Pointers',
    pattern: 'two_pointers',
    statement: `A phrase counts as a palindrome if, after throwing away everything that is not a letter or digit and ignoring upper/lower case, it reads the same forwards and backwards.

Given a string \`s\`, return \`True\` if it is a palindrome under that rule, otherwise \`False\`. An empty result (nothing left after filtering) counts as a palindrome.`,
    examples: [
      {
        input: 's = "Was it a car or a cat I saw?"',
        output: 'True',
        explanation: 'Keeping only letters in lower case gives "wasitacaroracatisaw", which is the same reversed.',
      },
      {
        input: 's = "0P"',
        output: 'False',
        explanation: 'Digits count too: "0p" reversed is "p0".',
      },
    ],
    constraints: ['0 <= len(s) <= 2 * 10^5', 's contains printable ASCII characters.'],
    functionName: 'is_palindrome',
    starterCode: `def is_palindrome(s):
    """Return True if s reads the same both ways, ignoring case and non-alphanumerics."""
    pass
`,
    tests: [
      { args: ['Was it a car or a cat I saw?'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [''], expected: true },
      { args: [' ,.'], expected: true },
      { args: ['0P'], expected: false },
      { args: ['A1b1a'], expected: true },
      { args: ["No 'x' in Nixon"], expected: true, hidden: true },
      { args: ['ab2a'], expected: false, hidden: true },
    ],
    hints: [
      'Building a cleaned copy of the string and comparing it to its reverse works, but uses extra memory.',
      'Put one pointer at each end. Skip over characters that are not letters or digits.',
      'Compare the lower-cased characters under the two pointers; any mismatch means False. Move both inward until they meet.',
    ],
    solution: `def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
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
    approach:
      'Use two indices that start at opposite ends of the string. Whenever an index points at punctuation or a space, slide it past that character. When both point at letters or digits, compare them case-insensitively: a mismatch proves the phrase is not a palindrome, and a match lets both move one step inward. If the indices meet without a mismatch, the phrase is a palindrome.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
  },
  {
    id: 'two-sum-sorted',
    title: 'Two Sum II (Sorted Input)',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    pattern: 'two_pointers',
    statement: `The list \`numbers\` is sorted in non-decreasing order. Find two different positions whose values add up to \`target\`.

Return them as \`[i, j]\` using 0-based indices with \`i < j\`. Exactly one such pair exists. Try to use only O(1) extra memory.`,
    examples: [
      {
        input: 'numbers = [1, 3, 4, 7, 9], target = 11',
        output: '[2, 3]',
        explanation: 'numbers[2] + numbers[3] = 4 + 7 = 11.',
      },
      {
        input: 'numbers = [-4, -1, 0, 3, 8], target = 7',
        output: '[1, 4]',
        explanation: '-1 + 8 = 7.',
      },
    ],
    constraints: [
      '2 <= len(numbers) <= 3 * 10^4',
      'numbers is sorted in non-decreasing order.',
      'Exactly one valid pair exists.',
    ],
    functionName: 'two_sum_sorted',
    starterCode: `def two_sum_sorted(numbers, target):
    """Return [i, j] (0-based, i < j) with numbers[i] + numbers[j] == target."""
    pass
`,
    tests: [
      { args: [[1, 3, 4, 7, 9], 11], expected: [2, 3] },
      { args: [[2, 5], 7], expected: [0, 1] },
      { args: [[-4, -1, 0, 3, 8], 7], expected: [1, 4] },
      { args: [[0, 0, 3, 4], 0], expected: [0, 1] },
      { args: [[1, 2, 3, 4, 5, 6], 11], expected: [4, 5], hidden: true },
      { args: [[-10, -3, 2, 5, 20], -13], expected: [0, 1], hidden: true },
      { args: [[1, 1, 5, 9], 2], expected: [0, 1], hidden: true },
    ],
    hints: [
      'The list is sorted. What happens to the sum if you move from a small number to a larger one?',
      'Start with one pointer at the smallest value and one at the largest.',
      'If the sum is too small, the left value must grow, so move left forward. If it is too big, move right backward.',
    ],
    solution: `def two_sum_sorted(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []
`,
    approach:
      'Place one pointer at the start and one at the end. Because the list is sorted, moving the left pointer right can only increase the sum and moving the right pointer left can only decrease it. So if the current sum is below target, the left value is too small to be part of any answer with the current right side and can be discarded; if it is above target, discard the right value instead. Each step rules out one element, so the pair is found in a single pass with no extra memory.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
  },
  {
    id: 'three-sum',
    title: '3Sum',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    pattern: 'two_pointers',
    statement: `Given a list of integers \`nums\`, find every distinct triple of values that sums to zero. Each triple must use three different positions in the list.

Two triples count as the same if they contain the same three values, so do not report duplicates. Return the triples in any order; the order of values inside a triple also does not matter.`,
    examples: [
      {
        input: 'nums = [-2, 0, 1, 1, 2]',
        output: '[[-2, 0, 2], [-2, 1, 1]]',
        explanation: '-2 + 0 + 2 = 0 and -2 + 1 + 1 = 0. The two 1s sit at different positions, so they can both be used.',
      },
      {
        input: 'nums = [0, 0, 0, 0]',
        output: '[[0, 0, 0]]',
        explanation: 'Many position choices give 0 + 0 + 0, but they are all the same triple of values.',
      },
    ],
    constraints: ['0 <= len(nums) <= 3000', '-10^5 <= nums[i] <= 10^5'],
    functionName: 'three_sum',
    starterCode: `def three_sum(nums):
    """Return all unique triples of values from nums that sum to zero."""
    pass
`,
    compare: 'nested_unordered',
    tests: [
      { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
      { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[1, 2, 3]], expected: [] },
      { args: [[]], expected: [] },
      { args: [[1, -1]], expected: [] },
      { args: [[5, -5, 0, -5, 5]], expected: [[-5, 0, 5]] },
      {
        args: [[3, -2, -1, 0, 1, 2, -3]],
        expected: [[-3, 0, 3], [-3, 1, 2], [-2, -1, 3], [-2, 0, 2], [-1, 0, 1]],
        hidden: true,
      },
      { args: [[-4, 2, 2, 2]], expected: [[-4, 2, 2]], hidden: true },
    ],
    hints: [
      'Sort the list first. Sorting makes it easy both to skip duplicates and to search for pairs.',
      'Fix the first value nums[i]. Now you need two later values summing to -nums[i]: that is the sorted two-pointer problem.',
      'To avoid repeated triples, skip a first value equal to the previous one, and after recording a triple move the pointers past equal neighbours.',
    ],
    solution: `def three_sum(nums):
    nums = sorted(nums)
    n = len(nums)
    result = []
    for i in range(n - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        left, right = i + 1, n - 1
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
                while left < right and nums[left] == nums[left - 1]:
                    left += 1
    return result
`,
    approach:
      'Sort the numbers, then treat each value in turn as the smallest member of the triple. For that fixed value, run the classic two-pointer search over the rest of the list to find pairs that cancel it out. Duplicates are avoided by skipping a fixed value equal to the one before it and, after a hit, advancing the left pointer past equal values. Once the fixed value is positive no triple can reach zero, so the loop can stop early.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n) for the sorted copy (O(1) extra if sorting in place)',
    leetcodeUrl: 'https://leetcode.com/problems/3sum/',
  },
  {
    id: 'container-most-water',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    pattern: 'two_pointers',
    statement: `A row of vertical fence posts stands one unit apart; \`heights[i]\` is the height of post \`i\`. Pick any two posts and imagine stretching a waterproof sheet between them: the water it holds is limited by the shorter post.

The amount held between posts \`i\` and \`j\` is \`min(heights[i], heights[j]) * (j - i)\`. Return the largest amount any pair of posts can hold.`,
    examples: [
      {
        input: 'heights = [2, 7, 3, 9, 4, 8]',
        output: '28',
        explanation: 'Posts 1 (height 7) and 5 (height 8) are 4 apart, so they hold min(7, 8) × 4 = 28.',
      },
      {
        input: 'heights = [4, 4, 4, 4]',
        output: '12',
        explanation: 'The two outermost posts are 3 apart with height 4: 4 × 3 = 12.',
      },
    ],
    constraints: ['2 <= len(heights) <= 10^5', '0 <= heights[i] <= 10^4'],
    functionName: 'max_water',
    starterCode: `def max_water(heights):
    """Return the most water any two posts can hold between them."""
    pass
`,
    tests: [
      { args: [[2, 7, 3, 9, 4, 8]], expected: 28 },
      { args: [[1, 1]], expected: 1 },
      { args: [[4, 4, 4, 4]], expected: 12 },
      { args: [[1, 2, 3, 4, 5]], expected: 6 },
      { args: [[0, 0, 0]], expected: 0 },
      { args: [[6, 1, 1, 1, 1, 1, 6]], expected: 36, hidden: true },
      { args: [[3, 9, 1, 1, 9, 2]], expected: 27, hidden: true },
      { args: [[10, 0, 0, 0, 0, 0, 0, 0, 0, 1]], expected: 9, hidden: true },
    ],
    hints: [
      'Start with the widest possible container: the first and last posts.',
      'To find something better you must shrink the width. Which side should move inward?',
      'Moving the taller post can never help, because the shorter post still caps the height. Always move the shorter one.',
    ],
    solution: `def max_water(heights):
    left, right = 0, len(heights) - 1
    best = 0
    while left < right:
        width = right - left
        if heights[left] < heights[right]:
            best = max(best, heights[left] * width)
            left += 1
        else:
            best = max(best, heights[right] * width)
            right -= 1
    return best
`,
    approach:
      'Begin with pointers at both ends, which gives the maximum width. The water level is set by the shorter post, so any container that keeps that shorter post and moves the other side inward is both narrower and no taller, meaning it can never beat the current one. That lets you safely discard the shorter post and move its pointer inward. Repeat, recording the best area, until the pointers meet; every pair that could be optimal is considered along the way.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/',
    visualProblemId: 'lc-11-container-water',
  },

  // ────────────────────────────── Sliding Window ──────────────────────────────
  {
    id: 'best-time-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topic: 'Sliding Window',
    pattern: 'sliding_window',
    statement: `\`prices[d]\` is the price of one share on day \`d\`. You may buy one share on some day and sell it on a strictly later day, at most once.

Return the largest profit you can make. If no trade makes money, return \`0\`.`,
    examples: [
      {
        input: 'prices = [8, 3, 6, 1, 5, 4]',
        output: '4',
        explanation: 'Buy on day 3 at price 1 and sell on day 4 at price 5. Buying at 3 and selling at 6 earns only 3.',
      },
      {
        input: 'prices = [9, 7, 5, 3]',
        output: '0',
        explanation: 'The price only falls, so the best choice is not to trade.',
      },
    ],
    constraints: ['1 <= len(prices) <= 10^5', '0 <= prices[i] <= 10^4'],
    functionName: 'max_profit',
    starterCode: `def max_profit(prices):
    """Return the best profit from one buy followed by one later sell (or 0)."""
    pass
`,
    tests: [
      { args: [[8, 3, 6, 1, 5, 4]], expected: 4 },
      { args: [[9, 7, 5, 3]], expected: 0 },
      { args: [[5]], expected: 0 },
      { args: [[2, 2, 2]], expected: 0 },
      { args: [[1, 10]], expected: 9 },
      { args: [[10, 1, 10, 1, 10]], expected: 9 },
      { args: [[3, 8, 1, 4, 2, 9]], expected: 8, hidden: true },
      { args: [[4, 1, 2, 100, 1, 50]], expected: 99, hidden: true },
    ],
    hints: [
      'If you sell on day d, which buy day is best? The cheapest day before d.',
      'Scan once, remembering the lowest price seen so far.',
      'At each day, the profit from selling today is price minus that running minimum. Keep the largest one.',
    ],
    solution: `def max_profit(prices):
    lowest = float("inf")
    best = 0
    for price in prices:
        if price < lowest:
            lowest = price
        else:
            best = max(best, price - lowest)
    return best
`,
    approach:
      'Think of a window whose left edge is the cheapest buy day so far and whose right edge is today. Walk through the prices once. If today is cheaper than anything before it, it becomes the new buy day, since any future sale is better from a lower price. Otherwise, selling today earns price minus the lowest price, and you keep the maximum of those profits.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
  },
  {
    id: 'longest-substring-no-repeat',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    pattern: 'sliding_window',
    statement: `Given a string \`s\`, find the length of the longest contiguous piece of it in which no character appears twice.

Spaces, digits and symbols count as characters too.`,
    examples: [
      {
        input: 's = "abcbdea"',
        output: '5',
        explanation: '"cbdea" has five different characters. Any longer piece would repeat a b or an a.',
      },
      {
        input: 's = "zzzz"',
        output: '1',
        explanation: "Every piece longer than one character contains two z's.",
      },
    ],
    constraints: ['0 <= len(s) <= 5 * 10^4', 's may contain letters, digits, symbols and spaces.'],
    functionName: 'length_of_longest_substring',
    starterCode: `def length_of_longest_substring(s):
    """Return the length of the longest substring with all-distinct characters."""
    pass
`,
    tests: [
      { args: ['abcbdea'], expected: 5 },
      { args: [''], expected: 0 },
      { args: ['zzzz'], expected: 1 },
      { args: ['abc'], expected: 3 },
      { args: ['abba'], expected: 2 },
      { args: ['aab'], expected: 2 },
      { args: ['xy zx'], expected: 4, hidden: true },
      { args: ['pqrstpqrs'], expected: 5, hidden: true },
    ],
    hints: [
      'Keep a window [left, right] that never contains a repeated character, and grow it one character at a time.',
      'When the new character already appears inside the window, the left edge has to jump past its previous position.',
      'Store the last index of each character in a dictionary. Only move left forward, never backward.',
    ],
    solution: `def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    approach:
      'Slide a window across the string, extending the right edge one character at a time. A dictionary remembers the latest index of every character. If the new character was last seen inside the current window, move the left edge to just after that earlier copy, which removes the duplicate in one jump. The check last_seen[ch] >= left makes sure stale positions from before the window cannot pull the left edge backward. After each step, the window is duplicate-free, so record its length.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet size))',
    leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    visualProblemId: 'lc-3-longest-substring',
  },
  {
    id: 'longest-repeating-replacement',
    title: 'Longest Repeating Character Replacement',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    pattern: 'sliding_window',
    statement: `You have a string \`s\` of uppercase letters and a budget of \`k\` edits. Each edit changes one character into any other uppercase letter.

Return the length of the longest contiguous block that can be made of a single repeated letter using at most \`k\` edits.`,
    examples: [
      {
        input: 's = "ABBAB", k = 1',
        output: '4',
        explanation: 'Take "BBAB" (positions 1 to 4) and change its A into B to get "BBBB".',
      },
      {
        input: 's = "ABCD", k = 2',
        output: '3',
        explanation: 'Any three neighbours, such as "ABC", can be made equal with two edits.',
      },
    ],
    constraints: ['0 <= len(s) <= 10^5', 's contains uppercase English letters only.', '0 <= k <= len(s)'],
    functionName: 'character_replacement',
    starterCode: `def character_replacement(s, k):
    """Return the longest single-letter block reachable with at most k edits."""
    pass
`,
    tests: [
      { args: ['ABBAB', 1], expected: 4 },
      { args: ['AAAA', 0], expected: 4 },
      { args: ['ABCD', 0], expected: 1 },
      { args: ['ABCD', 2], expected: 3 },
      { args: ['A', 5], expected: 1 },
      { args: ['BAAAB', 2], expected: 5, hidden: true },
      { args: ['ABACCCA', 1], expected: 4, hidden: true },
      { args: ['', 3], expected: 0, hidden: true },
    ],
    hints: [
      'For a fixed window, the cheapest plan is to keep its most common letter and change everything else.',
      'So a window is fixable when (window length − count of its most common letter) <= k.',
      'Grow the window to the right; when it becomes unfixable, shrink it from the left. Keep letter counts in a dictionary.',
    ],
    solution: `def character_replacement(s, k):
    counts = {}
    top = 0  # highest single-letter count seen in any window so far
    left = 0
    best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        top = max(top, counts[ch])
        while (right - left + 1) - top > k:
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
`,
    approach:
      'Inside any window, the number of edits needed is its length minus the count of its most frequent letter. Slide a window over the string, adding each new letter to a count table and tracking the largest single-letter count seen. While the window needs more than k edits, drop letters from the left. The top count is never decreased when shrinking; that is safe because a longer answer is only possible once some letter beats that count anyway, so the recorded best is still correct.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) — at most 26 letters',
    leetcodeUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
  },
  {
    id: 'min-window-substring',
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    topic: 'Sliding Window',
    pattern: 'sliding_window',
    statement: `Given strings \`s\` and \`t\`, find the shortest contiguous piece of \`s\` that contains every character of \`t\`, counting repeats (if \`t\` has two a's, the piece needs at least two a's).

Return that piece, or the empty string \`""\` if no piece works. The tests are built so the shortest piece is unique.`,
    examples: [
      {
        input: 's = "XAYBZACB", t = "ABC"',
        output: '"ACB"',
        explanation: 'The last three characters contain an A, a B and a C. No shorter piece does.',
      },
      {
        input: 's = "ab", t = "aa"',
        output: '""',
        explanation: "s has only one a, so no piece can cover both a's in t.",
      },
    ],
    constraints: ['1 <= len(s), len(t) <= 10^5', 's and t contain upper- and lowercase English letters.'],
    functionName: 'min_window',
    starterCode: `def min_window(s, t):
    """Return the shortest substring of s containing all characters of t, or ""."""
    pass
`,
    tests: [
      { args: ['XAYBZACB', 'ABC'], expected: 'ACB' },
      { args: ['a', 'a'], expected: 'a' },
      { args: ['a', 'b'], expected: '' },
      { args: ['ab', 'aa'], expected: '' },
      { args: ['ttxyzt', 'tt'], expected: 'tt' },
      { args: ['bbaac', 'aab'], expected: 'baa', hidden: true },
      { args: ['abcdefg', 'gfa'], expected: 'abcdefg', hidden: true },
      { args: ['qwertyAqwB', 'BA'], expected: 'AqwB', hidden: true },
    ],
    hints: [
      'Count the characters you need from t. Then expand a window over s until it covers all of them.',
      'Once the window is valid, try shrinking it from the left for as long as it stays valid, recording the shortest length.',
      'Track a single number "missing" = how many required characters are still uncovered, so validity is an O(1) check.',
    ],
    solution: `from collections import Counter

def min_window(s, t):
    if not t or len(t) > len(s):
        return ""
    need = Counter(t)
    missing = len(t)
    left = 0
    best_start, best_len = 0, len(s) + 1
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    if best_len > len(s):
        return ""
    return s[best_start:best_start + best_len]
`,
    approach:
      'Keep a count of how many of each character the window still owes, plus a single counter of the total characters still missing. Move the right edge forward, paying off debts as useful characters enter. As soon as nothing is missing, the window is valid: record it, then pull the left edge forward to look for something shorter, re-opening a debt when a needed character leaves. Each index enters and leaves the window at most once, so the scan is linear.',
    timeComplexity: 'O(len(s) + len(t))',
    spaceComplexity: 'O(alphabet size)',
    leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/',
  },

  // ─────────────────────────────────── Stack ──────────────────────────────────
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stack',
    pattern: 'stack',
    statement: `A code editor wants to flag unbalanced brackets. The string \`s\` contains only the characters \`()[]{}\`.

Return \`True\` if every opening bracket is closed by the same kind of bracket, and brackets close in the reverse order they were opened (properly nested). Otherwise return \`False\`. The empty string is balanced.`,
    examples: [
      {
        input: 's = "([]{})"',
        output: 'True',
        explanation: 'The square and curly pairs both close inside the round pair.',
      },
      {
        input: 's = "([)]"',
        output: 'False',
        explanation: 'The ) arrives while [ is still the most recent open bracket.',
      },
    ],
    constraints: ['0 <= len(s) <= 10^4', 's consists only of ()[]{}'],
    functionName: 'is_valid',
    starterCode: `def is_valid(s):
    """Return True if the brackets in s are balanced and properly nested."""
    pass
`,
    tests: [
      { args: ['([]{})'], expected: true },
      { args: ['(]'], expected: false },
      { args: [''], expected: true },
      { args: ['((('], expected: false },
      { args: ['}'], expected: false },
      { args: ['[](){}'], expected: true },
      { args: ['{[()()]}'], expected: true, hidden: true },
      { args: ['([)]'], expected: false, hidden: true },
    ],
    hints: [
      'A closing bracket must match the most recent opening bracket that has not been closed yet.',
      '"Most recent, not yet handled" is exactly what a stack gives you.',
      'Push openers. On a closer, the stack must be non-empty and its top must be the matching opener. At the end, the stack must be empty.',
    ],
    solution: `def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack
`,
    approach:
      'Scan the string while keeping a stack of brackets that are still open. An opening bracket is pushed. A closing bracket must match the bracket on top of the stack; if the stack is empty or the top is a different kind, the string is invalid, otherwise pop it. When the scan ends, any brackets left on the stack were never closed, so the string is valid only if the stack is empty.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/',
    visualProblemId: 'lc-20-valid-parentheses',
  },
  {
    id: 'daily-temperatures',
    title: 'Daily Temperatures',
    difficulty: 'Medium',
    topic: 'Stack',
    pattern: 'stack',
    statement: `A weather log lists the temperature for each day in \`temps\`. For every day, work out how many days you would have to wait until a strictly warmer day.

Return a list where position \`i\` holds that wait. If no warmer day ever comes, put \`0\` there.`,
    examples: [
      {
        input: 'temps = [70, 71, 69, 72, 68]',
        output: '[1, 2, 1, 0, 0]',
        explanation: 'Day 1 (71) waits two days for 72. Days 3 and 4 never see anything warmer.',
      },
      {
        input: 'temps = [60, 60, 61]',
        output: '[2, 1, 0]',
        explanation: 'An equal temperature is not warmer, so day 0 waits until day 2.',
      },
    ],
    constraints: ['1 <= len(temps) <= 10^5', '30 <= temps[i] <= 100'],
    functionName: 'days_until_warmer',
    starterCode: `def days_until_warmer(temps):
    """Return, for each day, how many days until a strictly warmer one (0 if none)."""
    pass
`,
    tests: [
      { args: [[70, 71, 69, 72, 68]], expected: [1, 2, 1, 0, 0] },
      { args: [[50]], expected: [0] },
      { args: [[80, 70, 60]], expected: [0, 0, 0] },
      { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { args: [[60, 60, 61]], expected: [2, 1, 0] },
      { args: [[55, 50, 45, 60, 40, 65]], expected: [3, 2, 1, 2, 1, 0], hidden: true },
      { args: [[40, 40, 40, 40]], expected: [0, 0, 0, 0], hidden: true },
    ],
    hints: [
      'Checking every later day for each day is O(n^2). Can each day be "answered" at the moment a warmer day shows up?',
      'Keep a stack of the indices of days that are still waiting. Their temperatures will be in decreasing order.',
      'When a new day is warmer than the day on top of the stack, pop it and record the gap. Keep popping while that holds, then push the new day.',
    ],
    solution: `def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []  # indices of days with no warmer day yet
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer
`,
    approach:
      'Use a monotonic stack holding the indices of days that have not yet found a warmer day; their temperatures are non-increasing from bottom to top. Each new day resolves every waiting day that is colder than it: pop those, and set their answer to the distance in days. Then push the new day, since it is now waiting too. Anything left in the stack at the end keeps its default of 0. Each index is pushed and popped at most once, so the total work is linear.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/daily-temperatures/',
  },
  {
    id: 'eval-rpn',
    title: 'Evaluate Reverse Polish Notation',
    difficulty: 'Medium',
    topic: 'Stack',
    pattern: 'stack',
    statement: `Old pocket calculators used postfix (Reverse Polish) notation: operands come first and the operator follows them. For example, \`3 4 +\` means 3 + 4, and \`4 2 - 3 *\` means (4 - 2) × 3.

You are given \`tokens\`, a list of strings that are either integers (possibly negative, like \`"-6"\`) or one of the operators \`+\`, \`-\`, \`*\`, \`/\`. Evaluate the expression and return the integer result. Division between two integers truncates toward zero (so -7 / 2 is -3). The expression is always valid and never divides by zero.`,
    examples: [
      {
        input: 'tokens = ["4", "2", "-", "3", "*"]',
        output: '6',
        explanation: 'First 4 - 2 = 2, then 2 * 3 = 6.',
      },
      {
        input: 'tokens = ["-6", "4", "/"]',
        output: '-1',
        explanation: '-6 / 4 = -1.5, which truncates toward zero to -1.',
      },
    ],
    constraints: [
      '1 <= len(tokens) <= 10^4',
      'Each token is an operator or an integer in [-200, 200].',
      'Every intermediate result fits in a 32-bit integer.',
    ],
    functionName: 'eval_rpn',
    starterCode: `def eval_rpn(tokens):
    """Evaluate a postfix expression given as a list of string tokens."""
    pass
`,
    tests: [
      { args: [['4', '2', '-', '3', '*']], expected: 6 },
      { args: [['7']], expected: 7 },
      { args: [['-6', '4', '/']], expected: -1 },
      { args: [['10', '3', '/']], expected: 3 },
      { args: [['2', '3', '4', '*', '+']], expected: 14 },
      { args: [['7', '-2', '/']], expected: -3 },
      { args: [['15', '7', '1', '1', '+', '-', '/', '3', '*']], expected: 9, hidden: true },
      { args: [['-3', '-4', '*']], expected: 12, hidden: true },
      { args: [['1', '9', '-', '2', '/']], expected: -4, hidden: true },
    ],
    hints: [
      'Every operator applies to the two most recent values that have not been used yet. Which data structure tracks "most recent"?',
      'Push numbers onto a stack. On an operator, pop the right operand first, then the left one, and push the result.',
      "Watch the division rule: Python's // rounds down, not toward zero. int(a / b) truncates toward zero.",
    ],
    solution: `def eval_rpn(tokens):
    stack = []
    for tok in tokens:
        if tok in ("+", "-", "*", "/"):
            b = stack.pop()
            a = stack.pop()
            if tok == "+":
                stack.append(a + b)
            elif tok == "-":
                stack.append(a - b)
            elif tok == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[-1]
`,
    approach:
      'Read the tokens left to right with a stack of pending values. A number is simply pushed. An operator pops two values; the first one popped is the right-hand operand, which matters for subtraction and division. Apply the operator and push the result back so later operators can use it. After the last token, the single value on the stack is the answer. For division, int(a / b) gives truncation toward zero, matching the rule.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
  },
  {
    id: 'largest-rectangle-histogram',
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    topic: 'Stack',
    pattern: 'stack',
    statement: `A bar chart has bars of width 1 standing side by side, with \`heights[i]\` the height of bar \`i\`. You want to paint one solid rectangle that lies entirely inside the bars (it can span several neighbouring bars, but cannot be taller than any bar it covers).

Return the largest possible area of such a rectangle.`,
    examples: [
      {
        input: 'heights = [3, 1, 4, 4, 2]',
        output: '8',
        explanation: 'The two bars of height 4 next to each other form a 4 × 2 rectangle.',
      },
      {
        input: 'heights = [1, 2, 3, 4, 5]',
        output: '9',
        explanation: 'Covering the last three bars at height 3 gives 3 × 3 = 9.',
      },
    ],
    constraints: ['0 <= len(heights) <= 10^5', '0 <= heights[i] <= 10^4'],
    functionName: 'largest_rectangle',
    starterCode: `def largest_rectangle(heights):
    """Return the area of the largest rectangle that fits inside the bar chart."""
    pass
`,
    tests: [
      { args: [[3, 1, 4, 4, 2]], expected: 8 },
      { args: [[5]], expected: 5 },
      { args: [[]], expected: 0 },
      { args: [[2, 2, 2, 2]], expected: 8 },
      { args: [[1, 2, 3, 4, 5]], expected: 9 },
      { args: [[4, 0, 4]], expected: 4, hidden: true },
      { args: [[2, 4, 6, 5, 3, 1]], expected: 12, hidden: true },
      { args: [[0, 0]], expected: 0, hidden: true },
    ],
    hints: [
      'The best rectangle is as tall as some bar. For each bar, how far can a rectangle of that height stretch left and right?',
      'It stretches until it hits a shorter bar on each side. A stack of bars with increasing heights tracks those boundaries.',
      'When a shorter bar arrives, pop taller bars: each popped bar has just found its right boundary, and its left boundary is where it started on the stack.',
    ],
    solution: `def largest_rectangle(heights):
    stack = []  # (start_index, height), heights increasing
    best = 0
    for i, h in enumerate(heights):
        start = i
        while stack and stack[-1][1] >= h:
            idx, height = stack.pop()
            best = max(best, height * (i - idx))
            start = idx
        stack.append((start, h))
    n = len(heights)
    for idx, height in stack:
        best = max(best, height * (n - idx))
    return best
`,
    approach:
      'Keep a stack of (start index, height) pairs whose heights increase from bottom to top. When a new bar is not taller than the top of the stack, the taller bars cannot extend any further right, so pop them and measure the rectangle each one spans up to the current index. The new bar then inherits the start index of the last bar it popped, because it can extend left over all of them. After the scan, the bars still on the stack extend to the end of the chart, so measure them too. Each bar is pushed and popped once, giving linear time.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
  },

  // ─────────────────────────────── Binary Search ──────────────────────────────
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `\`nums\` is a list of distinct integers sorted in increasing order. Return the index of \`target\` in \`nums\`, or \`-1\` if it is not there.

Your solution should run in O(log n) time, so a straight scan is not enough.`,
    examples: [
      {
        input: 'nums = [-3, 0, 4, 9, 15], target = 9',
        output: '3',
        explanation: '9 sits at index 3.',
      },
      {
        input: 'nums = [-3, 0, 4, 9, 15], target = 5',
        output: '-1',
        explanation: '5 would fall between 4 and 9, but it is not in the list.',
      },
    ],
    constraints: ['0 <= len(nums) <= 10^4', 'All values are distinct and sorted ascending.', '-10^4 <= nums[i], target <= 10^4'],
    functionName: 'binary_search',
    starterCode: `def binary_search(nums, target):
    """Return the index of target in the sorted list nums, or -1."""
    pass
`,
    tests: [
      { args: [[-3, 0, 4, 9, 15], 9], expected: 3 },
      { args: [[-3, 0, 4, 9, 15], 5], expected: -1 },
      { args: [[], 1], expected: -1 },
      { args: [[8], 8], expected: 0 },
      { args: [[8], 2], expected: -1 },
      { args: [[2, 4], 4], expected: 1 },
      { args: [[1, 3, 5, 7, 9, 11, 13], 1], expected: 0, hidden: true },
      { args: [[1, 3, 5, 7, 9, 11, 13], 13], expected: 6, hidden: true },
    ],
    hints: [
      'Look at the middle element. If it is too small, the target can only be in the right half.',
      'Maintain an inclusive range [lo, hi] that must contain the target if it exists, and halve it each step.',
      'Stop when lo > hi: the range is empty, so return -1.',
    ],
    solution: `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
    approach:
      'Keep two bounds that enclose every index where the target could still be. Check the middle of that range: if it matches you are done; if it is smaller than the target, everything at or left of it is too small, so move the low bound past it; otherwise move the high bound below it. Each comparison discards half of the remaining range, so at most about log2(n) steps are needed. When the bounds cross, the target is absent.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/binary-search/',
    visualProblemId: 'lc-704-binary-search',
  },
  {
    id: 'search-rotated-array',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `A list of distinct integers was sorted in increasing order and then rotated: some prefix was cut off and moved to the end. For example, \`[1, 3, 4, 6, 7, 9]\` might become \`[6, 7, 9, 1, 3, 4]\`. The rotation amount is unknown (it may be zero).

Given the rotated list \`nums\` and a \`target\`, return the index of \`target\`, or \`-1\` if it is missing. Aim for O(log n) time.`,
    examples: [
      {
        input: 'nums = [6, 7, 9, 1, 3, 4], target = 3',
        output: '4',
        explanation: '3 is at index 4, in the part that wrapped around.',
      },
      {
        input: 'nums = [6, 7, 9, 1, 3, 4], target = 8',
        output: '-1',
        explanation: '8 is not in the list.',
      },
    ],
    constraints: ['1 <= len(nums) <= 5000', 'All values are distinct.', 'nums is an ascending list rotated by some amount.'],
    functionName: 'search_rotated',
    starterCode: `def search_rotated(nums, target):
    """Return the index of target in the rotated sorted list nums, or -1."""
    pass
`,
    tests: [
      { args: [[6, 7, 9, 1, 3, 4], 3], expected: 4 },
      { args: [[6, 7, 9, 1, 3, 4], 8], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[5], 1], expected: -1 },
      { args: [[2, 3, 4, 5, 1], 1], expected: 4 },
      { args: [[9, 1, 2, 3, 4], 9], expected: 0, hidden: true },
      { args: [[1, 2, 3, 4, 5], 4], expected: 3, hidden: true },
      { args: [[3, 1], 1], expected: 1, hidden: true },
    ],
    hints: [
      'Split the list at any midpoint. At least one of the two halves is still perfectly sorted.',
      'You can tell which half is sorted by comparing nums[lo] with nums[mid].',
      "If the target lies inside the sorted half's value range, search there; otherwise search the other half.",
    ],
    solution: `def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:  # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:  # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
`,
    approach:
      'Run a normal binary search, but at each step first work out which half is in order. If nums[lo] <= nums[mid], the left half has no wrap point and is sorted; otherwise the right half is. For the sorted half you can check in O(1) whether the target falls between its end values. If it does, keep that half; if not, the target can only be in the other half. Each step still halves the range, so the search stays logarithmic.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
  },
  {
    id: 'find-min-rotated',
    title: 'Find Minimum in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `A list of distinct integers was sorted in increasing order and then rotated by an unknown amount (possibly zero), so a block from the front was moved to the back. For example, \`[1, 2, 3, 4, 5, 6]\` might now read \`[5, 6, 1, 2, 3, 4]\`.

Return the smallest value in \`nums\` in O(log n) time.`,
    examples: [
      {
        input: 'nums = [5, 6, 1, 2, 3, 4]',
        output: '1',
        explanation: 'The values wrap from 6 back to 1, and 1 is the smallest.',
      },
      {
        input: 'nums = [1, 2, 3]',
        output: '1',
        explanation: 'No rotation happened, so the first element is the minimum.',
      },
    ],
    constraints: ['1 <= len(nums) <= 5000', 'All values are distinct.', 'nums is an ascending list rotated by some amount.'],
    functionName: 'find_min',
    starterCode: `def find_min(nums):
    """Return the smallest value in a rotated sorted list."""
    pass
`,
    tests: [
      { args: [[5, 6, 1, 2, 3, 4]], expected: 1 },
      { args: [[2, 1]], expected: 1 },
      { args: [[7]], expected: 7 },
      { args: [[1, 2, 3]], expected: 1 },
      { args: [[3, 4, 5, -2, 0]], expected: -2 },
      { args: [[10, 20, 30, 40, 5]], expected: 5, hidden: true },
      { args: [[0, 1, 2, 3, 4, -1]], expected: -1, hidden: true },
      { args: [[9, 10, 11, 2, 3, 4, 5, 6, 7, 8]], expected: 2, hidden: true },
    ],
    hints: [
      'The minimum is the one spot where the order "drops". Compare the middle element with the last element.',
      'If nums[mid] > nums[hi], the drop is somewhere to the right of mid.',
      'Otherwise mid itself could be the minimum, so keep it: set hi = mid rather than mid - 1.',
    ],
    solution: `def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]
`,
    approach:
      'Compare the middle value with the value at the high end of the range. If the middle is larger, the list wraps around somewhere after mid, so the minimum is strictly to the right. If the middle is smaller, the stretch from mid to hi is sorted and the minimum is at mid or to its left, so shrink hi down to mid. The range shrinks every step until lo and hi meet on the minimum.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
  },
  {
    id: 'koko-bananas',
    title: 'Koko Eating Bananas',
    difficulty: 'Medium',
    topic: 'Binary Search',
    pattern: 'binary_search',
    statement: `A hungry panda has several bowls of dumplings; \`piles[i]\` is the number in bowl \`i\`. It picks an eating speed of \`k\` dumplings per hour. Each hour it works on one bowl, eating up to \`k\` from it; if the bowl has fewer than \`k\` left it finishes that bowl and waits for the next hour before starting another.

The panda must empty every bowl within \`h\` hours. Return the smallest whole-number speed \`k\` that makes this possible.`,
    examples: [
      {
        input: 'piles = [4, 9, 6], h = 5',
        output: '5',
        explanation: 'At speed 5 the bowls take 1 + 2 + 2 = 5 hours. At speed 4 they would take 1 + 3 + 2 = 6.',
      },
      {
        input: 'piles = [10], h = 1',
        output: '10',
        explanation: 'With only one hour, the single bowl must be eaten all at once.',
      },
    ],
    constraints: ['1 <= len(piles) <= h <= 10^9', '1 <= piles[i] <= 10^9'],
    functionName: 'min_eating_speed',
    starterCode: `def min_eating_speed(piles, h):
    """Return the smallest speed k that finishes all piles within h hours."""
    pass
`,
    tests: [
      { args: [[4, 9, 6], 5], expected: 5 },
      { args: [[10], 10], expected: 1 },
      { args: [[10], 1], expected: 10 },
      { args: [[3, 3, 3], 3], expected: 3 },
      { args: [[1, 1, 1, 1], 8], expected: 1 },
      { args: [[25, 8, 14, 3], 6], expected: 13, hidden: true },
      { args: [[1000000000], 2], expected: 500000000, hidden: true },
      { args: [[7, 15, 6, 3], 8], expected: 5, hidden: true },
    ],
    hints: [
      'For a given speed k, the hours needed is the sum of ceil(pile / k). Faster speeds never need more hours.',
      'That monotonic yes/no pattern means you can binary search on the answer itself, between 1 and max(piles).',
      'If speed mid finishes in time, the answer is mid or smaller; otherwise it is larger than mid.',
    ],
    solution: `def min_eating_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    approach:
      'The speed must be between 1 and the largest pile (eating faster than that never saves time). For any candidate speed you can count the hours in one pass, adding ceil(pile / speed) for every pile. Because more speed never needs more hours, the candidates split into a "too slow" region followed by a "fast enough" region. Binary search for the first fast-enough speed, shrinking hi when a speed works and raising lo when it does not.',
    timeComplexity: 'O(n log m), where m = max(piles)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/',
  },

  // ──────────────────────────────── Linked List ───────────────────────────────
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `You are given \`head\`, the first node of a singly linked list (each \`ListNode\` has \`val\` and \`next\`). Reverse the direction of every link and return the new head.

An empty list is represented by \`None\`. In the examples, lists are written as Python lists of their values.`,
    examples: [
      {
        input: 'head = [1, 2, 3, 4]',
        output: '[4, 3, 2, 1]',
        explanation: 'Every next pointer is flipped, so the old tail becomes the new head.',
      },
      {
        input: 'head = []',
        output: '[]',
        explanation: 'Reversing an empty list leaves it empty.',
      },
    ],
    constraints: ['0 <= number of nodes <= 5000', '-5000 <= node.val <= 5000'],
    functionName: 'reverse_list',
    starterCode: `def reverse_list(head):
    """Reverse the linked list starting at head and return the new head."""
    pass
`,
    paramKinds: ['list_node'],
    returnKind: 'list_node',
    tests: [
      { args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] },
      { args: [[]], expected: [] },
      { args: [[7]], expected: [7] },
      { args: [[1, 2]], expected: [2, 1] },
      { args: [[5, 5, 3]], expected: [3, 5, 5] },
      { args: [[-1, 0, 1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1, 0, -1], hidden: true },
      { args: [[9, 8, 7, 6, 5]], expected: [5, 6, 7, 8, 9], hidden: true },
    ],
    hints: [
      'Walk the list once. At each node you want its next pointer to point backward instead of forward.',
      'Keep a "prev" pointer (starting at None) for the part already reversed.',
      'Save node.next before overwriting it, otherwise you lose the rest of the list.',
    ],
    solution: `def reverse_list(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev
`,
    approach:
      'Walk the list with two pointers: prev, the head of the part already reversed (initially empty), and cur, the next node to process. For each node, remember its successor, point it back at prev, and then advance both pointers one step. When cur runs off the end, prev is sitting on the old tail, which is the new head. Only a few pointers are used, so the reversal is done in place.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/',
    visualProblemId: 'lc-206-reverse-linked-list',
  },
  {
    id: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `Two checkout lanes each keep a linked list of order times in non-decreasing order. Combine them into one sorted linked list by re-linking the existing nodes, and return its head.

Either input may be empty (\`None\`). In the examples, lists are written as Python lists of their values.`,
    examples: [
      {
        input: 'a = [1, 4, 6], b = [2, 3, 7]',
        output: '[1, 2, 3, 4, 6, 7]',
        explanation: 'Repeatedly take the smaller front value from the two lists.',
      },
      {
        input: 'a = [], b = [0]',
        output: '[0]',
        explanation: 'With one list empty, the result is just the other list.',
      },
    ],
    constraints: ['0 <= nodes in each list <= 50', '-100 <= node.val <= 100', 'Both lists are sorted in non-decreasing order.'],
    functionName: 'merge_lists',
    starterCode: `def merge_lists(a, b):
    """Merge two sorted linked lists and return the head of the merged list."""
    pass
`,
    paramKinds: ['list_node', 'list_node'],
    returnKind: 'list_node',
    tests: [
      { args: [[1, 4, 6], [2, 3, 7]], expected: [1, 2, 3, 4, 6, 7] },
      { args: [[], []], expected: [] },
      { args: [[], [0]], expected: [0] },
      { args: [[2, 2], [2]], expected: [2, 2, 2] },
      { args: [[5], [1, 2, 3]], expected: [1, 2, 3, 5] },
      { args: [[-5, 10], [-6, -5, 20]], expected: [-6, -5, -5, 10, 20], hidden: true },
      { args: [[1, 2, 3], [4, 5, 6]], expected: [1, 2, 3, 4, 5, 6], hidden: true },
    ],
    hints: [
      'At each step the next node of the result is whichever front node is smaller.',
      'A dummy starting node avoids special-casing the very first pick.',
      'When one list runs out, attach the remainder of the other list in one step.',
    ],
    solution: `def merge_lists(a, b):
    dummy = ListNode()
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a if a else b
    return dummy.next
`,
    approach:
      'Create a placeholder dummy node and a tail pointer that marks the end of the merged list so far. While both lists still have nodes, compare their fronts, link the smaller one after tail, and advance that list. When one list is exhausted, the other is already sorted, so hook it on directly. The merged list starts at dummy.next. No new value nodes are created; the existing ones are just re-linked.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/',
  },
  {
    id: 'remove-nth-from-end',
    title: 'Remove Nth Node From End of List',
    difficulty: 'Medium',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `Given the \`head\` of a singly linked list and a number \`n\`, delete the node that is \`n\` positions from the end (\`n = 1\` means the last node) and return the head of the updated list.

\`n\` is always between 1 and the length of the list. Try to do it in a single pass. In the examples, lists are written as Python lists of their values.`,
    examples: [
      {
        input: 'head = [10, 20, 30, 40, 50], n = 2',
        output: '[10, 20, 30, 50]',
        explanation: 'Counting from the end, 50 is first and 40 is second, so 40 is removed.',
      },
      {
        input: 'head = [1, 2], n = 2',
        output: '[2]',
        explanation: 'The second node from the end is the head itself.',
      },
    ],
    constraints: ['1 <= number of nodes <= 30', '1 <= n <= number of nodes', '0 <= node.val <= 100'],
    functionName: 'remove_nth_from_end',
    starterCode: `def remove_nth_from_end(head, n):
    """Remove the n-th node from the end of the list and return the head."""
    pass
`,
    paramKinds: ['list_node', 'plain'],
    returnKind: 'list_node',
    tests: [
      { args: [[10, 20, 30, 40, 50], 2], expected: [10, 20, 30, 50] },
      { args: [[1], 1], expected: [] },
      { args: [[1, 2], 1], expected: [1] },
      { args: [[1, 2], 2], expected: [2] },
      { args: [[3, 3, 3], 2], expected: [3, 3] },
      { args: [[4, 5, 6], 3], expected: [5, 6], hidden: true },
      { args: [[7, 8, 9, 10], 1], expected: [7, 8, 9], hidden: true },
    ],
    hints: [
      'Counting the length first and then walking again works in two passes. Can two pointers do it in one?',
      'Move a "lead" pointer n steps ahead. Then move lead and a "trail" pointer together until lead reaches the end.',
      'Start trail at a dummy node placed before head, so that removing the head itself needs no special case.',
    ],
    solution: `def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    lead = dummy
    trail = dummy
    for _ in range(n):
        lead = lead.next
    while lead.next:
        lead = lead.next
        trail = trail.next
    trail.next = trail.next.next
    return dummy.next
`,
    approach:
      'Put a dummy node in front of the head and start two pointers there. Advance the lead pointer n nodes first, creating a fixed gap of n between the pointers. Then move both together until lead sits on the last node; at that moment trail is directly before the node to delete. Skip that node by rewiring trail.next, and return dummy.next, which also covers the case where the head was removed.',
    timeComplexity: 'O(L), where L is the list length',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
  },
  {
    id: 'reorder-list',
    title: 'Reorder List',
    difficulty: 'Medium',
    topic: 'Linked List',
    pattern: 'linked_list',
    statement: `Given the \`head\` of a singly linked list with nodes L0, L1, ..., Ln, rearrange the nodes in place so they alternate from the two ends: L0, Ln, L1, Ln-1, L2, Ln-2, ...

Change the links, not the values. Return \`head\` when you are done (the head node stays first) so the result can be checked. In the examples, lists are written as Python lists of their values.`,
    examples: [
      {
        input: 'head = [1, 2, 3, 4]',
        output: '[1, 4, 2, 3]',
        explanation: 'Take the first, then the last, then the second, then the second-to-last.',
      },
      {
        input: 'head = [10, 20, 30, 40, 50, 60]',
        output: '[10, 60, 20, 50, 30, 40]',
        explanation: 'The front half 10, 20, 30 is interleaved with the back half read backwards: 60, 50, 40.',
      },
    ],
    constraints: ['0 <= number of nodes <= 5 * 10^4', '1 <= node.val <= 1000', 'Rearrange nodes; do not just rewrite values.'],
    functionName: 'reorder_list',
    starterCode: `def reorder_list(head):
    """Reorder the list in place to L0, Ln, L1, Ln-1, ... and return head."""
    pass
`,
    paramKinds: ['list_node'],
    returnKind: 'list_node',
    tests: [
      { args: [[1, 2, 3, 4]], expected: [1, 4, 2, 3] },
      { args: [[10, 20, 30, 40, 50, 60]], expected: [10, 60, 20, 50, 30, 40] },
      { args: [[1, 2, 3, 4, 5, 6, 7]], expected: [1, 7, 2, 6, 3, 5, 4] },
      { args: [[]], expected: [] },
      { args: [[9]], expected: [9] },
      { args: [[1, 2]], expected: [1, 2] },
      { args: [[5, 6, 7]], expected: [5, 7, 6], hidden: true },
      { args: [[2, 4, 6, 8, 10]], expected: [2, 10, 4, 8, 6], hidden: true },
    ],
    hints: [
      'The result interleaves the first half with the second half read backwards.',
      'Find the middle with a slow pointer (one step) and a fast pointer (two steps), then cut the list there.',
      'Reverse the second half, then weave the two halves together one node at a time.',
    ],
    solution: `def reorder_list(head):
    if not head or not head.next:
        return head
    # 1. Find the middle.
    slow, fast = head, head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    # 2. Detach and reverse the second half.
    second = slow.next
    slow.next = None
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt
    # 3. Weave the halves together.
    first, second = head, prev
    while second:
        n1, n2 = first.next, second.next
        first.next = second
        second.next = n1
        first, second = n1, n2
    return head
`,
    approach:
      'The target order takes one node from the front, then one from the back, and so on. Reaching the back of a singly linked list is expensive, so reshape the problem in three steps. First, find the middle with slow and fast pointers and cut the list into two halves. Second, reverse the second half so its nodes now run from the original tail inward. Third, interleave the two halves by alternately linking a node from each. Everything is done by re-pointing links, with constant extra memory.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/reorder-list/',
  },
];

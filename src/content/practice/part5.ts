import type { PracticeProblem } from '../types';

// Practice set, part 5: Bit Manipulation and Greedy, Sorting & Intervals.
// All statements, examples, hints and approaches are original writing.

export const PRACTICE_PART5: PracticeProblem[] = [
  // ─────────────────────────── Bit Manipulation ───────────────────────────
  {
    id: 'number-of-1-bits',
    title: 'Number of 1 Bits',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    pattern: 'hash_map',
    statement: `An access-control system packs each user's permissions into one 32-bit unsigned integer: bit \`i\` is 1 when permission \`i\` is granted. The profile page shows "N permissions granted", so you need to count the 1 bits.

Write \`hamming_weight(n)\` that returns how many bits are set to 1 in the binary form of \`n\`. The input is a non-negative integer that fits in 32 bits (\`0 <= n < 2^32\`), so treat it as an unsigned 32-bit value.`,
    examples: [
      {
        input: 'n = 13',
        output: '3',
        explanation: '13 is 1101 in binary, which has three 1 bits.',
      },
      {
        input: 'n = 256',
        output: '1',
        explanation: '256 is 2^8: a single 1 followed by eight 0s.',
      },
    ],
    constraints: ['0 <= n <= 2^32 - 1', 'n is treated as an unsigned 32-bit integer'],
    functionName: 'hamming_weight',
    starterCode: `def hamming_weight(n):
    """Return the number of 1 bits in the 32-bit unsigned integer n."""
    pass
`,
    tests: [
      { args: [13], expected: 3 },
      { args: [0], expected: 0 },
      { args: [1], expected: 1 },
      { args: [256], expected: 1 },
      { args: [255], expected: 8 },
      { args: [4294967295], expected: 32 },
      { args: [2147483648], expected: 1 },
      { args: [4294967294], expected: 31, hidden: true },
      { args: [1431655765], expected: 16, hidden: true },
    ],
    hints: [
      'n & 1 tells you whether the lowest bit is set. How could you look at every bit in turn?',
      'Shifting right by one moves the next bit into the lowest position. That works, but there is a trick that skips the zeros entirely.',
      'n & (n - 1) clears the lowest set bit of n. Count how many times you can do that before n reaches 0.',
    ],
    solution: `def hamming_weight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
`,
    approach: `Subtracting 1 from a number flips its lowest 1 bit to 0 and turns every 0 below it into a 1. ANDing that with the original number therefore wipes out exactly the lowest set bit and leaves everything above it alone. Repeating n &= n - 1 until n becomes 0 takes one step per 1 bit, so the number of steps is the answer. The simpler alternative, checking n & 1 and shifting right 32 times, is also constant time for a 32-bit input.`,
    timeComplexity: 'O(k), where k is the number of 1 bits (at most 32)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-1-bits/',
  },
  {
    id: 'counting-bits',
    title: 'Counting Bits',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    pattern: 'dynamic_programming',
    statement: `For every whole number from 0 up to \`n\`, how many 1s appear in its binary form?

Write \`count_bits(n)\` that returns a list \`ans\` of length \`n + 1\` where \`ans[i]\` is the number of 1 bits in \`i\`. Counting each number from scratch works, but try to fill the whole list in one linear pass by reusing answers you have already computed.`,
    examples: [
      {
        input: 'n = 3',
        output: '[0,1,1,2]',
        explanation: '0 = 0, 1 = 1, 2 = 10, 3 = 11.',
      },
      {
        input: 'n = 6',
        output: '[0,1,1,2,1,2,2]',
        explanation: '4 = 100, 5 = 101, 6 = 110.',
      },
    ],
    constraints: ['0 <= n <= 10^5'],
    functionName: 'count_bits',
    starterCode: `def count_bits(n):
    """Return a list where index i holds the number of 1 bits in i, for 0..n."""
    pass
`,
    tests: [
      { args: [3], expected: [0, 1, 1, 2] },
      { args: [0], expected: [0] },
      { args: [1], expected: [0, 1] },
      { args: [6], expected: [0, 1, 1, 2, 1, 2, 2] },
      { args: [8], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1] },
      { args: [15], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4], hidden: true },
      { args: [17], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1, 2], hidden: true },
    ],
    hints: [
      'Compare the binary form of i with the binary form of i // 2. What changed?',
      'Shifting i right by one drops only its lowest bit, and i >> 1 is smaller than i, so its count is already known.',
      'ans[i] = ans[i >> 1] + (i & 1).',
    ],
    solution: `def count_bits(n):
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        ans[i] = ans[i >> 1] + (i & 1)
    return ans
`,
    approach: `Shifting a number right by one bit removes its lowest bit and keeps every other bit, so i has the same 1 bits as i >> 1, plus one more if i is odd. Because i >> 1 is always smaller than i, its count is already in the table when you reach i. Filling the list from 1 upward with ans[i] = ans[i >> 1] + (i & 1) is a tiny dynamic program that does constant work per number.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the output list',
    leetcodeUrl: 'https://leetcode.com/problems/counting-bits/',
  },
  {
    id: 'reverse-bits',
    title: 'Reverse Bits',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    pattern: 'two_pointers',
    statement: `Write \`n\` in binary using exactly 32 digits, padding with leading zeros, then read those 32 digits from right to left.

Write \`reverse_bits(n)\` that returns the value of the reversed pattern as an unsigned 32-bit integer, so the answer is always between 0 and \`2^32 - 1\`. Python integers have no fixed width, so you must handle exactly 32 positions yourself: the leading zeros of \`n\` become the low bits of the result.`,
    examples: [
      {
        input: 'n = 1',
        output: '2147483648',
        explanation: '31 zeros then a 1, reversed, is a 1 then 31 zeros, which is 2^31.',
      },
      {
        input: 'n = 6',
        output: '1610612736',
        explanation: '6 ends in 110. Reversed, the pattern starts with 011 followed by 29 zeros, which is 2^30 + 2^29.',
      },
    ],
    constraints: ['0 <= n <= 2^32 - 1', 'The result is an unsigned 32-bit integer'],
    functionName: 'reverse_bits',
    starterCode: `def reverse_bits(n):
    """Return n with its 32 bits in reverse order, as an unsigned integer."""
    pass
`,
    tests: [
      { args: [1], expected: 2147483648 },
      { args: [0], expected: 0 },
      { args: [6], expected: 1610612736 },
      { args: [2147483648], expected: 1 },
      { args: [4294967295], expected: 4294967295 },
      { args: [4294967294], expected: 2147483647 },
      { args: [305419896], expected: 510274632, hidden: true },
      { args: [1000], expected: 398458880, hidden: true },
    ],
    hints: [
      'Build the answer one bit at a time. Which bit of n should become the highest bit of the result?',
      'Take the lowest bit of n with n & 1, then shift n right to expose the next one.',
      'Repeat exactly 32 times: shift the result left by one and OR in the bit you just took from n.',
    ],
    solution: `def reverse_bits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result
`,
    approach: `Think of n as a stack of 32 bits with the lowest bit on top. Pop the lowest bit with n & 1 and shift n right, then push that bit onto the result by shifting the result left and ORing it in. The first bit you pop ends up 31 places to the left after the remaining shifts, which is exactly the reversal. The loop must run all 32 times even after n becomes 0, because the leading zeros of n turn into the low zeros of the answer.`,
    timeComplexity: 'O(1) (always 32 iterations)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-bits/',
  },
  {
    id: 'missing-number',
    title: 'Missing Number',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    pattern: 'hash_map',
    statement: `A gym has \`n + 1\` lockers numbered 0 to \`n\`. Every locker is in use except one, and \`nums\` lists the \`n\` occupied locker numbers in no particular order, with no repeats.

Write \`missing_number(nums)\` that returns the one number in the range \`[0, n]\` that does not appear in \`nums\`. Aim for linear time and constant extra memory.`,
    examples: [
      {
        input: 'nums = [2,0]',
        output: '1',
        explanation: 'n = 2, so the lockers are 0, 1 and 2. Locker 1 is free.',
      },
      {
        input: 'nums = [0,1,2]',
        output: '3',
        explanation: 'n = 3 and lockers 0 to 2 are taken, so the free one is the last, 3.',
      },
    ],
    constraints: ['1 <= n == len(nums) <= 10^4', '0 <= nums[i] <= n', 'All values in nums are distinct'],
    functionName: 'missing_number',
    starterCode: `def missing_number(nums):
    """Return the number in [0, len(nums)] that is missing from nums."""
    pass
`,
    tests: [
      { args: [[2, 0]], expected: 1 },
      { args: [[0]], expected: 1 },
      { args: [[1]], expected: 0 },
      { args: [[0, 1, 2]], expected: 3 },
      { args: [[4, 2, 0, 1]], expected: 3 },
      { args: [[5, 3, 1, 0, 2]], expected: 4 },
      { args: [[1, 2, 3, 4]], expected: 0, hidden: true },
      { args: [[6, 4, 2, 3, 0, 1]], expected: 5, hidden: true },
    ],
    hints: [
      'A set of the numbers works but uses O(n) memory. What do you know about the full range 0..n?',
      'You could compare the expected total of 0..n with the actual total. XOR offers the same idea without any risk of large sums.',
      'XOR every index 0..n together with every value in nums. Each present number cancels with its index, leaving only the missing one.',
    ],
    solution: `def missing_number(nums):
    result = len(nums)
    for i, x in enumerate(nums):
        result ^= i ^ x
    return result
`,
    approach: `If you XOR together every number from 0 to n and every value in nums, each number that is present shows up twice and cancels to 0. The only value that appears once is the missing number, so it is what remains. The loop XORs each index i with nums[i], and starting the result at n covers the one index the loop never reaches. Adding up 0..n with the formula n(n+1)/2 and subtracting the sum of nums works too; XOR just avoids building a large total.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/missing-number/',
  },
  {
    id: 'sum-of-two-integers',
    title: 'Sum of Two Integers',
    difficulty: 'Medium',
    topic: 'Bit Manipulation',
    pattern: 'hash_map',
    statement: `Add two integers \`a\` and \`b\` without using the \`+\` or \`-\` operators (and without \`sum()\`). You may use bitwise operators.

Write \`get_sum(a, b)\` that returns \`a + b\`. Model the 32-bit signed integers a processor uses, where negative numbers are stored in two's complement. The inputs and the answer all fit in a signed 32-bit integer. Python integers are unbounded and behave as if negatives had infinitely many leading 1 bits, so you will need to limit your values to 32 bits yourself.`,
    examples: [
      {
        input: 'a = 5, b = 9',
        output: '14',
      },
      {
        input: 'a = -7, b = 3',
        output: '-4',
        explanation: 'Negative inputs must work too.',
      },
    ],
    constraints: ['-1000 <= a, b <= 1000', 'Do not use the + or - operators'],
    functionName: 'get_sum',
    starterCode: `def get_sum(a, b):
    """Return a + b without using the + or - operators."""
    pass
`,
    tests: [
      { args: [5, 9], expected: 14 },
      { args: [1, 2], expected: 3 },
      { args: [0, 0], expected: 0 },
      { args: [-7, 3], expected: -4 },
      { args: [-5, -6], expected: -11 },
      { args: [10, -10], expected: 0 },
      { args: [-1000, -1000], expected: -2000, hidden: true },
      { args: [7, -20], expected: -13, hidden: true },
      { args: [999, 1], expected: 1000, hidden: true },
    ],
    hints: [
      'Add two binary numbers by hand. Which operator gives the sum of each column if you ignore carries?',
      'a ^ b is the sum without carries, and (a & b) << 1 is the carries. Add those two the same way, and repeat until there is no carry.',
      'In Python, mask every step with 0xFFFFFFFF so values stay 32 bits wide. At the end, if bit 31 is set the answer is negative: convert it back with ~(x ^ 0xFFFFFFFF).',
    ],
    solution: `def get_sum(a, b):
    mask = 0xFFFFFFFF
    a &= mask
    b &= mask
    while b:
        a, b = a ^ b, ((a & b) << 1) & mask
    return a if a <= 0x7FFFFFFF else ~(a ^ mask)
`,
    approach: `Binary addition splits into two parts: XOR gives each column's sum ignoring carries, and AND followed by a left shift gives the carries that move into the next column. Adding the carries back in is the same problem again, so loop until the carry is 0. In C++ or Java the carry eventually falls off the top of a 32-bit int, but Python integers never overflow, so a negative input would carry forever. Masking with 0xFFFFFFFF keeps every value as its 32-bit two's-complement pattern, and at the end a pattern with bit 31 set is turned back into a negative Python int with ~(a ^ mask).`,
    timeComplexity: 'O(1) (at most 32 carry rounds)',
    spaceComplexity: 'O(1)',
    leetcodeUrl: 'https://leetcode.com/problems/sum-of-two-integers/',
  },

  // ─────────────────────── Greedy, Sorting & Intervals ───────────────────────
  {
    id: 'sort-an-array',
    title: 'Sort an Array',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'two_pointers',
    statement: `Write \`sort_array(nums)\` that returns the integers of \`nums\` in ascending order. Duplicates and negative numbers can appear.

This exercise is about writing a sorting algorithm yourself, so the built-ins \`sorted()\` and \`list.sort()\` are off limits. Aim for O(n log n) time; quadratic sorts such as bubble sort are too slow when the list is long.`,
    examples: [
      {
        input: 'nums = [4,-1,3,-1]',
        output: '[-1,-1,3,4]',
        explanation: 'Both copies of -1 stay in the result.',
      },
      {
        input: 'nums = [9,8,7]',
        output: '[7,8,9]',
      },
    ],
    constraints: ['1 <= len(nums) <= 5 · 10^4', '-5 · 10^4 <= nums[i] <= 5 · 10^4', 'Do not use sorted() or list.sort()'],
    functionName: 'sort_array',
    starterCode: `def sort_array(nums):
    """Return nums sorted in ascending order, without built-in sorting."""
    pass
`,
    tests: [
      { args: [[3, 1, 2]], expected: [1, 2, 3] },
      { args: [[1]], expected: [1] },
      { args: [[4, -1, 3, -1]], expected: [-1, -1, 3, 4] },
      { args: [[5, 4, 3, 2, 1]], expected: [1, 2, 3, 4, 5] },
      { args: [[1, 2, 3, 4, 5]], expected: [1, 2, 3, 4, 5] },
      { args: [[7, 7, 7]], expected: [7, 7, 7] },
      { args: [[10, -1, 3, 8, -5, 0, 2]], expected: [-5, -1, 0, 2, 3, 8, 10], hidden: true },
      { args: [[2, 1]], expected: [1, 2], hidden: true },
      { args: [[0, -50000, 50000, 0, 12]], expected: [-50000, 0, 0, 12, 50000], hidden: true },
    ],
    hints: [
      'Combining two lists that are already sorted into one sorted list is easy. Can you reduce the whole problem to that?',
      'Merge sort: split the list in half, sort each half recursively, then merge the halves.',
      'To merge, keep one index into each half and repeatedly take the smaller front element; when one half runs out, append the rest of the other.',
    ],
    solution: `def sort_array(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    left = sort_array(nums[:mid])
    right = sort_array(nums[mid:])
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
    approach: `Bubble, selection and insertion sort are short to write but make O(n^2) comparisons in the worst case; insertion sort is still a good choice for tiny or nearly sorted lists. Quick sort averages O(n log n) but can fall to O(n^2) with unlucky pivots, while counting and bucket sort beat n log n only when the values come from a small or evenly spread range. Merge sort guarantees O(n log n): split the list in half, sort each half recursively, and merge the two sorted halves with two pointers, always taking the smaller front element. There are about log n levels of splitting and each level does O(n) merging work. Taking from the left half on ties also keeps the sort stable.`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n) for the merged lists',
    leetcodeUrl: 'https://leetcode.com/problems/sort-an-array/',
  },
  {
    id: 'insert-interval',
    title: 'Insert Interval',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'two_pointers',
    statement: `Your calendar \`intervals\` is a list of busy blocks \`[start, end]\`. The blocks are already sorted by start time and none of them overlap. A new booking, \`new_interval\`, comes in.

Write \`insert_interval(intervals, new_interval)\` that returns the updated calendar: still sorted by start, with no overlaps. If the new booking overlaps or touches (shares an endpoint with) any existing blocks, combine them all into one block.`,
    examples: [
      {
        input: 'intervals = [[1,2],[6,9]], new_interval = [3,4]',
        output: '[[1,2],[3,4],[6,9]]',
        explanation: 'The new booking fits in the gap, so nothing merges.',
      },
      {
        input: 'intervals = [[1,3],[4,6],[8,10]], new_interval = [2,5]',
        output: '[[1,6],[8,10]]',
        explanation: '[2,5] overlaps both [1,3] and [4,6], so all three become [1,6].',
      },
    ],
    constraints: [
      '0 <= len(intervals) <= 10^4',
      'intervals is sorted by start and contains no overlapping blocks',
      '0 <= start <= end <= 10^5 for every interval, including new_interval',
    ],
    functionName: 'insert_interval',
    starterCode: `def insert_interval(intervals, new_interval):
    """Insert new_interval into the sorted, non-overlapping intervals and merge."""
    pass
`,
    tests: [
      { args: [[[1, 2], [6, 9]], [3, 4]], expected: [[1, 2], [3, 4], [6, 9]] },
      { args: [[[1, 3], [4, 6], [8, 10]], [2, 5]], expected: [[1, 6], [8, 10]] },
      { args: [[], [2, 5]], expected: [[2, 5]] },
      { args: [[[3, 5]], [0, 1]], expected: [[0, 1], [3, 5]] },
      { args: [[[3, 5]], [7, 8]], expected: [[3, 5], [7, 8]] },
      { args: [[[1, 2], [4, 5], [7, 8]], [0, 10]], expected: [[0, 10]] },
      { args: [[[1, 4]], [4, 6]], expected: [[1, 6]], hidden: true },
      { args: [[[1, 2], [5, 6]], [2, 5]], expected: [[1, 6]], hidden: true },
      { args: [[[1, 2], [3, 9], [12, 15]], [4, 6]], expected: [[1, 2], [3, 9], [12, 15]], hidden: true },
    ],
    hints: [
      'The list is already sorted, so you never need to sort. Split the existing blocks into three groups relative to the new one.',
      'Blocks that end before the new one starts come first, unchanged. Blocks that start after the new one ends come last, unchanged.',
      'Everything in between overlaps: grow the new block to the smallest start and largest end among them, then add it once.',
    ],
    solution: `def insert_interval(intervals, new_interval):
    start, end = new_interval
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
    approach: `Because the calendar is sorted and has no overlaps, a single left-to-right pass is enough. First copy every block that ends strictly before the new booking starts; those cannot touch it. Next, every block that starts no later than the new booking's end overlaps or touches it, so absorb each one by taking the smaller start and the larger end. Add the grown booking, then copy the remaining blocks, which all start after it ends.`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the output',
    leetcodeUrl: 'https://leetcode.com/problems/insert-interval/',
  },
  {
    id: 'meeting-rooms-ii',
    title: 'Meeting Rooms II',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'two_pointers',
    statement: `An office has a list of meetings for the day, each given as \`[start, end]\`, in no particular order. A room can host only one meeting at a time. A meeting that ends at time \`t\` frees its room in time for another meeting that starts at \`t\`.

Write \`min_meeting_rooms(intervals)\` that returns the smallest number of rooms that lets every meeting happen at its scheduled time. With no meetings, the answer is 0.`,
    examples: [
      {
        input: 'intervals = [[9,12],[10,11],[11,13]]',
        output: '2',
        explanation: '[9,12] overlaps both others. [10,11] ends at 11 when [11,13] starts, so those two can share the second room.',
      },
      {
        input: 'intervals = [[1,5],[5,8],[8,9]]',
        output: '1',
        explanation: 'Each meeting starts exactly when the previous one ends, so one room is enough.',
      },
    ],
    constraints: ['0 <= len(intervals) <= 10^4', '0 <= start < end <= 10^6'],
    functionName: 'min_meeting_rooms',
    starterCode: `def min_meeting_rooms(intervals):
    """Return the minimum number of rooms needed to hold all meetings."""
    pass
`,
    tests: [
      { args: [[[9, 12], [10, 11], [11, 13]]], expected: 2 },
      { args: [[[1, 5], [5, 8], [8, 9]]], expected: 1 },
      { args: [[]], expected: 0 },
      { args: [[[1, 5]]], expected: 1 },
      { args: [[[0, 10], [1, 9], [2, 8]]], expected: 3 },
      { args: [[[1, 3], [2, 4], [3, 5], [4, 6]]], expected: 2 },
      { args: [[[5, 6], [1, 10], [2, 3], [2, 7]]], expected: 3, hidden: true },
      { args: [[[1, 2], [1, 2], [1, 2]]], expected: 3, hidden: true },
      { args: [[[7, 9], [0, 2], [3, 5], [1, 4]]], expected: 2, hidden: true },
    ],
    hints: [
      'The answer is the largest number of meetings running at the same moment. When can that number go up?',
      'Only the start and end times matter, not which end belongs to which start. Try sorting the starts and the ends separately.',
      'Walk through the starts in order with a pointer into the sorted ends. If the earliest unused end is <= this start, a room has freed up; otherwise you need a new room.',
    ],
    solution: `def min_meeting_rooms(intervals):
    starts = sorted(s for s, _ in intervals)
    ends = sorted(e for _, e in intervals)
    rooms = 0
    j = 0
    for s in starts:
        if ends[j] <= s:
            j += 1
        else:
            rooms += 1
    return rooms
`,
    approach: `The number of rooms you need is the peak number of meetings happening at once, and that only depends on when meetings start and end, not on which end goes with which start. Sort the start times and the end times separately. Sweep through the starts in order, keeping a pointer to the earliest end that has not been used yet. If that end is at or before the current start, some meeting has finished and its room can be reused, so advance the pointer; otherwise every room is busy and you open a new one. A min-heap of end times gives the same answer and is another common way to write it.`,
    timeComplexity: 'O(n log n) for the sorts',
    spaceComplexity: 'O(n)',
    leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms-ii/',
  },
  {
    id: 'largest-number',
    title: 'Largest Number',
    difficulty: 'Medium',
    topic: 'Greedy, Sorting & Intervals',
    pattern: 'two_pointers',
    statement: `You are given a list of non-negative integers. Glue them together end to end, in whatever order you like, to form the biggest possible number.

Write \`largest_number(nums)\` that returns that number as a string, since it can be much too long for a regular integer. The result must not have leading zeros: if every value is 0, return \`"0"\`.`,
    examples: [
      {
        input: 'nums = [5,50,56]',
        output: '"56550"',
        explanation: '56 goes first. Then 5 before 50, because "550" beats "505".',
      },
      {
        input: 'nums = [0,0]',
        output: '"0"',
        explanation: 'Gluing gives "00", which is written as "0".',
      },
    ],
    constraints: ['1 <= len(nums) <= 100', '0 <= nums[i] <= 10^9'],
    functionName: 'largest_number',
    starterCode: `def largest_number(nums):
    """Return the largest number formed by concatenating nums, as a string."""
    pass
`,
    tests: [
      { args: [[5, 50, 56]], expected: '56550' },
      { args: [[0, 0]], expected: '0' },
      { args: [[1, 20]], expected: '201' },
      { args: [[0]], expected: '0' },
      { args: [[7]], expected: '7' },
      { args: [[12, 121]], expected: '12121' },
      { args: [[8, 89, 898]], expected: '898988' },
      { args: [[0, 0, 1]], expected: '100', hidden: true },
      { args: [[432, 43243]], expected: '43243432', hidden: true },
      { args: [[9, 91, 909, 0]], expected: '9919090', hidden: true },
    ],
    hints: [
      'Sorting by numeric value fails ([1, 20] should give "201"), and plain string order fails too (5 and 56). What should decide which of two numbers goes first?',
      'For two numbers a and b, only two arrangements matter: a then b, or b then a. Compare the strings a+b and b+a.',
      'Sort with that comparison (functools.cmp_to_key helps), join the strings, and turn a result that starts with "0" into "0".',
    ],
    solution: `from functools import cmp_to_key


def largest_number(nums):
    def compare(a, b):
        if a + b > b + a:
            return -1
        if a + b < b + a:
            return 1
        return 0

    digits = sorted((str(x) for x in nums), key=cmp_to_key(compare))
    result = "".join(digits)
    return "0" if result[0] == "0" else result
`,
    approach: `Turn every number into a string and decide the order pair by pair: a should come before b exactly when the string a + b is larger than b + a. This comparison is consistent (it is transitive), so sorting with it puts every pair in its best relative order, which greedily builds the largest overall string. Joining the sorted strings gives the answer. The only special case is a list of zeros, where the joined string starts with "0" and should collapse to "0".`,
    timeComplexity: 'O(n log n · k), where k is the length of the longest number',
    spaceComplexity: 'O(n · k)',
    leetcodeUrl: 'https://leetcode.com/problems/largest-number/',
  },
];

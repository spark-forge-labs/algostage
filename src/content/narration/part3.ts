import type { NarrationScript } from '../types';

export const NARRATION_PART3: Record<string, NarrationScript> = {
  'subarray-sum-equals-k': {
    analogyTitle: 'The Bank Balance Diary',
    analogyText:
      'Each number is one day’s transaction, nudging your bank balance up or down. A run of back-to-back days that adds up to exactly k means today’s balance is exactly k more than the balance on some earlier evening. So you keep a diary of every evening balance and how many times you have ended a day on it. Each day you ask the diary one question: how many times was I at today’s balance minus k?',
    labels: { nums: 'daily transactions', seen: 'balance diary', running: 'current balance', count: 'stretches found' },
    inputTest: 0,
    intro: 'The daily transactions are {nums}, and we want to count every stretch of back-to-back days that adds up to exactly {k}. Let’s open the balance diary and go day by day.',
    lines: {
      2: { phase: 'INIT', say: 'Open the diary with a single entry: a balance of 0, seen once. That stands for the moment before the first day.', code: 'seen = {=seen}' },
      3: { phase: 'INIT', say: 'Our balance starts at {=running}.', code: 'running = 0' },
      4: { phase: 'INIT', say: 'And our tally of matching stretches starts at {=count}.', code: 'count = 0' },
      5: {
        phase: 'SCAN',
        say: 'Next day’s transaction: {=num}.',
        sayIfSkipped: 'Every day has been entered in the diary.',
        phaseIfSkipped: 'RETURN',
        code: 'num = {=num}',
      },
      6: { phase: 'CALC', say: 'The balance moves from {running} to {=running}.', code: 'running = {running} + {num} = {=running}' },
      7: {
        phase: 'LOOKUP',
        say: 'Every earlier evening that closed at {running} minus {k} starts a stretch adding up to exactly {k}. The diary tells us how many, and the tally is now {=count}.',
        code: 'count += seen.get({running} - {k}, 0) → {=count}',
      },
      8: { phase: 'STORE', say: 'Write tonight’s balance of {running} in the diary, with one more tick beside it.', code: 'seen = {=seen}' },
      9: { phase: 'RETURN', say: 'The tally says {ret} stretches add up to {k}.', code: 'return {ret}' },
    },
    outro: 'Done! {result} stretches of back-to-back days add up to exactly {k}. One pass with one diary lookup per day takes O(n) time and a diary of at most n balances, instead of adding up every possible stretch.',
  },

  'longest-palindromic-substring': {
    analogyTitle: 'The Pocket Mirror',
    analogyText:
      'Lay a small mirror across a word. A palindrome is a stretch that looks the same on both sides of the mirror. We set the mirror down at every spot: right on a letter, for odd-length stretches like “aba”, and in the gap between two letters, for even-length ones like “abba”. From there we reach one letter further out on each side, again and again, as long as the two letters match.',
    labels: { s: 'word', center: 'mirror spot', left: 'left hand', right: 'right hand', best_start: 'record start', best_len: 'record length', length: 'reflection size' },
    inputTest: 1,
    intro: 'Our word is “{s}”. We’ll set the mirror on each letter and in each gap, see how wide the reflection holds, and remember the widest one. Our record starts at length 0.',
    lines: {
      5: {
        phase: 'SCAN',
        say: 'Lay the mirror down around position {center}: the left hand starts at position {=left} and the right hand at position {=right}.',
        sayIfSkipped: 'Both mirror placements around position {center} have been tried, so slide along.',
        phaseIfSkipped: 'SCAN',
        code: 'center = {center}',
      },
      7: {
        phase: 'EXPAND',
        say: 'The letters at positions {left} and {right} match, so the reflection holds. Reach one letter further out on each side.',
        code: 's[{left}] == s[{right}]',
      },
      10: {
        phase: 'HIT',
        say: 'The reflection can’t reach any further. It covers a stretch of length {length}, longer than our record of {best_len}, so it becomes the new record.',
        sayIfSkipped: 'The reflection can’t reach any further. It covers a stretch of length {length}, no longer than our record of {best_len}.',
        phaseIfSkipped: 'MISS',
        code: '{length} > {best_len}',
      },
      12: { phase: 'RETURN', say: 'Cut the record stretch out of the word: “{ret}”.', code: 's[{best_start}:{best_start} + {best_len}]' },
    },
    outro: 'The longest palindrome is “{result}”. Each mirror only keeps reaching outward while the letters match, so this is O(n²) time at worst, and it needs only O(1) extra space because we remember where the record starts and how long it is, never a copy.',
  },

  'linked-list-cycle': {
    analogyTitle: 'The Walker and the Runner',
    analogyText:
      'Two friends set off along a trail of stepping stones. The walker takes one stone per turn and the runner takes two. If the trail has an end, the runner simply reaches it first. If the trail bends back into a loop, the runner keeps circling and sooner or later lands on the very stone the walker is standing on.',
    labels: { head: 'trail', slow: 'walker', fast: 'runner' },
    inputTest: 0,
    intro: 'Our trail is {head}. Does it end, or does it loop back on itself? Let’s send out the walker and the runner.',
    lines: {
      2: { phase: 'INIT', say: 'The walker and the runner both start on the first stone.', code: 'slow = fast = head' },
      3: {
        phase: 'SCAN',
        say: 'The runner still has two stones ahead of it, so both friends take another turn.',
        sayIfSkipped: 'The runner has reached the end of the trail, so the trail can’t loop.',
        phaseIfSkipped: 'RETURN',
        code: 'fast and fast.next',
      },
      4: { phase: 'VISIT', say: 'The walker steps one stone ahead. From where it stands, the trail reads {=slow}.', code: 'slow = slow.next' },
      5: { phase: 'VISIT', say: 'The runner leaps two stones ahead. From its spot, the trail reads {=fast}.', code: 'fast = fast.next.next' },
      6: {
        phase: 'HIT',
        say: 'They’re on the same stone! The runner has lapped the walker, so the trail must loop.',
        sayIfSkipped: 'Not on the same stone yet, so they keep going.',
        phaseIfSkipped: 'MISS',
        code: 'slow is fast',
      },
      7: { phase: 'RETURN', say: 'Return {ret}: a faster runner can only catch a slower walker by going round a loop.', code: 'return True' },
      8: { phase: 'RETURN', say: 'Return {ret}: the trail has an end, so there’s no loop.', code: 'return False' },
    },
    outro: 'The answer is {result}. Inside a loop the runner gains one stone on the walker every turn, so it catches up within a lap. That’s O(n) time with just two markers, O(1) space, instead of a notebook of every stone visited.',
  },

  'middle-of-linked-list': {
    analogyTitle: 'Two Friends on a Boardwalk',
    analogyText:
      'Two friends walk down a boardwalk together. The walker moves one plank per turn while the strider moves two. Because the strider covers ground twice as fast, the moment the strider runs out of boardwalk, the walker is standing exactly halfway.',
    labels: { head: 'boardwalk', slow: 'walker', fast: 'strider' },
    inputTest: 1,
    intro: 'Our boardwalk is {head}. Let’s find the middle plank without counting the planks first.',
    lines: {
      2: { phase: 'INIT', say: 'Both friends start on the first plank.', code: 'slow = fast = head' },
      3: {
        phase: 'SCAN',
        say: 'The strider can still take two more planks, so both friends move.',
        sayIfSkipped: 'The strider has run out of planks, so the walker is standing at the middle.',
        phaseIfSkipped: 'RETURN',
        code: 'fast and fast.next',
      },
      4: { phase: 'VISIT', say: 'The walker steps one plank ahead. From there the boardwalk reads {=slow}.', code: 'slow = slow.next' },
      5: { phase: 'VISIT', say: 'The strider leaps two planks ahead. What’s left from its spot: {=fast}.', code: 'fast = fast.next.next' },
      6: { phase: 'RETURN', say: 'Return the walker’s plank, which starts the list {ret}.', code: 'return slow' },
    },
    outro: 'The middle node starts the list {result}. With an even number of planks, the walker lands on the second of the two middle planks. One pass at double speed gives O(n) time and O(1) space, with no need to count the length first.',
  },

  'lca-bst': {
    analogyTitle: 'Signposts at the Fork',
    analogyText:
      'Picture a hillside of road junctions, each with a number on its signpost. Smaller numbers always live down the left road and bigger ones down the right. Two friends live at houses p and q. Starting from the top, while both houses lie the same way you follow that road. The first junction where their roads split, or where you reach one of their houses, is the lowest spot they share.',
    labels: { root: 'hillside map', node: 'current junction', p: 'first friend', q: 'second friend' },
    inputTest: 1,
    intro: 'Our map is the {root}. One friend lives at the top of the {p}, the other at the top of the {q}. Let’s walk downhill until their roads part.',
    lines: {
      2: { phase: 'INIT', say: 'Begin at the very top junction, the one heading the {=node}.', code: 'node = root' },
      3: {
        phase: 'SCAN',
        say: 'There’s still road under our feet, so read this junction’s signpost.',
        sayIfSkipped: 'We walked off the map without the roads splitting, which only happens if a friend isn’t on it.',
        phaseIfSkipped: 'RETURN',
        code: 'node = {node}',
      },
      4: {
        phase: 'CALC',
        say: 'Both friends’ numbers are smaller than this signpost, so both houses lie down the left road.',
        sayIfSkipped: 'The friends’ numbers are not both smaller than this signpost, so the left road isn’t it.',
        phaseIfSkipped: 'CALC',
        code: 'p.val < node.val and q.val < node.val',
      },
      5: { phase: 'VISIT', say: 'Take the left road, down to the junction heading the {=node}.', code: 'node = node.left' },
      6: {
        phase: 'CALC',
        say: 'Both friends’ numbers are bigger than this signpost, so both houses lie down the right road.',
        sayIfSkipped: 'They aren’t both bigger either. Either their roads split here, or one friend lives right at this junction.',
        phaseIfSkipped: 'HIT',
        code: 'p.val > node.val and q.val > node.val',
      },
      7: { phase: 'VISIT', say: 'Take the right road, down to the junction heading the {=node}.', code: 'node = node.right' },
      9: { phase: 'RETURN', say: 'This is the lowest junction both friends share: the one heading the {ret}.', code: 'return node' },
      10: { phase: 'RETURN', say: 'No shared junction was found, so return {ret}.', code: 'return None' },
    },
    outro: 'The lowest common ancestor heads the {result}. We only ever walk one road downhill and never backtrack, so it takes O(h) time for a tree of height h, and O(1) space.',
  },

  'diameter-binary-tree': {
    analogyTitle: 'Trail Junction Radio',
    analogyText:
      'Picture a trail map that branches downhill, junction by junction. Every junction radios up to the one above it: “my longest trail downhill passes through this many junctions, counting me.” A junction that hears L from its left side and R from its right knows the longest hike that bends right here covers L + R trail segments. We keep a record board of the longest such hike.',
    labels: { root: 'trail map', node: 'junction', best: 'record board', left: 'left report', right: 'right report' },
    inputTest: 5,
    intro: 'Our trail map is the {root}. Every junction will report its longest trail downhill, and we’ll keep a record of the longest hike between any two points.',
    lines: {
      2: { phase: 'INIT', say: 'Put up the record board, starting at {=best} segments.', code: 'best = 0' },
      14: { phase: 'VISIT', say: 'Radio the top junction for its report. That sets off reports from every junction below it.', code: 'height(root)' },
      7: {
        phase: 'MISS',
        say: 'Empty spot: there’s no junction here, so it reports 0.',
        sayIfSkipped: 'We reach the junction heading the {node}. First it radios its left side for a report.',
        phaseIfSkipped: 'VISIT',
        code: 'node is None',
      },
      10: { phase: 'CALC', say: 'The left side reported {left}. Now the junction radios its right side.', code: 'left = {left}' },
      11: {
        phase: 'CALC',
        say: 'The right side reported {right}. A hike bending at this junction covers {left} + {right} segments, so the record board now reads {=best}.',
        code: 'best = max({best}, {left} + {right}) = {=best}',
      },
      12: { phase: 'RETURN', say: 'Report upward: {ret}, which is this junction plus its longer side.', code: '1 + max({left}, {right}) = {ret}' },
      15: { phase: 'RETURN', say: 'Every junction has reported. The record board reads {ret}.', code: 'return {ret}' },
    },
    outro: 'The diameter is {result}. Every junction reports exactly once, so this takes O(n) time, plus O(h) space for the chain of radio calls waiting on answers in a tree of height h.',
  },

  'implement-trie': {
    analogyTitle: 'The Lettered Folder Cabinet',
    analogyText:
      'Picture a cabinet of nested folders. Inside every folder are smaller folders, each labelled with a single letter, and spelling a word means opening folders letter by letter. When a word ends at a folder, we stick a gold star on it. Words that begin the same way share the same folders, so “cod” lives inside the path of “code”.',
    labels: { root: 'outer folder', node: 'current folder', ch: 'letter', word: 'word', prefix: 'beginning' },
    inputTest: 0,
    intro: 'We’ll replay a short script of operations on the cabinet: inserting words, searching for whole words, and checking beginnings with startsWith.',
    lines: {
      9: { phase: 'INIT', say: 'Set up an empty cabinet: one outer folder with nothing inside.', code: 'self.root = TrieNode()' },
      12: { phase: 'INIT', say: 'insert(“{word}”): start at the outer folder.', code: 'node = self.root' },
      14: {
        phase: 'LINK',
        say: 'No folder labelled “{ch}” here yet, so make one and step inside.',
        sayIfSkipped: 'A folder labelled “{ch}” is already here, so reuse it and step inside.',
        phaseIfSkipped: 'VISIT',
        code: '"{ch}" not in node.children',
      },
      17: { phase: 'STORE', say: 'Stick a gold star on this folder: “{word}” ends here.', code: 'node.is_word = True' },
      29: { phase: 'LOOKUP', say: 'search(“{word}”): follow the folders letter by letter.', code: 'self._walk("{word}")' },
      33: { phase: 'LOOKUP', say: 'startsWith(“{prefix}”): this time we only need the trail of folders to exist, gold star or not.', code: 'self._walk("{prefix}") is not None' },
      24: {
        phase: 'MISS',
        say: 'There’s no folder labelled “{ch}”, so the trail breaks off: nothing stored begins with “{text}”.',
        sayIfSkipped: 'Found the “{ch}” folder, so step inside.',
        phaseIfSkipped: 'VISIT',
        code: 'node is None',
      },
      26: { phase: 'HIT', say: 'Every letter of “{text}” had a folder, so the trail exists all the way.', code: 'return node' },
      30: { phase: 'RETURN', say: 'search answers {ret}. The trail has to exist and its last folder has to carry a gold star.', code: 'return {ret}' },
    },
    outro: 'That’s the whole script. A search only says yes when the trail ends on a gold star, while startsWith is happy with any trail that exists. Each operation opens one folder per letter, so it takes O(L) time for a word of length L, and the cabinet uses space for the total letters stored, with shared beginnings stored once.',
  },

  'word-search-ii': {
    analogyTitle: 'The Word Hunter’s Branching Checklist',
    analogyText:
      'All the words are merged into one branching checklist, a trie: words that begin the same way share a branch, and an end tag marks where a whole word finishes. We trace paths across the letter grid while following the matching branch, chalking each cell we stand on so a path never reuses it. When an end tag appears, we call out the word. When a branch has nothing left to find, we snip it off so nobody wastes time there again.',
    labels: { board: 'letter grid', words: 'word list', root: 'branching checklist', node: 'current branch', found: 'words found' },
    inputTest: 2,
    intro: 'The grid is {board} and the word list is {words}. First we build the checklist, then we hunt from every cell.',
    lines: {
      3: { phase: 'INIT', say: 'Start an empty branching checklist.', code: 'root = {}' },
      8: { phase: 'STORE', say: 'Add “{word}” to the checklist letter by letter, and hang an end tag on its last letter.', code: 'node["$"] = "{word}"' },
      11: { phase: 'INIT', say: 'The checklist is ready, and our found list starts empty. The grid is {rows} by {cols}.', code: 'found = []' },
      30: { phase: 'SCAN', say: 'The letter at row {r}, column {c} begins some word on the checklist, so start a hunt from here.', code: 'dfs({r}, {c}, root)' },
      15: { phase: 'VISIT', say: 'Step onto row {r}, column {c}: the letter “{ch}”. The checklist has a branch for it, so follow that branch.', code: 'node = parent["{ch}"]' },
      18: { phase: 'HIT', say: 'An end tag! This path spells “{word}”. Add it to the found list, which is now {=found}. The tag has been taken off, so it can’t be reported twice.', code: 'found.append("{word}")' },
      25: { phase: 'SHRINK', say: 'Back out of “{ch}”. Nothing is left to find past this branch, so snip it off and later hunts skip it.', code: 'del parent["{ch}"]' },
      31: { phase: 'RETURN', say: 'Every starting cell has been tried. The words found: {ret}.', code: 'return found' },
    },
    outro: 'We found {result}. One shared checklist lets a single walk across the grid search for every word at once, and snipping finished branches keeps later hunts short. Time grows with the number of cells times the paths tried from each (at most 4 × 3^(L−1) for words of length L), and space with the total letters in the word list.',
  },

  'min-stack': {
    analogyTitle: 'Plates with Sticky Notes',
    analogyText:
      'Picture a pile of numbered plates. Whenever we set a plate on top, we stick a note on it showing the smallest number at or below that plate. The note is easy to write: it’s the smaller of the new plate’s number and the note on the plate underneath. To find the minimum we never dig through the pile, we just read the note on the top plate.',
    labels: { items: 'plate pile', val: 'new plate', low: 'sticky note' },
    inputTest: 2,
    intro: 'We’ll replay a short script of operations: pushes, a peek at the top, a pop, and minimum checks, watching each plate’s sticky note.',
    lines: {
      3: { phase: 'INIT', say: 'Start with an empty pile of plates.', code: 'self.items = {=self.items}' },
      6: { phase: 'CALC', say: 'push({val}): this plate’s sticky note records the smallest number at or below it, which is {=low}.', code: 'low = {=low}' },
      7: { phase: 'PUSH', say: 'Set plate {val}, with note {low}, on top. The pile is now {=self.items}.', code: 'self.items.append(({val}, {low}))' },
      10: { phase: 'POP', say: 'pop(): lift the top plate off. The pile is now {=self.items}.', code: 'self.items.pop()' },
      13: { phase: 'RETURN', say: 'top(): the plate on top is {ret}.', code: 'self.items[-1][0] = {ret}' },
      16: { phase: 'LOOKUP', say: 'getMin(): read the sticky note on the top plate, which says {ret}. No digging through the pile.', code: 'self.items[-1][1] = {ret}' },
    },
    outro: 'That’s the whole script, and the pile finishes as {self.items}. Every plate carries its own minimum, so push, pop, top and getMin each take O(1) time, at the cost of O(n) space for the notes.',
  },

  'queue-using-stacks': {
    analogyTitle: 'The Inbox and Outbox Trays',
    analogyText:
      'A clerk has two trays. New paperwork is always dropped on top of the inbox tray, so the newest sheet sits on top there. When it’s time to serve the oldest request and the outbox tray is empty, the clerk flips the whole inbox pile over onto the outbox, which puts the oldest sheet on top. The clerk only flips when the outbox runs dry.',
    labels: { inbox: 'inbox tray', outbox: 'outbox tray', x: 'new sheet' },
    inputTest: 1,
    intro: 'We’ll replay a short script of operations: pushes, pops, a peek and an empty check, watching sheets move between the two trays.',
    lines: {
      3: { phase: 'INIT', say: 'Set out an empty inbox tray. New sheets go on top, which is the right-hand end of the list.', code: 'self.inbox = []' },
      4: { phase: 'INIT', say: 'And an empty outbox tray, where the oldest sheet will wait on top, also at the right-hand end.', code: 'self.outbox = []' },
      7: { phase: 'PUSH', say: 'push({x}): drop {x} on top of the inbox. The inbox is now {=self.inbox}.', code: 'self.inbox.append({x})' },
      15: { phase: 'POP', say: 'pop(): serve the sheet that has waited longest. First make sure the outbox is stocked.', code: 'self._refill()' },
      19: { phase: 'LOOKUP', say: 'peek(): check which sheet is next without serving it. First make sure the outbox is stocked.', code: 'self._refill()' },
      10: {
        phase: 'MISS',
        say: 'The outbox is empty, so flip the inbox pile over into it.',
        sayIfSkipped: 'The outbox still holds {self.outbox}, so the oldest sheet is already on top. No flipping needed.',
        phaseIfSkipped: 'HIT',
        code: 'not self.outbox',
      },
      12: { phase: 'PUSH', say: 'Move the top sheet of the inbox onto the outbox. Inbox: {=self.inbox}, outbox: {=self.outbox}.', code: 'self.outbox.append(self.inbox.pop())' },
      16: { phase: 'POP', say: 'Take {ret} off the top of the outbox: it has waited the longest.', code: 'return {ret}' },
      20: { phase: 'RETURN', say: 'The top of the outbox is {ret}, the next sheet to be served. It stays where it is.', code: 'return {ret}' },
      23: { phase: 'RETURN', say: 'empty() answers {ret}. The queue is only empty when both trays are bare.', code: 'return {ret}' },
    },
    outro: 'That’s the whole script, with both trays bare again: inbox {self.inbox}, outbox {self.outbox}. Each sheet is flipped from inbox to outbox at most once, so every operation is O(1) on average, and the two trays use O(n) space.',
  },
};

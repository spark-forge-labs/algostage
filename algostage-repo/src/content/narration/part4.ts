import type { NarrationScript } from '../types';

export const NARRATION_PART4: Record<string, NarrationScript> = {
  'clone-graph': {
    analogyTitle: 'The Twin Village',
    analogyText:
      'Imagine a village where every resident has a list of friends, and you must build an identical twin village. You walk through the village with a Twin Registry that pairs each original resident with their twin, so nobody is ever copied twice. A visiting line holds residents whose friendships still need copying, and for each friendship you link the matching twins together.',
    labels: { copies: 'twin registry', queue: 'visiting line', cur: 'resident being visited', nb: 'friend' },
    inputTest: 4,
    intro: 'Starting from {node}, let’s build the twin village one friendship at a time.',
    lines: {
      5: {
        phase: 'RETURN',
        say: 'There is no resident at all, so there is nothing to copy.',
        sayIfSkipped: 'We have a real starting resident, {node}, so there is a village to copy.',
        phaseIfSkipped: 'INIT',
      },
      6: { phase: 'RETURN', say: 'Return nothing.' },
      7: { phase: 'INIT', say: 'Build a twin for {node} and write the pair in the Twin Registry.', code: 'copies = {{node}: twin}' },
      8: { phase: 'PUSH', say: 'Put {node} in the visiting line, because their friendships still need copying.', code: 'queue = {=queue}' },
      10: { phase: 'VISIT', say: 'Call the next resident from the line: {=cur}. Time to copy their friendships.', code: 'cur = queue.popleft()' },
      11: {
        phase: 'SCAN',
        say: '{cur} is friends with {=nb}.',
        sayIfSkipped: 'Every friendship of {cur} has been copied.',
        phaseIfSkipped: 'VISIT',
      },
      12: {
        phase: 'MISS',
        say: 'Check the registry for {nb}… no twin yet.',
        sayIfSkipped: 'Check the registry for {nb}… a twin already exists, so no new copy is needed.',
        phaseIfSkipped: 'HIT',
        code: '{nb} in copies',
      },
      13: { phase: 'STORE', say: 'Build a twin for {nb} and record the pair in the registry.', code: 'copies[{nb}] = twin' },
      14: { phase: 'PUSH', say: 'Send {nb} to the back of the visiting line so their friendships get copied later.', code: 'queue = {=queue}' },
      15: { phase: 'LINK', say: 'Link the twins: {cur}’s twin now lists {nb}’s twin as a friend.', code: 'copies[{cur}].neighbors.append(copies[{nb}])' },
      16: { phase: 'RETURN', say: 'The visiting line is empty and every friendship is copied. Hand back the twin of {node}.' },
    },
    outro: 'Done! We return {result}, the doorway into a brand-new village with exactly the same friendships. Each resident and each friendship is handled once, so the time is O(V + E), and the registry and line take O(V) extra space.',
  },

  'pacific-atlantic': {
    analogyTitle: 'Climbing Up from the Shore',
    analogyText:
      'Rain runs downhill, so following every raindrop from every cell would be slow. Instead we stand on the shore and walk backwards, uphill: from each shoreline cell, the sea can climb into any neighbour that is at least as high, because rain there would run down to us. We do one climb from the Pacific shore and one from the Atlantic shore; cells reached by both climbs drain into both oceans.',
    labels: { heights: 'island map', seen: 'cells this ocean reaches', stack: 'cells waiting to climb from', pacific: 'Pacific reach', atlantic: 'Atlantic reach' },
    inputTest: 0,
    intro: 'Our island’s heights are {heights}. The Pacific touches the top and left edges, the Atlantic the bottom and right. Let’s find every cell that can drain into both.',
    lines: {
      2: { phase: 'INIT', say: 'The island is {=rows} rows by {=cols} columns.', code: 'rows, cols = {=rows}, {=cols}' },
      5: {
        phase: 'INIT',
        say: 'A climb begins from one ocean’s shoreline (first the Pacific, then the Atlantic). Every shore cell counts as reached straight away, since rain there falls right into the sea.',
        code: 'seen = set(starts)',
      },
      6: { phase: 'PUSH', say: 'Every shore cell goes on the pile of cells to climb from.', code: 'stack = list(starts)' },
      8: { phase: 'POP', say: 'Take a cell off the pile: row {=r}, column {=c}. Look at its four neighbours.', code: 'r, c = {=r}, {=c}' },
      12: {
        phase: 'EXPAND',
        say: 'Row {x}, column {y} is inside the map, not yet reached, and at least as high as row {r}, column {c}. Rain there could run down to this ocean, so mark it reached.',
        code: 'seen.add(({x}, {y}))',
      },
      14: { phase: 'RETURN', say: 'No cells are left to climb from, so this ocean’s climb is finished.' },
    },
    outro: 'The cells reached by both climbs are {result}: rain there can flow to both oceans. Each climb visits every cell at most once, so the time and space are O(rows × cols).',
  },

  'network-delay-time': {
    analogyTitle: 'The Signal Relay',
    analogyText:
      'A signal leaves one tower and travels along one-way cables, each taking a set amount of time. We keep an Earliest-First Board of “tower X could hear it at time T” notes, and always handle the earliest note next. The first note we take for a tower is its true arrival time, so we write it in the Arrival Logbook and ignore any slower notes for that tower later.',
    labels: { graph: 'cable map', heap: 'earliest-first board', arrival: 'arrival logbook', node: 'tower', t: 'time' },
    inputTest: 0,
    intro: 'There are {n} towers and the signal starts at tower {k}. The cables are {times}, each written as from, to, travel time. Let’s see how long until every tower hears it.',
    lines: {
      8: { phase: 'STORE', say: 'Add a cable to the map: tower {u} to tower {v} takes {w}.', code: 'graph[{u}].append(({v}, {w}))' },
      10: { phase: 'INIT', say: 'Open an empty Arrival Logbook.', code: 'arrival = {}' },
      11: { phase: 'PUSH', say: 'Pin the first note on the board: tower {k} hears it at time 0.', code: 'heap = {=heap}' },
      13: { phase: 'POP', say: 'Take the earliest note off the board: tower {=node} at time {=t}.', code: 't, node = {=t}, {=node}' },
      14: {
        phase: 'HIT',
        say: 'Tower {node} is already in the logbook with an earlier time, so this slower note is thrown away.',
        sayIfSkipped: 'Tower {node} isn’t in the logbook yet, so {t} is the fastest the signal can reach it.',
        phaseIfSkipped: 'MISS',
        code: '{node} in arrival',
      },
      16: { phase: 'STORE', say: 'Write it down: tower {node} hears the signal at time {t}.', code: 'arrival = {=arrival}' },
      17: {
        phase: 'SCAN',
        say: 'Follow a cable from tower {node} to tower {=nxt}, which takes {=w}.',
        sayIfSkipped: 'No more cables leave tower {node}.',
        phaseIfSkipped: 'SCAN',
      },
      19: { phase: 'PUSH', say: 'Tower {nxt} isn’t settled yet, so pin a note: it could hear the signal at {t} plus {w}.', code: 'heap = {=heap}' },
      21: { phase: 'RETURN', say: 'Did all {n} towers hear it? If so, the answer is the slowest arrival time; if not, it’s -1. The answer is {ret}.' },
    },
    outro: 'Every tower has heard the signal after {result}. Always taking the earliest note means each tower is settled once, so the time is O(E log E) for the board and the space is O(V + E).',
  },

  'redundant-connection': {
    analogyTitle: 'Team Captains',
    analogyText:
      'Everyone starts as captain of their own one-person team. Each cable joins two people, and before plugging it in we ask both of them “who is your team’s captain?” by following a reports-to chart upward. Different captains means the cable merges two teams; the same captain means the two are already connected, so the cable only closes a loop and is the extra one.',
    labels: { parent: 'reports-to chart', ra: 'captain of a', rb: 'captain of b', x: 'person being traced' },
    inputTest: 0,
    intro: 'The cables are {edges}. Exactly one of them closes a loop. Let’s plug them in one by one and catch it.',
    lines: {
      2: { phase: 'INIT', say: 'Make the reports-to chart. Everyone reports to themselves, so everyone is their own captain (slot 0 is unused).', code: 'parent = {=parent}' },
      5: {
        phase: 'LOOKUP',
        say: '{x} reports to someone else, so keep climbing the chart.',
        sayIfSkipped: '{x} reports to nobody else, so {x} is the captain.',
        phaseIfSkipped: 'HIT',
        code: 'parent[{x}] != {x}',
      },
      6: { phase: 'LINK', say: 'Shortcut: let {x} report straight to their boss’s boss, so future climbs are shorter.', code: 'parent = {=parent}' },
      7: { phase: 'LOOKUP', say: 'Step up the chart to {=x}.' },
      10: {
        phase: 'SCAN',
        say: 'Next cable: it joins {=a} and {=b}.',
        sayIfSkipped: 'Every cable merged two separate teams, so none is extra.',
        phaseIfSkipped: 'RETURN',
      },
      11: { phase: 'LOOKUP', say: 'Ask who captains {a}’s team, then who captains {b}’s team.' },
      12: {
        phase: 'HIT',
        say: 'Both have the same captain, {ra}! {a} and {b} are already connected, so this cable closes a loop.',
        sayIfSkipped: '{a}’s captain is {ra} and {b}’s captain is {rb}: two different teams.',
        phaseIfSkipped: 'MISS',
        code: '{ra} == {rb}',
      },
      13: { phase: 'RETURN', say: 'Return the extra cable, {ret}.' },
      14: { phase: 'LINK', say: 'Merge the teams: captain {ra} now reports to captain {rb}.', code: 'parent = {=parent}' },
    },
    outro: 'The extra cable is {result}. With the shortcut trick, each captain lookup is almost instant, so the whole scan is close to O(n) time with O(n) space for the chart.',
  },

  'word-ladder': {
    analogyTitle: 'Stepping Stones Across the Pond',
    analogyText:
      'Each dictionary word is a stepping stone, and you may hop between two stones whose words differ by exactly one letter. We spread out ripple by ripple: first every stone one hop away, then every stone two hops away, and so on. Because we go ripple by ripple, the first time we land on the target is the shortest route. Stones are crossed off as soon as they are reached so nobody steps on them twice.',
    labels: { unused: 'stones not yet stepped on', queue: 'hop queue', word: 'current stone', steps: 'words in the ladder so far', nxt: 'candidate word' },
    inputTest: 0,
    intro: 'We start on {begin_word} and want to reach {end_word}, using only the words {word_list}. Let’s ripple outward one letter change at a time.',
    lines: {
      5: { phase: 'INIT', say: 'Pour the word list into a pile of unused stepping stones.', code: 'unused = {=unused}' },
      6: {
        phase: 'RETURN',
        say: '{end_word} isn’t in the word list, so no ladder can ever reach it.',
        sayIfSkipped: '{end_word} is in the word list, so a ladder might exist.',
        phaseIfSkipped: 'LOOKUP',
      },
      7: { phase: 'RETURN', say: 'Return 0.' },
      9: { phase: 'PUSH', say: 'Start the hop queue with {begin_word}, a ladder that is 1 word long.', code: 'queue = {=queue}' },
      11: { phase: 'POP', say: 'Take {=word} off the queue. The ladder to it is {=steps} words long.', code: 'word, steps = {=word}, {=steps}' },
      12: {
        phase: 'SCAN',
        say: 'Try every letter from a to z in position {=i} of {word}.',
        sayIfSkipped: 'Every position of {word} has been tried.',
        phaseIfSkipped: 'SCAN',
      },
      17: {
        phase: 'HIT',
        say: '{nxt} is an unused stone, and it’s the target!',
        sayIfSkipped: '{nxt} is an unused stone, but not the target yet.',
        phaseIfSkipped: 'LOOKUP',
        code: '{nxt} == {end_word}',
      },
      18: { phase: 'RETURN', say: 'The ladder from {begin_word} to {end_word} is {ret} words long.' },
      19: { phase: 'STORE', say: 'Cross {nxt} off the pile so it is never stepped on again.', code: 'unused.remove("{nxt}")' },
      20: { phase: 'PUSH', say: 'Queue {nxt} with a ladder one word longer than {word}’s.', code: 'queue = {=queue}' },
      21: { phase: 'RETURN', say: 'The queue ran dry without reaching {end_word}, so there is no ladder. Return 0.' },
    },
    outro: 'The shortest ladder is {result} words long. Each word is queued at most once and we try 26 letters per position, so the time is O(N × L × 26) for N words of length L, with O(N) space.',
  },

  'merge-k-sorted-lists': {
    analogyTitle: 'The Front-Runner Tray',
    analogyText:
      'Picture several sorted stacks of numbered cards. Rather than comparing every stack each time, we keep a small tray holding just the top card of each stack, arranged so the smallest is always within reach. We take the smallest card, add it to our merged line, and slide the next card from that same stack onto the tray.',
    labels: { heap: 'front-runner tray', tail: 'end of merged line', dummy: 'placeholder head', node: 'card just taken', i: 'which stack' },
    inputTest: 0,
    intro: 'We have the sorted lists {lists}. Let’s weave them into one sorted list, always taking the smallest front card.',
    lines: {
      6: { phase: 'INIT', say: 'Put the front card of every non-empty list on the tray, arranged so the smallest is on top.', code: 'heapq.heapify(heap)' },
      7: { phase: 'INIT', say: 'Make a placeholder head to hang the merged line on. The tail marker starts there.', code: 'dummy = tail = ListNode()' },
      9: { phase: 'POP', say: 'Take the smallest card off the tray: {=_}, from list {=i}.', code: 'val, i = {=_}, {=i}' },
      10: { phase: 'LINK', say: 'Hook {_} onto the end of the merged line, and the tail marker moves onto it.', code: 'tail.next = node' },
      12: {
        phase: 'PUSH',
        say: 'List {i} has more cards after {_}, so its next card takes the empty spot on the tray.',
        sayIfSkipped: 'List {i} is used up, so nothing replaces {_} on the tray.',
        phaseIfSkipped: 'SCAN',
      },
      14: { phase: 'RETURN', say: 'The tray is empty. Skip the placeholder and return the merged line: {ret}.' },
    },
    outro: 'The merged list is {result}. The tray never holds more than k cards, so each of the N cards costs O(log k), giving O(N log k) time and O(k) extra space.',
  },

  'find-median-data-stream': {
    analogyTitle: 'Two Piles on a Seesaw',
    analogyText:
      'We keep the numbers in two piles balanced like a seesaw. The small-half pile keeps its biggest number on top, and the big-half pile keeps its smallest number on top, so the two tops sit right at the middle. The small pile may hold one extra number. Then the median is either the small pile’s top, or the average of the two tops.',
    labels: { low: 'small-half pile (biggest on top)', high: 'big-half pile (smallest on top)', num: 'new number' },
    inputTest: 0,
    intro: 'Numbers will arrive one at a time, and after each one we’ll be asked for the median. Let’s keep the seesaw balanced as they come.',
    lines: {
      6: {
        phase: 'INIT',
        say: 'Set up the small-half pile. Python’s heap always keeps the smallest on top, so we store these numbers as negatives to keep the biggest on top.',
        code: 'self.low = []',
      },
      7: { phase: 'INIT', say: 'Set up the big-half pile, with its smallest number on top.', code: 'self.high = []' },
      10: { phase: 'PUSH', say: '{num} arrives. Drop it on the small-half pile first.', code: 'low = {=self.low} (stored as negatives)' },
      12: {
        phase: 'SPLIT',
        say: 'Pass the small pile’s biggest number over to the big pile, so everything in the small pile stays at or below everything in the big pile.',
        code: 'low = {=self.low}, high = {=self.high}',
      },
      13: {
        phase: 'CALC',
        say: 'Now the big pile holds more numbers than the small pile, which tips the seesaw the wrong way.',
        sayIfSkipped: 'The piles are the same size, so the seesaw is balanced.',
        phaseIfSkipped: 'CALC',
      },
      14: {
        phase: 'POP',
        say: 'Send the big pile’s smallest number back to the small pile, so the small pile holds the extra one.',
        code: 'low = {=self.low}, high = {=self.high}',
      },
      17: {
        phase: 'LOOKUP',
        say: 'The small pile holds one extra number, so we have an odd count and its top is the exact middle.',
        sayIfSkipped: 'Both piles are the same size, so we have an even count and the middle falls between the two tops.',
        phaseIfSkipped: 'LOOKUP',
      },
      18: { phase: 'RETURN', say: 'The median is the small pile’s top: {ret}.' },
      19: { phase: 'RETURN', say: 'Average the two tops: the median is {ret}.' },
    },
    outro: 'Call by call, the answers are {result} (None marks calls that return nothing). Each new number costs a few heap moves, O(log n), and each median is read straight off the tops in O(1), using O(n) space.',
  },

  'task-scheduler': {
    analogyTitle: 'The Cool-Down Timetable',
    analogyText:
      'You have a list of chores, and after doing a chore you must wait n time slots before doing that same chore again. The chore you have the most of decides the shape of the timetable: do it, leave n slots, do it again, and so on. Other chores slip into those gaps; any gaps they can’t fill become idle time.',
    labels: { counts: 'tally of each chore', top: 'busiest chore’s count', tied: 'chores tied for busiest', framed: 'skeleton length' },
    inputTest: 0,
    intro: 'Our chores are {tasks}, and the same chore needs a cool-down of {n} slots. Let’s work out the shortest timetable without building it slot by slot.',
    lines: {
      5: { phase: 'INIT', say: 'Tally how many times each chore appears.', code: 'counts = {=counts}' },
      6: { phase: 'CALC', say: 'The busiest chore appears {=top} times. It sets the skeleton of the timetable.', code: 'top = {=top}' },
      7: {
        phase: 'SCAN',
        say: 'Now count how many chores are tied for busiest, each appearing {top} times.',
        sayIfSkipped: 'A finger slides along the tally, ticking any chore whose count is {top}.',
        phaseIfSkipped: 'SCAN',
      },
      8: {
        phase: 'CALC',
        say: 'Build the skeleton: {top} minus 1 full rounds, each {n} plus 1 slots wide, then a final round holding just the {tied} tied chores. That comes to {=framed} slots.',
        code: 'framed = ({top} - 1) * ({n} + 1) + {tied} = {=framed}',
      },
      9: {
        phase: 'RETURN',
        say: 'If there are more chores than skeleton slots, the gaps can all be filled and no idling is needed, so the answer is the larger of the two: {ret}.',
        code: 'max({framed}, len(tasks)) = {ret}',
      },
    },
    outro: 'The shortest timetable takes {result} slots. We only tallied the chores once and did a little arithmetic, so it’s O(n) time and O(1) extra space, since there are at most 26 kinds of chore.',
  },

  'search-2d-matrix': {
    analogyTitle: 'The Hotel Hallway',
    analogyText:
      'Think of the matrix as a hotel: each row is a floor, and the room numbers keep rising floor after floor. If you lay the floors end to end, you get one long sorted hallway, so you can binary search it. To visit spot number m in the hallway, divide by the rooms per floor: the quotient is the floor and the remainder is the room.',
    labels: { lo: 'left end of the search', hi: 'right end of the search', mid: 'middle spot', value: 'value found there' },
    inputTest: 1,
    intro: 'We’re looking for {target} in a hotel of sorted floors. Let’s binary search the hallway, halving it each time.',
    lines: {
      2: { phase: 'INIT', say: 'The hotel has {=rows} floors with {=cols} rooms each.', code: 'rows, cols = {=rows}, {=cols}' },
      3: { phase: 'INIT', say: 'Lay the floors end to end into one hallway, spots {=lo} to {=hi}.', code: 'lo, hi = {=lo}, {=hi}' },
      4: {
        phase: 'SCAN',
        say: 'Spots {lo} to {hi} could still hold {target}.',
        sayIfSkipped: 'The search window is empty, so {target} isn’t anywhere in the hotel.',
        phaseIfSkipped: 'MISS',
      },
      5: { phase: 'CALC', say: 'Jump to the middle spot, {=mid}.', code: 'mid = ({lo} + {hi}) // 2 = {=mid}' },
      6: {
        phase: 'LOOKUP',
        say: 'Turn spot {mid} into a floor and a room by dividing by {cols}, and read the value there: {=value}.',
        code: 'matrix[{mid} // {cols}][{mid} % {cols}] = {=value}',
      },
      7: {
        phase: 'HIT',
        say: '{value} is exactly {target}. Found it!',
        sayIfSkipped: '{value} isn’t {target}.',
        phaseIfSkipped: 'MISS',
        code: '{value} == {target}',
      },
      8: { phase: 'RETURN', say: 'Return true.' },
      9: {
        phase: 'SHRINK',
        say: '{value} is smaller than {target}, so spot {mid} and everything before it is too small.',
        sayIfSkipped: '{value} is bigger than {target}, so spot {mid} and everything after it is too big.',
        phaseIfSkipped: 'SHRINK',
      },
      10: { phase: 'SHRINK', say: 'Move the left end past it, to spot {=lo}.', code: 'lo = {=lo}' },
      12: { phase: 'SHRINK', say: 'Move the right end before it, to spot {=hi}.', code: 'hi = {=hi}' },
      13: { phase: 'RETURN', say: 'Return false.' },
    },
    outro: 'The answer is {result}. Each look halves the hallway, so it takes O(log(m × n)) time and only a few variables of extra space.',
  },

  'first-last-position': {
    analogyTitle: 'Finding the Run on the Shelf',
    analogyText:
      'Picture a shelf of numbered jars in order. To find where a run of one number sits, we ask the same question twice: “where is the first jar that is at least this value?” Asked for the target, it finds the first copy. Asked for the target plus one, it finds where the bigger jars begin, and the last copy sits one spot before that.',
    labels: { lo: 'left end of the search', hi: 'right end of the search', mid: 'middle jar', first: 'first copy' },
    inputTest: 0,
    intro: 'The shelf holds {nums}, and we want the first and last spots holding {target}. Two halving searches will do it.',
    lines: {
      4: { phase: 'INIT', say: 'Search for the first jar that is at least {x}. The window runs from spot {=lo} up to (not including) {=hi}.', code: 'lo, hi = {=lo}, {=hi}' },
      5: {
        phase: 'SCAN',
        say: 'Spots {lo} to {hi} are still in play.',
        sayIfSkipped: 'The window has closed in on spot {lo}.',
        phaseIfSkipped: 'HIT',
      },
      6: { phase: 'CALC', say: 'Check the middle jar, at spot {=mid}.', code: 'mid = {=mid}' },
      7: {
        phase: 'SHRINK',
        say: 'The jar at spot {mid} is below {x}, so the answer lies further right.',
        sayIfSkipped: 'The jar at spot {mid} is at least {x}, so the answer is spot {mid} or further left.',
        phaseIfSkipped: 'SHRINK',
        code: 'nums[{mid}] < {x}',
      },
      8: { phase: 'SHRINK', say: 'Move the left end to spot {=lo}.', code: 'lo = {=lo}' },
      10: { phase: 'SHRINK', say: 'Move the right end to spot {=hi}.', code: 'hi = {=hi}' },
      11: { phase: 'RETURN', say: 'The first jar that is at least {x} is at spot {ret}.' },
      13: { phase: 'SCAN', say: 'First search: where does the first {target} sit?' },
      14: {
        phase: 'MISS',
        say: 'Spot {first} doesn’t hold {target}, so {target} isn’t on the shelf at all.',
        sayIfSkipped: 'Spot {first} does hold {target}, so that’s the first copy.',
        phaseIfSkipped: 'HIT',
      },
      15: { phase: 'RETURN', say: 'Return [-1, -1].' },
      16: { phase: 'SCAN', say: 'Second search: find where jars bigger than {target} begin by searching for {target} plus 1. The last {target} sits one spot before that.' },
    },
    outro: 'The run of {target} spans {result}. Two binary searches take O(log n) time and O(1) extra space.',
  },

  'number-of-1-bits': {
    analogyTitle: 'Switching Off the Lights',
    analogyText:
      'Picture a number as a row of light switches in binary: 13 is 1101, so three lights are on. Subtracting 1 turns off the rightmost lit switch and lights up the dark ones to its right; combining that with the original using AND keeps only switches lit in both, which wipes out exactly that rightmost light. We repeat until the row is dark and count the wipes.',
    labels: { n: 'row of switches', count: 'lights switched off' },
    inputTest: 0,
    intro: 'We have {n}. Let’s count its lit switches, its 1 bits, by switching them off one at a time.',
    lines: {
      2: { phase: 'INIT', say: 'Start the counter at 0.', code: 'count = 0' },
      3: {
        phase: 'SCAN',
        say: '{n} isn’t 0, so at least one light is still on.',
        sayIfSkipped: 'The number is 0 now: every light is off.',
        phaseIfSkipped: 'RETURN',
      },
      4: {
        phase: 'CALC',
        say: 'Switch off the rightmost light: combining {n} with one less than itself using AND leaves {=n}.',
        code: 'n = {n} & ({n} - 1) = {=n}',
      },
      5: { phase: 'STORE', say: 'One more light found. The counter is now {=count}.', code: 'count = {=count}' },
      6: { phase: 'RETURN', say: 'Return {ret}, the number of 1 bits.' },
    },
    outro: 'There are {result} 1 bits. The loop runs once per lit switch, not once per position, so it takes at most 32 rounds with O(1) extra space.',
  },

  'counting-bits': {
    analogyTitle: 'Hand-Me-Down Counts',
    analogyText:
      'Every number’s binary form is its half (rounded down) with one extra bit tacked on the end, and that bit is 1 exactly when the number is odd. So a number can borrow its count from its half, which we have already worked out, and add 1 if it is odd. For example, 6 is 110 and its half 3 is 11: same two lit bits.',
    labels: { ans: 'count table', i: 'current number' },
    inputTest: 3,
    intro: 'We need the number of 1 bits for every number from 0 to {n}. Each answer will be borrowed from a smaller number already in the table.',
    lines: {
      2: { phase: 'INIT', say: 'Make a table with one slot per number from 0 to {n}, all starting at 0. Zero has no lit bits, so its slot is already right.', code: 'ans = {=ans}' },
      3: {
        phase: 'SCAN',
        say: 'Next up: {=i}.',
        sayIfSkipped: 'Every number up to {n} has its count.',
        phaseIfSkipped: 'RETURN',
      },
      4: {
        phase: 'CALC',
        say: 'Borrow the count of {i}’s half from the table, and add 1 if {i} is odd. The table is now {=ans}.',
        code: 'ans[{i}] = ans[{i} >> 1] + ({i} & 1)',
      },
      5: { phase: 'RETURN', say: 'Return the finished table, {ret}.' },
    },
    outro: 'The table is {result}. Each entry costs one lookup and one addition, so it’s O(n) time, and the only space is the answer itself.',
  },

  'reverse-bits': {
    analogyTitle: 'Restringing the Beads',
    analogyText:
      'Think of the 32 bits as beads on a string. We slide beads off the right end of the old string one at a time and thread each onto the right end of a new string, nudging the new string left to make room. The first bead we take ends up at the far left, so after 32 moves the order is mirrored.',
    labels: { n: 'old string of beads', result: 'new string of beads' },
    inputTest: 2,
    intro: 'Let’s mirror all 32 bits of {n}, moving one bead at a time from the old string to the new one.',
    lines: {
      2: { phase: 'INIT', say: 'The new string starts empty, so result is 0.', code: 'result = 0' },
      4: {
        phase: 'PUSH',
        say: 'n is {n}. Nudge the new string left and add n’s last bead (1 if n is odd). New string: {=result}.',
        code: 'result = ({result} << 1) | ({n} & 1) = {=result}',
      },
      6: { phase: 'RETURN', say: 'All 32 beads have moved. Return {ret}.' },
    },
    outro: 'The mirrored number is {result}. It always takes exactly 32 small moves and two variables, so the time and space are both O(1).',
  },

  'missing-number': {
    analogyTitle: 'The Sock Matching Basket',
    analogyText:
      'XOR works like a laundry basket where matching socks vanish: toss in the same number twice and it cancels out. We toss in every label from 0 to n and every number in the list. Everything shows up twice except the missing number, so it’s the only sock left in the basket.',
    labels: { result: 'laundry basket', i: 'label', x: 'number in the list' },
    inputTest: 5,
    intro: 'The list {nums} should hold every number from 0 to its length, but one is missing. Let’s toss everything into the basket and see what’s left unpaired.',
    lines: {
      2: { phase: 'INIT', say: 'Start the basket with {=result}, the list’s length. The loop only covers labels below it, so this adds the top label.', code: 'result = {=result}' },
      3: {
        phase: 'SCAN',
        say: 'Spot {=i} holds {=x}.',
        sayIfSkipped: 'Every label and every number is in the basket.',
        phaseIfSkipped: 'RETURN',
      },
      4: { phase: 'CALC', say: 'Toss in both the label {i} and the number {x}. Pairs cancel, and the basket now reads {=result}.', code: 'result ^= {i} ^ {x} → {=result}' },
      5: { phase: 'RETURN', say: 'Only the unpaired value is left: {ret} is missing.' },
    },
    outro: 'The missing number is {result}. One pass with a single running XOR gives O(n) time and O(1) extra space, with no risk of a giant sum.',
  },

  'sum-of-two-integers': {
    analogyTitle: 'Column Addition with Carries',
    analogyText:
      'Adding in binary is like adding on paper, column by column. XOR adds each column but forgets the carries; AND finds the columns where both numbers have a 1, and those carries shift one column left. We keep adding the partial sum and the carries until no carries remain. A 32-bit mask works like a car’s odometer, so negative numbers wrap around neatly.',
    labels: { a: 'sum so far (no carries)', b: 'carries still to add', mask: '32-bit odometer' },
    inputTest: 0,
    intro: 'Let’s add {a} and {b} without using plus: add the columns, collect the carries, and repeat until the carries are gone.',
    lines: {
      2: { phase: 'INIT', say: 'Set up a 32-bit odometer: 32 ones in a row.', code: 'mask = 0xFFFFFFFF' },
      3: { phase: 'CALC', say: 'Fit {a} onto the odometer. It becomes {=a} (a negative number would wrap to a large one).', code: 'a = {=a}' },
      4: { phase: 'CALC', say: 'Fit {b} onto the odometer too: {=b}.', code: 'b = {=b}' },
      5: {
        phase: 'SCAN',
        say: 'b is {b}, not 0, so there is still something to add.',
        sayIfSkipped: 'b is 0: no carries are left, so a holds the full sum.',
        phaseIfSkipped: 'RETURN',
      },
      6: {
        phase: 'CALC',
        say: 'Add the columns without carrying to get {=a}. The columns where both had a 1 make carries, which shift one place left to give {=b}.',
        code: 'a, b = {a} ^ {b}, ({a} & {b}) << 1 = {=a}, {=b}',
      },
      7: { phase: 'RETURN', say: 'If the top bit is set, the odometer reading stands for a negative number and is converted back; otherwise it’s used as is. The sum is {ret}.' },
    },
    outro: 'The sum is {result}. Every round pushes the carries at least one column left, so there are at most 32 rounds: O(1) time and space.',
  },

  'sort-an-array': {
    analogyTitle: 'Split the Deck, Merge the Piles',
    analogyText:
      'To sort a pile of cards, cut it in half and hand each half to a helper, who does the same, until every pile has one card and is sorted by default. Then merge back up: with two sorted piles face up, keep taking the smaller of the two top cards until both piles are used.',
    labels: { left: 'sorted left pile', right: 'sorted right pile', merged: 'merged pile', i: 'left finger', j: 'right finger' },
    inputTest: 0,
    intro: 'Let’s sort {nums} with merge sort: split it, sort the halves, then zip them back together.',
    lines: {
      2: {
        phase: 'RETURN',
        say: 'The pile {nums} has at most one card, so it’s already sorted.',
        sayIfSkipped: 'The pile {nums} has more than one card, so it needs splitting.',
        phaseIfSkipped: 'SPLIT',
      },
      3: { phase: 'RETURN', say: 'Hand back {ret} as it is.' },
      4: { phase: 'SPLIT', say: 'Cut the pile after the first {=mid} cards.', code: 'mid = {=mid}' },
      5: { phase: 'SPLIT', say: 'Ask a helper to sort the left part.' },
      6: { phase: 'SPLIT', say: 'The left part came back sorted as {left}. Now ask a helper to sort the right part.' },
      7: { phase: 'INIT', say: 'Both halves are back: {left} and {right}. Start an empty merged pile.', code: 'merged = []' },
      9: {
        phase: 'SCAN',
        say: 'Both piles still have cards, so compare their top cards.',
        sayIfSkipped: 'One pile has run out.',
        phaseIfSkipped: 'SCAN',
      },
      10: {
        phase: 'CALC',
        say: 'The left pile’s top card is smaller or tied, so it goes next.',
        sayIfSkipped: 'The right pile’s top card is smaller, so it goes next.',
        phaseIfSkipped: 'CALC',
        code: 'left[{i}] <= right[{j}]',
      },
      11: { phase: 'STORE', say: 'Merged pile: {=merged}.', code: 'merged.append(left[{i}])' },
      14: { phase: 'STORE', say: 'Merged pile: {=merged}.', code: 'merged.append(right[{j}])' },
      16: { phase: 'STORE', say: 'Add whatever is left of the left pile: {=merged}.', code: 'merged.extend(left[{i}:])' },
      17: { phase: 'STORE', say: 'Then whatever is left of the right pile: {=merged}.', code: 'merged.extend(right[{j}:])' },
      18: { phase: 'RETURN', say: 'This helper hands back {ret}.' },
    },
    outro: 'The sorted list is {result}. The pile is halved about log n times and each level of merging touches every card once, so it’s O(n log n) time with O(n) extra space.',
  },

  'insert-interval': {
    analogyTitle: 'Squeezing in a New Booking',
    analogyText:
      'Your calendar holds bookings in time order with no overlaps, and a new booking arrives. Bookings that finish before it starts are copied over untouched. Bookings that overlap it are swallowed, stretching the new booking to cover them. Whatever comes after is copied over as it is.',
    labels: { start: 'new booking start', end: 'new booking end', result: 'new calendar', i: 'booking pointer' },
    inputTest: 1,
    intro: 'The calendar holds {intervals} and the new booking is {new_interval}. Let’s fit it in, merging anything it overlaps.',
    lines: {
      2: { phase: 'INIT', say: 'The new booking runs from {=start} to {=end}.', code: 'start, end = {=start}, {=end}' },
      3: { phase: 'INIT', say: 'Open a fresh, empty calendar.', code: 'result = []' },
      4: { phase: 'INIT', say: 'Point at the first of the {=n} existing bookings.', code: 'i, n = {=i}, {=n}' },
      5: {
        phase: 'SCAN',
        say: 'The booking at position {i} ends before {start}, so it comes safely earlier.',
        sayIfSkipped: 'No more bookings end before {start}, so the early part is done.',
        phaseIfSkipped: 'SCAN',
      },
      6: { phase: 'STORE', say: 'Copy it over unchanged: {=result}.', code: 'result = {=result}' },
      8: {
        phase: 'EXPAND',
        say: 'The booking at position {i} starts no later than {end}, so it overlaps the new one. Merge them.',
        sayIfSkipped: 'No more bookings overlap the new one.',
        phaseIfSkipped: 'SCAN',
      },
      9: { phase: 'EXPAND', say: 'Stretch the start back to the earlier of the two: {=start}.', code: 'start = {=start}' },
      10: { phase: 'EXPAND', say: 'Stretch the end out to the later of the two: {=end}.', code: 'end = {=end}' },
      12: { phase: 'STORE', say: 'Write the merged booking [{start}, {end}] into the calendar.', code: 'result = {=result}' },
      13: { phase: 'STORE', say: 'Copy every remaining booking as it is.', code: 'result = {=result}' },
      14: { phase: 'RETURN', say: 'Return the updated calendar, {ret}.' },
    },
    outro: 'The new calendar is {result}. We walk past each booking once, so the time is O(n), and the new calendar takes O(n) space.',
  },

  'meeting-rooms-ii': {
    analogyTitle: 'The Front Desk Clipboards',
    analogyText:
      'The front desk keeps two clipboards: every meeting’s start time in order, and every meeting’s end time in order. As each meeting arrives, the clerk checks the earliest end time not yet used. If that meeting has already finished, its room is free to reuse; if not, every room is busy and a new one must open.',
    labels: { starts: 'arrival clipboard', ends: 'departure clipboard', rooms: 'rooms opened', j: 'next departure to check' },
    inputTest: 0,
    intro: 'The meetings are {intervals}. Let’s find the fewest rooms that fit them all.',
    lines: {
      2: { phase: 'INIT', say: 'Sort the start times onto the arrival clipboard: {=starts}.', code: 'starts = {=starts}' },
      3: { phase: 'INIT', say: 'Sort the end times onto the departure clipboard: {=ends}.', code: 'ends = {=ends}' },
      4: { phase: 'INIT', say: 'No rooms are open yet.', code: 'rooms = 0' },
      5: { phase: 'INIT', say: 'Point at the earliest end time.', code: 'j = 0' },
      6: {
        phase: 'SCAN',
        say: 'A meeting starts at {=s}.',
        sayIfSkipped: 'Every meeting has a room.',
        phaseIfSkipped: 'RETURN',
      },
      7: {
        phase: 'HIT',
        say: 'The earliest unused end time is at or before {s}, so a room has freed up.',
        sayIfSkipped: 'No unused end time has come by {s}, so every open room is busy.',
        phaseIfSkipped: 'MISS',
        code: 'ends[{j}] <= {s}',
      },
      8: { phase: 'STORE', say: 'Reuse that room and move to the next end time on the clipboard.', code: 'j = {=j}' },
      10: { phase: 'PUSH', say: 'Open a new room. Rooms in use: {=rooms}.', code: 'rooms = {=rooms}' },
      11: { phase: 'RETURN', say: 'We needed {ret} rooms.' },
    },
    outro: 'The fewest rooms needed is {result}. Sorting the two clipboards costs O(n log n) time, the sweep after that is a single pass, and the clipboards take O(n) space.',
  },

  'largest-number': {
    analogyTitle: 'Gluing Number Tiles',
    analogyText:
      'Each number is a tile with digits printed on it, and we want to line the tiles up to read the biggest number. To decide which of two tiles goes first, glue them together both ways and keep the order that reads bigger. Sorting all the tiles with that rule gives the best line-up.',
    labels: { a: 'first tile', b: 'second tile', digits: 'tiles in order', result: 'glued number' },
    inputTest: 0,
    intro: 'Our numbers are {nums}. Let’s turn them into tiles and sort them using the glue-both-ways rule.',
    lines: {
      6: {
        phase: 'CALC',
        say: 'Glue {a} before {b} to get {a}{b}; the other way gives {b}{a}. {a}{b} is bigger, so {a} should go first.',
        sayIfSkipped: 'Glue {a} before {b} to get {a}{b}; the other way gives {b}{a}. {a} first isn’t bigger.',
        phaseIfSkipped: 'CALC',
        code: '"{a}{b}" > "{b}{a}"',
      },
      7: { phase: 'SPLIT', say: 'Put {a} ahead of {b}.' },
      8: {
        phase: 'CALC',
        say: '{b}{a} is bigger, so {b} should go first.',
        sayIfSkipped: 'Both orders read the same, so it doesn’t matter which goes first.',
        phaseIfSkipped: 'CALC',
      },
      9: { phase: 'SPLIT', say: 'Put {b} ahead of {a}.' },
      10: { phase: 'SPLIT', say: 'It’s a tie, so leave them as they are.' },
      13: { phase: 'LINK', say: 'Glue the sorted tiles together: {=result}.', code: 'result = "{=result}"' },
      14: { phase: 'RETURN', say: 'If the glued number starts with 0, every tile was 0, so the answer is just "0". Otherwise keep it: {ret}.' },
    },
    outro: 'The largest number is {result}. Sorting takes O(n log n) comparisons, each gluing two short strings, and the tiles take O(n) space.',
  },
};

// Problem catalog. Each problem ships starter code for all three languages,
// shared declarative test inputs (materialized per language by the engine),
// the expected result, algorithm "concepts" used by Code Assist, and
// language-agnostic Guided Mode "beats" matched against the executing line.

export const LANGUAGES = [
  { id: 'python', label: 'Python', ext: 'py' },
  { id: 'javascript', label: 'JavaScript', ext: 'js' },
  { id: 'java', label: 'Java', ext: 'java' },
  { id: 'cpp', label: 'C++', ext: 'cpp' },
  { id: 'c', label: 'C', ext: 'c' },
  { id: 'csharp', label: 'C#', ext: 'cs' },
];

export const problems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    description:
      'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\nEach input has exactly one solution, and you may not use the same element twice.',
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] == 9.' }],
    testArgs: [[2, 7, 11, 15], 9],
    expected: [0, 1],
    entry: { python: { fn: 'twoSum' }, javascript: { fn: 'twoSum' }, c: { fn: 'twoSum' }, cpp: { className: 'Solution', fn: 'twoSum' }, java: { className: 'Solution', fn: 'twoSum' }, csharp: { className: 'Solution', fn: 'twoSum' } },
    concepts: [{ key: 'hashmap', suggest: 'A hash map lets you solve Two Sum in one pass — O(n) instead of the O(n²) nested loop.' }],
    guided: [
      { match: 'Map|HashMap|seen|\\{\\}|dict', title: 'Build a lookup table', text: 'Create a hash map to remember each number we have seen and the index it appeared at.' },
      { match: 'for|while|range', title: 'Scan once', text: 'Walk through the array a single time.' },
      { match: 'complement|target', title: 'Compute the complement', text: 'The complement is the value that would complete the pair: target − current number.' },
      { match: 'has|containsKey|in seen|in map|get\\(', title: 'Have we seen it?', text: 'If the complement is already in the map, we found the answer.' },
      { match: 'return \\[|return\\(', title: 'Return indices', text: 'Return the stored index of the complement and the current index.' },
      { match: 'put|set\\(|seen\\[', title: 'Remember this number', text: 'Otherwise store the current number with its index and continue.' },
    ],
    starter: {
      python: `def twoSum(nums, target):
    seen = {}
    for i in range(len(nums)):
        complement = target - nums[i]
        if complement in seen:
            return [seen[complement], i]
        seen[nums[i]] = i
    return []`,
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
      csharp: `class Solution {
  public int[] twoSum(int[] nums, int target) {
    Dictionary<int, int> seen = new Dictionary<>();
    for (int i = 0; i < nums.Length; i++) {
      int complement = target - nums[i];
      if (seen.ContainsKey(complement)) {
        return new int[]{ seen[complement], i };
      }
      seen[nums[i]] = i;
    }
    return new int[]{};
  }
}`,
      java: `class Solution {
  public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
      int complement = target - nums[i];
      if (seen.containsKey(complement)) {
        return new int[]{ seen.get(complement), i };
      }
      seen.put(nums[i], i);
    }
    return new int[]{};
  }
}`,
      c: `int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* res = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;
    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                res[0] = i; res[1] = j; return res;
            }
        }
    }
    return res;
}`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            if (seen.count(complement)) {
                return {seen[complement], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
    },
  },

  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    description:
      'Given a string `s` of just the characters `()[]{}`, decide if the brackets are balanced and correctly nested.',
    examples: [{ input: 's = "()[]{}"', output: 'true', explanation: 'Every bracket is closed by the matching type in order.' }],
    testArgs: ['()[]{}'],
    expected: true,
    entry: { python: { fn: 'isValid' }, javascript: { fn: 'isValid' }, c: { fn: 'isValid' }, cpp: { className: 'Solution', fn: 'isValid' }, java: { className: 'Solution', fn: 'isValid' }, csharp: { className: 'Solution', fn: 'isValid' } },
    concepts: [{ key: 'stack', match: 'push|append|Stack|pop', suggest: 'Use a stack: push opening brackets, and on a closing bracket pop the most recent opening one.' }],
    guided: [
      { match: 'stack|Stack', title: 'Create a stack', text: 'A stack remembers the opening brackets in the order they appear.' },
      { match: 'for|while|range', title: 'Scan each character', text: 'Process the string one character at a time.' },
      { match: "'\\('|'\\['|'\\{'|push|append", title: 'Push openings', text: 'When we see an opening bracket, push it onto the stack.' },
      { match: 'pop|isEmpty|not stack|length === 0', title: 'Match closings', text: 'On a closing bracket, the top of the stack must be the matching opener.' },
      { match: 'return', title: 'Balanced?', text: 'The string is valid only if the stack is empty at the end.' },
    ],
    starter: {
      python: `def isValid(s):
    stack = []
    for c in s:
        if c == '(' or c == '[' or c == '{':
            stack.append(c)
        else:
            if not stack:
                return False
            top = stack.pop()
            if c == ')' and top != '(':
                return False
            if c == ']' and top != '[':
                return False
            if c == '}' and top != '{':
                return False
    return len(stack) == 0`,
      javascript: `function isValid(s) {
  const stack = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[' || c === '{') {
      stack.push(c);
    } else {
      if (stack.length === 0) return false;
      const top = stack.pop();
      if (c === ')' && top !== '(') return false;
      if (c === ']' && top !== '[') return false;
      if (c === '}' && top !== '{') return false;
    }
  }
  return stack.length === 0;
}`,
      csharp: `class Solution {
  public bool isValid(string s) {
    Stack<char> stack = new Stack<>();
    for (int i = 0; i < s.Length; i++) {
      char c = s[i];
      if (c == '(' || c == '[' || c == '{') {
        stack.Push(c);
      } else {
        if (stack.Count == 0) return false;
        char top = stack.Pop();
        if (c == ')' && top != '(') return false;
        if (c == ']' && top != '[') return false;
        if (c == '}' && top != '{') return false;
      }
    }
    return stack.Count == 0;
  }
}`,
      java: `class Solution {
  public boolean isValid(String s) {
    Stack<Character> stack = new Stack<>();
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c == '(' || c == '[' || c == '{') {
        stack.push(c);
      } else {
        if (stack.isEmpty()) return false;
        char top = stack.pop();
        if (c == ')' && top != '(') return false;
        if (c == ']' && top != '[') return false;
        if (c == '}' && top != '{') return false;
      }
    }
    return stack.isEmpty();
  }
}`,
      c: `bool isValid(char * s) {
    char stack[10000];
    int top = -1;
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') stack[++top] = c;
        else {
            if (top == -1) return false;
            char t = stack[top--];
            if (c == ')' && t != '(') return false;
            if (c == ']' && t != '[') return false;
            if (c == '}' && t != '{') return false;
        }
    }
    return top == -1;
}`,
      cpp: `class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.empty()) return false;
                char top = st.top(); st.pop();
                if (c == ')' && top != '(') return false;
                if (c == ']' && top != '[') return false;
                if (c == '}' && top != '{') return false;
            }
        }
        return st.empty();
    }
};`,
    },
  },

  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    description:
      'Given the `head` of a singly linked list, reverse the list and return the new head.',
    examples: [{ input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]', explanation: 'Each next pointer is flipped to point backward.' }],
    testArgs: [{ __list: [1, 2, 3, 4, 5] }],
    expected: [5, 4, 3, 2, 1],
    entry: { python: { fn: 'reverseList' }, javascript: { fn: 'reverseList' }, c: { fn: 'unknown' }, cpp: { className: 'Solution', fn: 'while' }, java: { className: 'Solution', fn: 'reverseList' }, csharp: { className: 'Solution', fn: 'reverseList' } },
    concepts: [{ key: 'pointers', match: 'prev', suggest: 'Keep a `prev` pointer and re-point each node backward as you walk forward.' }],
    guided: [
      { match: 'prev', title: 'Track the previous node', text: 'prev starts as null — it becomes the tail of the reversed list.' },
      { match: 'curr|cur ', title: 'Walk the list', text: 'curr points at the node we are currently rewiring.' },
      { match: 'nxt|next =|\\.next', title: 'Save the next link', text: 'Remember curr.next before we overwrite it, or we lose the rest of the list.' },
      { match: '\\.next = prev|next = prev', title: 'Flip the pointer', text: 'Point the current node backward at prev.' },
      { match: 'prev = curr|prev=curr', title: 'Advance', text: 'Move prev and curr forward by one node.' },
      { match: 'return prev', title: 'New head', text: 'When curr falls off the end, prev is the new head.' },
    ],
    starter: {
      python: `def reverseList(head):
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
      javascript: `function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}`,
      csharp: `class Solution {
  public ListNode reverseList(ListNode head) {
    ListNode prev = null;
    ListNode curr = head;
    while (curr != null) {
      ListNode nxt = curr.next;
      curr.next = prev;
      prev = curr;
      curr = nxt;
    }
    return prev;
  }
}`,
      java: `class Solution {
  public ListNode reverseList(ListNode head) {
    ListNode prev = null;
    ListNode curr = head;
    while (curr != null) {
      ListNode nxt = curr.next;
      curr.next = prev;
      prev = curr;
      curr = nxt;
    }
    return prev;
  }
}`,
      c: `struct ListNode* reverseList(struct ListNode* head) {
    struct ListNode* prev = NULL;
    struct ListNode* curr = head;
    while (curr != NULL) {
        struct ListNode* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
      cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* nxt = curr->next;
            curr->next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
};`,
    },
  },

  {
    id: 'linked-list-cycle',
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    description:
      'Given the `head` of a linked list, return true if there is a cycle — a node reachable again by following `next` pointers.',
    examples: [{ input: 'head = [3,2,0,-4], tail connects to index 1', output: 'true', explanation: 'The last node links back into the list.' }],
    testArgs: [{ __list: [3, 2, 0, -4], cyclePos: 1 }],
    expected: true,
    entry: { python: { fn: 'hasCycle' }, javascript: { fn: 'hasCycle' }, c: { fn: 'hasCycle' }, cpp: { className: 'Solution', fn: 'hasCycle' }, java: { className: 'Solution', fn: 'hasCycle' }, csharp: { className: 'Solution', fn: 'hasCycle' } },
    concepts: [{ key: 'twoPointer', match: 'fast|slow', suggest: "Floyd's tortoise & hare: a fast and a slow pointer meet inside any cycle, using O(1) space." }],
    guided: [
      { match: 'slow', title: 'Slow pointer', text: 'The slow pointer advances one node at a time.' },
      { match: 'fast', title: 'Fast pointer', text: 'The fast pointer advances two nodes at a time.' },
      { match: 'while', title: 'Move together', text: 'Keep moving while the fast pointer can still take two steps.' },
      { match: 'slow == fast|slow === fast', title: 'Did they meet?', text: 'If fast ever catches slow, the list must contain a cycle.' },
      { match: 'return', title: 'Result', text: 'If fast reaches the end, there is no cycle.' },
    ],
    starter: {
      python: `def hasCycle(head):
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False`,
      javascript: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      csharp: `class Solution {
  public bool hasCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
      slow = slow.next;
      fast = fast.next.next;
      if (slow == fast) return true;
    }
    return false;
  }
}`,
      java: `class Solution {
  public boolean hasCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
      slow = slow.next;
      fast = fast.next.next;
      if (slow == fast) return true;
    }
    return false;
  }
}`,
      c: `bool hasCycle(struct ListNode *head) {
    struct ListNode *slow = head;
    struct ListNode *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
      cpp: `class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode *slow = head;
        ListNode *fast = head;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;
    }
};`,
    },
  },

  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    description:
      'Given a sorted array `nums` and a `target`, return the index of `target`, or -1 if it is not present. Must run in O(log n).',
    examples: [{ input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: 'nums[4] == 9.' }],
    testArgs: [[-1, 0, 3, 5, 9, 12], 9],
    expected: 4,
    entry: { python: { fn: 'search' }, javascript: { fn: 'search' }, c: { fn: 'search' }, cpp: { className: 'Solution', fn: 'search' }, java: { className: 'Solution', fn: 'search' }, csharp: { className: 'Solution', fn: 'search' } },
    concepts: [{ key: 'binarySearch', suggest: 'Binary search halves the range each step — be careful updating lo/hi to avoid an infinite loop.' }],
    guided: [
      { match: 'lo|low|left', title: 'Lower bound', text: 'Start the search window at the first index.' },
      { match: 'hi|high|right', title: 'Upper bound', text: 'And end it at the last index.' },
      { match: 'while', title: 'Shrink the window', text: 'Repeat while the window is non-empty.' },
      { match: 'mid', title: 'Probe the middle', text: 'Check the midpoint of the current window.' },
      { match: 'return mid|== target|=== target', title: 'Found it', text: 'If the midpoint equals the target, return its index.' },
      { match: 'lo = mid|hi = mid|lo=mid|hi=mid', title: 'Halve', text: 'Otherwise discard the half that cannot contain the target.' },
    ],
    starter: {
      python: `def search(nums, target):
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      javascript: `function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    else if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      csharp: `class Solution {
  public int search(int[] nums, int target) {
    int lo = 0;
    int hi = nums.Length - 1;
    while (lo <= hi) {
      int mid = (lo + hi) / 2;
      if (nums[mid] == target) return mid;
      else if (nums[mid] < target) lo = mid + 1;
      else hi = mid - 1;
    }
    return -1;
  }
}`,
      java: `class Solution {
  public int search(int[] nums, int target) {
    int lo = 0;
    int hi = nums.length - 1;
    while (lo <= hi) {
      int mid = (lo + hi) / 2;
      if (nums[mid] == target) return mid;
      else if (nums[mid] < target) lo = mid + 1;
      else hi = mid - 1;
    }
    return -1;
  }
}`,
      c: `int search(int* nums, int numsSize, int target) {
    int lo = 0, hi = numsSize - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      cpp: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
};`,
    },
  },

  {
    id: 'max-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    description:
      'Given an integer array `nums`, find the contiguous subarray with the largest sum and return that sum (Kadane’s algorithm).',
    examples: [{ input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has sum 6.' }],
    testArgs: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]],
    expected: 6,
    entry: { python: { fn: 'maxSubArray' }, javascript: { fn: 'maxSubArray' }, c: { fn: 'maxSubArray' }, cpp: { className: 'Solution', fn: 'maxSubArray' }, java: { className: 'Solution', fn: 'maxSubArray' }, csharp: { className: 'Solution', fn: 'maxSubArray' } },
    concepts: [{ key: 'dp', match: 'current|best|max', suggest: "Kadane's algorithm: keep a running best-ending-here; drop it whenever it would hurt the sum." }],
    guided: [
      { match: 'best|maxSum|result', title: 'Track the global best', text: 'best holds the largest sum found anywhere so far.' },
      { match: 'current|cur', title: 'Best ending here', text: 'current holds the best sum of a subarray ending at the current index.' },
      { match: 'for|range', title: 'Scan the array', text: 'Extend the running subarray one element at a time.' },
      { match: 'max\\(.*current|current \\+', title: 'Extend or restart', text: 'Either extend the previous subarray or start fresh at this element — whichever is larger.' },
      { match: 'best =|best=', title: 'Update the answer', text: 'Keep the best sum seen across all positions.' },
      { match: 'return', title: 'Result', text: 'Return the global best.' },
    ],
    starter: {
      python: `def maxSubArray(nums):
    best = nums[0]
    current = nums[0]
    for i in range(1, len(nums)):
        current = max(nums[i], current + nums[i])
        best = max(best, current)
    return best`,
      javascript: `function maxSubArray(nums) {
  let best = nums[0];
  let current = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
      csharp: `class Solution {
  public int maxSubArray(int[] nums) {
    int best = nums[0];
    int current = nums[0];
    for (int i = 1; i < nums.Length; i++) {
      current = Math.Max(nums[i], current + nums[i]);
      best = Math.Max(best, current);
    }
    return best;
  }
}`,
      java: `class Solution {
  public int maxSubArray(int[] nums) {
    int best = nums[0];
    int current = nums[0];
    for (int i = 1; i < nums.length; i++) {
      current = Math.max(nums[i], current + nums[i]);
      best = Math.max(best, current);
    }
    return best;
  }
}`,
      c: `int maxSubArray(int* nums, int numsSize) {
    int best = nums[0];
    int current = nums[0];
    for (int i = 1; i < numsSize; i++) {
        current = nums[i] > current + nums[i] ? nums[i] : current + nums[i];
        if (current > best) best = current;
    }
    return best;
}`,
      cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int best = nums[0];
        int current = nums[0];
        for (int i = 1; i < nums.size(); i++) {
            current = max(nums[i], current + nums[i]);
            best = max(best, current);
        }
        return best;
    }
};`,
    },
  },

  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    description:
      'You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    examples: [{ input: 'n = 3', output: '3', explanation: '1+1+1, 1+2, and 2+1.' }],
    testArgs: [5],
    expected: 8,
    entry: { python: { fn: 'climbStairs' }, javascript: { fn: 'climbStairs' }, c: { fn: 'climbStairs' }, cpp: { className: 'Solution', fn: 'climbStairs' }, java: { className: 'Solution', fn: 'climbStairs' }, csharp: { className: 'Solution', fn: 'climbStairs' } },
    concepts: [{ key: 'dp', match: 'dp|memo', suggest: "This is Fibonacci in disguise. To reach step n, you either came from n-1 or n-2." }],
    guided: [
      { match: 'if .* <= 3', title: 'Base cases', text: 'If there are 3 or fewer steps, the answer is just n.' },
      { match: 'a =|b =', title: 'Variables', text: 'Keep track of the ways to reach the previous step and the one before that.' },
      { match: 'for|range', title: 'Loop to n', text: 'Iterate up to n to compute the ways step by step.' },
      { match: 'a \\+ b', title: 'Fibonacci step', text: 'The ways to reach the current step is the sum of ways to reach the previous two.' },
      { match: 'return b', title: 'Result', text: 'Return the ways to reach the final step.' },
    ],
    starter: {
      python: `def climbStairs(n):
    if n <= 3:
        return n
    a = 2
    b = 3
    for i in range(4, n + 1):
        temp = a + b
        a = b
        b = temp
    return b`,
      javascript: `function climbStairs(n) {
  if (n <= 3) return n;
  let a = 2;
  let b = 3;
  for (let i = 4; i <= n; i++) {
    const temp = a + b;
    a = b;
    b = temp;
  }
  return b;
}`,
      csharp: `class Solution {
  public int climbStairs(int n) {
    if (n <= 3) return n;
    int a = 2;
    int b = 3;
    for (int i = 4; i <= n; i++) {
      int temp = a + b;
      a = b;
      b = temp;
    }
    return b;
  }
}`,
      java: `class Solution {
  public int climbStairs(int n) {
    if (n <= 3) return n;
    int a = 2;
    int b = 3;
    for (int i = 4; i <= n; i++) {
      int temp = a + b;
      a = b;
      b = temp;
    }
    return b;
  }
}`,
      c: `int climbStairs(int n) {
    if (n <= 3) return n;
    int a = 2, b = 3;
    for (int i = 4; i <= n; i++) {
        int temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}`,
      cpp: `class Solution {
public:
    int climbStairs(int n) {
        if (n <= 3) return n;
        int a = 2, b = 3;
        for (int i = 4; i <= n; i++) {
            int temp = a + b;
            a = b;
            b = temp;
        }
        return b;
    }
};`,
    },
  },

  {
    id: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    description:
      'You are given the heads of two sorted linked lists `list1` and `list2`.\n\nMerge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.',
    examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]', explanation: 'The nodes are merged in order.' }],
    testArgs: [{ __list: [1, 2, 4] }, { __list: [1, 3, 4] }],
    expected: [1, 1, 2, 3, 4, 4],
    entry: { python: { fn: 'mergeTwoLists' }, javascript: { fn: 'mergeTwoLists' }, c: { fn: 'unknown' }, cpp: { className: 'Solution', fn: 'while' }, java: { className: 'Solution', fn: 'mergeTwoLists' }, csharp: { className: 'Solution', fn: 'mergeTwoLists' } },
    concepts: [{ key: 'pointers', match: 'dummy', suggest: "Use a dummy head to simplify edge cases when building the new list." }],
    guided: [
      { match: 'dummy|ListNode', title: 'Dummy Node', text: 'Create a dummy node to act as the head of the merged list.' },
      { match: 'curr = dummy', title: 'Current pointer', text: 'Use a pointer to build the list.' },
      { match: 'while', title: 'Traverse both', text: 'While both lists have nodes, compare them.' },
      { match: '<|>', title: 'Compare', text: 'Link the smaller node and advance that list.' },
      { match: 'curr = curr.next', title: 'Advance merged list', text: 'Move the tail pointer forward.' },
      { match: 'curr.next =', title: 'Attach remaining', text: 'If one list is exhausted, attach the rest of the other list.' },
      { match: 'return dummy.next', title: 'Return', text: 'Return the merged list starting after the dummy.' },
    ],
    starter: {
      python: `def mergeTwoLists(list1, list2):
    dummy = ListNode()
    curr = dummy
    while list1 is not None and list2 is not None:
        if list1.val < list2.val:
            curr.next = list1
            list1 = list1.next
        else:
            curr.next = list2
            list2 = list2.next
        curr = curr.next
    curr.next = list1 if list1 is not None else list2
    return dummy.next`,
      javascript: `function mergeTwoLists(list1, list2) {
  const dummy = { next: null };
  let curr = dummy;
  while (list1 !== null && list2 !== null) {
    if (list1.val < list2.val) {
      curr.next = list1;
      list1 = list1.next;
    } else {
      curr.next = list2;
      list2 = list2.next;
    }
    curr = curr.next;
  }
  curr.next = list1 !== null ? list1 : list2;
  return dummy.next;
}`,
      csharp: `class Solution {
  public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
    ListNode dummy = new ListNode();
    ListNode curr = dummy;
    while (list1 != null && list2 != null) {
      if (list1.val < list2.val) {
        curr.next = list1;
        list1 = list1.next;
      } else {
        curr.next = list2;
        list2 = list2.next;
      }
      curr = curr.next;
    }
    curr.next = list1 != null ? list1 : list2;
    return dummy.next;
  }
}`,
      java: `class Solution {
  public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
    ListNode dummy = new ListNode();
    ListNode curr = dummy;
    while (list1 != null && list2 != null) {
      if (list1.val < list2.val) {
        curr.next = list1;
        list1 = list1.next;
      } else {
        curr.next = list2;
        list2 = list2.next;
      }
      curr = curr.next;
    }
    curr.next = list1 != null ? list1 : list2;
    return dummy.next;
  }
}`,
      c: `struct ListNode* mergeTwoLists(struct ListNode* list1, struct ListNode* list2) {
    struct ListNode dummy;
    dummy.next = NULL;
    struct ListNode* curr = &dummy;
    while (list1 != NULL && list2 != NULL) {
        if (list1->val < list2->val) {
            curr->next = list1; list1 = list1->next;
        } else {
            curr->next = list2; list2 = list2->next;
        }
        curr = curr->next;
    }
    curr->next = list1 != NULL ? list1 : list2;
    return dummy.next;
}`,
      cpp: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy;
        ListNode* curr = &dummy;
        while (list1 != nullptr && list2 != nullptr) {
            if (list1->val < list2->val) {
                curr->next = list1; list1 = list1->next;
            } else {
                curr->next = list2; list2 = list2->next;
            }
            curr = curr->next;
        }
        curr->next = list1 != nullptr ? list1 : list2;
        return dummy.next;
    }
};`,
    },
  },

  {
    id: 'longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    description:
      'Given a string `s`, find the length of the longest substring without repeating characters.',
    examples: [{ input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' }],
    testArgs: ['abcabcbb'],
    expected: 3,
    entry: { python: { fn: 'lengthOfLongestSubstring' }, javascript: { fn: 'lengthOfLongestSubstring' }, c: { fn: 'lengthOfLongestSubstring' }, cpp: { className: 'Solution', fn: 'lengthOfLongestSubstring' }, java: { className: 'Solution', fn: 'lengthOfLongestSubstring' }, csharp: { className: 'Solution', fn: 'lengthOfLongestSubstring' } },
    concepts: [{ key: 'slidingWindow', match: 'left|right|window|set', suggest: 'Use a sliding window. Expand the right edge, and if a duplicate is found, shrink the left edge until it is valid again.' }],
    guided: [
      { match: 'set|Map|hash|seen', title: 'Track characters', text: 'Use a Set or Map to track the characters currently in your window.' },
      { match: 'left =|l =', title: 'Left pointer', text: 'Initialize the left edge of the window.' },
      { match: 'for|right|r =', title: 'Right pointer', text: 'Iterate the right pointer through the string.' },
      { match: 'while.*in set|has\\(', title: 'Handle duplicates', text: 'If the character is already in the window, shrink the window from the left until the duplicate is removed.' },
      { match: 'add|put|set\\(', title: 'Expand window', text: 'Add the current character to your tracking set.' },
      { match: 'max\\(|Math.max', title: 'Update max', text: 'Update the maximum length seen so far.' },
    ],
    starter: {
      python: `def lengthOfLongestSubstring(s):
    char_set = set()
    left = 0
    max_len = 0
    for right in range(len(s)):
        while s[right] in char_set:
            char_set.remove(s[left])
            left += 1
        char_set.add(s[right])
        max_len = max(max_len, right - left + 1)
    return max_len`,
      javascript: `function lengthOfLongestSubstring(s) {
  const charSet = new Set();
  let left = 0;
  let maxLen = 0;
  for (let right = 0; right < s.length; right++) {
    while (charSet.has(s[right])) {
      charSet.delete(s[left]);
      left++;
    }
    charSet.add(s[right]);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}`,
      csharp: `class Solution {
  public int lengthOfLongestSubstring(string s) {
    Set<char> charSet = new HashSet<>();
    int left = 0;
    int maxLen = 0;
    for (int right = 0; right < s.Length; right++) {
      while (charSet.Contains(s[right])) {
        charSet.Remove(s[left]);
        left++;
      }
      charSet.Add(s[right]);
      maxLen = Math.Max(maxLen, right - left + 1);
    }
    return maxLen;
  }
}`,
      java: `class Solution {
  public int lengthOfLongestSubstring(String s) {
    Set<Character> charSet = new HashSet<>();
    int left = 0;
    int maxLen = 0;
    for (int right = 0; right < s.length(); right++) {
      while (charSet.contains(s.charAt(right))) {
        charSet.remove(s.charAt(left));
        left++;
      }
      charSet.add(s.charAt(right));
      maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen;
  }
}`,
      c: `int lengthOfLongestSubstring(char * s) {
    int map[256] = {0};
    int left = 0, maxLen = 0;
    for (int right = 0; s[right] != '\0'; right++) {
        map[s[right]]++;
        while (map[s[right]] > 1) {
            map[s[left]]--;
            left++;
        }
        if (right - left + 1 > maxLen) maxLen = right - left + 1;
    }
    return maxLen;
}`,
      cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> charSet;
        int left = 0, maxLen = 0;
        for (int right = 0; right < s.length(); right++) {
            while (charSet.count(s[right])) {
                charSet.erase(s[left]);
                left++;
            }
            charSet.insert(s[right]);
            maxLen = max(maxLen, right - left + 1);
        }
        return maxLen;
    }
};`,
    },
  },

  {
    id: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    description:
      'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    examples: [{ input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'The elevation map traps 6 units of rain water in its valleys.' }],
    testArgs: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]],
    expected: 6,
    entry: { python: { fn: 'trap' }, javascript: { fn: 'trap' }, c: { fn: 'trap' }, cpp: { className: 'Solution', fn: 'trap' }, java: { className: 'Solution', fn: 'trap' }, csharp: { className: 'Solution', fn: 'trap' } },
    concepts: [{ key: 'twoPointer', match: 'left|right', suggest: 'A highly efficient approach uses two pointers moving inward, keeping track of the max heights seen from both the left and right.' }],
    guided: [
      { match: 'left =|right =', title: 'Initialize pointers', text: 'Set left to 0 and right to the end of the array.' },
      { match: 'left_max =|right_max =', title: 'Track max heights', text: 'Initialize variables to store the tallest bars seen so far from each side.' },
      { match: 'while left < right', title: 'Move inward', text: 'Loop until the two pointers meet.' },
      { match: '<|<=', title: 'Compare heights', text: 'Process the side with the smaller current height, as that determines the bottleneck for water volume.' },
      { match: 'max\\(|Math.max', title: 'Update max or trap', text: 'If the current bar is taller than the max, update the max. Otherwise, the difference is trapped water.' },
      { match: 'ans \\+=|water \\+=', title: 'Accumulate water', text: 'Add the trapped water to your total sum.' },
    ],
    starter: {
      python: `def trap(height):
    if not height:
        return 0
    left, right = 0, len(height) - 1
    left_max, right_max = height[left], height[right]
    ans = 0
    while left < right:
        if left_max < right_max:
            left += 1
            left_max = max(left_max, height[left])
            ans += left_max - height[left]
        else:
            right -= 1
            right_max = max(right_max, height[right])
            ans += right_max - height[right]
    return ans`,
      javascript: `function trap(height) {
  if (!height || height.length === 0) return 0;
  let left = 0;
  let right = height.length - 1;
  let leftMax = height[left];
  let rightMax = height[right];
  let ans = 0;
  while (left < right) {
    if (leftMax < rightMax) {
      left++;
      leftMax = Math.max(leftMax, height[left]);
      ans += leftMax - height[left];
    } else {
      right--;
      rightMax = Math.max(rightMax, height[right]);
      ans += rightMax - height[right];
    }
  }
  return ans;
}`,
      csharp: `class Solution {
  public int trap(int[] height) {
    if (height == null || height.Length == 0) return 0;
    int left = 0, right = height.Length - 1;
    int leftMax = height[left], rightMax = height[right];
    int ans = 0;
    while (left < right) {
      if (leftMax < rightMax) {
        left++;
        leftMax = Math.Max(leftMax, height[left]);
        ans += leftMax - height[left];
      } else {
        right--;
        rightMax = Math.Max(rightMax, height[right]);
        ans += rightMax - height[right];
      }
    }
    return ans;
  }
}`,
      java: `class Solution {
  public int trap(int[] height) {
    if (height == null || height.length == 0) return 0;
    int left = 0, right = height.length - 1;
    int leftMax = height[left], rightMax = height[right];
    int ans = 0;
    while (left < right) {
      if (leftMax < rightMax) {
        left++;
        leftMax = Math.max(leftMax, height[left]);
        ans += leftMax - height[left];
      } else {
        right--;
        rightMax = Math.max(rightMax, height[right]);
        ans += rightMax - height[right];
      }
    }
    return ans;
  }
}`,
      c: `int trap(int* height, int heightSize) {
    if (heightSize == 0) return 0;
    int left = 0, right = heightSize - 1;
    int leftMax = height[left], rightMax = height[right];
    int ans = 0;
    while (left < right) {
        if (leftMax < rightMax) {
            left++;
            if (height[left] > leftMax) leftMax = height[left];
            ans += leftMax - height[left];
        } else {
            right--;
            if (height[right] > rightMax) rightMax = height[right];
            ans += rightMax - height[right];
        }
    }
    return ans;
}`,
      cpp: `class Solution {
public:
    int trap(vector<int>& height) {
        if (height.empty()) return 0;
        int left = 0, right = height.size() - 1;
        int leftMax = height[left], rightMax = height[right];
        int ans = 0;
        while (left < right) {
            if (leftMax < rightMax) {
                left++;
                leftMax = max(leftMax, height[left]);
                ans += leftMax - height[left];
            } else {
                right--;
                rightMax = max(rightMax, height[right]);
                ans += rightMax - height[right];
            }
        }
        return ans;
    }
};`,
    },
  },

  {
    id: 'median-two-sorted',
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Hard',
    description: 'Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).',
    examples: [{ input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000', explanation: 'merged array = [1,2,3] and median is 2.' }],
    testArgs: [[1, 3], [2]],
    expected: 2.0,
    entry: { python: { fn: 'findMedianSortedArrays' }, javascript: { fn: 'findMedianSortedArrays' }, c: { fn: 'findMedianSortedArrays' }, cpp: { className: 'Solution', fn: 'findMedianSortedArrays' }, java: { className: 'Solution', fn: 'findMedianSortedArrays' }, csharp: { className: 'Solution', fn: 'findMedianSortedArrays' } },
    concepts: [{ key: 'binarySearch', suggest: 'Perform binary search on the smaller array to find the correct partition point.' }],
    guided: [
      { match: 'len|length', title: 'Find smaller array', text: 'Always partition the smaller array to keep the binary search space minimal.' }
    ],
    starter: {
      python: `def findMedianSortedArrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    x, y = len(nums1), len(nums2)
    low, high = 0, x
    while low <= high:
        partitionX = (low + high) // 2
        partitionY = (x + y + 1) // 2 - partitionX
        maxLeftX = float('-inf') if partitionX == 0 else nums1[partitionX - 1]
        minRightX = float('inf') if partitionX == x else nums1[partitionX]
        maxLeftY = float('-inf') if partitionY == 0 else nums2[partitionY - 1]
        minRightY = float('inf') if partitionY == y else nums2[partitionY]
        if maxLeftX <= minRightY and maxLeftY <= minRightX:
            if (x + y) % 2 == 0:
                return (max(maxLeftX, maxLeftY) + min(minRightX, minRightY)) / 2.0
            else:
                return float(max(maxLeftX, maxLeftY))
        elif maxLeftX > minRightY:
            high = partitionX - 1
        else:
            low = partitionX + 1
    return 0.0`,
      javascript: `function findMedianSortedArrays(nums1, nums2) {
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
  const x = nums1.length;
  const y = nums2.length;
  let low = 0;
  let high = x;
  while (low <= high) {
    const partitionX = Math.floor((low + high) / 2);
    const partitionY = Math.floor((x + y + 1) / 2) - partitionX;
    const maxLeftX = partitionX === 0 ? -10000000 : nums1[partitionX - 1];
    const minRightX = partitionX === x ? 10000000 : nums1[partitionX];
    const maxLeftY = partitionY === 0 ? -10000000 : nums2[partitionY - 1];
    const minRightY = partitionY === y ? 10000000 : nums2[partitionY];
    if (maxLeftX <= minRightY && maxLeftY <= minRightX) {
      if ((x + y) % 2 === 0) {
        return (Math.max(maxLeftX, maxLeftY) + Math.min(minRightX, minRightY)) / 2.0;
      } else {
        return Math.max(maxLeftX, maxLeftY);
      }
    } else if (maxLeftX > minRightY) {
      high = partitionX - 1;
    } else {
      low = partitionX + 1;
    }
  }
  return 0.0;
}`,
      csharp: `class Solution {
  public double findMedianSortedArrays(int[] nums1, int[] nums2) {
    if (nums1.Length > nums2.Length) return findMedianSortedArrays(nums2, nums1);
    int x = nums1.Length;
    int y = nums2.Length;
    int low = 0;
    int high = x;
    while (low <= high) {
      int partitionX = (low + high) / 2;
      int partitionY = (x + y + 1) / 2 - partitionX;
      int maxLeftX = (partitionX == 0) ? -10000000 : nums1[partitionX - 1];
      int minRightX = (partitionX == x) ? 10000000 : nums1[partitionX];
      int maxLeftY = (partitionY == 0) ? -10000000 : nums2[partitionY - 1];
      int minRightY = (partitionY == y) ? 10000000 : nums2[partitionY];
      if (maxLeftX <= minRightY && maxLeftY <= minRightX) {
        if ((x + y) % 2 == 0) {
          return (Math.Max(maxLeftX, maxLeftY) + Math.Min(minRightX, minRightY)) / 2.0;
        } else {
          return Math.Max(maxLeftX, maxLeftY) * 1.0;
        }
      } else if (maxLeftX > minRightY) {
        high = partitionX - 1;
      } else {
        low = partitionX + 1;
      }
    }
    return 0.0;
  }
}`,
      java: `class Solution {
  public double findMedianSortedArrays(int[] nums1, int[] nums2) {
    if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
    int x = nums1.length;
    int y = nums2.length;
    int low = 0;
    int high = x;
    while (low <= high) {
      int partitionX = (low + high) / 2;
      int partitionY = (x + y + 1) / 2 - partitionX;
      int maxLeftX = (partitionX == 0) ? -10000000 : nums1[partitionX - 1];
      int minRightX = (partitionX == x) ? 10000000 : nums1[partitionX];
      int maxLeftY = (partitionY == 0) ? -10000000 : nums2[partitionY - 1];
      int minRightY = (partitionY == y) ? 10000000 : nums2[partitionY];
      if (maxLeftX <= minRightY && maxLeftY <= minRightX) {
        if ((x + y) % 2 == 0) {
          return (Math.max(maxLeftX, maxLeftY) + Math.min(minRightX, minRightY)) / 2.0;
        } else {
          return Math.max(maxLeftX, maxLeftY) * 1.0;
        }
      } else if (maxLeftX > minRightY) {
        high = partitionX - 1;
      } else {
        low = partitionX + 1;
      }
    }
    return 0.0;
  }
}`,
      c: `double findMedianSortedArrays(int* nums1, int nums1Size, int* nums2, int nums2Size) {
    if (nums1Size > nums2Size) return findMedianSortedArrays(nums2, nums2Size, nums1, nums1Size);
    int x = nums1Size, y = nums2Size;
    int low = 0, high = x;
    while (low <= high) {
        int partitionX = (low + high) / 2;
        int partitionY = (x + y + 1) / 2 - partitionX;
        int maxLeftX = (partitionX == 0) ? -10000000 : nums1[partitionX - 1];
        int minRightX = (partitionX == x) ? 10000000 : nums1[partitionX];
        int maxLeftY = (partitionY == 0) ? -10000000 : nums2[partitionY - 1];
        int minRightY = (partitionY == y) ? 10000000 : nums2[partitionY];
        if (maxLeftX <= minRightY && maxLeftY <= minRightX) {
            if ((x + y) % 2 == 0) {
                double a = maxLeftX > maxLeftY ? maxLeftX : maxLeftY;
                double b = minRightX < minRightY ? minRightX : minRightY;
                return (a + b) / 2.0;
            } else {
                return maxLeftX > maxLeftY ? maxLeftX : maxLeftY;
            }
        } else if (maxLeftX > minRightY) {
            high = partitionX - 1;
        } else {
            low = partitionX + 1;
        }
    }
    return 0.0;
}`,
      cpp: `class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);
        int x = nums1.size(), y = nums2.size();
        int low = 0, high = x;
        while (low <= high) {
            int partitionX = (low + high) / 2;
            int partitionY = (x + y + 1) / 2 - partitionX;
            int maxLeftX = (partitionX == 0) ? -10000000 : nums1[partitionX - 1];
            int minRightX = (partitionX == x) ? 10000000 : nums1[partitionX];
            int maxLeftY = (partitionY == 0) ? -10000000 : nums2[partitionY - 1];
            int minRightY = (partitionY == y) ? 10000000 : nums2[partitionY];
            if (maxLeftX <= minRightY && maxLeftY <= minRightX) {
                if ((x + y) % 2 == 0) {
                    return (max(maxLeftX, maxLeftY) + min(minRightX, minRightY)) / 2.0;
                } else {
                    return max(maxLeftX, maxLeftY);
                }
            } else if (maxLeftX > minRightY) {
                high = partitionX - 1;
            } else {
                low = partitionX + 1;
            }
        }
        return 0.0;
    }
};`,
    },
  },

  {
    id: 'largest-rectangle',
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    description: 'Given an array of integers `heights` representing the histogram\'s bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.',
    examples: [{ input: 'heights = [2,1,5,6,2,3]', output: '10', explanation: 'The largest rectangle is shown in the shaded area, which has an area = 10 units.' }],
    testArgs: [[2, 1, 5, 6, 2, 3]],
    expected: 10,
    entry: { python: { fn: 'largestRectangleArea' }, javascript: { fn: 'largestRectangleArea' }, c: { fn: 'largestRectangleArea' }, cpp: { className: 'Solution', fn: 'largestRectangleArea' }, java: { className: 'Solution', fn: 'largestRectangleArea' }, csharp: { className: 'Solution', fn: 'largestRectangleArea' } },
    concepts: [{ key: 'stack', suggest: 'Use a monotonic increasing stack to efficiently track the boundaries of rectangles.' }],
    guided: [
      { match: 'stack', title: 'Monotonic Stack', text: 'Store indices of the bars in increasing order of heights.' }
    ],
    starter: {
      python: `def largestRectangleArea(heights):
    stack = []
    max_area = 0
    for i in range(len(heights) + 1):
        h = heights[i] if i < len(heights) else 0
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            width = i if not stack else i - stack[-1] - 1
            max_area = max(max_area, height * width)
        stack.append(i)
    return max_area`,
      javascript: `function largestRectangleArea(heights) {
  const stack = [];
  let maxArea = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length > 0 && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()];
      const width = stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
      maxArea = Math.max(maxArea, height * width);
    }
    stack.push(i);
  }
  return maxArea;
}`,
      csharp: `class Solution {
  public int largestRectangleArea(int[] heights) {
    Stack<int> stack = new Stack<>();
    int maxArea = 0;
    for (int i = 0; i <= heights.Length; i++) {
      int h = (i == heights.Length ? 0 : heights[i]);
      while (!stack.Count == 0 && heights[stack.peek()] > h) {
        int height = heights[stack.Pop()];
        int width = stack.Count == 0 ? i : i - stack.peek() - 1;
        maxArea = Math.Max(maxArea, height * width);
      }
      stack.Push(i);
    }
    return maxArea;
  }
}`,
      java: `class Solution {
  public int largestRectangleArea(int[] heights) {
    Stack<Integer> stack = new Stack<>();
    int maxArea = 0;
    for (int i = 0; i <= heights.length; i++) {
      int h = (i == heights.length ? 0 : heights[i]);
      while (!stack.isEmpty() && heights[stack.peek()] > h) {
        int height = heights[stack.pop()];
        int width = stack.isEmpty() ? i : i - stack.peek() - 1;
        maxArea = Math.max(maxArea, height * width);
      }
      stack.push(i);
    }
    return maxArea;
  }
}`,
      c: `int largestRectangleArea(int* heights, int heightsSize) {
    int stack[100000];
    int top = -1;
    int maxArea = 0;
    for (int i = 0; i <= heightsSize; i++) {
        int h = (i == heightsSize) ? 0 : heights[i];
        while (top >= 0 && heights[stack[top]] > h) {
            int height = heights[stack[top--]];
            int width = (top == -1) ? i : i - stack[top] - 1;
            if (height * width > maxArea) maxArea = height * width;
        }
        stack[++top] = i;
    }
    return maxArea;
}`,
      cpp: `class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        stack<int> st;
        int maxArea = 0;
        for (int i = 0; i <= heights.size(); i++) {
            int h = (i == heights.size()) ? 0 : heights[i];
            while (!st.empty() && heights[st.top()] > h) {
                int height = heights[st.top()]; st.pop();
                int width = st.empty() ? i : i - st.top() - 1;
                maxArea = max(maxArea, height * width);
            }
            st.push(i);
        }
        return maxArea;
    }
};`,
    },
  },

  {
    id: 'edit-distance',
    title: 'Edit Distance',
    difficulty: 'Hard',
    description: 'Given two strings `word1` and `word2`, return the minimum number of operations required to convert `word1` to `word2`.\n\nYou have the following three operations permitted on a word: Insert a character, Delete a character, Replace a character.',
    examples: [{ input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: 'horse -> rorse (replace h with r)\\nrorse -> rose (remove r)\\nrose -> ros (remove e)' }],
    testArgs: ['horse', 'ros'],
    expected: 3,
    entry: { python: { fn: 'minDistance' }, javascript: { fn: 'minDistance' }, c: { fn: 'minDistance' }, cpp: { className: 'Solution', fn: 'minDistance' }, java: { className: 'Solution', fn: 'minDistance' }, csharp: { className: 'Solution', fn: 'minDistance' } },
    concepts: [{ key: 'dp', suggest: 'Use a 2D dynamic programming grid where dp[i][j] represents the edit distance between prefixes of lengths i and j.' }],
    guided: [
      { match: 'dp\\[', title: '2D Array', text: 'Initialize a 2D DP array.' }
    ],
    starter: {
      python: `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i-1] == word2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(dp[i-1][j-1], dp[i][j-1], dp[i-1][j])
    return dp[m][n]`,
      javascript: `function minDistance(word1, word2) {
  const m = word1.length;
  const n = word2.length;
  const dp = [];
  for (let i = 0; i <= m; i++) {
    dp.push([]);
    for (let j = 0; j <= n; j++) dp[i].push(0);
  }
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i-1] === word2[j-1]) {
        dp[i][j] = dp[i-1][j-1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i-1][j-1], dp[i][j-1], dp[i-1][j]);
      }
    }
  }
  return dp[m][n];
}`,
      csharp: `class Solution {
  public int minDistance(string word1, string word2) {
    int m = word1.Length;
    int n = word2.Length;
    int[][] dp = new int[m + 1][n + 1];
    for (int k = 0; k <= m; k++) dp[k] = new int[n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
      for (int j = 1; j <= n; j++) {
        if (word1[i-1] == word2[j-1]) {
          dp[i][j] = dp[i-1][j-1];
        } else {
          dp[i][j] = 1 + Math.Min(Math.Min(dp[i-1][j-1], dp[i][j-1]), dp[i-1][j]);
        }
      }
    }
    return dp[m][n];
  }
}`,
      java: `class Solution {
  public int minDistance(String word1, String word2) {
    int m = word1.length();
    int n = word2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int k = 0; k <= m; k++) dp[k] = new int[n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
      for (int j = 1; j <= n; j++) {
        if (word1.charAt(i-1) == word2.charAt(j-1)) {
          dp[i][j] = dp[i-1][j-1];
        } else {
          dp[i][j] = 1 + Math.min(Math.min(dp[i-1][j-1], dp[i][j-1]), dp[i-1][j]);
        }
      }
    }
    return dp[m][n];
  }
}`,
      c: `int minDistance(char * word1, char * word2) {
    int m = strlen(word1), n = strlen(word2);
    int dp[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (word1[i - 1] == word2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                int a = dp[i - 1][j];
                int b = dp[i][j - 1];
                int c = dp[i - 1][j - 1];
                int min_val = a < b ? a : b;
                min_val = min_val < c ? min_val : c;
                dp[i][j] = min_val + 1;
            }
        }
    }
    return dp[m][n];
}`,
      cpp: `class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.length(), n = word2.length();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1[i - 1] == word2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]}) + 1;
                }
            }
        }
        return dp[m][n];
    }
};`,
    },
  },

  {
    id: 'sliding-window-max',
    title: 'Sliding Window Maximum',
    difficulty: 'Hard',
    description: 'You are given an array of integers `nums`, there is a sliding window of size `k` which is moving from the very left of the array to the very right. You can only see the `k` numbers in the window. Each time the sliding window moves right by one position.\n\nReturn the max sliding window.',
    examples: [{ input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', output: '[3,3,5,5,6,7]', explanation: 'Window positions produce maximums respectively.' }],
    testArgs: [[1, 3, -1, -3, 5, 3, 6, 7], 3],
    expected: [3, 3, 5, 5, 6, 7],
    entry: { python: { fn: 'maxSlidingWindow' }, javascript: { fn: 'maxSlidingWindow' }, c: { fn: 'maxSlidingWindow' }, cpp: { className: 'Solution', fn: 'maxSlidingWindow' }, java: { className: 'Solution', fn: 'maxSlidingWindow' }, csharp: { className: 'Solution', fn: 'maxSlidingWindow' } },
    concepts: [{ key: 'slidingWindow', suggest: 'Use a double-ended queue (deque) to store indices of elements in descending order.' }],
    guided: [
      { match: 'deque', title: 'Monotonic Deque', text: 'Store indices and maintain monotonic decreasing order of values.' }
    ],
    starter: {
      python: `def maxSlidingWindow(nums, k):
    import collections
    q = collections.deque()
    res = []
    for i in range(len(nums)):
        while q and q[0] < i - k + 1:
            q.popleft()
        while q and nums[q[-1]] < nums[i]:
            q.pop()
        q.append(i)
        if i >= k - 1:
            res.append(nums[q[0]])
    return res`,
      javascript: `function maxSlidingWindow(nums, k) {
  const q = [];
  const res = [];
  for (let i = 0; i < nums.length; i++) {
    while (q.length > 0 && q[0] < i - k + 1) {
      q.shift();
    }
    while (q.length > 0 && nums[q[q.length - 1]] < nums[i]) {
      q.pop();
    }
    q.push(i);
    if (i >= k - 1) {
      res.push(nums[q[0]]);
    }
  }
  return res;
}`,
      csharp: `class Solution {
  public int[] maxSlidingWindow(int[] nums, int k) {
    Deque<int> q = new LinkedList<>();
    int[] res = new int[nums.Length - k + 1];
    int resIdx = 0;
    for (int i = 0; i < nums.Length; i++) {
      while (!q.Count == 0 && q.peekFirst() < i - k + 1) {
        q.pollFirst();
      }
      while (!q.Count == 0 && nums[q.peekLast()] < nums[i]) {
        q.pollLast();
      }
      q.offerLast(i);
      if (i >= k - 1) {
        res[resIdx++] = nums[q.peekFirst()];
      }
    }
    return res;
  }
}`,
      java: `class Solution {
  public int[] maxSlidingWindow(int[] nums, int k) {
    Deque<Integer> q = new LinkedList<>();
    int[] res = new int[nums.length - k + 1];
    int resIdx = 0;
    for (int i = 0; i < nums.length; i++) {
      while (!q.isEmpty() && q.peekFirst() < i - k + 1) {
        q.pollFirst();
      }
      while (!q.isEmpty() && nums[q.peekLast()] < nums[i]) {
        q.pollLast();
      }
      q.offerLast(i);
      if (i >= k - 1) {
        res[resIdx++] = nums[q.peekFirst()];
      }
    }
    return res;
  }
}`,
      c: `int* maxSlidingWindow(int* nums, int numsSize, int k, int* returnSize) {
    int* res = (int*)malloc((numsSize - k + 1) * sizeof(int));
    *returnSize = numsSize - k + 1;
    int q[100000];
    int head = 0, tail = 0;
    for (int i = 0; i < numsSize; i++) {
        while (head < tail && q[head] < i - k + 1) head++;
        while (head < tail && nums[q[tail - 1]] < nums[i]) tail--;
        q[tail++] = i;
        if (i >= k - 1) res[i - k + 1] = nums[q[head]];
    }
    return res;
}`,
      cpp: `class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq;
        vector<int> res;
        for (int i = 0; i < nums.size(); i++) {
            if (!dq.empty() && dq.front() < i - k + 1) dq.pop_front();
            while (!dq.empty() && nums[dq.back()] < nums[i]) dq.pop_back();
            dq.push_back(i);
            if (i >= k - 1) res.push_back(nums[dq.front()]);
        }
        return res;
    }
};`,
    },
  },

  {
    id: 'n-queens',
    title: 'N-Queens',
    difficulty: 'Hard',
    description: 'The n-queens puzzle is the problem of placing `n` queens on an `n x n` chessboard such that no two queens attack each other.\n\nGiven an integer `n`, return all distinct solutions to the n-queens puzzle. You may return the answer in any order.',
    examples: [{ input: 'n = 4', output: '[[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]', explanation: 'There are two distinct solutions to the 4-queens puzzle.' }],
    testArgs: [4],
    expected: [[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]],
    entry: { python: { fn: 'solveNQueens' }, javascript: { fn: 'solveNQueens' }, c: { fn: 'unknown' }, cpp: { className: 'Solution', fn: 'solveNQueens' }, java: { className: 'Solution', fn: 'solveNQueens' }, csharp: { className: 'Solution', fn: 'solveNQueens' } },
    concepts: [{ key: 'backtracking', suggest: 'Use backtracking to place queens row by row while tracking attacked columns and diagonals.' }],
    guided: [
      { match: 'backtrack|solve|dfs', title: 'Recursive Function', text: 'Create a recursive function to try placing a queen on each row.' },
      { match: 'col|diag|anti', title: 'Track attacks', text: 'Use sets or boolean arrays to remember which columns and diagonals are already attacked.' }
    ],
    starter: {
      python: `def solveNQueens(n):
    cols = set()
    posDiag = set() # (r + c)
    negDiag = set() # (r - c)
    res = []
    board = [["."] * n for _ in range(n)]

    def backtrack(r):
        if r == n:
            copy = ["".join(row) for row in board]
            res.append(copy)
            return

        for c in range(n):
            if c in cols or (r + c) in posDiag or (r - c) in negDiag:
                continue

            cols.add(c)
            posDiag.add(r + c)
            negDiag.add(r - c)
            board[r][c] = "Q"

            backtrack(r + 1)

            cols.remove(c)
            posDiag.remove(r + c)
            negDiag.remove(r - c)
            board[r][c] = "."

    backtrack(0)
    return res`,
      javascript: `function solveNQueens(n) {
  const cols = new Set();
  const posDiag = new Set();
  const negDiag = new Set();
  const res = [];
  const board = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) row.push('.');
    board.push(row);
  }

  function backtrack(r, n, board, res, cols, posDiag, negDiag) {
    if (r === n) {
      const copy = [];
      for (let i = 0; i < n; i++) {
        copy.push(board[i].join(''));
      }
      res.push(copy);
      return;
    }

    for (let c = 0; c < n; c++) {
      if (cols.has(c) || posDiag.has(r + c) || negDiag.has(r - c)) {
        continue;
      }

      cols.add(c);
      posDiag.add(r + c);
      negDiag.add(r - c);
      board[r][c] = 'Q';

      backtrack(r + 1, n, board, res, cols, posDiag, negDiag);

      cols.delete(c);
      posDiag.delete(r + c);
      negDiag.delete(r - c);
      board[r][c] = '.';
    }
  }

  backtrack(0, n, board, res, cols, posDiag, negDiag);
  return res;
}`,
      csharp: `class Solution {
  public List<List<string> > solveNQueens(int n) {
    List<List<string> > res = new List<>();
    char[][] board = new char[n][n];
    for (int i = 0; i < n; i++) {
      board[i] = new char[n];
      for (int j = 0; j < n; j++) {
        board[i][j] = '.';
      }
    }
    bool[] cols = new bool[n];
    bool[] posDiag = new bool[2 * n];
    bool[] negDiag = new bool[2 * n];
    
    backtrack(0, n, board, res, cols, posDiag, negDiag);
    return res;
  }
  
  private void backtrack(int r, int n, char[][] board, List<List<string> > res, bool[] cols, bool[] posDiag, bool[] negDiag) {
    if (r == n) {
      List<string> copy = new List<>();
      for (int i = 0; i < n; i++) {
        string s = "";
        for (int j = 0; j < n; j++) {
          s += board[i][j];
        }
        copy.Add(s);
      }
      res.Add(copy);
      return;
    }
    
    for (int c = 0; c < n; c++) {
      if (cols[c] || posDiag[r + c] || negDiag[r - c + n]) {
        continue;
      }
      
      cols[c] = true;
      posDiag[r + c] = true;
      negDiag[r - c + n] = true;
      board[r][c] = 'Q';
      
      backtrack(r + 1, n, board, res, cols, posDiag, negDiag);
      
      cols[c] = false;
      posDiag[r + c] = false;
      negDiag[r - c + n] = false;
      board[r][c] = '.';
    }
  }
}`,
      java: `class Solution {
  public List<List<String> > solveNQueens(int n) {
    List<List<String> > res = new ArrayList<>();
    char[][] board = new char[n][n];
    for (int i = 0; i < n; i++) {
      board[i] = new char[n];
      for (int j = 0; j < n; j++) {
        board[i][j] = '.';
      }
    }
    boolean[] cols = new boolean[n];
    boolean[] posDiag = new boolean[2 * n];
    boolean[] negDiag = new boolean[2 * n];
    
    backtrack(0, n, board, res, cols, posDiag, negDiag);
    return res;
  }
  
  private void backtrack(int r, int n, char[][] board, List<List<String> > res, boolean[] cols, boolean[] posDiag, boolean[] negDiag) {
    if (r == n) {
      List<String> copy = new ArrayList<>();
      for (int i = 0; i < n; i++) {
        String s = "";
        for (int j = 0; j < n; j++) {
          s += board[i][j];
        }
        copy.add(s);
      }
      res.add(copy);
      return;
    }
    
    for (int c = 0; c < n; c++) {
      if (cols[c] || posDiag[r + c] || negDiag[r - c + n]) {
        continue;
      }
      
      cols[c] = true;
      posDiag[r + c] = true;
      negDiag[r - c + n] = true;
      board[r][c] = 'Q';
      
      backtrack(r + 1, n, board, res, cols, posDiag, negDiag);
      
      cols[c] = false;
      posDiag[r + c] = false;
      negDiag[r - c + n] = false;
      board[r][c] = '.';
    }
  }
}`,
      c: `char *** solveNQueens(int n, int* returnSize, int** returnColumnSizes) {
    *returnSize = 0;
    return NULL;
}`,
      cpp: `class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> res;
        vector<string> board(n, string(n, '.'));
        solve(0, board, res, n);
        return res;
    }
    
    void solve(int row, vector<string>& board, vector<vector<string>>& res, int n) {
        if (row == n) {
            res.push_back(board);
            return;
        }
        for (int col = 0; col < n; col++) {
            if (isValid(board, row, col, n)) {
                board[row][col] = 'Q';
                solve(row + 1, board, res, n);
                board[row][col] = '.';
            }
        }
    }
    
    bool isValid(vector<string>& board, int row, int col, int n) {
        for (int i = 0; i < row; i++) if (board[i][col] == 'Q') return false;
        for (int i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) if (board[i][j] == 'Q') return false;
        for (int i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) if (board[i][j] == 'Q') return false;
        return true;
    }
};`,
    },
  },

  {
    id: 'first-missing-positive',
    title: 'First Missing Positive',
    difficulty: 'Hard',
    description: 'Given an unsorted integer array `nums`, return the smallest missing positive integer.\n\nYou must implement an algorithm that runs in O(n) time and uses constant extra space.',
    examples: [{ input: 'nums = [3,4,-1,1]', output: '2', explanation: '1 is in the array but 2 is missing.' }],
    testArgs: [[3, 4, -1, 1]],
    expected: 2,
    entry: { python: { fn: 'firstMissingPositive' }, javascript: { fn: 'firstMissingPositive' }, c: { fn: 'firstMissingPositive' }, cpp: { className: 'Solution', fn: 'firstMissingPositive' }, java: { className: 'Solution', fn: 'firstMissingPositive' }, csharp: { className: 'Solution', fn: 'firstMissingPositive' } },
    concepts: [{ key: 'cyclicSort', suggest: 'Use cyclic sort to place each number x at index x-1. Then find the first missing one.' }],
    guided: [
      { match: 'while', title: 'Swap Loop', text: 'Keep swapping elements until the current number is at its correct index.' }
    ],
    starter: {
      python: `def firstMissingPositive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            # swap
            temp = nums[nums[i] - 1]
            nums[nums[i] - 1] = nums[i]
            nums[i] = temp
            
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
            
    return n + 1`,
      javascript: `function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const temp = nums[nums[i] - 1];
      nums[nums[i] - 1] = nums[i];
      nums[i] = temp;
    }
  }
  
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) {
      return i + 1;
    }
  }
  
  return n + 1;
}`,
      csharp: `class Solution {
  public int firstMissingPositive(int[] nums) {
    int n = nums.Length;
    for (int i = 0; i < n; i++) {
      while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
        int temp = nums[nums[i] - 1];
        nums[nums[i] - 1] = nums[i];
        nums[i] = temp;
      }
    }
    
    for (int i = 0; i < n; i++) {
      if (nums[i] != i + 1) {
        return i + 1;
      }
    }
    
    return n + 1;
  }
}`,
      java: `class Solution {
  public int firstMissingPositive(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
      while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
        int temp = nums[nums[i] - 1];
        nums[nums[i] - 1] = nums[i];
        nums[i] = temp;
      }
    }
    
    for (int i = 0; i < n; i++) {
      if (nums[i] != i + 1) {
        return i + 1;
      }
    }
    
    return n + 1;
  }
}`,
      c: `int firstMissingPositive(int* nums, int numsSize) {
    for (int i = 0; i < numsSize; i++) {
        while (nums[i] > 0 && nums[i] <= numsSize && nums[nums[i] - 1] != nums[i]) {
            int temp = nums[nums[i] - 1];
            nums[nums[i] - 1] = nums[i];
            nums[i] = temp;
        }
    }
    for (int i = 0; i < numsSize; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return numsSize + 1;
}`,
      cpp: `class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {
        int n = nums.size();
        for (int i = 0; i < n; i++) {
            while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                swap(nums[i], nums[nums[i] - 1]);
            }
        }
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) return i + 1;
        }
        return n + 1;
    }
};`,
    },
  },

  {
    id: 'regular-expression-matching',
    title: 'Regular Expression Matching',
    difficulty: 'Hard',
    description: 'Given an input string `s` and a pattern `p`, implement regular expression matching with support for `.` and `*` where:\n\n* `.` Matches any single character.\n* `*` Matches zero or more of the preceding element.\n\nThe matching should cover the entire input string (not partial).',
    examples: [{ input: 's = "aab", p = "c*a*b"', output: 'true', explanation: 'c can be repeated 0 times, a can be repeated 2 times. Therefore, it matches "aab".' }],
    testArgs: ["aab", "c*a*b"],
    expected: true,
    entry: { python: { fn: 'isMatch' }, javascript: { fn: 'isMatch' }, c: { fn: 'isMatch' }, cpp: { className: 'Solution', fn: 'isMatch' }, java: { className: 'Solution', fn: 'isMatch' }, csharp: { className: 'Solution', fn: 'isMatch' } },
    concepts: [{ key: 'dp', suggest: 'Use a 2D dynamic programming array where dp[i][j] represents if s[0..i] matches p[0..j].' }],
    guided: [
      { match: 'dp\\[', title: 'DP Initialization', text: 'Initialize the 2D boolean array.' }
    ],
    starter: {
      python: `def isMatch(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    
    for j in range(2, n + 1):
        if p[j-1] == '*':
            dp[0][j] = dp[0][j-2]
            
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j-1] == '.' or p[j-1] == s[i-1]:
                dp[i][j] = dp[i-1][j-1]
            elif p[j-1] == '*':
                dp[i][j] = dp[i][j-2]
                if p[j-2] == '.' or p[j-2] == s[i-1]:
                    dp[i][j] = dp[i][j] or dp[i-1][j]
                    
    return dp[m][n]`,
      javascript: `function isMatch(s, p) {
  const m = s.length;
  const n = p.length;
  const dp = [];
  for (let i = 0; i <= m; i++) {
    dp.push([]);
    for (let j = 0; j <= n; j++) dp[i].push(false);
  }
  dp[0][0] = true;
  
  for (let j = 2; j <= n; j++) {
    if (p[j-1] === '*') {
      dp[0][j] = dp[0][j-2];
    }
  }
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j-1] === '.' || p[j-1] === s[i-1]) {
        dp[i][j] = dp[i-1][j-1];
      } else if (p[j-1] === '*') {
        dp[i][j] = dp[i][j-2];
        if (p[j-2] === '.' || p[j-2] === s[i-1]) {
          dp[i][j] = dp[i][j] || dp[i-1][j];
        }
      }
    }
  }
  
  return dp[m][n];
}`,
      csharp: `class Solution {
  public bool isMatch(string s, string p) {
    int m = s.Length;
    int n = p.Length;
    bool[][] dp = new bool[m + 1][n + 1];
    for (int k = 0; k <= m; k++) dp[k] = new bool[n + 1];
    dp[0][0] = true;
    
    for (int j = 2; j <= n; j++) {
      if (p[j-1] == '*') {
        dp[0][j] = dp[0][j-2];
      }
    }
    
    for (int i = 1; i <= m; i++) {
      for (int j = 1; j <= n; j++) {
        if (p[j-1] == '.' || p[j-1] == s[i-1]) {
          dp[i][j] = dp[i-1][j-1];
        } else if (p[j-1] == '*') {
          dp[i][j] = dp[i][j-2];
          if (p[j-2] == '.' || p[j-2] == s[i-1]) {
            dp[i][j] = dp[i][j] || dp[i-1][j];
          }
        }
      }
    }
    
    return dp[m][n];
  }
}`,
      java: `class Solution {
  public boolean isMatch(String s, String p) {
    int m = s.length();
    int n = p.length();
    boolean[][] dp = new boolean[m + 1][n + 1];
    for (int k = 0; k <= m; k++) dp[k] = new boolean[n + 1];
    dp[0][0] = true;
    
    for (int j = 2; j <= n; j++) {
      if (p.charAt(j-1) == '*') {
        dp[0][j] = dp[0][j-2];
      }
    }
    
    for (int i = 1; i <= m; i++) {
      for (int j = 1; j <= n; j++) {
        if (p.charAt(j-1) == '.' || p.charAt(j-1) == s.charAt(i-1)) {
          dp[i][j] = dp[i-1][j-1];
        } else if (p.charAt(j-1) == '*') {
          dp[i][j] = dp[i][j-2];
          if (p.charAt(j-2) == '.' || p.charAt(j-2) == s.charAt(i-1)) {
            dp[i][j] = dp[i][j] || dp[i-1][j];
          }
        }
      }
    }
    
    return dp[m][n];
  }
}`,
      c: `bool isMatch(char * s, char * p) {
    int m = strlen(s), n = strlen(p);
    bool dp[m + 1][n + 1];
    memset(dp, false, sizeof(dp));
    dp[0][0] = true;
    for (int j = 1; j <= n; j++) {
        if (p[j - 1] == '*') dp[0][j] = dp[0][j - 2];
    }
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (p[j - 1] == s[i - 1] || p[j - 1] == '.') {
                dp[i][j] = dp[i - 1][j - 1];
            } else if (p[j - 1] == '*') {
                dp[i][j] = dp[i][j - 2];
                if (p[j - 2] == s[i - 1] || p[j - 2] == '.') {
                    dp[i][j] = dp[i][j] || dp[i - 1][j];
                }
            }
        }
    }
    return dp[m][n];
}`,
      cpp: `class Solution {
public:
    bool isMatch(string s, string p) {
        int m = s.length(), n = p.length();
        vector<vector<bool>> dp(m + 1, vector<bool>(n + 1, false));
        dp[0][0] = true;
        for (int j = 1; j <= n; j++) {
            if (p[j - 1] == '*') dp[0][j] = dp[0][j - 2];
        }
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (p[j - 1] == s[i - 1] || p[j - 1] == '.') {
                    dp[i][j] = dp[i - 1][j - 1];
                } else if (p[j - 1] == '*') {
                    dp[i][j] = dp[i][j - 2];
                    if (p[j - 2] == s[i - 1] || p[j - 2] == '.') {
                        dp[i][j] = dp[i][j] || dp[i - 1][j];
                    }
                }
            }
        }
        return dp[m][n];
    }
};`,
    },
  },

  {
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    description: 'Given two strings `s` and `t` of lengths `m` and `n` respectively, return the minimum window substring of `s` such that every character in `t` (including duplicates) is included in the window. If there is no such substring, return the empty string `""`.',
    examples: [{ input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"', explanation: 'The minimum window substring "BANC" includes A, B, and C from string t.' }],
    testArgs: ["ADOBECODEBANC", "ABC"],
    expected: "BANC",
    entry: { python: { fn: 'minWindow' }, javascript: { fn: 'minWindow' }, c: { fn: 'unknown' }, cpp: { className: 'Solution', fn: 'minWindow' }, java: { className: 'Solution', fn: 'minWindow' }, csharp: { className: 'Solution', fn: 'minWindow' } },
    concepts: [{ key: 'slidingWindow', suggest: 'Use a sliding window with left and right pointers, and a hash map to track required character frequencies.' }],
    guided: [
      { match: 'map|count', title: 'Frequency Map', text: 'Count the characters in t.' },
      { match: 'left =', title: 'Left Pointer', text: 'Initialize left pointer.' }
    ],
    starter: {
      python: `def minWindow(s, t):
    if not t or not s:
        return ""
        
    dict_t = {}
    for c in t:
        dict_t[c] = dict_t.get(c, 0) + 1
        
    required = len(dict_t)
    l, r = 0, 0
    formed = 0
    window_counts = {}
    
    ans = float("inf"), None, None
    
    while r < len(s):
        c = s[r]
        window_counts[c] = window_counts.get(c, 0) + 1
        
        if c in dict_t and window_counts[c] == dict_t[c]:
            formed += 1
            
        while l <= r and formed == required:
            c = s[l]
            if r - l + 1 < ans[0]:
                ans = (r - l + 1, l, r)
                
            window_counts[c] -= 1
            if c in dict_t and window_counts[c] < dict_t[c]:
                formed -= 1
                
            l += 1
            
        r += 1
        
    return "" if ans[0] == float("inf") else s[ans[1] : ans[2] + 1]`,
      javascript: `function minWindow(s, t) {
  if (s.length === 0 || t.length === 0) return "";
  
  const dictT = new Map();
  for (let i = 0; i < t.length; i++) {
    const count = dictT.get(t[i]) || 0;
    dictT.set(t[i], count + 1);
  }
  
  const required = dictT.size;
  let l = 0, r = 0;
  let formed = 0;
  const windowCounts = new Map();
  let ans = [-1, 0, 0];
  
  while (r < s.length) {
    let c = s[r];
    let count = windowCounts.get(c) || 0;
    windowCounts.set(c, count + 1);
    
    if (dictT.has(c) && windowCounts.get(c) === dictT.get(c)) {
      formed++;
    }
    
    while (l <= r && formed === required) {
      c = s[l];
      if (ans[0] === -1 || r - l + 1 < ans[0]) {
        ans[0] = r - l + 1;
        ans[1] = l;
        ans[2] = r;
      }
      
      windowCounts.set(c, windowCounts.get(c) - 1);
      if (dictT.has(c) && windowCounts.get(c) < dictT.get(c)) {
        formed--;
      }
      
      l++;
    }
    r++;
  }
  
  return ans[0] === -1 ? "" : s.substring(ans[1], ans[2] + 1);
}`,
      csharp: `class Solution {
  public string minWindow(string s, string t) {
    if (s.Length == 0 || t.Length == 0) return "";
    
    Dictionary<char, int> dictT = new Dictionary<>();
    for (int i = 0; i < t.Length; i++) {
      int count = dictT.getOrDefault(t[i], 0);
      dictT[t[i]] = count + 1;
    }
    
    int required = dictT.Count;
    int l = 0, r = 0;
    int formed = 0;
    Dictionary<char, int> windowCounts = new Dictionary<>();
    int[] ans = {-1, 0, 0};
    
    while (r < s.Length) {
      char c = s[r];
      int count = windowCounts.getOrDefault(c, 0);
      windowCounts[c] = count + 1;
      
      if (dictT.ContainsKey(c) && windowCounts[c].intValue() == dictT[c].intValue()) {
        formed++;
      }
      
      while (l <= r && formed == required) {
        c = s[l];
        if (ans[0] == -1 || r - l + 1 < ans[0]) {
          ans[0] = r - l + 1;
          ans[1] = l;
          ans[2] = r;
        }
        
        windowCounts[c] = windowCounts[c] - 1;
        if (dictT.ContainsKey(c) && windowCounts[c].intValue() < dictT[c].intValue()) {
          formed--;
        }
        
        l++;
      }
      r++;
    }
    
    return ans[0] == -1 ? "" : s.substring(ans[1], ans[2] + 1);
  }
}`,
      java: `class Solution {
  public String minWindow(String s, String t) {
    if (s.length() == 0 || t.length() == 0) return "";
    
    Map<Character, Integer> dictT = new HashMap<>();
    for (int i = 0; i < t.length(); i++) {
      int count = dictT.getOrDefault(t.charAt(i), 0);
      dictT.put(t.charAt(i), count + 1);
    }
    
    int required = dictT.size();
    int l = 0, r = 0;
    int formed = 0;
    Map<Character, Integer> windowCounts = new HashMap<>();
    int[] ans = new int[]{-1, 0, 0};
    
    while (r < s.length()) {
      char c = s.charAt(r);
      int count = windowCounts.getOrDefault(c, 0);
      windowCounts.put(c, count + 1);
      
      if (dictT.containsKey(c) && windowCounts.get(c) == dictT.get(c)) {
        formed++;
      }
      
      while (l <= r && formed == required) {
        c = s.charAt(l);
        if (ans[0] == -1 || r - l + 1 < ans[0]) {
          ans[0] = r - l + 1;
          ans[1] = l;
          ans[2] = r;
        }
        
        windowCounts.put(c, windowCounts.get(c) - 1);
        if (dictT.containsKey(c) && windowCounts.get(c) < dictT.get(c)) {
          formed--;
        }
        
        l++;
      }
      r++;
    }
    
    return ans[0] == -1 ? "" : s.substring(ans[1], ans[2] + 1);
  }
}`,
      c: `char * minWindow(char * s, char * t) {
    int m = strlen(s), n = strlen(t);
    if (m < n) return "";
    int map[256] = {0};
    for (int i = 0; i < n; i++) map[t[i]]++;
    int left = 0, count = 0, minLen = 1000000, start = 0;
    for (int right = 0; right < m; right++) {
        if (map[s[right]] > 0) count++;
        map[s[right]]--;
        while (count == n) {
            if (right - left + 1 < minLen) {
                minLen = right - left + 1;
                start = left;
            }
            map[s[left]]++;
            if (map[s[left]] > 0) count--;
            left++;
        }
    }
    if (minLen == 1000000) return "";
    char* res = (char*)malloc((minLen + 1) * sizeof(char));
    strncpy(res, s + start, minLen);
    res[minLen] = '\0';
    return res;
}`,
      cpp: `class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> map(128, 0);
        for (char c : t) map[c]++;
        int left = 0, count = 0, minLen = INT_MAX, start = 0;
        for (int right = 0; right < s.length(); right++) {
            if (map[s[right]] > 0) count++;
            map[s[right]]--;
            while (count == t.length()) {
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    start = left;
                }
                map[s[left]]++;
                if (map[s[left]] > 0) count--;
                left++;
            }
        }
        return minLen == INT_MAX ? "" : s.substr(start, minLen);
    }
};`,
    },
  }
];

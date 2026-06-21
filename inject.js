import fs from 'fs';

let content = fs.readFileSync('src/data/problems.js', 'utf8');

const solutions = {
  'two-sum': {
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
};`
  },
  'valid-parentheses': {
    c: `bool isValid(char * s) {
    char stack[10000];
    int top = -1;
    for (int i = 0; s[i] != '\\0'; i++) {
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
};`
  },
  'reverse-linked-list': {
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
};`
  },
  'linked-list-cycle': {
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
};`
  },
  'binary-search': {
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
};`
  },
  'max-subarray': {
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
};`
  },
  'climbing-stairs': {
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
};`
  },
  'merge-two-sorted-lists': {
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
};`
  },
  'longest-substring': {
    c: `int lengthOfLongestSubstring(char * s) {
    int map[256] = {0};
    int left = 0, maxLen = 0;
    for (int right = 0; s[right] != '\\0'; right++) {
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
};`
  },
  'trapping-rain-water': {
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
};`
  },
  'median-two-sorted': {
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
};`
  },
  'largest-rectangle': {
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
};`
  },
  'edit-distance': {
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
};`
  },
  'sliding-window-max': {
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
};`
  },
  'n-queens': {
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
};`
  },
  'first-missing-positive': {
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
};`
  },
  'regular-expression-matching': {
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
};`
  },
  'minimum-window-substring': {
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
    res[minLen] = '\\0';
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
};`
  }
};

let lines = content.split('\n');

for (const [id, starter] of Object.entries(solutions)) {
  const marker = `    id: '${id}',`;
  const idx = lines.findIndex(l => l.includes(marker));
  if (idx !== -1) {
    let j = idx;
    while (j < lines.length) {
      if (lines[j].includes('starter: {')) {
        j++;
        while (j < lines.length) {
          if (lines[j].includes('java: `')) {
            while (j < lines.length && !lines[j].includes('`,')) j++;
            break;
          }
          j++;
        }
        break;
      }
      j++;
    }
    if (j < lines.length) {
      lines.splice(j + 1, 0, `      c: \`${starter.c}\`,`, `      cpp: \`${starter.cpp}\`,`);
    }
    
    const entryIdx = lines.findIndex((l, i) => i > idx && i < j && l.includes('entry: {'));
    if (entryIdx !== -1) {
      const fnRegexC = /^[a-zA-Z_0-9*]+\s+([a-zA-Z_0-9]+)\s*\(/m;
      const matchC = starter.c.match(fnRegexC);
      const fnNameC = matchC ? matchC[1] : 'unknown';
      
      const fnRegexCpp = /^[a-zA-Z_0-9<>,:\s]+\s+([a-zA-Z_0-9]+)\s*\(/m;
      const matchCpp = starter.cpp.match(fnRegexCpp);
      const fnNameCpp = matchCpp ? matchCpp[1] : 'unknown';
      
      lines[entryIdx] = lines[entryIdx].replace(
        "}, java: ",
        "}, c: { fn: '" + fnNameC + "' }, cpp: { className: 'Solution', fn: '" + fnNameCpp + "' }, java: "
      );
    }
  }
}

content = lines.join('\n');

content = content.replace(
  "  { id: 'java', label: 'Java', ext: 'java' },",
  "  { id: 'java', label: 'Java', ext: 'java' },\n  { id: 'cpp', label: 'C++', ext: 'cpp' },\n  { id: 'c', label: 'C', ext: 'c' },"
);

fs.writeFileSync('src/data/problems.js', content);
console.log('updated problems.js');

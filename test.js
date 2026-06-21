import { runCFamily } from './src/engine/index.js';

const code = `
class Solution {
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
};
`;

try {
  const entry = { className: 'Solution', fn: 'search', args: [ [1,2,3,4,5], 4 ] };
  const res = runCFamily(code, { entry, language: 'cpp' });
  if (res.error) console.error('Error:', res.error);
  console.log('Result:', res.retVal);
  console.log('Steps:', res.steps.length);
} catch (e) {
  console.error(e);
}

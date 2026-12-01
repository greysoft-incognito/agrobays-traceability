import { AuthService } from './AuthService';

describe('AuthService.normalizePhone', () => {
  it.each([
    ['0803 412 4417', '+2348034124417'],
    ['803 412 4417', '+2348034124417'],
    ['+234 803 412 4417', '+2348034124417'],
    ['2348034124417', '+2348034124417'],
  ])('%s → %s', (input, expected) => {
    expect(AuthService.normalizePhone(input)).toBe(expected);
  });
});

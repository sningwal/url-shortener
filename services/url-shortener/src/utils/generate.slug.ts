const charset = 'abcdefghijklmnopqrstuvwxyz0123456789';
export function generateRandomString(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return result;
}
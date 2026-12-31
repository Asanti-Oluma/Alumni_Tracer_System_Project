
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const PASSWORD_RULE_TEXT =
  'Password must be at least 8 characters and include at least one letter and one number.';


export function validateNewPassword(newPassword, confirmPassword) {
  if (!PASSWORD_RE.test(newPassword)) return PASSWORD_RULE_TEXT;
  if (newPassword !== confirmPassword) return 'Passwords do not match.';
  return '';
}

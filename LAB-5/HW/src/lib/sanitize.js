const INVISIBLE = /[​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;
const CONTROL = /\p{Cc}/gu;

// Cleans text that comes from a chat or an agent before it is shown or staged.
// Hidden characters are a common way to smuggle instructions past a human reader.
export function sanitizeText(value, maxLength = 1000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(INVISIBLE, '')
    .replace(/\s+/g, ' ')
    .replace(CONTROL, '')
    .trim()
    .slice(0, maxLength);
}

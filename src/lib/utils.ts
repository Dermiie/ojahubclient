export { cn } from 'cn';

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .map((name) => name[0])
    .join('')
    .toUpperCase();
}

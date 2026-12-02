export const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return dateFormat.format(date);
}

export function getGreeting(fullName: string): string {
  const firstName = fullName.trim().split(/\s+/)[0];
  const hour = new Date().getHours();

  let greeting: string;

  if (hour < 12) {
    greeting = 'Good morning';
  } else if (hour < 17) {
    greeting = 'Good afternoon';
  } else {
    greeting = 'Good evening';
  }

  return `${greeting}, ${firstName}`;
}

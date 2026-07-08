/**
 * Calculates the age of an issue from its creation date to now.
 * Returns an object with the total days and remaining hours.
 *
 * @param {string} createdDateString - ISO 8601 date string from Jira (e.g. "2024-03-15T10:30:00.000+0000")
 * @returns {{ days: number, hours: number }} - Age broken down into days and leftover hours
 */

export const calculateAge = (createdDateString) => {
  const createdDate = new Date(createdDateString);
  const now = new Date();

  // Total difference in milliseconds between now and the creation date
  const diffMs = now - createdDate;

  // Convert milliseconds to whole days and remaining hours
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  return { days, hours };
};

/**
 * Picks a Lozenge appearance based on how old the issue is.
 * - 0–6 days:   "new" (blue/purple — freshly created)
 * - 7–29 days:  "inprogress" (blue — moderate age)
 * - 30+ days:   "removed" (red — getting stale)
 *
 * @param {number} days - Number of whole days since the issue was created
 * @returns {string} - A valid Lozenge appearance value
 */

export const getAgeAppearance = (days) => {
  if (days < 7) return 'new';
  if (days < 30) return 'inprogress';
  return 'removed';
};
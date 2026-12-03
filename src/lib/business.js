// Checks business.json when the site builds, so a missing field stops the build
// with a message naming it instead of leaving a blank on the page.

export const REQUIRED = ['name', 'line', 'phone', 'tel', 'street', 'city', 'timeZone'];

export function checkBusiness(business) {
  for (const field of REQUIRED) {
    const value = business?.[field];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`business.json has no ${field}.`);
    }
  }
  if (!/^\+1\d{10}$/.test(business.tel)) {
    throw new Error(`business.json tel "${business.tel}" should look like +18045550167.`);
  }
  if (!/555-01\d\d/.test(business.phone)) {
    throw new Error('business.json phone should be a 555-01xx number, which is never assigned.');
  }
  return business;
}

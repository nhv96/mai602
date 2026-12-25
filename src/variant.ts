// A/B test switch, see docs/ab-test-decisions.md.
// ?s=1 is version A (transparent, the default), ?s=2 is version B (less transparent).
// The names are neutral so testers cannot tell which is which. The choice is remembered per browser tab,
// because the address loses "?s=" as soon as the tester clicks a link.
const KEY = 'carcheck.s'

/** True in version A. Screens use it to show or hide information, never to change the look. */
export function isTransparent(): boolean {
  const asked = new URLSearchParams(window.location.search).get('s')
  if (asked === '1' || asked === '2') sessionStorage.setItem(KEY, asked)
  return sessionStorage.getItem(KEY) !== '2'
}

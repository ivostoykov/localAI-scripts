/*
 * Name:        li-job
 * Description: Extract the open LinkedIn job: company, title, header details, hiring
 *              contact and, on request, the job description.
 * Pages:       https://www.linkedin.com/jobs/search-results/...  (the selected job)
 *              https://www.linkedin.com/jobs/view/<id>/
 * Params:      {"detail": true}   optional; include the job description (default false)
 * Schema:      {"type":"object","properties":{"detail":{"type":"boolean","description":"Include the full job description"}}}
 * Test:        /script li-job {"detail":true}
 * Returns:     {
 *                title:   ["Company", "Job title", "Location · posted · applicants", ...],
 *                contact: ["Name", "2nd", "Headline"] or [] when there is no hiring team,
 *                detail:  ["line", ...]   only when detail is true
 *              }
 *              or { error: "..." }
 * Last checked: 2026-12-21
 *
 * Paste only this body into Options → Scripts. The extension supplies `params`.
 */

const includeDetail = params?.detail === true;

// Only the job pane differs between the two pages; everything below is shared.
const path = location.pathname;
const columns = document.querySelectorAll('[data-component-type="LazyColumn"]');
const pane =
  path.startsWith('/jobs/search-results/') ? columns[1] :  // list | job
  path.startsWith('/jobs/view/')           ? columns[0] :  // job only
  null;
if (!pane) return { error: 'Not a LinkedIn job page, or the job is not loaded yet' };

const toLines = s => (s ?? '').split('\n').map(l => l.trim()).filter(Boolean);
const lines = toLines(pane.innerText);
const firstOf = (labels, from = 0) => {
  const i = lines.slice(from).findIndex(l => labels.includes(l));
  return i > -1 ? from + i : -1;
};

// title: header lines up to the Apply/Save buttons; [0] company, [1] job title (mandatory).
// A compact sticky header ("Title", "Company • Location", Save, Apply) can appear first,
// so start at the company name taken from the company link.
const company = pane.querySelector('a[aria-label^="Company, "]')
  ?.getAttribute('aria-label').replace(/^Company,\s*|\.$/g, '');
const start = Math.max(0, company ? lines.indexOf(company) : 0);
const end = firstOf(['Apply', 'Easy Apply', 'Save'], start);
const title = end > start ? lines.slice(start, end) : [];
if (title.length < 2) return { error: 'Company or job title not found' };

// contact: [name, degree, headline] from "Meet the hiring team"; [] when absent
let contact = [];
const teamStart = lines.indexOf('Meet the hiring team');
if (teamStart > -1) {
  const stop = firstOf(['Job poster', 'Message', 'About the job'], teamStart + 1);
  const team = lines.slice(teamStart + 1, stop > -1 ? stop : teamStart + 4);
  const degreeAt = team.findIndex(l => l.startsWith('•'));
  const degree = degreeAt > -1 ? team.splice(degreeAt, 1)[0].replace(/^•\s*/, '') : '';
  if (team[0]) contact = [team[0], degree, team[1] ?? ''];
}

const result = { title, contact };

// detail (optional): the first expandable box in the pane is the job description.
// The click re-renders asynchronously, so the text read straight after it still holds
// the button label ("… more"); the full text is already in the DOM, so drop that line.
if (includeDetail) {
  const box = pane.querySelector('[data-testid="expandable-text-box"]');
  const more = box?.querySelector('[data-testid="expandable-text-button"]');
  const moreText = more?.innerText.trim();
  more?.click();
  result.detail = toLines(box?.innerText).filter(l => l !== moreText);
}

return result;

/*
 * Name:        li-profile
 * Description: Read the open LinkedIn profile and include visible contact details
 *              by default. Set contact-info to false to skip them.
 * Pages:       https://www.linkedin.com/in/<profile-id>/
 * Params:      {"contact-info":false}   optional (default true)
 * Schema:      {"type":"object","properties":{"contact-info":{"type":"boolean","default":true,"description":"Open Contact info and include its text"}}}
 * Test:        /script li-profile
 *              /script li-profile {"contact-info":false}
 * Returns:     {
 *                name: "Profile name",
 *                level: "· 3rd",
 *                position: "First experience entry or profile headline",
 *                about: "About section",
 *                contactInfo: "Contact info text"   omitted when disabled
 *              }
 *              Missing details are empty strings. Wrong page or missing name
 *              returns { error: "..." }.
 * Last checked: 2026-12-22
 *
 * Paste the code below into Options → Scripts. The extension supplies params.
 */

if (!/^(www\.)?linkedin\.com$/.test(location.hostname) || !/^\/in\/[^/]+\/?$/.test(location.pathname)) {
  return { error: 'Open a LinkedIn personal profile first.' };
}

const nameLink = document.querySelector('[componentkey^="ProfileVerificationTriggerRef"]');
const name = nameLink?.textContent.trim();
if (!name) return { error: 'Profile name not found. Wait for the profile to load and try again.' };

const nameRow = nameLink.parentElement.parentElement.parentElement;
const experience = document.querySelector('[data-testid^="profile_ExperienceTopLevelSection"] a');
const data = {
  name,
  level: nameRow.innerText.match(/(?:·\s*)?\b(?:1st|2nd|3rd)\+?$/)?.[0] || '',
  position: experience?.nextElementSibling?.innerText || nameRow.nextElementSibling?.innerText || '',
  about: document.querySelector('[componentkey$="About"]')?.innerText || ''
};

if (params['contact-info'] === false) return data;

data.contactInfo = '';
const target = [...document.querySelectorAll('a, button, [role="button"], [role="tab"]')]
  .find(el => el.checkVisibility() && /^contact info$/i.test(el.innerText?.trim()));
if (!target) return data;

target.click();
// LinkedIn keeps hidden dialogues in the DOM. Wait for the visible contact panel.
for (let attempt = 0; attempt < 30; attempt++) {
  await new Promise(resolve => setTimeout(resolve, 100));
  const panel = [...document.querySelectorAll('dialog[open], [role="dialog"], [id$="ContactInfoDetailSection"]')]
    .find(el => el.checkVisibility() && /contact info/i.test(el.innerText));
  if (!panel) continue;
  if (!panel.querySelector('a') && attempt < 29) continue;
  data.contactInfo = panel.innerText.trim().slice(0, 20000);
  const dialog = panel.closest('dialog') || panel.closest('[role="dialog"]') || panel;
  dialog.querySelector('[aria-label="Dismiss"]')?.click();
  break;
}

return data;

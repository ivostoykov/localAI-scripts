# LinkedIn scripts

Scripts for pages on `www.linkedin.com`, named with the `li-` prefix. They read the page you have open in your own logged-in session; they do not navigate, scroll or click anything except where noted.

LinkedIn changes its layout often, and labels such as "Meet the hiring team" are matched in English only. Check `Last checked` in each file.

## [`li-job`](li-job.js)

Extracts the job advert that is currently open.

**Pages**

- Job search results, `linkedin.com/jobs/search-results/…`: the job selected in the right-hand pane.
- Job view, `linkedin.com/jobs/view/<id>/`.

**Params**

| Param | Type | Default | |
|---|---|---|---|
| `detail` | boolean | `false` | Include the full job description. Clicks the description's "… more" button. |

**Result**

```json
{
  "title":   ["Odin", "Chief Technology Officer", "United Kingdom · 1 week ago · Over 100 people clicked apply",
              "Promoted by hirer · Responses managed off LinkedIn", "140K GBP/yr - 200K GBP/yr", "Remote", "Full-time"],
  "contact": ["Imani Arbuah", "2nd", "Head of People & Talent at Odin"],
  "detail":  ["Private markets still run on PDFs, spreadsheets and people. …", "About Odin", "…"]
}
```

| Field | Content |
|---|---|
| `title` | The job header lines, in page order. `[0]` is the company and `[1]` the job title; both are always present. The rest vary by advert: location, posting date and applicant count, promotion note, salary, workplace type, employment type. |
| `contact` | `[name, degree, headline]` of the first person under **Meet the hiring team**. `degree` is `"2nd"`, `"3rd"` and so on, or `""` if none is shown. `[]` when the advert has no hiring team; other connections LinkedIn suggests are ignored. |
| `detail` | The job description, one line per paragraph or list item. Only when `detail` is `true`. Page extras (company profile, applicant insights, premium offers) are left out. |

On failure the result is `{ "error": "…" }`:

- `Not a LinkedIn job page, or the job is not loaded yet`: wrong page, or the job pane has not rendered.
- `Company or job title not found`: the job is still loading (run it again) or LinkedIn has changed its layout.

**Example prompts**

- `!li-job Summarise this role and the salary.`
- `!li-job Include the description and list the must-have requirements.`

## [`li-profile`](li-profile.js)

Open a personal profile at `https://www.linkedin.com/in/<profile-id>/`. Run either command in the sidebar.

| Command | Behaviour |
|---|---|
| `/script li-profile` | Opens **Contact info**, reads the visible text and clicks **Dismiss** when available. |
| `/script li-profile {"contact-info":false}` | Skips the dialogue and omits `contactInfo`. |

The result includes `name`, `level` (connection degree), `position` and `about`. If LinkedIn has yet to load the first Experience entry, `position` uses the profile headline. Missing details are empty strings. An unsupported page or missing profile name returns an `error` instead.

By default, `contactInfo` contains up to 20,000 characters and may include private details. Check the result before sending it to a model. If the English **Contact info** control or its panel is unavailable, `contactInfo` is empty.

# localAI-scripts

Example scripts for the [localAI](https://github.com/ivostoykov/localAI) browser extension. Each script runs in the tab you are viewing and returns data to the chat, so you can ask the model about it.

These are examples to read and copy, not a package to install. Look at what a script does before you paste it.

## How to use a script

1. In the extension, open **Options → Scripts**, select **Enable scripts** and grant the permission. Chrome 135+ also needs **Allow User Scripts** switched on in the extension's details page (`chrome://extensions`); Firefox needs 153 or later. See the [Scripts guide](https://github.com/ivostoykov/localAI/blob/main/docs/scripts.md).
2. Open the script file here and read it.
3. Select **New script** and fill in the fields from the comment at the top of the file:
   - **Name** from `Name:`
   - **Description** from `Description:`. The model sees this text, so keep it accurate.
   - **Parameters schema** from `Schema:`, if the script has one.
4. Paste the code below the comment into **JavaScript body** and save. Pasting the comment too is harmless.
5. Open a page the script supports (`Pages:`) and try the `Test:` command in the sidebar, for example `/script li-job {"detail":true}`.
6. To let the model use it, type `!name` in a prompt with a tool-capable model.

## Script format

A script is a function **body**, not a whole function. The extension wraps it as `async (params) => { … }`, so:

- read your inputs from `params` (always a JSON object, `{}` when none are given);
- `return` a JSON value: that is what the chat receives;
- `await` works;
- params and the result are each limited to 64 KiB.

Site-specific scripts are named with a short site prefix, so the name tells you where to run them: `li-` for LinkedIn, for example `li-job`. Each site has its own folder. Scripts that work on any page have no prefix.

Each file starts with a comment block:

```js
/*
 * Name:        my-script            letters, digits, _ or -, up to 61 characters
 * Description: what it does         shown to the model
 * Pages:       where it works
 * Params:      {"key": value}       optional
 * Schema:      {...}                optional JSON schema for the params
 * Test:        /script my-script {...}
 * Returns:     shape of the result
 * Last checked: YYYY-MM-DD          date it was last tested on the live site
 */
```

## Scripts

| Folder | Scripts | |
|---|---|---|
| [linkedin](linkedin/) | `li-job` | Job adverts: company, title, contact, description |
| [linkedin](linkedin/#li-profile) | `li-profile` | Personal profile, including contact details by default |

## Caveats

- **Site scripts break without warning.** They depend on a site's page layout, which can change at any time. `Last checked` tells you when a script last worked. If a script returns `{ "error": … }`, check the date first.
- **Scripts can read everything on the page**, including private information. A script you name in a prompt sends its result to your model; check where your model runs before using one on private data.
- **Site terms.** Some sites, LinkedIn included, prohibit automated data extraction in their terms. These scripts are examples for personal use on pages you are viewing yourself. You are responsible for how you use them.

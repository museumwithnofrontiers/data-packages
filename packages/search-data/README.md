# @museumwnf/search-data

The search payload of the Museum With No Frontiers inventory, schema
`mwnf.search/2` (inventory-app ADR 005): one document per item that a site
shows, with its reference numbers, the sites that show it and its texts in
every language it has. The global search loads a pinned version of it into
its index; the search site reads `sites.json` from it.

## Files

- `manifest.json`: the schema, the counts per type and language, and the
  SHA-256 of every shard.
- `sites.json`: every site, by slug, with its name, kind, parent, origin and
  item route. A site's page is `<origin>/#<path>`. It is the only list of
  slugs the search site accepts and of addresses it links to.
- `documents/<0-f>.ndjson`: one document per line, sorted by id, split by
  the first character of the id.
- `synonyms.json`: the glossary's spellings, each searching the other
  spellings of its term. The search service adds them to its synonyms.
- `filters/entities.json`: the countries, partners and dynasties the
  documents point to, with their names in each language and their counts.
- `filters/tags-<language>-<category>.json`: the tags of one language and
  category, with their counts. The search component offers them as you type.
- `lookup/<00-ff>.json`: the card of every item in the documents, split by
  the first two characters of its id: its picture, the slug and route of each
  site that shows it, and per language its name and a plain-text description
  of at most 300 characters, both as plain text. My Collection reads it; a page's address is
  rebuilt from `sites.json`.

```javascript
import sites from '@museumwnf/search-data/sites.json' with { type: 'json' }
```

## Terms of use

This data is Content of the MWNF Website under the
[MWNF legal notice](https://www.museumwnf.org/about/legal-notice), which
governs its use (non-commercial, personal, educational and scientific use is
permitted, with attribution and mandatory reporting — see the notice for the
full terms). The notice text also ships in this package as `LICENSE.md`.

# Blair Family Tree

Private family archive: interactive ancestry, profiles, research notes and historical source documents. This project preserves the December 26, 2026 expanded offline archive as a versioned static web project. The genealogy contains both historical evidence and provisional relationships; being included in the tree is not proof of descent.

## Open the tree

**[Open the private family tree website](https://blair-family-archive.famousbaron9.chatgpt.site)** — sign in with an authorized account. The website is restricted to the owner and invited viewers; the owner can manage family access through its sharing settings.

### Offline access
- Download or clone the entire repository, extract if needed, and open **index.html** in any modern browser.
- No server, package installation, credentials, database, or internet connection is required to view the downloaded site.
- Browse **Supporting_Records.html** for saved scans, photographs and PDF volumes, **Source_Catalog.html** for the citation catalog, and **Blair_Robert_Research_Addendum.html** for the Robert/Matthew research update.
- The historical **Blair_Family_Tree.pdf** is an earlier print edition; the interactive page and research addendum reflect the more recent research.

## Maintain the project

| Path | Contents |
| --- | --- |
| index.html | Interactive family tree layout |
| assets/tree.js, assets/tree.css | Tree rendering, search, filters and interface |
| data/people.js | Person profiles, parent IDs, stories, notes and evidence references |
| data/sources.js | One catalog entry per citation, provenance, and local path |
| data/notable-relatives.js | Notable connections and relationship paths |
| data/media.js | Image captions and local archive asset references |
| Images/ | Photograph and scan assets |
| Records/ | Original downloaded documents, including full historical volumes |
| Supporting_Records.html | Saved record gallery |
| Source_Catalog.html | Catalog rendered directly from data/sources.js |
| Record_Inventory.csv | File sizes and SHA-256 checksums of record/image assets |

For every research update:
1. Preserve original scans and provenance under Records/ or Images/.
2. Add or update source entries and stable person IDs, with evidence quality and uncertainty clearly noted.
3. Update relevant narrative, research gaps, and record gallery. Do not mark a parent-child relationship as proven merely because another tree repeats it.
4. Run `python3 scripts/validate.py`, then commit a focused change with a clear message. Re-run the record inventory after adding files.
5. Leave the existing downloadable offline archive untouched.

## Privacy and sharing

The archive includes living relatives and personal family information, including younger family members. **Keep the full repository private.** Invite only intended family readers. Do not enable ordinary public GitHub Pages for this archive: even a private repository may serve a publicly accessible Pages site. For a hosted browser experience, use access-controlled hosting or build a separately reviewed, redacted public edition. The browser edition is hosted privately outside GitHub Pages at the link above. This repository remains the source of truth. After updating the tree, publish the matching revision to the private website separately; changes to this repository do not automatically deploy.

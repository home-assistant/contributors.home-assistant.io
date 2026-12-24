---
title: Repository structure
description: Where the files of each type go in your repository, what the Marketplace installs from it, and where that ends up in the user's configuration.
order: 2
---

Every type needs a public GitHub repository with a `hacs.json` and a README in the root. Beyond that, each type has its own layout. A repository holds one item of one type. An integration can still bring its own frontend code, like a custom card, and stays an integration: see [bring your own frontend code](/marketplace/guides/integrations/#bring-your-own-frontend-code).

## Every repository

| What | Why |
| --- | --- |
| Public repository on GitHub | The Marketplace and HACS only read public GitHub repositories. |
| `hacs.json` in the root | The Marketplace can not install or update a repository without it. See [hacs.json](/marketplace/reference/hacs-json/). |
| `README.md` | What users read before they install. The Marketplace shows it on the page of your repository, without the parts you [leave out](#leave-part-of-your-readme-out-of-the-marketplace). |
| A description on GitHub | Shown in the list of the Marketplace. Required for the catalog. |
| Topics on GitHub | Help users find your repository. Required for the catalog. |
| Issues turned on | Where users report problems. Required for the catalog. |
| GitHub releases | Recommended for every type, required for templates and for the catalog. See [releases and updates](/marketplace/guides/releases/). |

## Leave part of your README out of the Marketplace

Your README does two jobs. On GitHub, it's where people find your repository, so it tells them how to install it, often with a [My link](/glossary/my-link/) badge or an install badge. In the Marketplace, it's shown on the page of your repository, right below an install button. There, those installation steps are in the way.

Put the parts that are only for GitHub between two HTML comments, and the Marketplace leaves them out:

```markdown title="README.md"
# 3D printer dashboard

Keep an eye on every print: progress, temperatures, and the camera...

<!-- ha-marketplace:exclude-start -->
## Installation

Add this repository in the Marketplace from a link.
<!-- ha-marketplace:exclude-end -->

...

## Configuration

...
```

GitHub doesn't show HTML comments, so there your README reads as before.

- A section runs from the start marker to the next end marker. Without an end marker, it runs to the end of the README.
- The spaces inside the markers are optional, so `<!--ha-marketplace:exclude-start-->` works too.
- Markers inside a code block or inline code are text, not markers. That way, a template README can show them as an example.
- You can mark as many sections as you like.

Starting with Home Assistant 2026.12, the Marketplace leaves the marked sections out. Older versions show the whole README, so you can add the markers now.

## Integrations

```text
custom_components/awesome/__init__.py
custom_components/awesome/manifest.json
custom_components/awesome/sensor.py
custom_components/awesome/brand/icon.png
hacs.json
README.md
```

- One integration per repository, in `custom_components/<domain>/`. The Marketplace takes the first folder in `custom_components/`.
- Everything the integration needs is inside that folder.
- `manifest.json` has a `domain` with only lowercase letters, numbers, underscores, and hyphens, and a `version`. The Marketplace validation action and the catalog also require `documentation`, `issue_tracker`, `codeowners`, and `name`.
- With `content_in_root`, the files of the integration are in the root of the repository instead.
- Installed to `custom_components/<domain>/`.

See [custom integrations](/marketplace/guides/integrations/).

## Dashboard

```text
dist/awesome-card.js
hacs.json
README.md
```

- A JavaScript file named after the repository: `<name>.js`, `<name>.umd.js`, or `<name>-bundle.js`. For `<name>.js`, the name is also tried without `lovelace-` in it. Any other name goes in `filename` in `hacs.json`.
- The file is attached to your latest release, or is in the root, or in `dist`. A release can also ship it in a [ZIP file named like it](/marketplace/guides/dashboard/#ship-it-as-a-zip-file), which needs Home Assistant 2026.12 or later.
- Files the module needs, like images, go in `dist` with it, are attached to the release, or are in the ZIP file.
- Installed to `www/community/<repository name>/`, and added as a dashboard resource.

See [dashboard cards and plugins](/marketplace/guides/dashboard/).

## Themes

```text
themes/awesome.yaml
hacs.json
README.md
```

- A YAML file in `themes/`. HACS manages one theme file per repository.
- With `content_in_root`, the file is in the root of the repository instead.
- Valid YAML, without tags like `!include` or `!secret`.
- Installed to `themes/<name of the theme file>/`.

See [themes](/marketplace/guides/themes/).

## Templates

```text
awesome.jinja
hacs.json
README.md
```

- One `.jinja` file in the root, named in `filename` in `hacs.json`. Not in a subfolder.
- UTF-8, and smaller than 5 MiB.
- No `zip_release`.
- Installed to `custom_templates/`.

See [template macros](/marketplace/guides/templates/).

## Types the Marketplace does not install

HACS also handles AppDaemon apps (`apps/`) and Python scripts (`python_scripts/`), and the catalog has lists for them. The Marketplace does not install either. Starting with 2026.11, Home Assistant also blocks the HACS custom integration, because the Marketplace replaces it. So on 2026.11 and later, neither installs them.

The Marketplace also refuses repositories with [apps](/glossary/app/) for Home Assistant OS. Those are added as an app repository under **Settings** > **Apps** instead: see [create and share a repository](/apps/guides/repository/).

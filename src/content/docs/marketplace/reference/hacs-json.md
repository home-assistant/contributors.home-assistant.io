---
title: hacs.json
description: Every key of hacs.json, the file in the root of your repository that describes it to the Marketplace, and what the Marketplace does with each.
order: 1
---

`hacs.json` describes your repository to the Marketplace. It sits in the root of your repository, and every repository needs one: the Marketplace reads it for every version it installs, and can not install or update a repository without it.

The file keeps the name it had in [HACS](/glossary/hacs/), which the Marketplace grew out of. It's the Marketplace file now, and HACS on Home Assistant before 2026.11 reads the same file.

```json title="hacs.json"
{
  "name": "My awesome card",
  "filename": "my-awesome-card.js",
  "homeassistant": "2026.11.0"
}
```

## Keys

| Key | Type | What it does |
| --- | --- | --- |
| `name` | string | The name users see. Required by the catalog. Without it, the Marketplace shows the `name` from the manifest of an integration, or a name made from your repository name. |
| `content_in_root` | boolean | Your content is in the root of the repository, instead of in `custom_components/<domain>/` or `themes/`. For a dashboard plugin, the file is then only looked for in the root, not in a release or in `dist`, so a [ZIP file](/marketplace/guides/dashboard/#ship-it-as-a-zip-file) is not used either. |
| `filename` | string | The name of the file to install, for a dashboard plugin or a template. With `zip_release`, the name of the ZIP asset. Required for templates. For a dashboard plugin, a release asset with the same name ending in `.zip` instead of `.js` is installed in its place, see [ship it as a ZIP file](/marketplace/guides/dashboard/#ship-it-as-a-zip-file). |
| `zip_release` | boolean | Install from a ZIP file attached to each release, named by `filename`. The Marketplace refuses it for templates. HACS, on Home Assistant before 2026.11, supports it for integrations only. |
| `persistent_directory` | string | A folder inside an integration that is kept across updates, as a path relative to the integration folder. Integrations only. |
| `homeassistant` | string | The minimum Home Assistant version for this release, like `"2026.11.0"`. Add `b0`, like `"2026.11.0b0"`, to allow the betas of that release. Only checked for repositories with releases. |
| `hide_default_branch` | boolean | HACS, on Home Assistant before 2026.11, does not offer the default branch as a version to install. The Marketplace reads it, but its panel does not use it. |
| `hacs` | string | The minimum HACS version, for Home Assistant before 2026.11. The Marketplace reads it, but does not compare it. |
| `country` | string or list | Two-letter country codes ([ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2)), for a repository that only works in some countries. The catalog asks for it in that case. The Marketplace does not use it. |

The Marketplace leaves out a key with a value of the wrong type, and logs a warning. Other keys are ignored.

## Versions

Version numbers in `homeassistant` and `hacs` are compared with [AwesomeVersion](https://github.com/ludeeus/awesomeversion), the same library Home Assistant uses. The [AwesomeVersion demo](https://awesomeversion.ludeeus.dev/) shows how two versions compare.

## Sources

- What the Marketplace reads: `REPOSITORY_MANIFEST_VALUES` in [`utils/validate.py`](https://github.com/home-assistant/core/blob/dev/homeassistant/components/marketplace/utils/validate.py) of the `marketplace` integration in core.
- What the catalog documents: [the hacs.json section](https://hacs.xyz/docs/publish/start#hacsjson) of its publishing documentation, from before the Marketplace.

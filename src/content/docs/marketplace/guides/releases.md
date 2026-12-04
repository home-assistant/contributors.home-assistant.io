---
title: Releases and updates
description: How users get your new versions through the Marketplace, how to publish pre-releases, and how to keep a release from reaching a Home Assistant that is too old for it.
sidebarLabel: Releases and updates
order: 6
source: https://github.com/home-assistant/core/blob/dev/homeassistant/components/marketplace/base.py
lastVerified: 2026-12-03
---

Users of the Marketplace get your updates under **Settings** > **Updates**, next to the updates of Home Assistant itself. Each installed repository has an update entity, with your release notes. This page explains where those versions come from, so you control what users get.

This applies to integrations, dashboard plugins, themes, and templates. Blueprints have no releases: see [change a blueprint without breaking it](/marketplace/guides/blueprints/#change-it-without-breaking-it).

## Publish GitHub releases

Your version is the tag of your latest GitHub release. A tag alone is not enough: it has to be a published release.

Without any release, users get the latest commit of your default branch, and the version they see is a commit hash. That works, but users can not tell a fix from a rewrite. The [publishing documentation of the catalog](https://hacs.xyz/docs/publish/template) asks for releases for templates, and the catalog requires them for every repository that wants in.

For an integration, use the same version in `manifest.json` as in the tag. The Marketplace refuses to install an integration without a `version` in its manifest.

## Write release notes

The update entity shows the notes of your releases: the body of the GitHub release. That is where users decide whether to update now or later. Say what changed, and put anything the user has to do first, like a changed option or a removed entity, at the top.

## How a release reaches users

1. You publish a release on GitHub.
2. The catalog picks it up. The data of the catalog is [generated every 4 hours](https://github.com/hacs/integration/blob/main/.github/workflows/generate-hacs-data.yml).
3. The Marketplace reads the catalog every 6 hours, and the update entity shows the new version.

So a release can take several hours to show up. Users who added your repository from a link, as a [custom repository](/marketplace/guides/catalog/#custom-repositories), get updates through the GitHub API instead: when Home Assistant starts, and every 48 hours after that, and only with a GitHub connection. Once your repository is in the catalog, they get updates from the catalog too.

## Pre-releases

Mark a release as a pre-release on GitHub to test it with users who want to. Users get it as an update when they select **Include pre-releases** in the [menu of your repository](https://github.com/home-assistant/frontend/blob/dev/src/panels/marketplace/components/ha-marketplace-repository-overflow-menu.ts) in the Marketplace, and only while it is newer than your latest regular release. An installed repository also has a **Pre-release** switch entity that does the same, disabled by default. Users can also select a pre-release manually in the version picker, including one older than the latest regular release, without enabling pre-release updates.

## Require a Home Assistant version

When a release needs a newer Home Assistant, set `homeassistant` in `hacs.json` in that release:

```json title="hacs.json"
{
  "name": "My integration",
  "homeassistant": "2026.11.0"
}
```

The Marketplace does not offer that release to users on an older Home Assistant. When they install, it shows them earlier versions that work. To allow the betas of a release too, add `b0`, like `"2026.11.0b0"`. This only works for repositories with releases.

## Ship a ZIP file

An integration can ship as a ZIP file attached to each release, instead of the files in the repository. Set `zip_release` to `true`, and `filename` to the name of the asset:

```json title="hacs.json"
{
  "name": "My integration",
  "zip_release": true,
  "filename": "my_integration.zip"
}
```

The Marketplace downloads that asset and extracts it into the integration folder. Use this when you build or generate files in your release workflow. The Marketplace refuses it for templates. HACS, on Home Assistant before 2026.11, supports it for integrations only.

Dashboard cards do not use `zip_release`. They ship a ZIP file with the same name as their JavaScript file, which is usually named after the repository: for `awesome-card`, that is `awesome-card.zip`. See [ship it as a ZIP file](/marketplace/guides/dashboard/#ship-it-as-a-zip-file).

## Older versions

Users can install another version than the latest, from the menu of your repository in the Marketplace. They pick from your releases, so keep the old ones.

## Remove a release safely

If you delete a release or its tag, users who installed it keep their files. When the Marketplace can not find a version any more on GitHub, it falls back to the version it would install by default.

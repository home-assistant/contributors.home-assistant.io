---
title: "Marketplace"
description: "The place in Home Assistant where users find and install community-made custom integrations, dashboard cards, themes, and template macros. Built in starting with 2026.11."
sidebarGroup: "Installation and system"
term:
  code:
    - "marketplace"
    - "hacs.json"
  related:
    - "hacs"
    - "custom-integration"
    - "custom-card"
    - "theme"
  autolink:
    - "Marketplace"
---

The Marketplace is the `marketplace` integration in core, with its panel under **Settings** > **Marketplace**. It grew out of [HACS](/glossary/hacs/), the custom integration it replaces: it shows the same catalog, and reads the same `hacs.json` file from each repository. Those names still say HACS, like the `hacs/default` catalog and the `hacs/action` validation action, but they belong to the Marketplace now.

What it installs is made and supported by the community, not by the Home Assistant project. [Blueprints](/glossary/blueprint/) are not in the Marketplace: users import them from a link. The [Marketplace area](/marketplace/) explains how to publish for it.

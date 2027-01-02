---
title: Publish a custom integration
description: What is different when your integration lives in its own repository instead of in core, and what the Marketplace needs from it.
sidebarLabel: Custom integrations
order: 1
---

A [custom integration](/glossary/custom-integration/) is built the same way as an integration in core. Everything in [Building integrations](/core/integrations/) applies: the manifest, config flows, entities, fetching data, and tests. This page only covers what is different when you publish it yourself.

Core no longer accepts new integrations, so the Marketplace is where a new integration goes.
See [new integrations go to the Marketplace](/core/integrations/create/#new-integrations-go-to-the-marketplace).

## Put it in its own repository

One repository holds one integration, in `custom_components/<domain>/`:

```text
custom_components/my_integration/__init__.py
custom_components/my_integration/manifest.json
custom_components/my_integration/sensor.py
custom_components/my_integration/translations/en.json
custom_components/my_integration/brand/icon.png
hacs.json
README.md
```

The Marketplace installs the first folder it finds under `custom_components/`, to `custom_components/<domain>/` in the user's configuration folder. Every file the integration needs has to be inside that folder. The [repository structure](/marketplace/reference/repository-structure/#integrations) has the other layouts it accepts.

## The manifest

A custom integration needs two keys that integrations in core leave out:

- `version`: required. Without a version the loader accepts, the Marketplace refuses the install. Use the same version as the tag of your release.
- `issue_tracker`: where users report bugs. The catalog requires it.

`documentation` points to your own documentation, like your README. The [manifest reference](/core/integrations/manifest/#custom-integrations-only) has the details.

Only list `requirements` that are not already requirements of Home Assistant itself.

## Categories

Add `categories` to your manifest: one to three [integration categories](/glossary/integration-category/) that say what your integration is for. A custom integration doesn't need them, but the catalog includes them in the data it publishes for the Marketplace.

```json title="manifest.json"
{
  "categories": ["energy.ev_charging"]
}
```

Pick them the same way as an integration in core does. [Integration categories](/core/integrations/categories/) has every category, and how to choose. The Marketplace validation action checks them: a missing key is a warning, an unknown category fails the check.

## Connectivity

Add `connectivity` to your manifest: how Home Assistant reaches the devices or service of your integration, like `zigbee`, `bluetooth`, or `cloud`. It's optional, but the catalog includes it in the data it publishes, and people can filter on it in the Marketplace.

```json title="manifest.json"
{
  "connectivity": ["bluetooth", "cloud"]
}
```

[Integration connectivity](/core/integrations/connectivity/) has every value, and how to choose. The catalog leaves out values it doesn't know, so a typo means your integration doesn't show up under that filter. Hassfest warns about them, and the HACS action fails on them. A missing key is fine.

## Pick a domain that is yours

The `domain` is the folder name, and what Home Assistant knows your integration by. Pick one that no integration in core uses.

A custom integration with the domain of a built-in one replaces it. Home Assistant allows that, but the user loses the updates of the built-in one, and the Marketplace asks the user to confirm before such an install. The catalog does not accept integrations that replace a core integration. Users can still add them from a link.

Two repositories can not install the same domain. When a user has one installed, the Marketplace refuses the other.

## Translations

Custom integrations do not use `strings.json`, and are not translated on Lokalise. Ship the finished files in `translations/`, with a complete `en.json`. See [translations for custom integrations](/core/integrations/translations/#custom-integrations).

## Brand images

Put your icon and logo in a `brand/` folder inside the integration folder. Home Assistant shows them once your integration is installed. The Marketplace also shows them before that: the brands site picks them up from the latest release of every integration in the catalog.

Do not use Home Assistant branded images. Users would take your integration for an official one. The [brands page](/core/integrations/brands/#brand-images-for-custom-integrations) has the image names and sizes.

## Keep user files across updates

An update replaces the whole integration folder. If your integration writes files there that the user needs to keep, put them in one subfolder, and name it in `hacs.json`:

```json
{
  "name": "My integration",
  "persistent_directory": "userfiles"
}
```

The Marketplace moves that folder out of the way during an update, and puts it back after.

## Restarts

On a first install, an integration with a config flow loads right away, so the user can add it without a restart. An integration set up in YAML needs a restart, and so does every update or removal of an integration that Home Assistant already loaded. The Marketplace creates a repair for that, with a button to restart.

## Bring your own frontend code

An integration can ship its own JavaScript for the frontend, like a custom card, or code that runs on every page, and load it itself. The repository is still an integration: the Marketplace lists it as one, installs only the integration folder, and doesn't add a [dashboard resource](/frontend/custom-ui/resources/). Your integration loads the code instead:

1. Put the built JavaScript inside the integration folder, like `custom_components/my_integration/www/`. Commit the built files, or build them in your release workflow and [ship a ZIP file](/marketplace/guides/releases/#ship-a-zip-file).
2. Add `frontend` and `http` to [`dependencies`](/core/integrations/manifest/#dependencies) in your manifest, so Home Assistant sets them up before your integration.
3. Serve the folder with `hass.http.async_register_static_paths` in `async_setup`, and add the script to the frontend with `add_extra_js_url` in `async_setup_entry`. Remove it again with `remove_extra_js_url` when the config entry unloads.

Home Assistant keeps each URL only once, however many config entries add it. When your integration allows more than one entry, remove the URL only when the last one unloads, as the example does.

```python title="__init__.py"
from pathlib import Path

from homeassistant.components.frontend import (
    add_extra_js_url,
    remove_extra_js_url,
)
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

DOMAIN = "my_integration"
VERSION = "1.0.0"
STATIC_URL = f"/{DOMAIN}"
STATIC_DIR = Path(__file__).parent / "www"
# The version makes browsers load the new file after an update
SCRIPT_URL = f"{STATIC_URL}/my-card.js?v={VERSION}"

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the frontend code."""
    # A static path can't be removed, and Home Assistant sets up the config
    # entries of a domain at the same time, so register it here, once per run
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(STATIC_DIR), False)]
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Load the frontend code on every page."""
    add_extra_js_url(hass, SCRIPT_URL)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Stop loading the frontend code when the last entry unloads."""
    if not any(
        other.state is ConfigEntryState.LOADED
        for other in hass.config_entries.async_entries(DOMAIN)
        if other.entry_id != entry.entry_id
    ):
        remove_extra_js_url(hass, SCRIPT_URL)
    return True
```

Home Assistant adds the script to every page of the frontend as a JavaScript module, from the next time the browser loads Home Assistant. Register a card in it the same way as in a dashboard resource: see [custom cards](/frontend/custom-ui/card/).

Loading the script from your integration isn't required. Your integration can serve the file and leave the rest to the user: your README then tells them to add its URL, like `/my_integration/my-card.js`, as a [dashboard resource](/frontend/custom-ui/resources/), or under `extra_module_url` in the `frontend` configuration in YAML:

```yaml title="configuration.yaml"
frontend:
  extra_module_url: /my_integration/my-card.js
```

[Loading extra JavaScript](https://www.home-assistant.io/integrations/frontend/#loading-extra-javascript), in the documentation of the frontend integration, has the details.

A few things to keep in mind:

- `cache_headers`, the last field of `StaticPathConfig`, is `True` by default. Browsers then keep the files for a month, so a file without the version in its URL, like one your script imports, can stay old after an update. Pass `False`, as above.
- Home Assistant keeps one set of URLs, not a count per config entry. When a second config entry unloads, it removes the script for the first one too. Set [`single_config_entry`](/core/integrations/manifest/#single_config_entry) to `true` if your integration doesn't need more than one.
- [ha-overlay-effects](https://github.com/timmo001/ha-overlay-effects/blob/main/custom_components/overlay_effects/__init__.py) is an integration built this way.

## Link to the setup

Once your integration is installed, a [My link](/glossary/my-link/) can take users straight to its setup. The `config_flow_start` link starts the [config flow](/glossary/config-flow/) of the domain you give it, in the user's own Home Assistant. The [My link creator](https://my.home-assistant.io/create-link/?redirect=config_flow_start) makes the badge for your README:

```markdown
[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=my_integration)
```

To link to your repository in the Marketplace, so users can install it first, see [the link to your repository](/marketplace/guides/catalog/#the-link-to-your-repository).

## Check it in your repository

Run two GitHub Actions on every push and pull request:

- [hassfest](https://github.com/home-assistant/actions#hassfest) checks your manifest, translations, and other files of your integration.
- The Marketplace validation action, [hacs/action](https://github.com/hacs/action), with `category: "integration"` checks what the catalog needs. See [validation checks](/marketplace/reference/validation/).

Both have to pass to [get into the catalog](/marketplace/guides/catalog/).

Run your own tests there too. The `pytest-homeassistant` package gives you the same test fixtures and helpers as core. See [test a custom integration](/marketplace/guides/testing/).

## Try it before you release

### On your own Home Assistant

1. Copy the `custom_components/<domain>/` folder of your repository into `custom_components/` in your Home Assistant configuration folder, the folder that has `configuration.yaml` in it. Create `custom_components/` if it isn't there yet.
2. Restart Home Assistant.
3. Add your integration under **Settings** > **Devices & services**, or in YAML if it's set up that way.

Restart Home Assistant after every change so it loads the changed Python code. The log warns that it found a custom integration that hasn't been tested by Home Assistant: that's expected. In safe mode and recovery mode, Home Assistant doesn't load custom integrations at all.

A copy made by hand is for testing only. Before you copy over a version that is already installed, keep a copy of its folder. When you're done, put that back, or install your latest release from the Marketplace. If you installed the same integration from the Marketplace before, its next update replaces your copy anyway.

### In a development environment

The [development environment](/core/development/environment/) of Home Assistant Core runs Home Assistant with the `config/` folder of your Core checkout. Put your integration in `config/custom_components/<domain>/` there, and start it with the **Run Home Assistant Core** task, or with <kbd>F5</kbd> to stop on your breakpoints. That way, you also try it against the newest development version of Home Assistant.

### Let others test it

To let others try a new version before everyone gets it, publish it as a [pre-release](/marketplace/guides/releases/#pre-releases). Testers open your repository in the Marketplace, and select one of these from its menu:

- **Include pre-releases**: from then on, their updates include your pre-releases.
- **Install another version**: pick one from the latest releases, pre-releases included.

The version picker offers your releases, not arbitrary branches. To let people test a non-default branch, publish a pre-release from it: on GitHub, select the branch as the target of the release.

## Keep up with Home Assistant

Changes in core can break a custom integration. Changes to what custom integrations use from core, like helpers, constants, and entity properties, are deprecated for 12 months first, and announced on the [blog](/blog/). The [deprecation policy](/core/development/deprecating/#developer-facing-deprecations) has the details. Test your integration against the [beta](/releases/), and set `homeassistant` in `hacs.json` when a release needs a newer Home Assistant. See [releases and updates](/marketplace/guides/releases/).

The [integration quality scale](/core/quality-scale/) has no tiers for custom integrations, but its rules are still a good guide.

## When core invites your integration

New integrations only come into core through curation: the project picks the integrations it thinks belong in core and invites them in, sometimes one that grew big in the Marketplace.
You can't apply for this, so there is nothing you need to do: if the project thinks your integration belongs in core, it reaches out to you.
[New integrations go to the Marketplace](/core/integrations/create/#new-integrations-go-to-the-marketplace) explains how curation works.

An integration that comes into core needs the [Bronze rules](/core/quality-scale/rules/#bronze) of the quality scale.

Some differences on this page turn around in core. For example, the brand images go to the [brands repository](/core/integrations/brands/), and the translations come from `strings.json`.

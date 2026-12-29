---
title: Config entries
description: How a config entry is set up, unloaded, removed, and migrated, and where your integration keeps its runtime data.
sidebarGroup: Setup and configuration
order: 1
---

A [config entry](/glossary/config-entry/) is one set-up instance of an integration, like one Hue bridge or one account. Home Assistant stores it, and sets it up again on every start. Users create config entries through the [config flow](/core/integrations/config-flow/) of your integration, and can change them later through [reconfiguration](/core/integrations/reauth-reconfigure/) or an [options flow](/core/integrations/options-flow/).

A config entry holds:

- `data`: the settings the integration needs to work, like a host or an API token. It does not change during normal use.
- `options`: optional settings that adjust how the integration behaves, which users change through the options flow.
- `subentries`: repeatable parts, like locations of a weather service. See [subentries](/core/integrations/subentries/).
- `unique_id`: what identifies the device or account, so it is not set up twice.
- `runtime_data`: whatever your integration needs while it runs. It is not stored.

Helpers built with [`SchemaConfigFlowHandler`](/core/integrations/config-flow/#simple-flows-with-schemaconfigflowhandler) are an exception: they store all their settings in `options`, the required ones too. Which of them users can change afterwards depends on the options flow of the helper: some stay read-only, like the source entity of a Trend helper.

## Lifecycle

A config entry is always in one of these states, from `homeassistant.config_entries.ConfigEntryState`:

| State | Meaning |
| --- | --- |
| `NOT_LOADED` | Not loaded. The state when a config entry is created, and when Home Assistant starts. |
| `SETUP_IN_PROGRESS` | Being set up |
| `LOADED` | Set up and running |
| `SETUP_ERROR` | Setup failed, and Home Assistant does not retry |
| `SETUP_RETRY` | Setup failed because something was not ready. Home Assistant retries with a growing delay, up to 10 minutes, or longer when the integration asks for it with `retry_after`. |
| `MIGRATION_ERROR` | The config entry needed a migration to a newer version, and it failed |
| `UNLOAD_IN_PROGRESS` | Being unloaded |
| `FAILED_UNLOAD` | Unloading failed or is not supported |

How your code ends up in `SETUP_ERROR` or `SETUP_RETRY` is described in [setup failures and exceptions](/core/integrations/setup-failures/).

## Set up a config entry

When Home Assistant starts, it first runs the normal setup of your integration (`async_setup`, if you have one). Then it calls `async_setup_entry` in your `__init__.py` for every config entry, except the ones the user disabled or ignored. When a user adds a new config entry, Home Assistant calls `async_setup_entry` for that one right away.

```python
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .coordinator import ExampleCoordinator

PLATFORMS = [Platform.SENSOR, Platform.SWITCH]

type ExampleConfigEntry = ConfigEntry[ExampleCoordinator]


async def async_setup_entry(
    hass: HomeAssistant, entry: ExampleConfigEntry
) -> None:
    """Set up Example from a config entry."""
    client = ExampleClient(
        entry.data[CONF_HOST], session=async_get_clientsession(hass)
    )

    coordinator = ExampleCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
```

`async_setup_entry` returns nothing. When it returns, the setup succeeded, and the entry is `LOADED`. When setup cannot succeed, raise an exception instead, so Home Assistant knows whether to retry, start reauthentication, or give up. See [setup failures and exceptions](/core/integrations/setup-failures/). The same goes for `async_unload_entry` and `async_migrate_entry`.

### Keep runtime data in runtime_data

Store what your integration needs while it runs, like the API client or the [coordinator](/glossary/coordinator/), in `entry.runtime_data`. Type it with a type alias, like `ExampleConfigEntry` above, and use that alias everywhere you receive the entry. Your platforms then get a typed `runtime_data` for free.

Do not use `hass.data` for data that belongs to a config entry. `runtime_data` is cleaned up with the entry, and type checkers understand it.

### Set up the platforms

Forward the config entry to your [platforms](/glossary/platform/) with `async_forward_entry_setups`, after `runtime_data` is set. Each platform then gets its own `async_setup_entry`, which adds the entities:

```python
from homeassistant.helpers.entity_platform import (
    AddConfigEntryEntitiesCallback,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ExampleConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Example sensors."""
    coordinator = entry.runtime_data

    async_add_entities(
        ExampleSensor(coordinator, description)
        for description in SENSORS
    )
```

## Unload a config entry

Support unloading, so users can reload or disable an entry without restarting Home Assistant. Implement `async_unload_entry`, unload the platforms you forwarded to, and clean up anything else, like connections and listeners. Home Assistant sets the state to `UNLOAD_IN_PROGRESS` before it calls this function.

```python
async def async_unload_entry(
    hass: HomeAssistant, entry: ExampleConfigEntry
) -> None:
    """Unload a config entry."""
    await hass.config_entries.async_unload_platforms_or_raise(entry, PLATFORMS)
```

When one of the platforms fails to unload, `async_unload_platforms_or_raise` raises `ConfigEntryError` with a translated message, and the entry goes to `FAILED_UNLOAD`. If your own cleanup fails, raise `ConfigEntryError` too.

Most cleanup does not need its own code. Register it while setting up, and Home Assistant runs it when the entry unloads:

```python
entry.async_on_unload(client.disconnect)
entry.async_on_unload(
    async_track_time_interval(hass, refresh_token, timedelta(hours=1))
)
```

To clean up after an entity, implement `async_will_remove_from_hass` on the [entity](/core/entities/).

Do not delete your repair issues when the entry unloads. A reload unloads the entry too, and an issue that is deleted and created again is no longer ignored. Set their [`config_entry_id`](/core/integrations/repairs/#issues-that-belong-to-a-config-entry) instead: they are hidden while the entry is disabled, and deleted when it is removed.

## Remove a config entry

If something needs to happen when a user deletes the config entry, like removing a webhook at the service, implement `async_remove_entry`. The entry is already gone from `hass.config_entries` when it runs.

```python
async def async_remove_entry(
    hass: HomeAssistant, entry: ExampleConfigEntry
) -> None:
    """Handle removal of an entry."""
```

You do not need `async_remove_entry` to clean up the devices and entities of the entry, or the [repair issues that belong to it](/core/integrations/repairs/#issues-that-belong-to-a-config-entry). Home Assistant removes them for you.

## Change a config entry

Never change the attributes of a `ConfigEntry` directly. Call `async_update_entry` instead. It saves the change, and tells everything that listens:

```python
hass.config_entries.async_update_entry(
    entry, data={**entry.data, CONF_HOST: new_host}
)
```

To reload an entry, for example after a change, call `hass.config_entries.async_schedule_reload(entry.entry_id)`.

## Migrate a config entry

When the data you store in a config entry changes shape, bump the version of your config flow and migrate old entries. Each config entry has a major `VERSION` and a `MINOR_VERSION`, which both default to `1`.

- A **minor** version bump is backwards compatible. Only add things that older code can ignore, like a new key with a default. If only the minor version differs, Home Assistant sets up the entry even without a migration. Users who go back to an older Home Assistant version can keep using it.
- A **major** version bump is not. Use it when older code can no longer read the entry, like a renamed or removed key. An older Home Assistant version cannot set up the migrated entry, unless the user restores a backup.

Set the new versions on your config flow:

```python
class ExampleConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Example."""

    VERSION = 2
    MINOR_VERSION = 2
```

Then implement `async_migrate_entry` in `__init__.py`. Home Assistant calls it before setup when the stored major version is older than your config flow's, or when the major version is the same and the minor version differs. That includes a _newer_ minor version, left behind when a user downgrades Home Assistant. So check the version before each step, and leave entries you don't know alone. An entry with a newer major version than your config flow fails to set up without calling your code.

In this example, version 2 renamed `ip_address` to `host`, which older code can't read, so it is a major bump. Version 2.2 added a port, which older code ignores, so it is a minor bump:

```python
async def async_migrate_entry(
    hass: HomeAssistant, entry: ExampleConfigEntry
) -> None:
    """Migrate an old config entry."""
    if entry.version == 1:
        data = {**entry.data}
        data[CONF_HOST] = data.pop("ip_address")
        hass.config_entries.async_update_entry(
            entry, data=data, version=2, minor_version=1
        )

    if entry.version == 2 and entry.minor_version < 2:
        hass.config_entries.async_update_entry(
            entry,
            data={**entry.data, CONF_PORT: DEFAULT_PORT},
            minor_version=2,
        )
```

An entry stored as 2.3 by a newer Home Assistant version passes through both checks untouched, and sets up as it is.

What your migration returns or raises decides what happens next:

| Result | What happens |
| --- | --- |
| Returns `None` | Migration succeeded, setup continues |
| Raises `ConfigEntryNotReady` | Setup stops, Home Assistant retries later |
| Raises `ConfigEntryError` or any other exception | Setup stops, the entry goes to `MIGRATION_ERROR` |

Give `ConfigEntryNotReady` and `ConfigEntryError` a translated message, so you can tell the user what went wrong.

`MIGRATION_ERROR` does not recover by itself. If the user can fix the cause, create a [repair](/core/integrations/repairs/), and call `hass.config_entries.async_retry_migration(entry_id)` from the repair flow once it is fixed.

### Migrations that contact a device or service

Most migrations only reshape data that is already in the entry. Sometimes that is not enough, and the new data has to come from the device or the cloud service, like a serial number that becomes the unique ID. Such a migration can also fail because the device or service cannot be reached, or because it rejects the credentials. Raise `ConfigEntryNotReady` for the first. For the second, create a repair and raise `ConfigEntryError`:

```python
from homeassistant.exceptions import ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import issue_registry as ir


async def async_migrate_entry(
    hass: HomeAssistant, entry: ExampleConfigEntry
) -> None:
    """Migrate an old config entry."""
    if entry.version == 1:
        client = ExampleClient(entry.data[CONF_HOST], entry.data[CONF_TOKEN])
        try:
            device = await client.get_device()
        except ExampleConnectionError as err:
            raise ConfigEntryNotReady(
                translation_domain=DOMAIN,
                translation_key="cannot_connect",
            ) from err
        except ExampleAuthError as err:
            ir.async_create_issue(
                hass,
                DOMAIN,
                f"migration_invalid_auth_{entry.entry_id}",
                config_entry_id=entry.entry_id,
                data={"entry_id": entry.entry_id},
                is_fixable=True,
                severity=ir.IssueSeverity.ERROR,
                translation_key="migration_invalid_auth",
            )
            raise ConfigEntryError(
                translation_domain=DOMAIN,
                translation_key="migration_invalid_auth",
            ) from err

        hass.config_entries.async_update_entry(
            entry, unique_id=device.serial_number, version=2
        )
```

You cannot use [reauthentication](/core/integrations/reauth-reconfigure/#reauthentication) for the rejected credentials. A reauthentication flow expects the migrated data of the entry, so Home Assistant does not start one while a migration is running, or after it failed. Instead, the repair issue needs its own [repair flow](/core/integrations/repairs/#fix-an-issue-with-a-repair-flow) in `repairs.py`, which asks for the new credentials, stores them in the entry, and retries the migration:

```python
import probatio

from homeassistant.components.repairs import RepairsFlow, RepairsFlowResult
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_TOKEN
from homeassistant.core import HomeAssistant


class MigrationInvalidAuthFlow(RepairsFlow):
    """Ask for new credentials for a version 1 entry and retry the migration."""

    async def async_step_init(
        self, user_input: dict[str, str] | None = None
    ) -> RepairsFlowResult:
        """Start the fix."""
        return await self.async_step_credentials()

    async def async_step_credentials(
        self, user_input: dict[str, str] | None = None
    ) -> RepairsFlowResult:
        """Ask for a new token, then retry the migration."""
        errors: dict[str, str] = {}

        if user_input is not None:
            entry = self.hass.config_entries.async_get_known_entry(
                self.data["entry_id"]
            )
            self.hass.config_entries.async_update_entry(
                entry, data={**entry.data, **user_input}
            )
            await self.hass.config_entries.async_retry_migration(entry.entry_id)

            if entry.state is not ConfigEntryState.MIGRATION_ERROR:
                return self.async_create_entry(data={})
            errors["base"] = "invalid_auth"

        return self.async_show_form(
            step_id="credentials",
            data_schema=probatio.Schema({probatio.Required(CONF_TOKEN): str}),
            errors=errors,
        )


async def async_create_fix_flow(
    hass: HomeAssistant,
    issue_id: str,
    data: dict[str, str | int | float | None] | None,
) -> RepairsFlow:
    """Create the flow that fixes an issue."""
    return MigrationInvalidAuthFlow()
```

Two things matter here:

- The flow works on the entry before its migration, so it stores the credentials the way version 1 does. A later migration that stores them differently needs its own flow.
- Check the state of the entry after the retry. `async_retry_migration` does not raise when the migration fails again, and a flow that finishes removes the issue. Finishing anyway would leave the entry in `MIGRATION_ERROR` without a repair.

This repair does not work for [OAuth2](/core/integrations/oauth2/) credentials. The user can only log in at the provider from a config flow, not from a repair flow. If your integration uses OAuth2, avoid a migration that needs a valid token. Where you can, finish the migration without calling the service, and raise `ConfigEntryAuthFailed` from `async_setup_entry`, so reauthentication starts after the migration.

## Return values in custom integrations

Custom integrations may still return a boolean from `async_setup_entry`, `async_unload_entry`, and `async_migrate_entry`, as they did before, and that is not deprecated. This is what it does:

- `True` means success, like `None`.
- `False` becomes a `ConfigEntryError` with a generic message, like "Failed to set up the config entry." The entry goes to `SETUP_ERROR`, `FAILED_UNLOAD`, or `MIGRATION_ERROR`, and the user sees that message.

Switching to `None` and exceptions is still worth it: raise your own `ConfigEntryError` with a translated message, and users see what actually went wrong. The background is in the [architecture discussion](https://github.com/home-assistant/architecture/discussions/1463).

## Follow state changes

To get notified when an entry changes state, for example from `LOADED` to `UNLOAD_IN_PROGRESS`, register a callback with `async_on_state_change`. It returns a function that removes the listener, so you can listen until the entry unloads:

```python
entry.async_on_unload(entry.async_on_state_change(notify_me))
```

## Background tasks

Start long running tasks that belong to a config entry with `entry.async_create_background_task(hass, coroutine, name)`. Home Assistant cancels them when the entry unloads, so they never outlive the entry.

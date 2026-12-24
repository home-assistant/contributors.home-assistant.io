---
title: WebSocket API
description: The API the frontend uses. How a connection works, the core commands, error handling, and how to add your own commands from an integration.
sidebarGroup: APIs
order: 31
---

Home Assistant serves a WebSocket API at `/api/websocket`. It is the main API: the frontend and the companion apps use it for nearly everything, and it can stream changes as they happen. Integrations add their own commands to it, so there are far more commands than this page lists.

For JavaScript, use the [home-assistant-js-websocket](https://github.com/home-assistant/home-assistant-js-websocket) library. It handles authentication, reconnecting, and subscriptions, and it is what the frontend uses.

## How a connection works

1. The client connects. The server sends `auth_required`.
2. The client sends an `auth` message with an access token.
3. The server answers `auth_ok`, or `auth_invalid` and closes the connection.
4. The command phase starts. The client sends commands, and the server sends results and subscription messages.
5. Either side closes the connection.

Every message is a JSON object with a `type`. In the command phase, every message from the client also has an `id`: a number that increases with each command. The server puts that `id` on everything it sends back, so you can match answers to commands.

## Authentication

Right after connecting, the server sends:

```json
{
  "type": "auth_required",
  "ha_version": "2026.10.0"
}
```

Send an access token. See the [authentication API](/core/internals/auth-api/) for how to get one.

```json
{
  "type": "auth",
  "access_token": "ABCDEFGH"
}
```

If the token is valid:

```json
{
  "type": "auth_ok",
  "ha_version": "2026.10.0"
}
```

If not, you get `auth_invalid` with a `message`, and the server disconnects.

## Enable features

Right after authenticating, a client can turn on optional features with `supported_features`. Today, the one feature is `coalesce_messages`: the server then bundles messages and sends them in bulk, as a JSON list, instead of one by one.

```json
{
  "id": 1,
  "type": "supported_features",
  "features": {
    "coalesce_messages": 1
  }
}
```

## Results and errors

The server answers each command with a `result`, except `ping`, which gets a `pong`:

```json
{
  "id": 6,
  "type": "result",
  "success": true,
  "result": null
}
```

When something goes wrong, `success` is `false` and `error` has a `code` and a `message`:

```json
{
  "id": 12,
  "type": "result",
  "success": false,
  "error": {
    "code": "invalid_format",
    "message": "Message incorrectly formatted: required key not provided"
  }
}
```

Error codes include `invalid_format`, `not_found`, `not_allowed`, `not_supported`, `unauthorized`, `unknown_command`, `id_reuse`, `home_assistant_error`, `service_validation_error`, `template_error`, `timeout`, and `unknown_error`. When the error comes from a `HomeAssistantError` with translation information, the error also has `translation_domain`, `translation_key`, and `translation_placeholders`, so the frontend can show it in the user's language.

## Core commands

These are the commands of the `websocket_api` integration itself.

### Subscribe to events

```json
{
  "id": 18,
  "type": "subscribe_events",
  "event_type": "state_changed"
}
```

Leave out `event_type` to get all events. That, and most event types, need an admin. Every event comes in as a message of type `event`, with the `id` of the subscription:

```json
{
  "id": 18,
  "type": "event",
  "event": {
    "event_type": "state_changed",
    "data": {
      "entity_id": "light.kitchen",
      "old_state": {},
      "new_state": {}
    },
    "origin": "LOCAL",
    "time_fired": "2026-10-10T10:37:24.265429+00:00",
    "context": {
      "id": "01J9Z7K1M3S8TQ0Y6E4H2B5N7C",
      "parent_id": null,
      "user_id": null
    }
  }
}
```

The states are shortened here. To follow states, `subscribe_entities` is more efficient.

### Unsubscribe

Ends any subscription. `subscription` is the `id` of the command that started it.

```json
{
  "id": 19,
  "type": "unsubscribe_events",
  "subscription": 18
}
```

### Subscribe to entities

`subscribe_entities` is how the frontend follows states. It sends all states the user may read first, then only the changes, in a compact format. Pass `entity_ids` to limit it, or an `include` and `exclude` filter, described under [limit the entities](#limit-the-entities).

```json
{
  "id": 20,
  "type": "subscribe_entities",
  "entity_ids": ["light.kitchen"]
}
```

Each `event` message holds a map with up to three keys: `a` for added entities with their full compressed state, `c` for changed entities with only what changed (under `+`, and removed attributes under `-`), and `r` for the IDs of removed entities. In a compressed state, `s` is the state, `a` the attributes, `c` the context, `lc` last changed, and `lu` last updated.

### Subscribe to a trigger

**Admin.** Subscribes to one or more [triggers](/glossary/trigger/), in the same format as in automations. You get an `event` message each time a trigger fires, with the trigger variables.

```json
{
  "id": 2,
  "type": "subscribe_trigger",
  "trigger": {
    "trigger": "state",
    "entity_id": "binary_sensor.motion",
    "to": "on"
  }
}
```

### Call an action

```json
{
  "id": 24,
  "type": "call_service",
  "domain": "light",
  "service": "turn_on",
  "service_data": {
    "brightness": 255
  },
  "target": {
    "entity_id": "light.kitchen"
  }
}
```

`service_data` and `target` are optional. The result has the `context` of the call. To get [response data](/core/integrations/actions/#return-response-data), add `"return_response": true`. The result then also has a `response`:

```json
{
  "id": 24,
  "type": "result",
  "success": true,
  "result": {
    "context": {
      "id": "01J9Z7K1M3S8TQ0Y6E4H2B5N7C",
      "parent_id": null,
      "user_id": "31ddb597e03147118cf8d2f8fbea5553"
    },
    "response": {}
  }
}
```

### Fire an event

**Admin.** Fires an event, with optional `event_data`. The result has the `context`.

```json
{
  "id": 25,
  "type": "fire_event",
  "event_type": "my_integration_button_pressed",
  "event_data": {
    "button_id": "front_door"
  }
}
```

### Get things

Each of these takes only an `id` and a `type`, and returns its data in the `result`:

- `get_states`: all states the user may read.
- `get_config`: the [core configuration](/core/internals/hass/#the-core-configuration).
- `get_services`: all actions, with their descriptions.
- `get_panels`: the registered panels. This one comes from the `frontend` integration.

### Ping

Send `{"id": 19, "type": "ping"}` and the server answers `{"id": 19, "type": "pong"}`. Use it as a heartbeat to check the connection is alive.

### Validate configuration

`validate_config` checks `triggers`, `conditions`, and `actions` as if they were part of an automation.
Each key is optional, and only the keys you send come back.
The value of a key is a list of items or a single item.

```json
{
  "id": 30,
  "type": "validate_config",
  "triggers": [{"trigger": "state", "entity_id": "light.kitchen"}],
  "actions": [
    {"delay": 1, "bogus": 2},
    {"wait_for_trigger": [{"trigger": "state"}]}
  ]
}
```

```json
{
  "id": 30,
  "type": "result",
  "success": true,
  "result": {
    "triggers": {"valid": true, "error": null, "errors": []},
    "actions": {
      "valid": false,
      "error": "not a valid option at '[0].bogus'",
      "errors": [
        {
          "message": "not a valid option",
          "path": [0, "bogus"],
          "code": "extra_keys_not_allowed",
          "translation_key": "not_a_valid_option",
          "translation_domain": null,
          "translation_placeholders": {}
        },
        {
          "message": "required key not provided",
          "path": [1, "wait_for_trigger", 0, "entity_id"],
          "code": "required",
          "translation_key": "required",
          "translation_domain": null,
          "translation_placeholders": {}
        }
      ]
    }
  }
}
```

The result of each key has three fields:

- `valid`: `true` when the value of the key is valid.
- `errors`: the errors Home Assistant found in the value of the key.
  When the value is valid, it is an empty list.
- `error`: the first entry of `errors` as one line of text, or `null` when the value is valid.
  When the entry has a path, the line ends with it.
  It is there for clients that do not read `errors`.

Every entry of `errors` has the same fields:

- `message`: the error in English, without the path.
- `path`: where the error is, as a list of keys and list indexes.
  An empty list means the error is about the value as a whole.
- `code`: a short name for the kind of error, like `required` for a missing key, or `null` when the error has none.
- `translation_key`, `translation_domain`, and `translation_placeholders`: what you need to show the error in the user's language.
  When `translation_domain` is set, the three fields mean the same as in the [error of a command](#results-and-errors).
  When only `translation_key` is set, the key names a general validation error, like `required`.
  When the key is `null`, or you have no translation for it, show `message`.

A `path` starts at the value you sent for the key, and follows that value exactly as you sent it.
In the example, `[0, "bogus"]` is the `bogus` key of the first action.
The name of the key, `actions`, is not part of the path.
When you send a single item instead of a list, the path has no list index:

```json
{
  "id": 31,
  "type": "validate_config",
  "triggers": {"trigger": "state"}
}
```

```json
{
  "id": 31,
  "type": "result",
  "success": true,
  "result": {
    "triggers": {
      "valid": false,
      "error": "required key not provided at 'entity_id'",
      "errors": [
        {
          "message": "required key not provided",
          "path": ["entity_id"],
          "code": "required",
          "translation_key": "required",
          "translation_domain": null,
          "translation_placeholders": {}
        }
      ]
    }
  }
}
```

The list holds the errors Home Assistant could find in one pass.
Some checks only run on an item that is otherwise valid, so fixing the reported errors can reveal more.
Validate again after each change, and do not rely on the order of the entries, other than that `error` is the first one.

The same rule applies wherever an `errors` list like this one is returned: a path starts at the value that was validated.
If the [error of a command](#results-and-errors) gets an `errors` list in the future, its paths start at the command message.

### Work with targets

These commands take a `target` in the same format as an action call, with `entity_id`, `device_id`, `area_id`, `floor_id`, and `label_id`. The target can have an `exclude` block with the same keys, and the results leave out whatever it matches:

- `extract_from_target`: resolves the target into `referenced_entities`, `referenced_devices`, and `referenced_areas`, and lists what does not exist under `missing_devices`, `missing_areas`, `missing_floors`, and `missing_labels`. With `"expand_group": true`, groups are replaced by their members. Defaults to `false`.
- `get_triggers_for_target`, `get_conditions_for_target`, and `get_services_for_target`: return the triggers, conditions, or actions that apply to at least one entity of the target, like `light.turn_on`. Here, `expand_group` defaults to `true`.

### More commands

The core commands also include `render_template`, `subscribe_condition`, `test_condition`, `execute_script`, `entity/source`, `manifest/list`, `manifest/get`, and `integration/setup_info`. Beyond those, almost every integration with a UI registers commands of its own. A few that apps and other clients rely on are described below, under [integration commands](#integration-commands). For the rest, the frontend source is the best place to see how they are called.

## Integration commands

These commands don't come from `websocket_api` itself, but from integrations that are always loaded when the frontend is. Companion apps and other clients use them, so their format is a contract.

### List entities for display

`config/entity_registry/list_for_display` comes from the `config` integration. It returns the entity registry in a compact format: just what a client needs to show entities, with short keys to keep the message small. Any authenticated user can call it.

```json
{
  "id": 40,
  "type": "config/entity_registry/list_for_display"
}
```

Without parameters, it returns every entity that isn't disabled. To get only some of them, [limit the entities](#limit-the-entities) with the same fields as `subscribe_entities`.

```json
{
  "id": 40,
  "type": "result",
  "success": true,
  "result": {
    "entity_categories": {"0": "config", "1": "diagnostic"},
    "entities": [
      {
        "ei": "light.living_room",
        "pl": "hue",
        "ai": "living_room",
        "lb": [],
        "di": "a1b2c3d4e5f6",
        "np": "area",
        "en": "Ceiling"
      },
      {
        "ei": "sensor.living_room_signal",
        "pl": "esphome",
        "lb": [],
        "di": "f6e5d4c3b2a1",
        "np": "device",
        "tk": "signal",
        "ec": 1,
        "dp": 0
      }
    ]
  }
}
```

`entity_categories` maps a number to an [entity category](/core/entities/registry/). Entities refer to their category with that number, in `ec`, instead of repeating the string. JSON keys are always strings, so the numbers arrive as `"0"` and `"1"`.

Without a filter, `entities` holds every entity in the registry that is not disabled. Disabled entities are left out, whoever disabled them. Entities without a registry entry, like entities without a unique ID, are not in the list either. Each entity has these keys. Only `ei`, `pl`, and `lb` are always there. The others are left out when they have no value.

| Key | Type | Meaning |
| --- | --- | --- |
| `ei` | string | The entity ID. |
| `pl` | string | The platform: the integration that provides the entity, like `hue`. |
| `lb` | list of strings | The IDs of the labels of the entity. An empty list when it has none. |
| `ai` | string | The ID of the area the entity itself is assigned to. Not set when the entity only gets its area from its device. |
| `di` | string | The ID of the device the entity belongs to. |
| `np` | string | Which name comes next when you build the full name of the entity: `area` when the entity has its own area, otherwise `device` when it belongs to a device. |
| `ic` | string | The icon the user picked, like `mdi:lightbulb`. It overrides the icon of the state. |
| `tk` | string | The translation key of the entity, used to translate its name and state. |
| `ec` | number | The entity category, as a key of `entity_categories`. |
| `hb` | boolean | `true` when the entity is hidden, by the user or by the integration. |
| `en` | string | The entity name. The name the user set, otherwise the name from the integration. For an integration that doesn't [use `has_entity_name`](/core/entities/naming/), the name from the integration has the device name stripped from its start, when it starts with it. |
| `dp` | number | Sensors only: the number of decimals to show. The precision the user set, otherwise the precision the integration suggests. |

For more fields, use `config/entity_registry/list` (all entries, disabled ones included) or `config/entity_registry/get_entries` (the entries for a list of `entity_ids`). `get_entries` also sends fields that `list` leaves out: `aliases`, `capabilities`, `device_class`, `original_device_class`, and `original_icon`.

#### Limit the entities

`config/entity_registry/list_for_display` and `subscribe_entities` take the same optional fields to limit the entities they return. A client that follows a few entities can send the same fields to both commands, to get their states and their registry entries. The two results can differ: an entity without a registry entry has a state, but is not in the display list.

```json
{
  "id": 42,
  "type": "config/entity_registry/list_for_display",
  "include": {
    "domains": ["light"],
    "entities": ["switch.fan"]
  }
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `entity_ids` | list of strings | Optional. Only these entities. IDs that don't exist are ignored. |
| `include` | map | Optional. The entities to keep, with any of `domains`, `entities`, and `entity_globs`, each a list of strings. An entity is kept when it matches one of them. |
| `exclude` | map | Optional. The entities to leave out, with the same three keys as `include`. |

An empty list or an empty map limits nothing, so a command without any of these fields, or with only empty ones, returns every entity. When both `entity_ids` and a filter are given, an entity has to match both. When `include` and `exclude` both match an entity, the rules are the ones of the [`EntityFilter` helper](https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/entityfilter.py): for example, an entity listed under `include` `entities` is kept even when its domain is excluded. When `include` only has `entities`, and `exclude` has `domains` or `entity_globs`, every entity that isn't excluded is kept, not only the ones you include.

`list_for_display` accepts these fields since Home Assistant 2026.12. Older versions reject the command with `invalid_format` when they are present.

### Subscribe to entity registry entries

`config/entity_registry/subscribe_entries` comes from the `config` integration too. It sends the registry entries of the entities you name, or of every entity in the domains you name, then only the ones that change. Like `get_entries`, any authenticated user can call it.

Send exactly one of these two fields. With neither, or with both, the command fails with `invalid_format`.

| Field | Type | Meaning |
| --- | --- | --- |
| `entity_ids` | list of strings | The entities to follow. |
| `domains` | list of strings | The domains to follow, like `light`. The domain of an entity is the part of its ID before the first dot. |

```json
{
  "id": 45,
  "type": "config/entity_registry/subscribe_entries",
  "entity_ids": ["light.living_room", "sensor.not_registered"]
}
```

The server answers with a `result` that is `null`, then sends `event` messages with the `id` of the command. Each event is a map of entity ID to its entry, or to `null` when the entity isn't in the registry. This is the first event, with the entry shortened:

```json
{
  "id": 45,
  "type": "event",
  "event": {
    "light.living_room": {
      "entity_id": "light.living_room",
      "platform": "hue",
      "name": "Ceiling",
      "area_id": "living_room",
      "device_id": "a1b2c3d4e5f6",
      "disabled_by": null
    },
    "sensor.not_registered": null
  }
}
```

An entry has the fields of `config/entity_registry/get_entries`: the ones `list` sends, plus `aliases`, `capabilities`, `device_class`, `original_device_class`, and `original_icon`. Disabled entries are sent too. Each entry is sent in full, so replace what you have for that ID.

With `entity_ids`:

- The first event holds the entries of the IDs in `entity_ids`, each once, even when you repeat an ID. An ID that isn't in the registry, or isn't a valid entity ID, reads as `null` and doesn't fail the command.
- Later events only hold the IDs from `entity_ids` that were created, updated, or removed. A removed entry is `null`. A change to any other entity sends nothing.
- When an entity gets a new ID, the old ID reads as `null` and the new ID has its entry. You only get the IDs you named, so when you named just one of them, you get just that one.

With `domains`:

- The first event holds every entry in those domains, disabled ones included. A domain without entities matches nothing and doesn't fail the command, and an empty list gives a first event of `{}`.
- Later events only hold the entities in those domains that were created, updated, or removed. A removed entry is `null`. A change to an entity in any other domain sends nothing.
- When an entity gets a new ID, the old ID reads as `null` and the new ID has its entry. An entity keeps its domain when it gets a new ID, so you get both.

This subscribes to two domains:

```json
{
  "id": 46,
  "type": "config/entity_registry/subscribe_entries",
  "domains": ["light", "switch"]
}
```

The first event has every entry of the two domains. Here the entries are shortened, and `switch.fan` is disabled:

```json
{
  "id": 46,
  "type": "event",
  "event": {
    "light.living_room": {
      "entity_id": "light.living_room",
      "platform": "hue",
      "disabled_by": null
    },
    "switch.fan": {
      "entity_id": "switch.fan",
      "platform": "shelly",
      "disabled_by": "user"
    }
  }
}
```

Core ends the subscriptions of a connection when it closes, so after a reconnect you subscribe again and get a first event again. By default, `subscribeMessage` of [home-assistant-js-websocket](https://github.com/home-assistant/home-assistant-js-websocket) does that for you. With `entity_ids`, the new first event has every ID you named, and `null` for the ones that are gone, so merging it into what you have gives the current entries. With `domains`, it only has the entities that exist now, so an entity removed while the connection was down isn't mentioned. A client that merges events into a map should start again from an empty map when the connection comes back. The library fires its `ready` event right after it subscribes again and before Core answers, so you can empty the map in a `ready` listener.

To stop, send [`unsubscribe_events`](#unsubscribe) with the `id` of this command as the `subscription`. Versions without this command answer with `unknown_command`.

#### Limit the entities

`config/entity_registry/list_for_display` and `subscribe_entities` take the same optional fields to limit the entities they return. A client that follows a few entities can send the same fields to both commands, to get their states and their registry entries. The two results can differ: an entity without a registry entry has a state, but is not in the display list.

```json
{
  "id": 42,
  "type": "config/entity_registry/list_for_display",
  "include": {
    "domains": ["light"],
    "entities": ["switch.fan"]
  }
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `entity_ids` | list of strings | Optional. Only these entities. IDs that don't exist are ignored. |
| `include` | map | Optional. The entities to keep, with any of `domains`, `entities`, and `entity_globs`, each a list of strings. An entity is kept when it matches one of them. |
| `exclude` | map | Optional. The entities to leave out, with the same three keys as `include`. |

An empty list or an empty map limits nothing, so a command without any of these fields, or with only empty ones, returns every entity. When both `entity_ids` and a filter are given, an entity has to match both. When `include` and `exclude` both match an entity, the rules are the ones of the [`EntityFilter` helper](https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/entityfilter.py): for example, an entity listed under `include` `entities` is kept even when its domain is excluded. When `include` only has `entities`, and `exclude` has `domains` or `entity_globs`, every entity that isn't excluded is kept, not only the ones you include.

`list_for_display` accepts these fields since Home Assistant 2026.12. Older versions reject the command with `invalid_format` when they are present.

### Expose entities to voice assistants

The `homeassistant` integration keeps track of which entities are exposed to which voice assistant. These commands manage that. All of them need an admin.

The assistants are identified by these IDs, and the commands accept no others:

- `conversation`: Assist
- `cloud.alexa`: Amazon Alexa through Home Assistant Link
- `cloud.google_assistant`: Google Assistant through Home Assistant Link

#### Expose or unexpose entities

`homeassistant/expose_entity` exposes or unexposes entities to one or more assistants. The change applies right away.

```json
{
  "id": 41,
  "type": "homeassistant/expose_entity",
  "assistants": ["conversation", "cloud.alexa"],
  "entity_ids": ["light.living_room", "sensor.outside"],
  "should_expose": true
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `assistants` | list of strings | Required. The assistants to change the setting for. |
| `entity_ids` | list of strings | Required. The entities to change. The IDs are not checked against existing entities. |
| `should_expose` | boolean | Required. `true` to expose, `false` to unexpose. |

The result is `null`.

#### List exposed entities

`homeassistant/expose_entity/list` takes no parameters and returns the entities that are exposed to at least one assistant. Each entity maps to the assistants it is exposed to, always with the value `true`. An assistant the entity is not exposed to is left out, and so is an entity that is exposed to none.

```json
{
  "id": 42,
  "type": "homeassistant/expose_entity/list"
}
```

```json
{
  "id": 42,
  "type": "result",
  "success": true,
  "result": {
    "exposed_entities": {
      "light.living_room": {
        "conversation": true,
        "cloud.alexa": true
      },
      "sensor.outside": {
        "conversation": true
      }
    }
  }
}
```

The list holds what is stored. Home Assistant stores the setting of an entity when someone exposes or unexposes it, and also the first time an assistant asks whether it may use the entity. Until then, an entity is not in the list, even when the default rules below would expose it.

#### Expose new entities by default

Each assistant has a setting that decides whether new entities are exposed to it automatically. `homeassistant/expose_new_entities/get` reads it for one `assistant`:

```json
{
  "id": 43,
  "type": "homeassistant/expose_new_entities/get",
  "assistant": "conversation"
}
```

```json
{
  "id": 43,
  "type": "result",
  "success": true,
  "result": {
    "expose_new": true
  }
}
```

Until it is changed, the setting is `true` for `conversation` and `false` for the other assistants.

`homeassistant/expose_new_entities/set` changes it. Both `assistant` and `expose_new` (a boolean) are required. The result is `null`.

```json
{
  "id": 44,
  "type": "homeassistant/expose_new_entities/set",
  "assistant": "cloud.alexa",
  "expose_new": true
}
```

With the setting on, not every new entity is exposed. An entity is exposed by default when it has no entity category and isn't hidden, and one of these is true:

- Its domain is `climate`, `cover`, `fan`, `humidifier`, `light`, `media_player`, `scene`, `switch`, `todo`, `vacuum`, or `water_heater`.
- It is a binary sensor with the device class `door`, `garage_door`, `lock`, `motion`, `opening`, `presence`, or `window`.
- It is a sensor with the device class `aqi`, `carbon_monoxide`, `carbon_dioxide`, `humidity`, `pm10`, `pm25`, `temperature`, or `volatile_organic_compounds`.

## Add your own command

An integration registers commands with `websocket_api.async_register_command`, usually in `async_setup`. Name the command after your domain, like `my_integration/devices`.

```python
from typing import Any

import probatio

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.typing import ConfigType


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up my integration."""
    websocket_api.async_register_command(hass, websocket_list_devices)
    return True


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "my_integration/devices",
        probatio.Optional("include_offline", default=False): bool,
    }
)
@websocket_api.async_response
async def websocket_list_devices(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the devices of my integration."""
    devices = await async_get_devices(hass, msg["include_offline"])
    connection.send_result(msg["id"], {"devices": devices})
```

- `websocket_command` sets the schema. The message is validated before your handler runs.
- `async_response` is for handlers that are coroutine functions. A handler that does not await can be a `@callback` instead, without `async_response`.
- `require_admin` limits the command to administrators. Put it above the other decorators.
- `connection.user` is the user. Use `connection.context(msg)` as the context for anything you do on their behalf. See [permissions](/core/internals/permissions/).
- `connection.send_result(msg["id"], result)` answers the command. `connection.send_error(msg["id"], code, message)` reports an error, with one of the codes from `websocket_api`, like `websocket_api.ERR_NOT_FOUND`.

### Subscriptions

For a command that streams updates, store a function that ends the subscription in `connection.subscriptions[msg["id"]]`. Home Assistant calls it when the client unsubscribes or disconnects. Send updates with `connection.send_message(websocket_api.event_message(msg["id"], data))`.

```python
@callback
@websocket_api.websocket_command(
    {probatio.Required("type"): "my_integration/subscribe"}
)
def websocket_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send updates of my integration to the client."""

    @callback
    def forward(data: dict[str, Any]) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], data)
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_UPDATE, forward
    )
    connection.send_result(msg["id"])
```

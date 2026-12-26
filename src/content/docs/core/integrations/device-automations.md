---
title: Device automations
description: How device triggers, conditions, and actions work, for the integrations that already have them.
sidebarGroup: Integration features
order: 3
---

> [!IMPORTANT]
> Alternatives to device automations are being explored. Existing device automations keep working, but new device automations are not accepted. This page is for maintaining the ones that exist.

Device automations let users build automations around a device, without knowing about states, events, or actions. They pick a device, and then pick from a list of triggers, conditions, and actions for it, like "Button 1 pressed" or "Turn on the light". Under the hood, they use the same events, states, and actions as everything else.

They come from two places:

- The integration of the device, for things that are not tied to an entity, like a button press on a remote (ZHA and deCONZ do this).
- The entity integrations, for things that are tied to an entity, like a light turning on. The `light` integration provides these for every light.

An integration adds them with three platform files: `device_trigger.py`, `device_condition.py`, and `device_action.py`. Each one defines a schema, a function that lists what a device supports, and a function that does the work. The scaffold script has templates for all three: `python3 -m script.scaffold device_trigger`, `device_condition`, or `device_action`.

## Device triggers

A trigger fires when something happens to the device, like an event on the bus or a state change.

```python
import probatio

from homeassistant.components.device_automation import (
    DEVICE_TRIGGER_BASE_SCHEMA,
)
from homeassistant.components.homeassistant.triggers import event
from homeassistant.const import (
    CONF_DEVICE_ID,
    CONF_DOMAIN,
    CONF_PLATFORM,
    CONF_TYPE,
)

TRIGGER_TYPES = {"button_short_press", "button_long_press"}

TRIGGER_SCHEMA = DEVICE_TRIGGER_BASE_SCHEMA.extend(
    {probatio.Required(CONF_TYPE): probatio.In(TRIGGER_TYPES)}
)


async def async_get_triggers(
    hass: HomeAssistant, device_id: str
) -> list[dict[str, Any]]:
    """List the triggers of a device."""
    return [
        {
            CONF_PLATFORM: "device",
            CONF_DOMAIN: DOMAIN,
            CONF_DEVICE_ID: device_id,
            CONF_TYPE: trigger_type,
        }
        for trigger_type in TRIGGER_TYPES
    ]


async def async_attach_trigger(
    hass: HomeAssistant,
    config: ConfigType,
    action: TriggerActionType,
    trigger_info: TriggerInfo,
) -> CALLBACK_TYPE:
    """Attach a trigger to the event of the device."""
    event_config = event.TRIGGER_SCHEMA(
        {
            event.CONF_PLATFORM: "event",
            event.CONF_EVENT_TYPE: f"{DOMAIN}_event",
            event.CONF_EVENT_DATA: {
                CONF_DEVICE_ID: config[CONF_DEVICE_ID],
                CONF_TYPE: config[CONF_TYPE],
            },
        }
    )

    return await event.async_attach_trigger(
        hass, event_config, action, trigger_info, platform_type="device"
    )
```

- `TRIGGER_SCHEMA` validates a trigger. Define it as a constant in the module, and Home Assistant applies it for you. Do not apply it yourself, except at the start of a [dynamic validator](#dynamic-validation), and only once. `async_attach_trigger` gets a validated config; do not apply the schema to it again.
- `async_get_triggers` lists the triggers a device supports. These are what users can pick.
- `async_attach_trigger` makes the trigger fire. It returns a function that detaches it.

If the static schema is not enough, implement `async_validate_trigger_config(hass, config)` to validate dynamically. `TRIGGER_SCHEMA` must then accept every trigger the dynamic validator accepts, as described in [Dynamic validation](#dynamic-validation).

## Device conditions

A condition checks something about the device, like whether a light is on.

- `CONDITION_SCHEMA`: extends `DEVICE_CONDITION_BASE_SCHEMA` from `homeassistant.helpers.config_validation`. Home Assistant applies it for you. Do not apply it yourself, except at the start of a [dynamic validator](#dynamic-validation), and only once. `async_condition_from_config` gets a validated config; do not apply the schema to it again.
- `async_get_conditions(hass, device_id)`: lists the conditions a device supports.
- `async_condition_from_config(hass, config)`: returns a function that checks the condition, and returns a `bool`. It must be safe to call from the event loop.

Implement `async_validate_condition_config(hass, config)` for dynamic validation. `CONDITION_SCHEMA` must then accept every condition the dynamic validator accepts, as described in [Dynamic validation](#dynamic-validation).

## Device actions

An action makes the device do something, like turning on a light or rebooting the device.

- `ACTION_SCHEMA`: extends `DEVICE_ACTION_BASE_SCHEMA` from `homeassistant.helpers.config_validation`. Home Assistant applies it for you. Do not apply it yourself, except at the start of a [dynamic validator](#dynamic-validation), and only once. `async_call_action_from_config` gets a validated config; do not apply the schema to it again.
- `async_get_actions(hass, device_id)`: lists the actions a device supports.
- `async_call_action_from_config(hass, config, variables, context)`: performs the action.

Implement `async_validate_action_config(hass, config)` for dynamic validation. `ACTION_SCHEMA` must then accept every action the dynamic validator accepts, as described in [Dynamic validation](#dynamic-validation).

## Dynamic validation

A static schema (`TRIGGER_SCHEMA`, `CONDITION_SCHEMA`, or `ACTION_SCHEMA`) can only check what is known without looking at the device, like which keys a config has and what type their values are. When a check needs runtime data, like the buttons a device has, add a dynamic validator next to the schema: `async_validate_trigger_config`, `async_validate_condition_config`, or `async_validate_action_config`.

When a platform has a dynamic validator, Home Assistant calls it instead of the static schema. The dynamic validator may need data that is only there when the integration is set up. So when the config entry of the device is not loaded, Home Assistant skips the dynamic validator, and validates with the static schema alone. This happens, for example, when setup failed, when setup is being retried, when the config entry is disabled, or when the config entry was added after Home Assistant started and is not loaded yet.

Device actions of entity integrations, like `light` or `switch`, are the exception. Their devices belong to other integrations, so Home Assistant always calls their dynamic validator, whether a config entry is loaded or not.

This gives one rule to keep: the static schema must accept every config the dynamic validator accepts. If the static schema is stricter, a valid trigger, condition, or action fails validation while the config entry is not loaded, and the automation that uses it is not set up.

The simplest way to keep the rule is to start the dynamic validator with the static schema, and to put the checks that need runtime data after it:

```python
async def async_validate_trigger_config(
    hass: HomeAssistant, config: ConfigType
) -> ConfigType:
    """Validate a trigger."""
    config = TRIGGER_SCHEMA(config)

    # get_buttons is a helper of the integration
    if config[CONF_TYPE] not in get_buttons(hass, config[CONF_DEVICE_ID]):
        raise InvalidDeviceAutomationConfig(
            f"Device does not have button '{config[CONF_TYPE]}'"
        )

    return config
```

Conditions and actions work the same way, with `config = CONDITION_SCHEMA(config)` and `config = ACTION_SCHEMA(config)`.

Apply each schema once, to the config as Home Assistant passed it. Validation converts values, for example `variables` and a templated `enabled`, and a schema rejects values it has already converted. If the validator needs a second schema, for example one for the device model, keep the result of the static schema in another name for reads and early returns, and apply the second schema to the config as passed in:

```python
async def async_validate_trigger_config(
    hass: HomeAssistant, config: ConfigType
) -> ConfigType:
    """Validate a trigger."""
    validated = TRIGGER_SCHEMA(config)

    # get_device_schema is a helper of the integration
    if (schema := get_device_schema(hass, validated[CONF_DEVICE_ID])) is None:
        return validated

    return schema(config)
```

- Keep checks that need runtime data out of the static schema. A static schema that lists the buttons of some devices rejects the buttons of all others.
- Keep checks that do not need runtime data in the static schema, like the allowed keys and the type of each value. They then also run while the config entry is not loaded, so a broken config is reported as invalid.
- A platform with a dynamic validator and no static schema is only checked against the base schema while the config entry is not loaded. This does not apply to device actions of entity integrations, which are always checked by their dynamic validator.
- A trigger, condition, or action from the list function that still needs extra fields from the user, the ones described by `async_get_trigger_capabilities`, `async_get_condition_capabilities`, or `async_get_action_capabilities`, does not have to pass the dynamic validator or the static schema before those fields are filled in.

## Secondary device automations

Devices with many triggers, conditions, or actions can overwhelm users. Mark the less important ones as secondary. They are still available, but may be shown after the others, or behind a "show more" option.

```python
{
    CONF_PLATFORM: "device",
    CONF_DOMAIN: DOMAIN,
    CONF_DEVICE_ID: device_id,
    CONF_TYPE: "button_long_press",
    "metadata": {"secondary": True},
}
```

If a device automation refers to an entity with an `entity_id` key, it is marked secondary automatically when that entity is hidden, or has an [entity category](/glossary/entity-category/).

## Texts

The names users see come from `strings.json`, under `device_automation`:

```json
{
  "device_automation": {
    "trigger_type": {
      "button_short_press": "Button pressed",
      "button_long_press": "Button held down"
    },
    "condition_type": {
      "is_on": "{entity_name} is on"
    },
    "action_type": {
      "reboot": "Reboot"
    }
  }
}
```

Run `python3 -m script.translations develop` to see changes while you develop.

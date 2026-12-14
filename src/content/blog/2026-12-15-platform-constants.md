---
title: "Deprecated platform constants"
description: "The old constants of the entity platforms, and of the core and helper integrations, are deprecated, and will be removed in Home Assistant Core 2028.2. Use the enums instead."
date: 2026-12-15
authors:
  - epenet
areas:
  - core
---

The old constants of the entity platforms, and of the core and helper integrations, are deprecated, because their enums replace them. Most of them are `ATTR_*` and `SERVICE_*` constants. They will be removed in Home Assistant Core 2028.2. Until then, using one of them logs a warning. If your custom integration doesn't use anything listed [by integration](#deprecated-constants-by-integration) below, you don't need to do anything.

The entity platforms have enums for their state attributes, capability attributes, action names, and action fields, like `LightEntityStateAttribute`, `LightEntityCapabilityAttribute`, `LightService`, and `LightServiceArgument`. The first ones came with Home Assistant Core 2026.7, and most platforms followed up to 2026.11. A generic constant like `ATTR_BRIGHTNESS` says what a string is, but not what it belongs to: the same key can be a state attribute, an action field, or a key of your own data. An enum member shows that role wherever you use it. The reasons are in the architecture discussion [Recommendations for the use of constants](https://github.com/home-assistant/architecture/discussions/1406).

The enum members are `StrEnum` members with the same values as the old constants, so state attributes and action data don't change.

## Migrating to the enums

Pick the enum by what the key is at the place you use it, not by the name of the constant. Some constants, like `ATTR_BRIGHTNESS`, have both a state attribute and an action field as replacement.

For a state attribute or a capability attribute of an entity, use the `<Platform>EntityStateAttribute` or `<Platform>EntityCapabilityAttribute` member:

```python
# Old
from homeassistant.components.light import ATTR_BRIGHTNESS

brightness = state.attributes.get(ATTR_BRIGHTNESS)

# New
from homeassistant.components.light import LightEntityStateAttribute

brightness = state.attributes.get(LightEntityStateAttribute.BRIGHTNESS)
```

For action data, like the `kwargs` of an entity method or the fields of an action schema, use the `<Platform>ServiceArgument` member:

```python
# Old
from homeassistant.components.light import ATTR_BRIGHTNESS

async def async_turn_on(self, **kwargs: Any) -> None:
    brightness = kwargs.get(ATTR_BRIGHTNESS)

# New
from homeassistant.components.light import LightServiceArgument

async def async_turn_on(self, **kwargs: Any) -> None:
    brightness = kwargs.get(LightServiceArgument.BRIGHTNESS)
```

For an action name, use the `<Platform>Service` member:

```python
# Old
from homeassistant.components.fan import (
    ATTR_PERCENTAGE,
    DOMAIN as FAN_DOMAIN,
    SERVICE_SET_PERCENTAGE,
)

await hass.services.async_call(
    FAN_DOMAIN,
    SERVICE_SET_PERCENTAGE,
    {ATTR_ENTITY_ID: "fan.living_room", ATTR_PERCENTAGE: 50},
    blocking=True,
)

# New
from homeassistant.components.fan import (
    DOMAIN as FAN_DOMAIN,
    FanService,
    FanServiceArgument,
)
from homeassistant.const import TargetKey

await hass.services.async_call(
    FAN_DOMAIN,
    FanService.SET_PERCENTAGE,
    {
        TargetKey.ENTITY_ID: "fan.living_room",
        FanServiceArgument.PERCENTAGE: 50,
    },
    blocking=True,
)
```

## Migrating your own data

If your integration uses one of these constants for its own data, like an extra state attribute, a key of a device payload, or event data, don't use the enum of the platform. Use a plain string or a local constant instead:

```python
# Old
from homeassistant.components.update import ATTR_LATEST_VERSION

payload = {ATTR_LATEST_VERSION: "1.2.3"}

# New
LATEST_VERSION = "latest_version"

payload = {LATEST_VERSION: "1.2.3"}
```

## Generic constants of homeassistant.const

The platform enums also replace the generic constants in `homeassistant.const`, like `SERVICE_TURN_ON`, `ATTR_TEMPERATURE`, or `ATTR_CODE`. Their replacement depends on the domain you call. For example, use `LightService.TURN_ON` to call `light.turn_on`, and `ClimateServiceArgument.TEMPERATURE` for the temperature of `climate.set_temperature`.

## Deprecated constants by integration

Each table lists the deprecated constants of one integration, and the enum member to use instead. The enums can be imported from the integration, like `from homeassistant.components.light import LightServiceArgument`. The only exception is `EntityStateAttribute`, the enum of the state attributes shared by all entities: import it from `homeassistant.const`.

### ai_task

| Old constant | Replacement |
| --- | --- |
| `ATTR_ATTACHMENTS` | `AITaskServiceArgument.ATTACHMENTS` |
| `ATTR_DAYS` | `AITaskServiceArgument.DAYS` |
| `ATTR_INSTRUCTIONS` | `AITaskServiceArgument.INSTRUCTIONS` |
| `ATTR_QUESTIONS` | `AITaskServiceArgument.QUESTIONS` |
| `ATTR_STRUCTURE` | `AITaskServiceArgument.STRUCTURE` |
| `ATTR_TASK_NAME` | `AITaskServiceArgument.TASK_NAME` |
| `SERVICE_CLEAR_IMAGES` | `AITaskService.CLEAR_IMAGES` |
| `SERVICE_EVALUATE` | `AITaskService.EVALUATE` |
| `SERVICE_GENERATE_DATA` | `AITaskService.GENERATE_DATA` |
| `SERVICE_GENERATE_IMAGE` | `AITaskService.GENERATE_IMAGE` |

### air_quality

| Old constant | Replacement |
| --- | --- |
| `ATTR_AQI` | `AirQualityEntityStateAttribute.AIR_QUALITY_INDEX` |
| `ATTR_CO` | `AirQualityEntityStateAttribute.CARBON_MONOXIDE` |
| `ATTR_CO2` | `AirQualityEntityStateAttribute.CARBON_DIOXIDE` |
| `ATTR_N2O` | `AirQualityEntityStateAttribute.NITROGEN_OXIDE` |
| `ATTR_NO` | `AirQualityEntityStateAttribute.NITROGEN_MONOXIDE` |
| `ATTR_NO2` | `AirQualityEntityStateAttribute.NITROGEN_DIOXIDE` |
| `ATTR_OZONE` | `AirQualityEntityStateAttribute.OZONE` |
| `ATTR_PM_0_1` | `AirQualityEntityStateAttribute.PARTICULATE_MATTER_0_1` |
| `ATTR_PM_10` | `AirQualityEntityStateAttribute.PARTICULATE_MATTER_10` |
| `ATTR_PM_2_5` | `AirQualityEntityStateAttribute.PARTICULATE_MATTER_2_5` |
| `ATTR_SO2` | `AirQualityEntityStateAttribute.SULPHUR_DIOXIDE` |

### alarm_control_panel

| Old constant | Replacement |
| --- | --- |
| `ATTR_CHANGED_BY` | `AlarmControlPanelEntityStateAttribute.CHANGED_BY` |
| `ATTR_CODE` | `AlarmControlPanelServiceArgument.CODE` |
| `ATTR_CODE_ARM_REQUIRED` | `AlarmControlPanelEntityStateAttribute.CODE_ARM_REQUIRED` |
| `ATTR_CODE_FORMAT` | `AlarmControlPanelEntityStateAttribute.CODE_FORMAT` |
| `SERVICE_ALARM_ARM_AWAY` | `AlarmControlPanelService.ARM_AWAY` |
| `SERVICE_ALARM_ARM_CUSTOM_BYPASS` | `AlarmControlPanelService.ARM_CUSTOM_BYPASS` |
| `SERVICE_ALARM_ARM_HOME` | `AlarmControlPanelService.ARM_HOME` |
| `SERVICE_ALARM_ARM_NIGHT` | `AlarmControlPanelService.ARM_NIGHT` |
| `SERVICE_ALARM_ARM_VACATION` | `AlarmControlPanelService.ARM_VACATION` |
| `SERVICE_ALARM_DISARM` | `AlarmControlPanelService.DISARM` |
| `SERVICE_ALARM_TRIGGER` | `AlarmControlPanelService.TRIGGER` |

### automation

| Old constant | Replacement |
| --- | --- |
| `ATTR_LAST_TRIGGERED` | `AutomationEntityStateAttribute.LAST_TRIGGERED` |
| `SERVICE_RELOAD` | `AutomationService.RELOAD` |
| `SERVICE_TOGGLE` | `AutomationService.TOGGLE` |
| `SERVICE_TURN_OFF` | `AutomationService.TURN_OFF` |
| `SERVICE_TURN_ON` | `AutomationService.TURN_ON` |

### button

| Old constant | Replacement |
| --- | --- |
| `SERVICE_PRESS` | `ButtonService.PRESS` |

### calendar

| Old constant | Replacement |
| --- | --- |
| `CREATE_EVENT_SERVICE` | `CalendarService.CREATE_EVENT` |
| `EVENT_DURATION` | `CalendarServiceArgument.DURATION` |
| `EVENT_END_DATE` | `CalendarServiceArgument.END_DATE` |
| `EVENT_END_DATETIME` | `CalendarServiceArgument.END_DATE_TIME` |
| `EVENT_IN` | `CalendarServiceArgument.IN` |
| `EVENT_START_DATE` | `CalendarServiceArgument.START_DATE` |
| `EVENT_START_DATETIME` | `CalendarServiceArgument.START_DATE_TIME` |
| `SERVICE_GET_EVENTS` | `CalendarService.GET_EVENTS` |

### camera

| Old constant | Replacement |
| --- | --- |
| `ATTR_FILENAME` | `CameraServiceArgument.FILENAME` |
| `ATTR_FORMAT` | `CameraServiceArgument.FORMAT` |
| `ATTR_MEDIA_PLAYER` | `CameraServiceArgument.MEDIA_PLAYER` |
| `CONF_DURATION` | `CameraServiceArgument.DURATION` |
| `CONF_FILENAME` | `CameraServiceArgument.FILENAME` |
| `CONF_LOOKBACK` | `CameraServiceArgument.LOOKBACK` |
| `SERVICE_DISABLE_MOTION` | `CameraService.DISABLE_MOTION_DETECTION` |
| `SERVICE_ENABLE_MOTION` | `CameraService.ENABLE_MOTION_DETECTION` |
| `SERVICE_PLAY_STREAM` | `CameraService.PLAY_STREAM` |
| `SERVICE_RECORD` | `CameraService.RECORD` |
| `SERVICE_SNAPSHOT` | `CameraService.SNAPSHOT` |
| `SERVICE_TURN_OFF` | `CameraService.TURN_OFF` |
| `SERVICE_TURN_ON` | `CameraService.TURN_ON` |

### climate

| Old constant | Replacement |
| --- | --- |
| `ATTR_CURRENT_HUMIDITY` | `ClimateEntityStateAttribute.CURRENT_HUMIDITY` |
| `ATTR_CURRENT_TEMPERATURE` | `ClimateEntityStateAttribute.CURRENT_TEMPERATURE` |
| `ATTR_FAN_MODE` | `ClimateEntityStateAttribute.FAN_MODE`, or `ClimateServiceArgument.FAN_MODE` in action data |
| `ATTR_FAN_MODES` | `ClimateEntityCapabilityAttribute.FAN_MODES` |
| `ATTR_HUMIDITY` | `ClimateEntityStateAttribute.TARGET_HUMIDITY`, or `ClimateServiceArgument.HUMIDITY` in action data |
| `ATTR_HVAC_ACTION` | `ClimateEntityStateAttribute.HVAC_ACTION` |
| `ATTR_HVAC_MODE` | `ClimateServiceArgument.HVAC_MODE` |
| `ATTR_HVAC_MODES` | `ClimateEntityCapabilityAttribute.HVAC_MODES` |
| `ATTR_MAX_HUMIDITY` | `ClimateEntityCapabilityAttribute.MAX_HUMIDITY` |
| `ATTR_MAX_TEMP` | `ClimateEntityCapabilityAttribute.MAX_TEMP` |
| `ATTR_MIN_HUMIDITY` | `ClimateEntityCapabilityAttribute.MIN_HUMIDITY` |
| `ATTR_MIN_TEMP` | `ClimateEntityCapabilityAttribute.MIN_TEMP` |
| `ATTR_PRESET_MODE` | `ClimateEntityStateAttribute.PRESET_MODE`, or `ClimateServiceArgument.PRESET_MODE` in action data |
| `ATTR_PRESET_MODES` | `ClimateEntityCapabilityAttribute.PRESET_MODES` |
| `ATTR_SWING_HORIZONTAL_MODE` | `ClimateEntityStateAttribute.SWING_HORIZONTAL_MODE`, or `ClimateServiceArgument.SWING_HORIZONTAL_MODE` in action data |
| `ATTR_SWING_HORIZONTAL_MODES` | `ClimateEntityCapabilityAttribute.SWING_HORIZONTAL_MODES` |
| `ATTR_SWING_MODE` | `ClimateEntityStateAttribute.SWING_MODE`, or `ClimateServiceArgument.SWING_MODE` in action data |
| `ATTR_SWING_MODES` | `ClimateEntityCapabilityAttribute.SWING_MODES` |
| `ATTR_TARGET_HUMIDITY_STEP` | `ClimateEntityCapabilityAttribute.TARGET_HUMIDITY_STEP` |
| `ATTR_TARGET_TEMP_HIGH` | `ClimateEntityStateAttribute.TARGET_TEMP_HIGH`, or `ClimateServiceArgument.TARGET_TEMP_HIGH` in action data |
| `ATTR_TARGET_TEMP_LOW` | `ClimateEntityStateAttribute.TARGET_TEMP_LOW`, or `ClimateServiceArgument.TARGET_TEMP_LOW` in action data |
| `ATTR_TARGET_TEMP_STEP` | `ClimateEntityCapabilityAttribute.TARGET_TEMP_STEP` |
| `ATTR_TEMPERATURE` | `ClimateEntityStateAttribute.TARGET_TEMPERATURE`, or `ClimateServiceArgument.TEMPERATURE` in action data |
| `SERVICE_SET_FAN_MODE` | `ClimateService.SET_FAN_MODE` |
| `SERVICE_SET_HUMIDITY` | `ClimateService.SET_HUMIDITY` |
| `SERVICE_SET_HVAC_MODE` | `ClimateService.SET_HVAC_MODE` |
| `SERVICE_SET_PRESET_MODE` | `ClimateService.SET_PRESET_MODE` |
| `SERVICE_SET_SWING_HORIZONTAL_MODE` | `ClimateService.SET_SWING_HORIZONTAL_MODE` |
| `SERVICE_SET_SWING_MODE` | `ClimateService.SET_SWING_MODE` |
| `SERVICE_SET_TEMPERATURE` | `ClimateService.SET_TEMPERATURE` |
| `SERVICE_TOGGLE` | `ClimateService.TOGGLE` |
| `SERVICE_TURN_OFF` | `ClimateService.TURN_OFF` |
| `SERVICE_TURN_ON` | `ClimateService.TURN_ON` |

### conversation

| Old constant | Replacement |
| --- | --- |
| `ATTR_AGENT_ID` | `ConversationServiceArgument.AGENT_ID` |
| `ATTR_CONVERSATION_ID` | `ConversationServiceArgument.CONVERSATION_ID` |
| `ATTR_LANGUAGE` | `ConversationServiceArgument.LANGUAGE` |
| `ATTR_TEXT` | `ConversationServiceArgument.TEXT` |
| `SERVICE_PROCESS` | `ConversationService.PROCESS` |

### counter

| Old constant | Replacement |
| --- | --- |
| `SERVICE_DECREMENT` | `CounterService.DECREMENT` |
| `SERVICE_INCREMENT` | `CounterService.INCREMENT` |
| `SERVICE_RESET` | `CounterService.RESET` |
| `SERVICE_SET_VALUE` | `CounterService.SET_VALUE` |

### cover

| Old constant | Replacement |
| --- | --- |
| `ATTR_CURRENT_POSITION` | `CoverEntityStateAttribute.CURRENT_POSITION` |
| `ATTR_CURRENT_TILT_POSITION` | `CoverEntityStateAttribute.CURRENT_TILT_POSITION` |
| `ATTR_IS_CLOSED` | `CoverEntityStateAttribute.IS_CLOSED` |
| `ATTR_POSITION` | `CoverServiceArgument.POSITION` |
| `ATTR_SPEED` | `CoverServiceArgument.SPEED` |
| `ATTR_TILT_POSITION` | `CoverServiceArgument.TILT_POSITION` |
| `SERVICE_CLOSE_COVER` | `CoverService.CLOSE` |
| `SERVICE_CLOSE_COVER_TILT` | `CoverService.CLOSE_TILT` |
| `SERVICE_OPEN_COVER` | `CoverService.OPEN` |
| `SERVICE_OPEN_COVER_TILT` | `CoverService.OPEN_TILT` |
| `SERVICE_SET_COVER_POSITION` | `CoverService.SET_POSITION` |
| `SERVICE_SET_COVER_TILT_POSITION` | `CoverService.SET_TILT_POSITION` |
| `SERVICE_STOP_COVER` | `CoverService.STOP` |
| `SERVICE_STOP_COVER_TILT` | `CoverService.STOP_TILT` |
| `SERVICE_TOGGLE` | `CoverService.TOGGLE` |
| `SERVICE_TOGGLE_COVER_TILT` | `CoverService.TOGGLE_TILT` |

### date

| Old constant | Replacement |
| --- | --- |
| `ATTR_DATE` | `DateServiceArgument.DATE` |
| `SERVICE_SET_VALUE` | `DateService.SET_VALUE` |

### datetime

| Old constant | Replacement |
| --- | --- |
| `ATTR_DATETIME` | `DateTimeServiceArgument.DATETIME` |
| `SERVICE_SET_VALUE` | `DateTimeService.SET_VALUE` |

### device_tracker

| Old constant | Replacement |
| --- | --- |
| `ATTR_ATTRIBUTES` | No replacement |
| `ATTR_BATTERY` | No replacement |
| `ATTR_CONSIDER_HOME` | No replacement |
| `ATTR_DEV_ID` | No replacement |
| `ATTR_GPS` | No replacement |
| `ATTR_HOST_NAME` | `ScannerEntityStateAttribute.HOST_NAME` |
| `ATTR_IN_ZONES` | `DeviceTrackerEntityStateAttribute.IN_ZONES` |
| `ATTR_IP` | `ScannerEntityStateAttribute.IP` |
| `ATTR_LOCATION_NAME` | No replacement |
| `ATTR_MAC` | `ScannerEntityStateAttribute.MAC` |
| `ATTR_SOURCE_TYPE` | `DeviceTrackerEntityStateAttribute.SOURCE_TYPE` |
| `ATTR_TRACKING_TYPE` | `DeviceTrackerEntityCapabilityAttribute.TRACKING_TYPE` |
| `CONF_NEW_DEVICE_DEFAULTS` | No replacement |
| `CONF_SCAN_INTERVAL` | No replacement |
| `CONF_TRACK_NEW` | No replacement |
| `DEFAULT_TRACK_NEW` | No replacement |
| `PLATFORM_TYPE_ENTITY` | No replacement |
| `PLATFORM_TYPE_LEGACY` | No replacement |

The constants without a replacement belong to the legacy `device_tracker` platform. They will be removed together with it in Home Assistant Core 2027.5, not in 2028.2. If your integration uses one of these keys outside the legacy platform, define your own constant.

### event

| Old constant | Replacement |
| --- | --- |
| `ATTR_EVENT_TYPE` | `EventEntityStateAttribute.EVENT_TYPE` |
| `ATTR_EVENT_TYPES` | `EventEntityCapabilityAttribute.EVENT_TYPES` |
| `ATTR_PRESS_COUNT` | `EventEntityStateAttribute.PRESS_COUNT` |

### fan

| Old constant | Replacement |
| --- | --- |
| `ATTR_DIRECTION` | `FanEntityStateAttribute.DIRECTION`, or `FanServiceArgument.DIRECTION` in action data |
| `ATTR_OSCILLATING` | `FanEntityStateAttribute.OSCILLATING`, or `FanServiceArgument.OSCILLATING` in action data |
| `ATTR_PERCENTAGE` | `FanEntityStateAttribute.PERCENTAGE`, or `FanServiceArgument.PERCENTAGE` in action data |
| `ATTR_PERCENTAGE_STEP` | `FanEntityStateAttribute.PERCENTAGE_STEP`, or `FanServiceArgument.PERCENTAGE_STEP` in action data |
| `ATTR_PRESET_MODE` | `FanEntityStateAttribute.PRESET_MODE`, or `FanServiceArgument.PRESET_MODE` in action data |
| `ATTR_PRESET_MODES` | `FanEntityCapabilityAttribute.PRESET_MODES` |
| `SERVICE_DECREASE_SPEED` | `FanService.DECREASE_SPEED` |
| `SERVICE_INCREASE_SPEED` | `FanService.INCREASE_SPEED` |
| `SERVICE_OSCILLATE` | `FanService.OSCILLATE` |
| `SERVICE_SET_DIRECTION` | `FanService.SET_DIRECTION` |
| `SERVICE_SET_PERCENTAGE` | `FanService.SET_PERCENTAGE` |
| `SERVICE_SET_PRESET_MODE` | `FanService.SET_PRESET_MODE` |
| `SERVICE_TOGGLE` | `FanService.TOGGLE` |
| `SERVICE_TURN_OFF` | `FanService.TURN_OFF` |
| `SERVICE_TURN_ON` | `FanService.TURN_ON` |

### geo_location

| Old constant | Replacement |
| --- | --- |
| `ATTR_DISTANCE` | No replacement: use `"distance"` or a local constant |
| `ATTR_LATITUDE` | `EntityStateAttribute.LATITUDE` |
| `ATTR_LONGITUDE` | `EntityStateAttribute.LONGITUDE` |
| `ATTR_SOURCE` | `GeolocationEntityStateAttribute.SOURCE` |

### group

| Old constant | Replacement |
| --- | --- |
| `SERVICE_RELOAD` | `GroupService.RELOAD` |
| `SERVICE_REMOVE` | `GroupService.REMOVE` |
| `SERVICE_SET` | `GroupService.SET` |

### homeassistant

| Old constant | Replacement |
| --- | --- |
| `SERVICE_CHECK_CONFIG` | `HomeAssistantService.CHECK_CONFIG` |
| `SERVICE_HOMEASSISTANT_RESTART` | `HomeAssistantService.RESTART` |
| `SERVICE_HOMEASSISTANT_STOP` | `HomeAssistantService.STOP` |
| `SERVICE_RELOAD_ALL` | `HomeAssistantService.RELOAD_ALL` |
| `SERVICE_RELOAD_CONFIG_ENTRY` | `HomeAssistantService.RELOAD_CONFIG_ENTRY` |
| `SERVICE_RELOAD_CORE_CONFIG` | `HomeAssistantService.RELOAD_CORE_CONFIG` |
| `SERVICE_RELOAD_CUSTOM_TEMPLATES` | `HomeAssistantService.RELOAD_CUSTOM_TEMPLATES` |
| `SERVICE_SET_LOCATION` | `HomeAssistantService.SET_LOCATION` |
| `SERVICE_UPDATE_ENTITY` | `HomeAssistantService.UPDATE_ENTITY` |

### humidifier

| Old constant | Replacement |
| --- | --- |
| `ATTR_ACTION` | `HumidifierEntityStateAttribute.ACTION` |
| `ATTR_AVAILABLE_MODES` | `HumidifierEntityCapabilityAttribute.AVAILABLE_MODES` |
| `ATTR_CURRENT_HUMIDITY` | `HumidifierEntityStateAttribute.CURRENT_HUMIDITY` |
| `ATTR_HUMIDITY` | `HumidifierEntityStateAttribute.HUMIDITY`, or `HumidifierServiceArgument.HUMIDITY` in action data |
| `ATTR_MAX_HUMIDITY` | `HumidifierEntityCapabilityAttribute.MAX_HUMIDITY` |
| `ATTR_MIN_HUMIDITY` | `HumidifierEntityCapabilityAttribute.MIN_HUMIDITY` |
| `ATTR_MODE` | `HumidifierEntityStateAttribute.MODE`, or `HumidifierServiceArgument.MODE` in action data |
| `ATTR_TARGET_HUMIDITY_STEP` | `HumidifierEntityCapabilityAttribute.TARGET_HUMIDITY_STEP` |
| `SERVICE_SET_HUMIDITY` | `HumidifierService.SET_HUMIDITY` |
| `SERVICE_SET_MODE` | `HumidifierService.SET_MODE` |
| `SERVICE_TOGGLE` | `HumidifierService.TOGGLE` |
| `SERVICE_TURN_OFF` | `HumidifierService.TURN_OFF` |
| `SERVICE_TURN_ON` | `HumidifierService.TURN_ON` |

### image

| Old constant | Replacement |
| --- | --- |
| `ATTR_FILENAME` | `ImageServiceArgument.FILENAME` |
| `SERVICE_SNAPSHOT` | `ImageService.SNAPSHOT` |

### image_processing

| Old constant | Replacement |
| --- | --- |
| `ATTR_FACES` | `ImageProcessingEntityStateAttribute.FACES` |
| `ATTR_TOTAL_FACES` | `ImageProcessingEntityStateAttribute.TOTAL_FACES` |
| `SERVICE_SCAN` | `ImageProcessingService.SCAN` |

### input_button

| Old constant | Replacement |
| --- | --- |
| `SERVICE_PRESS` | `InputButtonService.PRESS` |

### input_number

| Old constant | Replacement |
| --- | --- |
| `ATTR_VALUE` | `InputNumberServiceArgument.VALUE` |
| `SERVICE_DECREMENT` | `InputNumberService.DECREMENT` |
| `SERVICE_INCREMENT` | `InputNumberService.INCREMENT` |
| `SERVICE_RELOAD` | `InputNumberService.RELOAD` |
| `SERVICE_SET_VALUE` | `InputNumberService.SET_VALUE` |

### input_select

| Old constant | Replacement |
| --- | --- |
| `ATTR_OPTION` | `InputSelectServiceArgument.OPTION` |
| `ATTR_OPTIONS` | `SelectEntityCapabilityAttribute.OPTIONS` of `select`, or `InputSelectServiceArgument.OPTIONS` in action data |
| `SERVICE_RELOAD` | `InputSelectService.RELOAD` |
| `SERVICE_SELECT_FIRST` | `InputSelectService.SELECT_FIRST` |
| `SERVICE_SELECT_LAST` | `InputSelectService.SELECT_LAST` |
| `SERVICE_SELECT_NEXT` | `InputSelectService.SELECT_NEXT` |
| `SERVICE_SELECT_OPTION` | `InputSelectService.SELECT_OPTION` |
| `SERVICE_SELECT_PREVIOUS` | `InputSelectService.SELECT_PREVIOUS` |
| `SERVICE_SET_OPTIONS` | `InputSelectService.SET_OPTIONS` |

### input_text

| Old constant | Replacement |
| --- | --- |
| `ATTR_VALUE` | `InputTextServiceArgument.VALUE` |
| `SERVICE_RELOAD` | `InputTextService.RELOAD` |
| `SERVICE_SET_VALUE` | `InputTextService.SET_VALUE` |

### lawn_mower

| Old constant | Replacement |
| --- | --- |
| `SERVICE_DOCK` | `LawnMowerService.DOCK` |
| `SERVICE_PAUSE` | `LawnMowerService.PAUSE` |
| `SERVICE_START_MOWING` | `LawnMowerService.START_MOWING` |
| `SERVICE_STOP` | `LawnMowerService.STOP` |

### light

| Old constant | Replacement |
| --- | --- |
| `ATTR_BRIGHTNESS` | `LightEntityStateAttribute.BRIGHTNESS`, or `LightServiceArgument.BRIGHTNESS` in action data |
| `ATTR_BRIGHTNESS_PCT` | `LightServiceArgument.BRIGHTNESS_PCT` |
| `ATTR_BRIGHTNESS_STEP` | `LightServiceArgument.BRIGHTNESS_STEP` |
| `ATTR_BRIGHTNESS_STEP_PCT` | `LightServiceArgument.BRIGHTNESS_STEP_PCT` |
| `ATTR_COLOR_MODE` | `LightEntityStateAttribute.COLOR_MODE` |
| `ATTR_COLOR_NAME` | `LightServiceArgument.COLOR_NAME` |
| `ATTR_COLOR_TEMP_KELVIN` | `LightEntityStateAttribute.COLOR_TEMP_KELVIN`, or `LightServiceArgument.COLOR_TEMP_KELVIN` in action data |
| `ATTR_EFFECT` | `LightEntityStateAttribute.EFFECT`, or `LightServiceArgument.EFFECT` in action data |
| `ATTR_EFFECT_LIST` | `LightEntityCapabilityAttribute.EFFECT_LIST` |
| `ATTR_FLASH` | `LightServiceArgument.FLASH` |
| `ATTR_HS_COLOR` | `LightEntityStateAttribute.HS_COLOR`, or `LightServiceArgument.HS_COLOR` in action data |
| `ATTR_MAX_COLOR_TEMP_KELVIN` | `LightEntityCapabilityAttribute.MAX_COLOR_TEMP_KELVIN` |
| `ATTR_MIN_COLOR_TEMP_KELVIN` | `LightEntityCapabilityAttribute.MIN_COLOR_TEMP_KELVIN` |
| `ATTR_PROFILE` | `LightServiceArgument.PROFILE` |
| `ATTR_RGBWW_COLOR` | `LightEntityStateAttribute.RGBWW_COLOR`, or `LightServiceArgument.RGBWW_COLOR` in action data |
| `ATTR_RGBW_COLOR` | `LightEntityStateAttribute.RGBW_COLOR`, or `LightServiceArgument.RGBW_COLOR` in action data |
| `ATTR_RGB_COLOR` | `LightEntityStateAttribute.RGB_COLOR`, or `LightServiceArgument.RGB_COLOR` in action data |
| `ATTR_SUPPORTED_COLOR_MODES` | `LightEntityCapabilityAttribute.SUPPORTED_COLOR_MODES` |
| `ATTR_TRANSITION` | `LightServiceArgument.TRANSITION` |
| `ATTR_WHITE` | `LightServiceArgument.WHITE` |
| `ATTR_XY_COLOR` | `LightEntityStateAttribute.XY_COLOR`, or `LightServiceArgument.XY_COLOR` in action data |
| `SERVICE_TOGGLE` | `LightService.TOGGLE` |
| `SERVICE_TURN_OFF` | `LightService.TURN_OFF` |
| `SERVICE_TURN_ON` | `LightService.TURN_ON` |

### lock

| Old constant | Replacement |
| --- | --- |
| `ATTR_CHANGED_BY` | `LockEntityStateAttribute.CHANGED_BY` |
| `ATTR_CODE` | `LockServiceArgument.CODE` |
| `ATTR_CODE_FORMAT` | `LockEntityStateAttribute.CODE_FORMAT` |
| `SERVICE_LOCK` | `LockService.LOCK` |
| `SERVICE_OPEN` | `LockService.OPEN` |
| `SERVICE_UNLOCK` | `LockService.UNLOCK` |

### logger

| Old constant | Replacement |
| --- | --- |
| `SERVICE_SET_LEVEL` | `LoggerService.SET_LEVEL` |

### lovelace

| Old constant | Replacement |
| --- | --- |
| `EVENT_LOVELACE_UPDATED` | `EVENT_LOVELACE_UPDATED` of `homeassistant.const` |
| `SERVICE_RELOAD_RESOURCES` | `LovelaceService.RELOAD_RESOURCES` |

### media_player

| Old constant | Replacement |
| --- | --- |
| `ATTR_APP_ID` | `MediaPlayerEntityStateAttribute.APP_ID` |
| `ATTR_APP_NAME` | `MediaPlayerEntityStateAttribute.APP_NAME` |
| `ATTR_ENTITY_PICTURE` | `EntityStateAttribute.ENTITY_PICTURE` |
| `ATTR_ENTITY_PICTURE_LOCAL` | `MediaPlayerEntityStateAttribute.ENTITY_PICTURE_LOCAL` |
| `ATTR_GROUP_MEMBERS` | `MediaPlayerEntityStateAttribute.GROUP_MEMBERS`, or `MediaPlayerServiceArgument.GROUP_MEMBERS` in action data |
| `ATTR_INPUT_SOURCE` | `MediaPlayerEntityStateAttribute.INPUT_SOURCE`, or `MediaPlayerServiceArgument.SOURCE` in action data |
| `ATTR_INPUT_SOURCE_LIST` | `MediaPlayerEntityCapabilityAttribute.INPUT_SOURCE_LIST` |
| `ATTR_MEDIA` | `MediaPlayerServiceArgument.MEDIA` |
| `ATTR_MEDIA_ALBUM_ARTIST` | `MediaPlayerEntityStateAttribute.MEDIA_ALBUM_ARTIST` |
| `ATTR_MEDIA_ALBUM_NAME` | `MediaPlayerEntityStateAttribute.MEDIA_ALBUM_NAME` |
| `ATTR_MEDIA_ANNOUNCE` | `MediaPlayerServiceArgument.ANNOUNCE` |
| `ATTR_MEDIA_ARTIST` | `MediaPlayerEntityStateAttribute.MEDIA_ARTIST` |
| `ATTR_MEDIA_CHANNEL` | `MediaPlayerEntityStateAttribute.MEDIA_CHANNEL` |
| `ATTR_MEDIA_CONTENT_ID` | `MediaPlayerEntityStateAttribute.MEDIA_CONTENT_ID`, or `MediaPlayerServiceArgument.MEDIA_CONTENT_ID` in action data |
| `ATTR_MEDIA_CONTENT_TYPE` | `MediaPlayerEntityStateAttribute.MEDIA_CONTENT_TYPE`, or `MediaPlayerServiceArgument.MEDIA_CONTENT_TYPE` in action data |
| `ATTR_MEDIA_DURATION` | `MediaPlayerEntityStateAttribute.MEDIA_DURATION` |
| `ATTR_MEDIA_ENQUEUE` | `MediaPlayerServiceArgument.ENQUEUE` |
| `ATTR_MEDIA_EPISODE` | `MediaPlayerEntityStateAttribute.MEDIA_EPISODE` |
| `ATTR_MEDIA_EXTRA` | `MediaPlayerServiceArgument.EXTRA` |
| `ATTR_MEDIA_FILTER_CLASSES` | `MediaPlayerServiceArgument.MEDIA_FILTER_CLASSES` |
| `ATTR_MEDIA_PLAYLIST` | `MediaPlayerEntityStateAttribute.MEDIA_PLAYLIST` |
| `ATTR_MEDIA_POSITION` | `MediaPlayerEntityStateAttribute.MEDIA_POSITION` |
| `ATTR_MEDIA_POSITION_UPDATED_AT` | `MediaPlayerEntityStateAttribute.MEDIA_POSITION_UPDATED_AT` |
| `ATTR_MEDIA_REPEAT` | `MediaPlayerEntityStateAttribute.MEDIA_REPEAT`, or `MediaPlayerServiceArgument.REPEAT` in action data |
| `ATTR_MEDIA_SEARCH_QUERY` | `MediaPlayerServiceArgument.SEARCH_QUERY` |
| `ATTR_MEDIA_SEASON` | `MediaPlayerEntityStateAttribute.MEDIA_SEASON` |
| `ATTR_MEDIA_SEEK_POSITION` | `MediaPlayerServiceArgument.SEEK_POSITION` |
| `ATTR_MEDIA_SERIES_TITLE` | `MediaPlayerEntityStateAttribute.MEDIA_SERIES_TITLE` |
| `ATTR_MEDIA_SHUFFLE` | `MediaPlayerEntityStateAttribute.MEDIA_SHUFFLE`, or `MediaPlayerServiceArgument.SHUFFLE` in action data |
| `ATTR_MEDIA_TITLE` | `MediaPlayerEntityStateAttribute.MEDIA_TITLE` |
| `ATTR_MEDIA_TRACK` | `MediaPlayerEntityStateAttribute.MEDIA_TRACK` |
| `ATTR_MEDIA_VOLUME_LEVEL` | `MediaPlayerEntityStateAttribute.MEDIA_VOLUME_LEVEL`, or `MediaPlayerServiceArgument.VOLUME_LEVEL` in action data |
| `ATTR_MEDIA_VOLUME_MUTED` | `MediaPlayerEntityStateAttribute.MEDIA_VOLUME_MUTED`, or `MediaPlayerServiceArgument.IS_VOLUME_MUTED` in action data |
| `ATTR_SOUND_MODE` | `MediaPlayerEntityStateAttribute.SOUND_MODE`, or `MediaPlayerServiceArgument.SOUND_MODE` in action data |
| `ATTR_SOUND_MODE_LIST` | `MediaPlayerEntityCapabilityAttribute.SOUND_MODE_LIST` |
| `SERVICE_BROWSE_MEDIA` | `MediaPlayerService.BROWSE_MEDIA` |
| `SERVICE_CLEAR_PLAYLIST` | `MediaPlayerService.CLEAR_PLAYLIST` |
| `SERVICE_JOIN` | `MediaPlayerService.JOIN` |
| `SERVICE_MEDIA_NEXT_TRACK` | `MediaPlayerService.MEDIA_NEXT_TRACK` |
| `SERVICE_MEDIA_PAUSE` | `MediaPlayerService.MEDIA_PAUSE` |
| `SERVICE_MEDIA_PLAY` | `MediaPlayerService.MEDIA_PLAY` |
| `SERVICE_MEDIA_PLAY_PAUSE` | `MediaPlayerService.MEDIA_PLAY_PAUSE` |
| `SERVICE_MEDIA_PREVIOUS_TRACK` | `MediaPlayerService.MEDIA_PREVIOUS_TRACK` |
| `SERVICE_MEDIA_SEEK` | `MediaPlayerService.MEDIA_SEEK` |
| `SERVICE_MEDIA_STOP` | `MediaPlayerService.MEDIA_STOP` |
| `SERVICE_PLAY_MEDIA` | `MediaPlayerService.PLAY_MEDIA` |
| `SERVICE_REPEAT_SET` | `MediaPlayerService.REPEAT_SET` |
| `SERVICE_SEARCH_MEDIA` | `MediaPlayerService.SEARCH_MEDIA` |
| `SERVICE_SELECT_SOUND_MODE` | `MediaPlayerService.SELECT_SOUND_MODE` |
| `SERVICE_SELECT_SOURCE` | `MediaPlayerService.SELECT_SOURCE` |
| `SERVICE_SHUFFLE_SET` | `MediaPlayerService.SHUFFLE_SET` |
| `SERVICE_TOGGLE` | `MediaPlayerService.TOGGLE` |
| `SERVICE_TURN_OFF` | `MediaPlayerService.TURN_OFF` |
| `SERVICE_TURN_ON` | `MediaPlayerService.TURN_ON` |
| `SERVICE_UNJOIN` | `MediaPlayerService.UNJOIN` |
| `SERVICE_VOLUME_DOWN` | `MediaPlayerService.VOLUME_DOWN` |
| `SERVICE_VOLUME_MUTE` | `MediaPlayerService.VOLUME_MUTE` |
| `SERVICE_VOLUME_SET` | `MediaPlayerService.VOLUME_SET` |
| `SERVICE_VOLUME_UP` | `MediaPlayerService.VOLUME_UP` |

### notify

| Old constant | Replacement |
| --- | --- |
| `ATTR_DATA` | `NotifyServiceArgument.DATA` |
| `ATTR_MESSAGE` | `NotifyServiceArgument.MESSAGE` |
| `ATTR_TARGET` | `NotifyServiceArgument.TARGET` |
| `ATTR_TITLE` | `NotifyServiceArgument.TITLE` |
| `SERVICE_NOTIFY` | `NotifyService.NOTIFY` |
| `SERVICE_PERSISTENT_NOTIFICATION` | `NotifyService.PERSISTENT_NOTIFICATION` |
| `SERVICE_SEND_MESSAGE` | `NotifyService.SEND_MESSAGE` |

### number

| Old constant | Replacement |
| --- | --- |
| `ATTR_MAX` | `NumberEntityCapabilityAttribute.MAX` |
| `ATTR_MIN` | `NumberEntityCapabilityAttribute.MIN` |
| `ATTR_MODE` | `NumberEntityCapabilityAttribute.MODE` |
| `ATTR_STEP` | `NumberEntityCapabilityAttribute.STEP` |
| `ATTR_VALUE` | `NumberServiceArgument.VALUE` |
| `SERVICE_SET_VALUE` | `NumberService.SET_VALUE` |

### person

| Old constant | Replacement |
| --- | --- |
| `ATTR_USER_ID` | `PersonEntityStateAttribute.USER_ID` |
| `SERVICE_RELOAD` | `PersonService.RELOAD` |

### remote

| Old constant | Replacement |
| --- | --- |
| `ATTR_ACTIVITY` | `RemoteServiceArgument.ACTIVITY` |
| `ATTR_ACTIVITY_LIST` | `RemoteEntityStateAttribute.ACTIVITY_LIST` |
| `ATTR_ALTERNATIVE` | `RemoteServiceArgument.ALTERNATIVE` |
| `ATTR_COMMAND` | `RemoteServiceArgument.COMMAND` |
| `ATTR_COMMAND_TYPE` | `RemoteServiceArgument.COMMAND_TYPE` |
| `ATTR_CURRENT_ACTIVITY` | `RemoteEntityStateAttribute.CURRENT_ACTIVITY` |
| `ATTR_DELAY_SECS` | `RemoteServiceArgument.DELAY_SECS` |
| `ATTR_DEVICE` | `RemoteServiceArgument.DEVICE` |
| `ATTR_HOLD_SECS` | `RemoteServiceArgument.HOLD_SECS` |
| `ATTR_NUM_REPEATS` | `RemoteServiceArgument.NUM_REPEATS` |
| `ATTR_TIMEOUT` | `RemoteServiceArgument.TIMEOUT` |
| `SERVICE_DELETE_COMMAND` | `RemoteService.DELETE_COMMAND` |
| `SERVICE_LEARN_COMMAND` | `RemoteService.LEARN_COMMAND` |
| `SERVICE_SEND_COMMAND` | `RemoteService.SEND_COMMAND` |
| `SERVICE_TOGGLE` | `RemoteService.TOGGLE` |
| `SERVICE_TURN_OFF` | `RemoteService.TURN_OFF` |
| `SERVICE_TURN_ON` | `RemoteService.TURN_ON` |

### scene

| Old constant | Replacement |
| --- | --- |
| `ATTR_TRANSITION` | `SceneServiceArgument.TRANSITION` |
| `SERVICE_TURN_ON` | `SceneService.TURN_ON` |

### schedule

| Old constant | Replacement |
| --- | --- |
| `ATTR_NEXT_EVENT` | `ScheduleEntityStateAttribute.NEXT_EVENT` |

### script

| Old constant | Replacement |
| --- | --- |
| `ATTR_LAST_TRIGGERED` | `ScriptEntityStateAttribute.LAST_TRIGGERED` |

### select

| Old constant | Replacement |
| --- | --- |
| `ATTR_CYCLE` | `SelectServiceArgument.CYCLE` |
| `ATTR_OPTION` | `SelectServiceArgument.OPTION` |
| `ATTR_OPTIONS` | `SelectEntityCapabilityAttribute.OPTIONS` |
| `SERVICE_SELECT_FIRST` | `SelectService.SELECT_FIRST` |
| `SERVICE_SELECT_LAST` | `SelectService.SELECT_LAST` |
| `SERVICE_SELECT_NEXT` | `SelectService.SELECT_NEXT` |
| `SERVICE_SELECT_OPTION` | `SelectService.SELECT_OPTION` |
| `SERVICE_SELECT_PREVIOUS` | `SelectService.SELECT_PREVIOUS` |

### sensor

| Old constant | Replacement |
| --- | --- |
| `ATTR_LAST_RESET` | `SensorEntityStateAttribute.LAST_RESET` |
| `ATTR_OPTIONS` | `SensorEntityCapabilityAttribute.OPTIONS` |
| `ATTR_STATE_CLASS` | `SensorEntityCapabilityAttribute.STATE_CLASS` |

### siren

| Old constant | Replacement |
| --- | --- |
| `ATTR_AVAILABLE_TONES` | `SirenEntityCapabilityAttribute.AVAILABLE_TONES` |
| `ATTR_DURATION` | `SirenServiceArgument.DURATION` |
| `ATTR_TONE` | `SirenServiceArgument.TONE` |
| `ATTR_VOLUME_LEVEL` | `SirenServiceArgument.VOLUME_LEVEL` |
| `SERVICE_TOGGLE` | `SirenService.TOGGLE` |
| `SERVICE_TURN_OFF` | `SirenService.TURN_OFF` |
| `SERVICE_TURN_ON` | `SirenService.TURN_ON` |

### switch

| Old constant | Replacement |
| --- | --- |
| `SERVICE_TOGGLE` | `SwitchService.TOGGLE` |
| `SERVICE_TURN_OFF` | `SwitchService.TURN_OFF` |
| `SERVICE_TURN_ON` | `SwitchService.TURN_ON` |

### text

| Old constant | Replacement |
| --- | --- |
| `ATTR_MAX` | `TextEntityCapabilityAttribute.MAX` |
| `ATTR_MIN` | `TextEntityCapabilityAttribute.MIN` |
| `ATTR_MODE` | `TextEntityCapabilityAttribute.MODE` |
| `ATTR_PATTERN` | `TextEntityCapabilityAttribute.PATTERN` |
| `ATTR_VALUE` | `TextServiceArgument.VALUE` |
| `SERVICE_SET_VALUE` | `TextService.SET_VALUE` |

### time

| Old constant | Replacement |
| --- | --- |
| `ATTR_TIME` | `TimeServiceArgument.TIME` |
| `SERVICE_SET_VALUE` | `TimeService.SET_VALUE` |

### timer

| Old constant | Replacement |
| --- | --- |
| `SERVICE_CANCEL` | `TimerService.CANCEL` |
| `SERVICE_CHANGE` | `TimerService.CHANGE` |
| `SERVICE_FINISH` | `TimerService.FINISH` |
| `SERVICE_PAUSE` | `TimerService.PAUSE` |
| `SERVICE_RELOAD` | `TimerService.RELOAD` |
| `SERVICE_START` | `TimerService.START` |

### todo

| Old constant | Replacement |
| --- | --- |
| `ATTR_DESCRIPTION` | `TodoServiceArgument.DESCRIPTION` |
| `ATTR_DUE_DATE` | `TodoServiceArgument.DUE_DATE` |
| `ATTR_DUE_DATETIME` | `TodoServiceArgument.DUE_DATETIME` |
| `ATTR_ITEM` | `TodoServiceArgument.ITEM` |
| `ATTR_RENAME` | `TodoServiceArgument.RENAME` |
| `ATTR_STATUS` | `TodoServiceArgument.STATUS` |
| `TodoServices` | `TodoService` |

### tts

| Old constant | Replacement |
| --- | --- |
| `ATTR_CACHE` | `TextToSpeechServiceArgument.CACHE` |
| `ATTR_LANGUAGE` | `TextToSpeechServiceArgument.LANGUAGE` |
| `ATTR_MEDIA_PLAYER_ENTITY_ID` | `TextToSpeechServiceArgument.MEDIA_PLAYER_ENTITY_ID` |
| `ATTR_MESSAGE` | `TextToSpeechServiceArgument.MESSAGE` |
| `ATTR_OPTIONS` | `TextToSpeechServiceArgument.OPTIONS` |
| `SERVICE_CLEAR_CACHE` | `TextToSpeechService.CLEAR_CACHE` |

### update

| Old constant | Replacement |
| --- | --- |
| `ATTR_AUTO_UPDATE` | `UpdateEntityStateAttribute.AUTO_UPDATE` |
| `ATTR_BACKUP` | `UpdateServiceArgument.BACKUP` |
| `ATTR_DISPLAY_PRECISION` | `UpdateEntityStateAttribute.DISPLAY_PRECISION` |
| `ATTR_INSTALLED_VERSION` | `UpdateEntityStateAttribute.INSTALLED_VERSION` |
| `ATTR_IN_PROGRESS` | `UpdateEntityStateAttribute.IN_PROGRESS` |
| `ATTR_LATEST_VERSION` | `UpdateEntityStateAttribute.LATEST_VERSION` |
| `ATTR_RELEASE_SUMMARY` | `UpdateEntityStateAttribute.RELEASE_SUMMARY` |
| `ATTR_RELEASE_URL` | `UpdateEntityStateAttribute.RELEASE_URL` |
| `ATTR_SKIPPED_VERSION` | `UpdateEntityStateAttribute.SKIPPED_VERSION` |
| `ATTR_TITLE` | `UpdateEntityStateAttribute.TITLE` |
| `ATTR_UPDATE_PERCENTAGE` | `UpdateEntityStateAttribute.UPDATE_PERCENTAGE` |
| `ATTR_VERSION` | `UpdateServiceArgument.VERSION` |
| `SERVICE_INSTALL` | `UpdateService.INSTALL` |
| `SERVICE_SKIP` | `UpdateService.SKIP` |

### vacuum

| Old constant | Replacement |
| --- | --- |
| `ATTR_COMMAND` | `VacuumServiceArgument.COMMAND` |
| `ATTR_FAN_SPEED` | `VacuumEntityStateAttribute.FAN_SPEED`, or `VacuumServiceArgument.FAN_SPEED` in action data |
| `ATTR_FAN_SPEED_LIST` | `VacuumEntityCapabilityAttribute.FAN_SPEED_LIST` |
| `ATTR_PARAMS` | `VacuumServiceArgument.PARAMS` |
| `SERVICE_CLEAN_AREA` | `VacuumService.CLEAN_AREA` |
| `SERVICE_CLEAN_SPOT` | `VacuumService.CLEAN_SPOT` |
| `SERVICE_LOCATE` | `VacuumService.LOCATE` |
| `SERVICE_PAUSE` | `VacuumService.PAUSE` |
| `SERVICE_RETURN_TO_BASE` | `VacuumService.RETURN_TO_BASE` |
| `SERVICE_SEND_COMMAND` | `VacuumService.SEND_COMMAND` |
| `SERVICE_SET_FAN_SPEED` | `VacuumService.SET_FAN_SPEED` |
| `SERVICE_START` | `VacuumService.START` |
| `SERVICE_STOP` | `VacuumService.STOP` |

### valve

| Old constant | Replacement |
| --- | --- |
| `ATTR_CURRENT_POSITION` | `ValveEntityStateAttribute.CURRENT_POSITION` |
| `ATTR_IS_CLOSED` | `ValveEntityStateAttribute.IS_CLOSED` |
| `ATTR_POSITION` | `ValveServiceArgument.POSITION` |
| `SERVICE_CLOSE_VALVE` | `ValveService.CLOSE` |
| `SERVICE_OPEN_VALVE` | `ValveService.OPEN` |
| `SERVICE_SET_VALVE_POSITION` | `ValveService.SET_POSITION` |
| `SERVICE_STOP_VALVE` | `ValveService.STOP` |
| `SERVICE_TOGGLE` | `ValveService.TOGGLE` |

### water_heater

| Old constant | Replacement |
| --- | --- |
| `ATTR_AWAY_MODE` | `WaterHeaterStateAttribute.AWAY_MODE`, or `WaterHeaterServiceArgument.AWAY_MODE` in action data |
| `ATTR_CURRENT_TEMPERATURE` | `WaterHeaterStateAttribute.CURRENT_TEMPERATURE` |
| `ATTR_MAX_TEMP` | `WaterHeaterCapabilityAttribute.MAX_TEMP` |
| `ATTR_MIN_TEMP` | `WaterHeaterCapabilityAttribute.MIN_TEMP` |
| `ATTR_OPERATION_LIST` | `WaterHeaterCapabilityAttribute.OPERATION_LIST` |
| `ATTR_OPERATION_MODE` | `WaterHeaterStateAttribute.OPERATION_MODE`, or `WaterHeaterServiceArgument.OPERATION_MODE` in action data |
| `ATTR_TARGET_TEMP_HIGH` | `WaterHeaterStateAttribute.TARGET_TEMP_HIGH` |
| `ATTR_TARGET_TEMP_LOW` | `WaterHeaterStateAttribute.TARGET_TEMP_LOW` |
| `ATTR_TARGET_TEMP_STEP` | `WaterHeaterCapabilityAttribute.TARGET_TEMP_STEP` |
| `ATTR_TEMPERATURE` | `WaterHeaterStateAttribute.TARGET_TEMPERATURE`, or `WaterHeaterServiceArgument.TEMPERATURE` in action data |
| `SERVICE_SET_AWAY_MODE` | `WaterHeaterService.SET_AWAY_MODE` |
| `SERVICE_SET_OPERATION_MODE` | `WaterHeaterService.SET_OPERATION_MODE` |
| `SERVICE_SET_TEMPERATURE` | `WaterHeaterService.SET_TEMPERATURE` |
| `SERVICE_TURN_OFF` | `WaterHeaterService.TURN_OFF` |
| `SERVICE_TURN_ON` | `WaterHeaterService.TURN_ON` |

### weather

| Old constant | Replacement |
| --- | --- |
| `ATTR_WEATHER_APPARENT_TEMPERATURE` | `WeatherEntityStateAttribute.APPARENT_TEMPERATURE` |
| `ATTR_WEATHER_CLOUD_COVERAGE` | `WeatherEntityStateAttribute.CLOUD_COVERAGE` |
| `ATTR_WEATHER_DEW_POINT` | `WeatherEntityStateAttribute.DEW_POINT` |
| `ATTR_WEATHER_HUMIDITY` | `WeatherEntityStateAttribute.HUMIDITY` |
| `ATTR_WEATHER_OZONE` | `WeatherEntityStateAttribute.OZONE` |
| `ATTR_WEATHER_PRECIPITATION_UNIT` | `WeatherEntityCapabilityAttribute.PRECIPITATION_UNIT` |
| `ATTR_WEATHER_PRESSURE` | `WeatherEntityStateAttribute.PRESSURE` |
| `ATTR_WEATHER_PRESSURE_UNIT` | `WeatherEntityCapabilityAttribute.PRESSURE_UNIT` |
| `ATTR_WEATHER_TEMPERATURE` | `WeatherEntityStateAttribute.TEMPERATURE` |
| `ATTR_WEATHER_TEMPERATURE_UNIT` | `WeatherEntityCapabilityAttribute.TEMPERATURE_UNIT` |
| `ATTR_WEATHER_UV_INDEX` | `WeatherEntityStateAttribute.UV_INDEX` |
| `ATTR_WEATHER_VISIBILITY` | `WeatherEntityStateAttribute.VISIBILITY` |
| `ATTR_WEATHER_VISIBILITY_UNIT` | `WeatherEntityCapabilityAttribute.VISIBILITY_UNIT` |
| `ATTR_WEATHER_WIND_BEARING` | `WeatherEntityStateAttribute.WIND_BEARING` |
| `ATTR_WEATHER_WIND_GUST_SPEED` | `WeatherEntityStateAttribute.WIND_GUST_SPEED` |
| `ATTR_WEATHER_WIND_SPEED` | `WeatherEntityStateAttribute.WIND_SPEED` |
| `ATTR_WEATHER_WIND_SPEED_UNIT` | `WeatherEntityCapabilityAttribute.WIND_SPEED_UNIT` |
| `SERVICE_GET_FORECASTS` | `WeatherService.GET_FORECASTS` |
| `UNIT_CONVERSIONS` | The converters in `homeassistant.util.unit_conversion`, like `TemperatureConverter.convert` |

The `ATTR_FORECAST_*` constants are keys of the `Forecast` dictionary, and stay as they are.

### zone

| Old constant | Replacement |
| --- | --- |
| `ATTR_PASSIVE` | `ZoneEntityStateAttribute.PASSIVE` |
| `ATTR_RADIUS` | `ZoneEntityStateAttribute.RADIUS` |
| `SERVICE_RELOAD` | `ZoneService.RELOAD` |

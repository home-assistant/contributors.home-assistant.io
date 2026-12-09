---
title: Infrared entity
description: Share infrared hardware between integrations, so one integration sends and receives the signals and another one knows what they mean.
sidebarLabel: Infrared
sidebarGroup: Remotes and signals
---

The infrared domain splits infrared control in two. Some integrations own the hardware: an ESPHome board or a Broadlink hub with an IR LED or an IR receiver. Other integrations know a device: which codes turn on a Dyson fan, or switch the input of an Edifier speaker. With the infrared domain in between, a device integration works with any IR hardware, and a hardware integration does not have to know a single device.

There are three roles:

- **Emitter integrations** own hardware that sends IR signals. They provide an entity based on `InfraredEmitterEntity`.
- **Receiver integrations** own hardware that picks up IR signals. They provide an entity based on `InfraredReceiverEntity`.
- **Consumer integrations** know a device and its codes. They do not create infrared entities. They create regular entities, like a [button](/core/entities/button/), a [fan](/core/entities/fan/), or a [media player](/core/entities/media-player/), and send or receive through an emitter or receiver the user picked, usually in the config flow.

How the roles connect through the infrared domain:

```mermaid
flowchart TB
    Consumers["<b>Consumer integrations</b><br/>LG Infrared<br/>Samsung Infrared<br/>Dyson Infrared, ..."]

    subgraph infrared["infrared domain"]
        Helpers["<b>Helpers and consumer base classes</b><br/>async_send_command, async_subscribe_receiver,<br/>InfraredEmitterConsumerEntity,<br/>InfraredReceiverConsumerEntity"]
        Bases["<b>Base classes</b><br/>InfraredEmitterEntity<br/>InfraredReceiverEntity"]
    end

    Hardware["<b>Emitter and receiver integrations</b><br/>ESPHome, Broadlink,<br/>ZHA, MQTT, ..."]

    Consumers -->|"use"| Helpers
    Helpers -->|"send through, subscribe to"| Bases
    Hardware -->|"implement"| Bases
```

Everything lives in `homeassistant.components.infrared`. The commands themselves come from the [`infrared-protocols`](https://github.com/home-assistant-libs/infrared-protocols) library. For the same pattern with radio signals, see the [radio frequency entity](/core/entities/radio-frequency/).

## Properties

Infrared entities have no properties of their own to implement. The generic properties every entity has are on [the entity class](/core/entities/entity-class/).

The base classes set a few things for you:

| Name | Value | Description |
| --- | --- | --- |
| `device_class` | `InfraredDeviceClass.EMITTER` or `InfraredDeviceClass.RECEIVER` | Set by the base class. An entity without a name is named after its device class. |
| `should_poll` | `False` | Infrared entities never poll. |
| `state` | Final | The time of the last command sent, or of the last signal a subscriber recognized. See [States](#states). |

Both base classes extend `RestoreEntity`, so the last timestamp survives a restart.

## Supported features

Infrared entities have no supported features. An entity is either an emitter or a receiver. If your hardware does both, create one entity of each.

## Emitter

Implement `async_send_command`. It receives an `InfraredCommand` (the `Command` base class of `infrared-protocols`, re-exported by the infrared domain) and must send it, or raise `HomeAssistantError` when that fails. Everything you need is on the command: `modulation` is the carrier frequency in Hz, and `get_raw_timings()` returns the timings in microseconds (positive values are pulses, negative values are spaces).

```python
class MyInfraredEmitter(InfraredEmitterEntity):
    async def async_send_command(self, command: InfraredCommand) -> None:
        """Send an IR command."""
```

Do not call this method from other code. Consumers go through the `async_send_command` helper, which validates the entity, passes the context, and updates the state after a successful send.

## Receiver

There is no method to implement on a receiver. When your hardware picks up a signal, hand it to the base class with `_handle_received_signal`. The base class calls every subscriber, and only updates the state if at least one of them recognized the signal.

```python
class MyInfraredReceiver(InfraredReceiverEntity):
    @callback
    def _on_hardware_signal(self, timings: list[int]) -> None:
        """Pass a signal from the hardware on to subscribers."""
        self._handle_received_signal(InfraredReceivedSignal(timings=timings))
```

`InfraredReceivedSignal` holds `timings` (a list of `int`) and an optional `modulation`. Call `_handle_received_signal` from the event loop.

## Consumer helpers

Consumers never hold a reference to an infrared entity. They work with entity IDs (or registry IDs) and these helpers:

| Helper | Description |
| --- | --- |
| `async_get_emitters(hass)` | The entity IDs of all emitter entities. Use it to offer a choice in your config flow. |
| `async_get_receivers(hass)` | The entity IDs of all receiver entities. |
| `async_send_command(hass, entity_id_or_uuid, command, context=None)` | Sends a command through an emitter. Raises `HomeAssistantError` when the infrared domain is not loaded or the emitter does not exist. |
| `async_subscribe_receiver(hass, entity_id_or_uuid, signal_callback)` | Calls `signal_callback` with an `InfraredReceivedSignal` for every signal. The callback returns `True` if it recognized the signal, and `False` otherwise. Returns a callback to unsubscribe. Raises `HomeAssistantError` when the infrared domain is not loaded or the receiver does not exist. |

Most consumers do not need the helpers directly, because two base classes do the work for them:

- `InfraredEmitterConsumerEntity`: set `_infrared_emitter_entity_id`, then call `await self._send_command(command)`. The entity is only available while the emitter is, and the context of the action is passed on.
- `InfraredReceiverConsumerEntity`: set `_infrared_receiver_entity_id` and implement the `_handle_signal(signal)` callback. Return `True` if the signal is a frame meant for your device, even if it doesn't change the state of your entity, and `False` otherwise, like for a frame from another device or protocol. The base class subscribes while the receiver is available, and unsubscribes when it goes away or the entity is removed.

Mix them in before the entity class of your platform, like `class MyButton(InfraredEmitterConsumerEntity, ButtonEntity)`. When you override `_async_infrared_availability_changed` to react to availability, call `super()` first.

> [!NOTE]
> `InfraredEntity` and `InfraredEntityDescription` are deprecated aliases of the emitter classes, and stop working in Home Assistant 2027.6. Use `InfraredEmitterEntity` and `InfraredEmitterEntityDescription`.

## Methods

| Role | Method | Description |
| --- | --- | --- |
| Emitter | `async_send_command(command)` | Required. Send the command to the hardware. There is no sync variant. |
| Receiver | none | Call `_handle_received_signal(signal)` when a signal arrives. |
| Receiver consumer | `_handle_signal(signal)` | Required. A callback that handles a received signal. Returns `True` if it recognized the signal, and `False` otherwise. |

## States

The state of an emitter is the time the last command was sent. The state of a receiver is the time of the last signal that a subscriber recognized. Signals that no subscriber recognizes don't change it. Both are ISO 8601 timestamps with milliseconds, like `2026-10-10T08:15:00.123+00:00`, or `unknown` before the first one. The state is final: the base classes manage it.

## Example

A consumer button that turns on a TV through an emitter the user picked in the config flow.

```python
from infrared_protocols.commands.nec import NECCommand

from homeassistant.components.button import ButtonEntity
from homeassistant.components.infrared import InfraredEmitterConsumerEntity

POWER_ON = NECCommand(address=0x04, command=0x08)


class MyTvPowerButton(InfraredEmitterConsumerEntity, ButtonEntity):
    """Turn on the TV over infrared."""

    _attr_has_entity_name = True
    _attr_translation_key = "power_on"

    def __init__(self, entry_id: str, emitter_entity_id: str) -> None:
        """Initialize the button."""
        self._attr_unique_id = f"{entry_id}_power_on"
        self._infrared_emitter_entity_id = emitter_entity_id

    async def async_press(self) -> None:
        """Send the power on code."""
        await self._send_command(POWER_ON)
```

A consumer event entity that fires when a button on the TV remote is pressed, through a receiver the user picked in the config flow. Frames from other devices or protocols return `False`.

```python
from infrared_protocols.commands.nec import NECCommand

from homeassistant.components.event import EventEntity
from homeassistant.components.infrared import (
    InfraredReceivedSignal,
    InfraredReceiverConsumerEntity,
)
from homeassistant.core import callback

MY_TV_ADDRESS = 0x04


class MyTvRemoteEvent(InfraredReceiverConsumerEntity, EventEntity):
    """Fire an event when a button on the TV remote is pressed."""

    _attr_has_entity_name = True
    _attr_translation_key = "remote"
    _attr_event_types = ["pressed"]

    def __init__(self, entry_id: str, receiver_entity_id: str) -> None:
        """Initialize the event entity."""
        self._attr_unique_id = f"{entry_id}_remote"
        self._infrared_receiver_entity_id = receiver_entity_id

    @callback
    def _handle_signal(self, signal: InfraredReceivedSignal) -> bool:
        """Handle a received IR signal."""
        command = NECCommand.from_raw_timings(signal.timings)
        if command is None or command.address != MY_TV_ADDRESS:
            return False

        self._trigger_event("pressed", {"command": command.command})
        self.async_write_ha_state()
        return True
```

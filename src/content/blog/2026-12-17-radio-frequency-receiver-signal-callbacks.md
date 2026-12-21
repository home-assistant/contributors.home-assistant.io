---
title: Radio frequency receiver signal callbacks now return a bool
description: As of Home Assistant Core 2027.1, callbacks that handle received radio frequency signals must return a bool that tells whether they recognized the signal.
date: 2026-12-03
authors:
  - Abílio Costa
areas:
  - core
---

As of Home Assistant Core 2027.1, callbacks that handle received radio frequency (RF) signals must return a `bool` that tells whether they recognized the signal. The radio frequency receiver entity state now only updates when at least one subscriber recognizes a signal.

This is the same change that [infrared receivers](/blog/2026/11/30/infrared-receiver-signal-callbacks/) got. See the [architecture discussion](https://github.com/home-assistant/architecture/discussions/1569) for the full background.

<!--truncate-->

## Background

Until now, a `RadioFrequencyReceiverEntity` updated its state, the timestamp of the last received signal, on every RF signal it captured. Receivers pick up noise, signals from unrelated remotes and sensors, and repeated frames, and each of them caused a state change.

This is implemented in core [PR #196465](https://github.com/home-assistant/core/pull/196465).

## The new contract

The following callbacks must return `True` if they recognized the signal, and `False` otherwise:

- The callback passed to `radio_frequency.async_subscribe_receiver`.
- The callback passed to `RadioFrequencyReceiverEntity.async_subscribe_received_signal`.
- `RadioFrequencyReceiverConsumerEntity._handle_signal`.

Return `True` every time the signal is a frame meant for your device, even if it doesn't change the state of your entities. Return `False` for frames from other devices or protocols.

The receiver entity delivers each signal to all subscribers, and only updates its state if at least one of them returns `True`.

## Callbacks returning `None`

Callbacks that return `None` keep working, but Home Assistant logs a deprecation warning once per callback. `None` is treated as not recognized, so the signal no longer updates the receiver state unless another subscriber returns `True` for it.

## What to change

Return `True` when your callback recognizes a signal, and `False` on every other path.

Before:

```python
@override
@callback
def _handle_signal(self, signal: RadioFrequencyReceivedSignal) -> None:
    code = self._decode(signal.timings)
    if code is None:
        return

    self._trigger_event(...)
    self.async_write_ha_state()
```

After:

```python
@override
@callback
def _handle_signal(self, signal: RadioFrequencyReceivedSignal) -> bool:
    code = self._decode(signal.timings)
    if code is None:
        return False

    self._trigger_event(...)
    self.async_write_ha_state()
    return True
```

More details can be found in the [radio frequency entity documentation](/core/entities/radio-frequency/#consumer-helpers).

---
title: Notify entity send message methods accept keyword arguments
description: The send_message and async_send_message methods of the notify entity now accept keyword arguments, so the platform can add new options without breaking integrations.
date: 2026-12-18
authors:
  - Martin Hjelmare
areas:
  - core
---

As of Home Assistant Core 2027.1, the `send_message` and `async_send_message` methods of the [notify entity](/core/entities/notify/) accept arbitrary keyword arguments:

```python
async def async_send_message(
    self, message: str, title: str | None = None, **kwargs: Any
) -> None:
    """Send a message."""
```

This lets us add new optional arguments to the notify entity platform, like media attachments from [architecture discussion #1201](https://github.com/home-assistant/architecture/discussions/1201), without breaking the signature of every integration that implements the platform.

Nothing changes at runtime. The `notify.send_message` action still only passes `message` and `title`, and new arguments will only be passed to entities that opt in to the matching feature.

## What to do

If your custom integration implements `send_message` or `async_send_message`, add `**kwargs: Any` to the method signature. Without it, mypy reports that the override is incompatible with the base class.

The change is implemented in [core PR #198863](https://github.com/home-assistant/core/pull/198863).

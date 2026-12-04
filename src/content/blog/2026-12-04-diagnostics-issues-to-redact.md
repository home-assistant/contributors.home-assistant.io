---
title: Redact repair issue data in diagnostics
description: Integrations can define ISSUE_KEYS_TO_REDACT in diagnostics.py, to redact sensitive data in the repair issues included in their diagnostics.
date: 2026-12-04
authors:
  - Erik Montnémery
areas:
  - core
---

Since Home Assistant Core 2025.8, config entry and device [diagnostics](/core/integrations/diagnostics/) include the repair issues of the integration. For [persistent](/core/integrations/repairs/#persistence) issues, this includes their `translation_placeholders` and `data`. The keys your `async_get_config_entry_diagnostics` and `async_get_device_diagnostics` redact don't apply to them.

As of Home Assistant Core 2027.1, an integration can redact them by defining `ISSUE_KEYS_TO_REDACT` in its `diagnostics.py`:

```python title="diagnostics.py"
from homeassistant.const import CONF_HOST

ISSUE_KEYS_TO_REDACT = {CONF_HOST, "config"}
```

Home Assistant passes the `translation_placeholders` and `data` of every issue of the integration through `async_redact_data` with these keys. Other fields of an issue, like its `issue_id`, are never redacted.

## What to do

If your integration creates persistent issues with sensitive data in their translation placeholders or data, add those keys to `ISSUE_KEYS_TO_REDACT`. Integrations without such issues don't need to change anything.

For more details, see [redact repair issues](/core/integrations/diagnostics/#redact-repair-issues).

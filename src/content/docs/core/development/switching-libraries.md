---
title: Switch an integration to another library
description: The groundwork before an integration moves to a different library, or to a fork of the one it uses. Own the integration, talk to the people involved, keep the switch small, and show your work in the pull request.
sidebarLabel: Switching libraries
sidebarGroup: Changing behavior
order: 4
---

Sometimes the library behind an integration has to change. It may be unmaintained, synchronous, or missing what the device needs today. Switching is fine, and it often makes an integration much better. But it is more than a version bump. You change whose code runs in every home that uses the integration, and you affect the person who maintains the library today.

A switch is also not a rewrite. Swap the library, keep the integration as it is, and bring improvements one pull request at a time. A pull request that rewrites the whole integration together with its library, by hand or with AI, is hard to review, and it risks breaking things for the people who use it.

This page covers the groundwork to do first, and ends with a [checklist](#the-checklist) you can copy into your pull request description.

## Own the integration first

Before you switch the library of an integration, become one of its [integration owners](/glossary/integration-owner/), or work with one. Add yourself to `codeowners` in the [manifest](/core/integrations/manifest/#codeowners) in a pull request of its own, with the agreement of the current owners.

A library switch is a long-term commitment: you answer the issues that follow, and you keep the integration and the library working together. Owning the integration shows you are there for Home Assistant and its users, not only for the library.

## Talk to people before you write code

A new library that appears without any contact with the current one reads as a hostile fork, even when it is not meant that way. So start with the people:

1. Find out who maintains the current library. Look at the repository and at the project on [PyPI](https://pypi.org/). The people who can publish a release on PyPI are not always the people who own the repository.
2. Open an issue in the repository of the current library. Say what you need and why. If there is no answer, follow up, and try another channel, like email. Link every attempt in your pull request.
3. Open a pull request in the current library too, if it accepts them. A pull request with the fix you need shows exactly what you are asking for. If it stays unreviewed, that says more about the state of the library than an unanswered issue does.
4. Talk to the other integration owners. They often maintain the library too. Better to hear their view before you build something.
5. Offer to help before you offer to replace. A maintainer who has less time for the library may welcome a co-maintainer, or hand the library over. Taking over means both the repository and the project on PyPI. Moving the repository to an organization where you both have access is one way to share it.

### Prefer the option that keeps one library

From most to least preferred:

1. Contribute the changes to the current library.
2. Co-maintain or take over the current library, with the agreement of its maintainer.
3. Switch to another library that already exists and is maintained.
4. Write a new library, or fork the current one.

Every new library is one more package the project has to trust, and one more place where fixes for the same device get split. Go further down the list only when the options above it did not work, and explain why in your pull request.

If you do fork a library, it becomes a new library. Keep its license and the credit to the original author, and say clearly in the README where the code comes from. Give it a name of its own, on PyPI and in the repository, so nobody mixes it up with the original, and [detach the fork](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/detaching-a-fork) on GitHub so it stands on its own. Do not publish a fork to PyPI just to bridge the time until the original takes your changes. That leaves one more package to maintain once they are in. Contribute the changes to the original library instead.

## What the new library needs

The new library meets the same requirements as any other library in core, including a source distribution on PyPI that is published from a public CI pipeline. See [build a Python library](/core/integrations/api-library/#requirements) and [dependencies and supply chain](/security/guides/dependencies/). Publish with trusted publishing on PyPI, so every release can be traced back to its source.

A switch is also the moment to get the library right. Aim for:

- An async library. Sync libraries work through the executor, but cost a thread for every call. Async is required for the Platinum tier: see the [async dependency](/core/quality-scale/async-dependency/) rule.
- A library that takes the HTTP session from Home Assistant, aiohttp or HTTPX, if it talks HTTP. See [inject websession](/core/quality-scale/inject-websession/).
- Type hints. See [strict typing](/core/quality-scale/strict-typing/).
- More than one person who can release it, on PyPI and in the repository. A library with a single maintainer stalls when that person has no time for it.
- A history that backs up how mature it is. If the library was split out of another project, say so, and say where its earlier history lives.

## Keep the switch small

Switch the library, and nothing else:

- Keep the same entities, unique IDs, and config flow.
- Only change the integration code the new library needs.
- Add new features, platforms, and fixes that the new library makes possible in follow-up pull requests, one at a time. Mention them in the description, so it is clear where the integration is going.
- Keep unrelated fixes, like a pin of another package, out of it. They go in a pull request of their own.

## Check what changes for your users

A new library behaves differently, even with the same API. Before you open the pull request, compare the old and the new behavior:

- Entities that disappear, or that get a different state, like `unknown` instead of `open`.
- Errors that are now reported differently, like a timeout where there used to be a wrong password.
- Startup time, reconnects, and what happens on unload and reload.
- Anything the library now does on its own, like sending messages to the device.

If existing users lose something, it is a [backward-incompatible change](/releases/guides/backward-incompatible-changes/): select **Breaking change** in the pull request template, and [write the section](/releases/guides/backward-incompatible-changes/#write-the-backward-incompatible-change-section) for the release notes. You will be asked about this in review, so it is faster to answer it up front.

Test on real devices where you can, and say which ones. The tests of the integration mock the library, so they cannot prove that the new library talks to the device correctly.

Consider timing too. A large switch that is merged early in a release cycle runs in the nightly builds for longer before the [beta](/glossary/beta/), so there is more time to catch regressions.

## The checklist

Add this to the **Proposed change** section of the pull request template, below your own description, and fill it in. Leave the rest of the template as it is: the bot reads it, for example to find the type of change you selected. The list has no checkboxes on purpose, so it does not mix with the ones of the template. Link to evidence wherever you can, and write "not applicable" with a reason where something does not apply.

```markdown
### Library switch

- Old library: <PyPI and repository link>
- New library: <PyPI and repository link>
- Release notes of the new library: <link>

#### Why

- What is wrong with the current library: <unmaintained since,
  sync only, missing features, bugs>

#### Ownership and contact

- Pull request that made me an integration owner: <link>
- Agreement of the other integration owners: <link>
- Issue in the current library: <link>
- Pull request in the current library: <link, or why it does not
  accept them>
- Follow-ups when there was no answer: <links and dates>
- Answer of the maintainer: <link, or "no answer since <date>">
- Why contributing upstream or co-maintaining did not work:
  <explanation>

#### The new library

- Published on PyPI from a public CI pipeline: <link to the release>
- Trusted publishing: <yes/no>
- Async: <yes/no>
- Takes the HTTP session from Home Assistant: <yes/no, or "not
  applicable" if it does not talk HTTP>
- Typed: <yes/no>
- Maintainers on PyPI and in the repository: <who>
- Fork of another library: <no, or link to the original>
- For a fork: (leave out if not a fork)
  - License kept and original author credited: <link>
  - Own name on PyPI and in the repository, and detached from the
    original on GitHub: <name>

#### The change

- Entities, unique IDs, and config flow unchanged: <yes, or what
  changes>
- Integration code changed only where the new library needs it:
  <yes/no>
- Follow-up pull requests: <list>
- Changes for users: <list, or "none">
- Backward-incompatible change section: <added, or "not needed">
- Tested on real devices: <models, firmware>
```

## Examples

These pull requests show how it goes in practice:

- [Switch asuswrt http(s) library to asusrouter package](https://github.com/home-assistant/core/pull/150426): the description explains why the current library stalled, and the maintainer of the old library confirmed in the pull request that they agreed.
- [Bump pyDuotecno to 2026.12.4](https://github.com/home-assistant/core/pull/198008): started as a switch to a new library, without contact with the maintainer of the current one. Review asked the two to talk first, and they eventually merged their work into the original library and moved it to an organization where both have access. The pull request became a plain version bump, with the integration owner change and the new features split into pull requests of their own. Review then turned up entities that would disappear, and it got a backward-incompatible change section.
- [Migrate iAlarm to the async pyasyncialarm library](https://github.com/home-assistant/core/pull/185953): the maintainer of the old library agreed to the switch and reviewed it. A release with trusted publishing was required before it could go in.
- [Migrate ProxmoxVE to aioproxmox](https://github.com/home-assistant/core/pull/185994): the integration owners asked the current library to move to async, followed up with an alternative library, and only then built a new library, with a co-maintainer. The description lists every contact, and the pull request targeted the start of a beta cycle.

The asuswrt and iAlarm pull requests added the new integration owner in the switch itself. Today, do that first, in a pull request of its own.

## Related

- [Submitting a pull request: dependency updates](/core/development/submitting/#dependency-updates)
- [Reviewing: dependency updates](/core/development/reviewing/#dependency-updates)
- [Build a Python library](/core/integrations/api-library/)
- [Dependencies and supply chain](/security/guides/dependencies/)

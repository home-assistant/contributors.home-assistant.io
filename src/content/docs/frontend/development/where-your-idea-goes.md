---
title: Where your idea goes
description: The kinds of change in the frontend, and where to take each one before you build it, like straight to a pull request, a discussion, or custom UI.
order: 0
---

You have an idea for the frontend. This page helps you work out what kind of change it is, and where to take it before you build it, so your pull request arrives wanted and ready to review. It's advice, and the parts that are the same in every repository are in [Pull requests and reviews](/start/pull-requests/).

## Kinds of change

Where to start depends on what your change does, not on how much code it takes. One line can add an option that everyone has to learn.

| Kind of change | What it is | Where to start |
| --- | --- | --- |
| Bug fix | Something doesn't work the way it was meant to, and you make it work. Improving the documentation counts too. | [Straight to a pull request](#straight-to-a-pull-request) |
| Standards fix | The interface doesn't follow a published web or accessibility standard, and you make it follow it. | [Straight to a pull request](#straight-to-a-pull-request) |
| Existing pattern in a new place | The interface already does this somewhere else, and you add it where it's missing, in the same way. | [Straight to a pull request](#straight-to-a-pull-request) |
| Small technical change | You add something for people who build on the frontend or link to it. For everyone else, the interface looks and works the same. | [Small technical changes](#small-technical-changes) |
| New feature | You add something people can see or use that the interface doesn't have yet, like an option, a card, a screen, or a way to interact. | [Custom UI](#custom-ui-first), or [talk about it first](#talk-about-it-first) |
| Backend change | The frontend can't do it alone, because something behind it has to change too. | [The backend](#when-it-changes-the-backend-too), next to the kind it is in the frontend |

Does more than one fit? Go with the one that starts with a conversation. For example, a bug fix that also adds an option is a new feature.

A reviewer may point you here when your change turns out to be a different kind than you thought. That isn't a no to your idea. It means the next step is somewhere else.

The **Type of change** in the pull request template is a separate, shorter list. An existing pattern in a new place is still a **New feature** there.

## Straight to a pull request

Bug fixes, standards fixes, and existing patterns in a new place don't need a conversation first. If there is an issue for it, link it. For an existing pattern, show where the interface already uses it. [Open a pull request](/frontend/development/pull-requests/) explains what else a reviewer needs from you.

For a standards fix, the standard already makes the case, so cite the criterion or clause. These are the ones to use:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility, at the AA level that [Accessibility](/design/foundations/accessibility/) describes. For example, [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave.
- The [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave.

If the fix would break an established pattern, [start with a design discussion](#start-with-a-design-discussion) instead.

## Small technical changes

A small technical change often goes in on code review alone. Think of a URL query parameter, a theme variable, or a hook for custom UI. A hook is a place where the frontend lets custom code join in, like an event that a custom card can send or listen to, or a function it can use. The [card helpers](/frontend/custom-ui/card/#card-helpers) are an example.

If that is all you need, and custom UI or a Marketplace integration can't do it on its own, it's fair to ask for it directly. It can also be the easier path when a bigger feature is stuck or not settled yet, because it makes the bigger feature possible later. Leave the bigger feature out of the pull request, and [talk about it](#talk-about-it-first) in its own place.

It's a new feature after all when it does one of these:

- It adds something people see.
- It opens up a part of the interface that is being redesigned.
- It makes the frontend wait for custom code before it shows anything.
- It lets custom code replace a built-in component.

## Check planned work first

Someone may already be planning the feature you have in mind. Planned work is written as tasks, and [From idea to release](/roadmap/how-it-works/#tasks) explains what they are. Before you start, read the conversation on the task and on its epic to find out:

- **Is it ready?** Nothing on a task marks it as approved, and it usually has no date, so the conversation is what tells you. Some epics work in stages, like [stages 1 to 3](https://github.com/home-assistant/epics/issues/149). A task isn't ready until its stage is reached.
- **Is someone on it?** See if someone is assigned, or has a pull request open. You don't have to claim a task before you start. If two of you end up working on the same thing, that's fine: it can give the other person more ideas, or they may let you take over.
- **Is a redesign coming?** The design, product, or frontend team may have written that the area is going to be redesigned. Look in past pull requests, discussions, epics, tasks, and issues. If so, wait, or [ask](/start/where-we-talk/) whether your change is still wanted.

## Custom UI first

Unless [UX has already designed and approved it](#start-with-a-design-discussion), or there is a [task](#check-planned-work-first) for it, a new feature often works best outside the frontend first. You gain experience with it, and you can improve it faster.

This goes for anything custom UI can be: a card, card feature, badge, strategy, view layout, or panel. A more-info view or a state card is part of the frontend itself, so for those, see [Extend the frontend](/frontend/extending/).

1. Build it as custom UI. [What you can build](/frontend/custom-ui/#what-you-can-build) links to the page for each kind.
2. Publish it, so people can use it. [Share it](/frontend/custom-ui/#share-it) explains how.
3. Once people use it, propose bringing it into the frontend. [Talk about it first](#talk-about-it-first) lists the places for that.

## Talk about it first

For a new feature, the conversation comes before the pull request. By the time you open one, the idea is agreed, or close to it. All that is left is a little feedback from the maintainers, and sometimes from the design team on how it turned out.

So keep the debate about what to build out of the pull request. Mostly technical people read those, while [the people we design for](/design/users/) are a much wider group. Have the debate where all of them can give their input, in a thread of its own:

- **A [feature request](/start/where-we-talk/#feature-requests)** shows that people want it. Others can vote and tell you how they would use it, and it stays easy to find. The product team reviews popular requests, and may take your idea further.
- **A [design discussion](#start-with-a-design-discussion)** is for how it should look and work.
- **[Discord](/start/where-we-talk/#discord) and the [other places where the community meets](/community/reference/channels/)** are good for a first reaction. Chat scrolls away, so sum up what came out of it in a feature request.

Make your idea appeal to others, not only to yourself. It doesn't have to be worked out yet: if it gets support, someone close to the project can help with the details.

Then link the conversation in your pull request. Without one, a new feature is likely to be questioned in review. Questions about the code itself do belong in the pull request.

## Start with a design discussion

A new feature is something everyone who uses Home Assistant has to learn, so settle the design before you write the code. The same goes for a change to a shared component. Do this even when your idea also needs a big change behind the scenes.

The [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions) are the place for it, and you don't need a finished design to start. The **Ideation** category is for early ideas and problems, before there is a concrete design. Once you have a mockup or a prototype, **Design review** is where you get feedback on it. [How we design](/design/how-we-design/) explains the other categories, and the steps from idea to decision.

Before you build it, check that the discussion has settled. That's when there is a decision, or when a designer or frontend maintainer agrees with the proposal and no big questions are left open. A quiet discussion isn't a yes. It usually means that it's not a priority right now.

## Show it with a proof of concept

Sometimes people need to see your idea working before they can tell whether it's right. That's what a proof of concept is for: a working version that you share in the discussion, not as a pull request. Two kinds work well:

- **A branch in your [fork](/glossary/fork/)** that others can try. Share it with screenshots or a short video of it running in a real Home Assistant, and a clear explanation of how it works. If you can build one, add a hosted preview like the [demo](https://demo.home-assistant.io/).
- **A Marketplace contribution** that people can install and use, like a custom card, badge, strategy, or integration. [Share it](/frontend/custom-ui/#share-it) explains how to publish custom UI, and a [live demo](/frontend/custom-ui/demo/) lets people try a card on a web page first.

A proof of concept helps the discussion along, but it isn't a go-ahead for a pull request. Expect to change it once the design has settled.

## When it changes the backend too

Some ideas for the frontend need a change in the backend: Core, the Supervisor, or another part that runs behind the interface. [Repositories](/architecture/repositories/) lists them. For example, a value that other cards, automations, and assistants could use too is better calculated in Core than in the frontend.

Most backend changes can go straight to a pull request in their own repository. Link it from the frontend one, which [waits until the backend change is merged](/frontend/development/review-and-release/#changes-that-need-the-backend).

A change that affects how everyone builds on Home Assistant, like a new type of entity or a big change to an existing one, needs an architecture discussion first. That is about how Home Assistant itself is built, not about the design of the interface, so your idea may need both conversations. [How decisions are made](/architecture/decisions/#when-something-is-an-architecture-question) explains which changes need one. If yours does, start in the [architecture discussions](https://github.com/home-assistant/architecture/discussions): the architecture meeting has to approve the change before it goes in.

## How it went for others

These are a few examples, not the full list, and they get older. For your own change, look for newer ones among the [merged](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Amerged+sort%3Aupdated-desc) and [closed](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Aclosed+is%3Aunmerged+sort%3Aupdated-desc) pull requests for the same part of the interface.

### Ready for a pull request

These were merged within hours or a few days:

- **An existing pattern in a new place.** The Matter page got the number of offline devices that the Zigbee page already had, in [frontend#53949](https://github.com/home-assistant/frontend/pull/53949). Activity got the same date range presets as History, in [frontend#54273](https://github.com/home-assistant/frontend/pull/54273).
- **A theme variable.** Themes can set the background of the list in the media browser since [frontend#56456](https://github.com/home-assistant/frontend/pull/56456).
- **A hook for custom UI.** Custom cards can use the color helpers of the frontend since [frontend#55935](https://github.com/home-assistant/frontend/pull/55935), and badges respond to the same kind of visibility event as cards since [frontend#28399](https://github.com/home-assistant/frontend/pull/28399).
- **A hook, built a little differently.** For opening the automation editor from custom UI, the maintainers asked for an event, so that cards could use it too. The author changed it, and it was merged, in [frontend#26613](https://github.com/home-assistant/frontend/pull/26613).

### Better with a conversation first

These were closed within a few days, and each reply says what would help:

- **The area was being redesigned.** [Dividers for the sidebar](https://github.com/home-assistant/frontend/pull/54094) came while the design team was working on new navigation.
- **The approach wasn't agreed yet.** [Disabling an automation for a while](https://github.com/home-assistant/frontend/pull/57076) already had a feature request and an architecture discussion, and that is where the ideas in it were welcome.
- **It worked well as custom UI.** [A card feature that shows the state](https://github.com/home-assistant/frontend/pull/54051) would have shown the state twice on a card. The maintainers liked the custom version that the author already had.
- **It changed an entity.** [Custom names for the alarm panel](https://github.com/home-assistant/frontend/pull/54367) needed an architecture discussion first.
- **It was a bug, not an option.** [An option to stop a chart from catching your scroll](https://github.com/home-assistant/frontend/pull/53926) was closed because the scrolling itself should be fixed.

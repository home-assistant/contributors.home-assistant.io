---
title: Where your idea goes
description: Where to take an idea for the frontend before you build it, from going straight to a pull request to starting with a discussion, a task, or custom UI.
order: 0
---

You have an idea for the frontend. This page helps you pick where to take it before you build it, so your pull request arrives ready to review and wanted. It's advice, and more than one row can fit your idea. The parts that are the same in every repository are in [Pull requests and reviews](/start/pull-requests/).

| What you have in mind | Where to start |
| --- | --- |
| A bug fix, a documentation improvement, or a fix that follows a published standard | [Straight to a pull request](#straight-to-a-pull-request) |
| Something that may already be planned | [The task for it](#check-planned-work-first) |
| Something new that custom UI can do, like a card or a badge | [Custom UI](#custom-ui-first) |
| A new option, feature, or interaction in the interface | [A UX design discussion](#start-with-a-design-discussion) |
| A change that needs Core to work differently | [Core, and maybe an architecture discussion](#when-it-changes-core-too) |
| A small technical change, like a URL query parameter or a hook for custom cards | [The easier path](#start-with-the-easier-path) |

## Straight to a pull request

Bug fixes and documentation improvements don't need a conversation first. If there is an issue for it, link it. [Open a pull request](/frontend/development/pull-requests/) explains what else a reviewer needs from you.

A fix that brings the interface in line with a published standard can go straight to a pull request too, because the standard already makes the case for it. These are the ones to use:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility, at the AA level that [Accessibility](/design/foundations/accessibility/) describes. For example, [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave.
- The [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave.

Cite the criterion or clause in your pull request. If the fix would break an established pattern, [start with a design discussion](#start-with-a-design-discussion) instead.

## Show it's wanted

For any other change to the interface, it helps to link a conversation that shows people want it. Without one, your pull request is likely to be questioned in review.

A [feature request](/start/where-we-talk/#feature-requests) works well, because it stays easy to find. You can also ask in a [community channel](/start/where-we-talk/#by-area). [Discord](/start/where-we-talk/#discord) is the quickest place to ask "is this a good idea?", but chat scrolls away, so sum up what came out of it in a feature request.

Your idea doesn't have to be settled for this. Once there is a written record that people want it, and it gets traction, someone close to the project can gather the details.

Make your idea appeal to others, not only to yourself. If all you need is something small and specific that custom UI or a Marketplace integration can't do on its own, like an event your app can trigger on, it's fair to ask for that directly.

## Check planned work first

Someone may already be planning what you have in mind. Planned work is written as tasks, and [From idea to release](/roadmap/how-it-works/#tasks) explains what they are and how to take one. Before you start, read the conversation on the task and on its epic to find out:

- **Is it ready?** Nothing on a task marks it as approved, and it usually has no date, so the conversation is what tells you. Some epics work in stages, like [stages 1 to 3](https://github.com/home-assistant/epics/issues/149). A task isn't ready until its stage is reached.
- **Is someone on it?** An assigned task belongs to someone else. An unassigned task is open to anyone, so say on the task that you want to take it before you start. A passing "I'll look at this" goes stale, from maintainers as well as contributors. Treat it as good for about a week, and after that, ask.
- **Is a redesign coming?** The design team, the product team, or a frontend maintainer may have written that the area is going to be redesigned. Look in past pull requests, discussions, epics, tasks, and issues. If so, wait, or ask there or in a [community channel](/start/where-we-talk/#by-area) whether your change is still wanted.

## Custom UI first

Unless it has already been designed and approved in a [UX design discussion](#start-with-a-design-discussion), or there is a [task](#check-planned-work-first) for it, something new often works best outside the frontend first. You gain experience with it, and you can improve it faster.

This goes for anything custom UI can be: a card, card feature, badge, strategy, view layout, or panel. A more-info view or a state card is part of the frontend itself, so for those, see [Extend the frontend](/frontend/extending/).

1. Build it as custom UI. [What you can build](/frontend/custom-ui/#what-you-can-build) links to the page for each kind.
2. Publish it, so people can use it. [Share it](/frontend/custom-ui/#share-it) explains how.
3. Once people use it, propose bringing it into the frontend, in **#frontend** or with a [feature request](/start/where-we-talk/#feature-requests).

## Start with a design discussion

A new option, feature, or interaction is something everyone who uses Home Assistant has to learn, so settle the design before you write the code. The same goes for a change to a shared component. Start in the [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions), even when your idea also needs a big change behind the scenes. You don't need a finished design to start: [How we design](/design/how-we-design/) explains how it works.

Using an established pattern in a new place doesn't need a design discussion. It still helps to [show it's wanted](#show-its-wanted). This is how it went for a few pull requests:

- **No discussion needed.** More filters got a "No label" or "No device" option in [frontend#56026](https://github.com/home-assistant/frontend/pull/56026), because the area filter already had one like it.
- **Discussion first.** A [search box on the to-do list card](https://github.com/home-assistant/frontend/pull/54968#issuecomment-7769484725) was a new control. [Temperatures in the energy charts](https://github.com/home-assistant/frontend/pull/56252#issuecomment-7271102234) raised the question of how climate and energy data work together.

Before you build it, check that the discussion has settled. That's when there is a decision, or when a designer or frontend maintainer agrees with the proposal and no big questions are left open. No reply isn't a yes. As a maintainer [said about another discussion](https://github.com/home-assistant/frontend/pull/56585#issuecomment-7488124322), it usually means it's not a priority right now.

## When it changes Core too

Some ideas for the frontend need a change in Core. For example, a value that other cards, automations, and voice assistants could use too is [better calculated in Core](https://github.com/home-assistant/frontend/pull/57013#issuecomment-7799024378) than in the frontend. Most changes to Core can go straight to a pull request there.

A change to how Home Assistant itself is built, or to how everyone builds on it, needs an architecture discussion first. Think of its data model, authentication, or a new type of entity. That is a separate conversation from the design of the interface, so your idea may need both. [How decisions are made](/architecture/decisions/#when-something-is-an-architecture-question) explains which changes need one. If yours does, start in the [architecture discussions](https://github.com/home-assistant/architecture/discussions): the architecture meeting has to approve the change before it goes in.

## Start with the easier path

Is your bigger feature stuck, or not settled yet? A small, technical change can be the better start, because it makes the bigger feature possible later. Think of a URL query parameter, an event or hook that custom developers can use, or a strategy hook.

A change like that often goes in on code review alone. The bigger debate can follow in the pull request, an issue, a feature request, or a community channel. This is how it went for a few of them:

- A maintainer's query parameters for Marketplace searches were merged in three days, in [frontend#54787](https://github.com/home-assistant/frontend/pull/54787). A direct link to the Marketplace from the dialog to add an integration was [left for a product decision](https://github.com/home-assistant/frontend/pull/56788#issuecomment-7701594142).
- Small hooks that follow an existing pattern, and change nothing users see, usually merge within days, from outside contributors too. For example, [frontend#55935](https://github.com/home-assistant/frontend/pull/55935) made color helpers available to custom cards, and [frontend#28399](https://github.com/home-assistant/frontend/pull/28399) gave badges a visibility event that cards already had.
- Maintainers may ask for another shape, like [an event instead of a method](https://github.com/home-assistant/frontend/pull/26613#issuecomment-3206111134).

A hook is judged like any other feature when it does one of these:

- It adds something users see.
- It [opens up a part of the interface that is being redesigned](https://github.com/home-assistant/frontend/pull/54435#issuecomment-5892625491).
- It makes the frontend [wait for custom code](https://github.com/home-assistant/frontend/pull/54087#issuecomment-5606238824), or [give way to it](https://github.com/home-assistant/frontend/pull/55752#issuecomment-6738423713).

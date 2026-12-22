---
title: Plan your change
description: What makes a good frontend pull request, what kinds of change there are, and where to take each one first, like straight to a pull request, a discussion, or custom UI.
order: 0
---

You want to change something in the frontend. This page helps you plan it, so your pull request arrives wanted and ready to review. It's advice, not a set of rules. Short on time? Read [the short version](#the-short-version-and-where-to-ask) first. [Pull requests and reviews](/start/pull-requests/) covers what is the same in every repository.

## What makes a good pull request

Good pull requests have a few things in common:

- They say what the change is for. If it prepares a bigger change, they name the next step.
- They say so when nothing changes on screen.
- They follow a pattern the code already has.
- They [do one thing](/start/pull-requests/#keep-it-small).

You don't need a new feature to make a difference. These changes are often small, and they help everyone who works on the code or uses it:

- **One shared version in place of copies.** That can be a helper function, a component, or a [mixin or controller](https://lit.dev/docs/composition/overview/), which let components share behavior. The Tags table drew a separate menu for every row. Now all rows share one menu, like in other tables: [frontend#56970](https://github.com/home-assistant/frontend/pull/56970).
- **One place for data that many components read.** With a [Lit context](/frontend/architecture/hass-and-contexts/), a component gets only the data it needs. Every card repeated the same lines to read an entity, and [frontend#51652](https://github.com/home-assistant/frontend/pull/51652) made it possible in one line.
- **A small step that prepares a bigger change.** [frontend#56472](https://github.com/home-assistant/frontend/pull/56472) moved how a dialog handles the Back button into a mixin, and said which change would follow. Then [frontend#56487](https://github.com/home-assistant/frontend/pull/56487) used it in a second dialog.
- **A lesser-known part of a [web or accessibility standard](#straight-to-a-pull-request).** Since [frontend#56041](https://github.com/home-assistant/frontend/pull/56041), screen readers say when an option in a list is partly selected. It can be even smaller: [frontend#53777](https://github.com/home-assistant/frontend/pull/53777) changed three lines to make buttons work with a screen reader.
- **English text that translates well.** In one warning, English only needed a different word for one item than for several. In other languages, more of the sentence changes, so [frontend#56295](https://github.com/home-assistant/frontend/pull/56295) wrote out the whole sentence for each. Other languages are [translated in Lokalise](/translate/), not in a pull request.
- **Removing what nothing uses anymore.** When everything had moved to the new lists, [frontend#55783](https://github.com/home-assistant/frontend/pull/55783) removed the old ones.

Share code when a second place needs it, or when your next change does. Use it in at least one place in the same pull request, and keep it small. A new shared component that people can see is a design question too, so [start with a design discussion](#start-with-a-design-discussion).

## Kinds of change

Where to start depends on what your change does, not on how much code it takes. One line can add an option that everyone has to learn.

| Kind of change | What it is | Where to start |
| --- | --- | --- |
| Bug fix | Something doesn't work as it was meant to. Fixes to English text and documentation count too. | [Pull request](#straight-to-a-pull-request) |
| Standards fix | The interface doesn't follow a published web or accessibility standard. | [Pull request](#straight-to-a-pull-request) |
| Maintenance | The code gets easier to work on, and nothing changes for users. Tests, dependencies, and tooling count too. | [Pull request](#straight-to-a-pull-request) |
| Existing pattern in a new place | The interface already does this somewhere else, and you add it where it's missing. | [Pull request](#straight-to-a-pull-request) |
| Small technical change | Something for people who build on the frontend or link to it. Nothing changes for everyone else. | [Small technical changes](#small-technical-changes) |
| New feature | Something people can see or use that isn't there yet, like an option, a card, or a screen. | [Custom UI](#custom-ui-first) if it can do it, otherwise [talk about it first](#talk-about-it-first) |
| Backend change | Something behind the frontend has to change too. | Where the row for the frontend part says. [The backend part](#when-it-changes-the-backend-too) starts in the same place |

Does more than one fit? It's better to split your change up. For example, send in the bug fix on its own, and [start a conversation](#talk-about-it-first) about the option you'd like to add. Not sure which one fits? [Ask](/start/where-we-talk/) before you build it.

Did a reviewer point you here? That isn't a no to your idea. Your change may be a different kind than you thought, with its next step somewhere else.

The **Type of change** boxes in the pull request template are a different list, and you can only check one of them. An existing pattern in a new place is a **New feature** there, and so is a small technical change. Maintenance is **Code quality improvements to existing code or addition of tests**, or **Dependency upgrade**.

### Straight to a pull request

Bug fixes, standards fixes, maintenance, and existing patterns in a new place don't need a conversation first. If there is an issue for it, link it. For an existing pattern, show where the interface already uses it. [Open a pull request](/frontend/development/pull-requests/) explains what else a reviewer needs from you.

For a standards fix, the standard already makes the case, so cite the criterion or clause. These standards count here:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility, at the AA level that [Accessibility](/design/foundations/accessibility/) describes. For example, [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave.
- The [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave.

If the fix would break an established pattern, [start with a design discussion](#start-with-a-design-discussion) instead.

### Small technical changes

A small technical change is often merged after a code review, without a conversation first. Think of a URL query parameter, a theme variable, or a hook for custom UI. A hook is a place where the frontend lets custom code join in, like an event that a custom card can send or listen to, or a function it can use. The [card helpers](/frontend/custom-ui/card/#card-helpers) are an example.

Are you building custom UI or an integration, and missing something that only the frontend can give you? Open a pull request for just that part. It's also a good first step when a bigger feature isn't moving: the small part can go in now, while you [talk about the rest](#talk-about-it-first) in its own place.

It's a new feature after all when it does one of these:

- It adds something people see.
- It opens up a part of the interface that is being redesigned.
- It makes the frontend wait for custom code before it shows anything.
- It lets custom code replace a built-in component.

### Custom UI first

Does your feature already have an [approved design](#start-with-a-design-discussion) or a [task](#is-it-already-planned)? Then you can skip this step. Otherwise, a new feature often does best outside the frontend at first. You gain experience with it, and you can improve it faster.

[Build it as custom UI](/frontend/custom-ui/#what-you-can-build), like a card, card feature, badge, strategy, view layout, or panel. Then [share it](/frontend/custom-ui/#share-it), and once people use it, [propose bringing it into the frontend](#talk-about-it-first). A new option on a built-in card, or a change to a settings page or a more-info view, can't be custom UI, so [talk about it first](#talk-about-it-first).

It isn't only for new ideas. If an update changed a card or badge you use, or you'd like it to work in a very different way, you can publish your own version, and find out if other people prefer it too. Keep in mind that it's yours to maintain. The frontend's own components aren't a public library, so they [can change in any release](/frontend/custom-ui/#which-tools-to-use).

## Is it already planned?

Someone may already be planning the feature you have in mind. Planned work is written as tasks, and [From idea to release](/roadmap/how-it-works/#tasks) explains what they are. Before you start, read the conversation on the task and on its epic to find out:

- **Is it ready?** Nothing on a task marks it as approved, and it usually has no date, so the conversation is what tells you. Some epics are delivered in stages, like [the new navigation](https://github.com/home-assistant/epics/issues/149). A task isn't ready until its stage is reached.
- **Is someone on it?** If the task is assigned to someone, leave it to them, and join the conversation if you'd like to help. If it isn't, go ahead: you don't have to claim it. An open pull request, or a comment from someone who would like to do it, doesn't have to stop you. When two people try the same thing, one version may turn out better, or you learn from each other.
- **Is a redesign coming?** Search the epics, tasks, issues, discussions, and earlier pull requests for the part of the interface you want to change. If the design, product, or frontend team has plans for it, hold off for now, or [ask](/start/where-we-talk/) if your change still makes sense.

## Talk about it first

For a new feature, the conversation comes before the pull request. By the time you open one, people agree that they want it, and they mostly agree on how it should work. What's left is the review: maintainers look at the code, and sometimes a designer looks at how it turned out.

This saves work too. Several pull requests for new kinds of favorites got stuck on one question: what is a favorite, and what does it look like? Now there is [one discussion](https://github.com/OpenHomeFoundation/ux-design/discussions/140) to answer it for all of them.

A pull request is for questions about the code, not for working out what to build. Mostly technical people follow pull requests, while [the people we design for](/design/users/) are a much wider group. Pick a place where all of them can join in, and give your idea its own thread:

- **A [feature request](/start/where-we-talk/#feature-requests)** shows that people want it. Others can vote and tell you how they would use it, and it stays easy to find. The product team reviews popular requests, and may take your idea further.
- **A [design discussion](#start-with-a-design-discussion)** is for how it should look and work.
- **[Discord](/start/where-we-talk/#discord) and the [other places where the community meets](/community/reference/channels/)** are good for a first reaction. Chat scrolls away, so sum up what came out of it in a feature request.

Explain which problem your idea solves, and what other people get out of it. When people like it, someone who knows the project well can often help you work it out. Later, link the conversation in your pull request. Without one, a new feature is likely to be questioned in review.

## Start with a design discussion

How a new feature looks and works is a design question, so settle it before you write the code. A change to how a shared component looks or behaves starts the same way. A bug fix in one doesn't.

The [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions) are the place for it, and you don't need a finished design to start. Pick the category that fits what you have:

- **Ideation** is for early ideas and problems, before there is a concrete design.
- **Design review** is for feedback on a mockup or a prototype.
- **Design system** is for shared components.

[How we design](/design/how-we-design/) explains the other categories, and the steps from idea to decision. For an example of a clear write-up, read [Favorites beyond light colors and cover positions](https://github.com/OpenHomeFoundation/ux-design/discussions/140), which is still open. It explains why it matters, what exists today, what is decided, which questions are open and what the options are, and what is needed to move on.

Before you build it, check that the discussion has settled. That's when there is a decision, or when a designer or frontend maintainer agrees with the proposal and no big questions are left open. A quiet discussion isn't a yes. It usually means that it's not a priority right now. If you can't tell, ask in the discussion.

## Show it with a proof of concept

Sometimes people need to see your idea working before they can tell whether it's right. That's what a proof of concept is for: a working version that you share in the discussion, not as a pull request. Two kinds work well:

- **A branch in your [fork](/glossary/fork/)** that others can run. Explain what to try, and add screenshots or a short video from a real Home Assistant. [Show what you mean](/start/show-what-you-mean/) has more ways to show it, like a demo that you host.
- **Custom UI or an integration in the Marketplace** that people can install and use. A [live demo](/frontend/custom-ui/demo/) lets people try a card on a web page first.

A proof of concept helps the discussion along, but it isn't a go-ahead for a pull request. Expect to change it once the design has settled.

## When it changes the backend too

Some ideas need a change in the backend: Core, the Supervisor, or [another part](/architecture/repositories/) that runs behind the interface. For example, a value that other cards, automations, and assistants could use too is better calculated in Core than in the frontend.

Where the backend part starts depends on what it is:

- **Something new that your idea needs** is part of the same idea. [Talk about both together](#talk-about-it-first), and explain what the backend has to do.
- **A bug fix** goes straight to a pull request in its own repository.
- **A change to what an entity is**, like a new attribute, state, or device class, also needs an approved [architecture discussion](https://github.com/home-assistant/architecture/discussions) before the pull request. So does a change to anything else that everyone builds on. A discussion that is still open isn't enough.
- **A bigger change to the Supervisor** starts in an [issue](https://github.com/home-assistant/supervisor/issues) there.

Once people agree, open the backend and the frontend pull request together, and link them to each other. The backend one is [merged first](/frontend/development/review-and-release/#changes-that-need-the-backend). Normally, that only happens once the frontend one that uses it is ready too.

Architecture is about how Home Assistant itself is built, and design is about the interface, so your idea may need both conversations. [How decisions are made](/architecture/decisions/#when-something-is-an-architecture-question) tells you more, and where to ask if you aren't sure.

## How it went for others

These are only a few examples, and what's right changes over time. For your own change, look for newer ones among the [merged](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Amerged+sort%3Aupdated-desc) and [closed](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Aclosed+is%3Aunmerged+sort%3Aupdated-desc) pull requests for the same part of the interface.

### Ready for a pull request

These were merged within hours or a few days:

- **An existing pattern in a new place.** The Matter page got the number of offline devices that the Zigbee page already had, in [frontend#53949](https://github.com/home-assistant/frontend/pull/53949). Activity got the same date range presets as History, in [frontend#54273](https://github.com/home-assistant/frontend/pull/54273).
- **A theme variable.** Themes can set the background of the list in the media browser since [frontend#56456](https://github.com/home-assistant/frontend/pull/56456).
- **A hook for custom UI.** Custom cards can use the color helpers of the frontend since [frontend#55935](https://github.com/home-assistant/frontend/pull/55935). For opening the automation editor from custom UI, the maintainers asked for an event, so that cards could use it too. The author changed it, and it was merged, in [frontend#26613](https://github.com/home-assistant/frontend/pull/26613).

### Better with a conversation first

These were closed within a few days, and each reply says why, or what would help:

- **The area was being redesigned.** [Dividers for the sidebar](https://github.com/home-assistant/frontend/pull/54094) came while the design team was working on new navigation.
- **It wasn't clear who needed it.** For [copying several entity IDs at once](https://github.com/home-assistant/frontend/pull/56538), the maintainer suggested a feature request.
- **It worked well as custom UI.** [A card feature that shows the state](https://github.com/home-assistant/frontend/pull/54051) would have shown the state twice on a card. A maintainer liked the custom version that the author already had.
- **It changed what an entity is.** [Playing recordings from a camera](https://github.com/home-assistant/frontend/pull/54927) needed an approved architecture discussion first.
- **It was a bug, not an option.** [An option to stop a chart from catching your scroll](https://github.com/home-assistant/frontend/pull/53926) was closed because the scrolling itself should be fixed.

## The short version, and where to ask

Most changes need only a few of these steps:

1. **Look around.** Older pull requests, issues, and discussions about the same part of the interface often explain why it works the way it does. That's worth knowing before a big change, and before a small one that could affect something else. An AI tool can do this research for you, and [AI tools](/start/ai-tools/) helps you use one well.
2. **Find out [what kind of change](#kinds-of-change) it is.** Many kinds can go straight to a pull request.
3. **See if a new feature is [already planned](#is-it-already-planned).** If it isn't, maybe it can [start as custom UI](#custom-ui-first).
4. **[Talk about it](#talk-about-it-first)** before you build it into the frontend, and [settle the design](#start-with-a-design-discussion). A [proof of concept](#show-it-with-a-proof-of-concept) can help. Include [the backend](#when-it-changes-the-backend-too) if that has to change too.
5. **Open a [good pull request](#what-makes-a-good-pull-request)** that does one thing and says what it's for.

You don't have to work all of this out by yourself. Questions are welcome, also when you only have half an idea. Someone who knows the background can often save you a lot of time with one answer. [Where we talk](/start/where-we-talk/) and [Where the community lives](/community/reference/channels/) show you where to find them.

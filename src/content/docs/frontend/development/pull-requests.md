---
title: Open a pull request
description: How to open a frontend pull request that is ready for maintainers to review.
order: 7
---

Your change works and the [checks](/frontend/development/testing/) pass. Here is what your pull request needs before a maintainer looks at it. The general steps for every repository are in [Pull requests and reviews](/start/pull-requests/).

## Open it when it's ready for review

Open a pull request when your change is done and you want a review, not to try something out. Still working out your idea? [Where your idea goes](/frontend/development/where-your-idea-goes/) helps you pick where to start.

Every pull request takes time from the people who triage, label, and review them, also when it's a draft. To experiment, push to a branch in your [fork](/glossary/fork/) instead. You can see the result there without opening anything.

A proof of concept can help a discussion along, but it isn't a go-ahead for a pull request. Two kinds work well:

- **A branch in your fork** that others can pull. Share it with screenshots, a clear explanation of how it works, and a hosted preview like the [demo](https://demo.home-assistant.io/), if you can build one.
- **A Marketplace contribution** that people can install and use, like a custom card, badge, strategy, or integration. [Share it](/frontend/custom-ui/#share-it) explains how to publish custom UI, and a [live demo](/frontend/custom-ui/demo/) lets people try a card on a web page first.

If CI fails after you open it, fix it. The [general guide](/start/pull-requests/#the-bots-go-first) explains when to mark it as a draft in the meantime.

## Write a short title

The title tells maintainers what changes, in a few words. It also ends up in the release notes, so write it in sentence case, without a prefix like `feat:` or `fix:`. Make it short and meaningful:

- Good: "Fix tile card icon color for unavailable entities"
- Good: "Add search to the label picker"
- Not helpful: "Fix bug", "Update hui-tile-card.ts", or "Changes"

## Fill in the template

Use the [pull request template](https://github.com/home-assistant/frontend/blob/dev/.github/PULL_REQUEST_TEMPLATE.md). Go through every section, and only remove the ones the template tells you to remove when they don't apply. A check fails the pull request when the template is missing or incomplete, as [Review and release](/frontend/development/review-and-release/#before-review) explains.

- **Breaking change**: if your change breaks something for existing users, tell them what breaks, how to make it work again, and why. Write it for users, not for maintainers. Remove the section if nothing breaks. [When it is backward-incompatible](/releases/guides/backward-incompatible-changes/#when-it-is-backward-incompatible) helps you decide.
- **Proposed change**: describe what changes and why, so a reviewer gets the overview. A few sentences are enough. Don't describe every line of code: the diff already shows that. If you use AI tools, don't let them write long descriptions for you. Write it in your own words.
  - Show your change off, don't only explain it. [GitHub's Markdown](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting) helps: a [Mermaid diagram](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams#creating-mermaid-diagrams) for a high-level view, [alerts](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts), tables, screenshots, and short videos.
  - Stay honest, and include what your change doesn't do.
  - Put detail that readers don't need at first glance, like long logs or extra screenshots, in a [collapsed `<details>` section](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-collapsed-sections).
- **Screenshots**: add before and after screenshots, or a short video, for anything visible. Remove the section if nothing visible changes. If you have push access to the repository, `gh pr create --attach` uploads them for you: see [Attaching files with GitHub CLI](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli). Otherwise, drag them into the description in your browser.
- **Type of change**: check exactly one box. If you need two, split the pull request.
- **Additional information**: link the issue it fixes, and any related backend or documentation pull request.
  - If something else led to your change, link that too, like the exact comment in a long issue, or a review comment after a merge that you follow up on. A small change that helps people doesn't need a conversation behind it.
  - If your change helps with an issue but doesn't resolve it, use the line "This PR is related to issue or discussion", not "Fixes" or "Closes". A [closing keyword](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword) closes the issue when your pull request is merged. A [plain reference](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/autolinked-references-and-urls#issues-and-pull-requests) only links to it.
- **Checklist**: check the boxes that are true. Only you can say that you understand the code.

## Handle the Copilot review

After you open the pull request, GitHub Copilot does a first review, and leaves comments. The review starts with a summary, like this one for a pull request where it found nothing to fix:

![A Copilot review on a pull request, with the heading Approval recommended, a sentence that sums up the change, and the line No open issues](./copilot-review.png)

- If a comment makes sense, fix it and push.
- If it doesn't, reply to the comment and explain why. That way, maintainers see you looked at it, and why you left it.

Don't leave Copilot comments without an answer. Maintainers read those answers when they review.

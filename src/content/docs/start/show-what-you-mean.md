---
title: Show what you mean
description: How to show an idea, a problem, or a change on GitHub, from a few sentences to a picture, a video, or a demo. For every repository.
order: 3.75
source: https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files
lastVerified: 2026-12-22
---

People understand you faster when they can see what you mean. This page helps you pick the best way to show it, in a feature request, a discussion, a bug report, or a pull request. Start simple, and only add more when it helps.

## Start with a few sentences

Say what it's about and why it matters, in one or two sentences. Text with some [Markdown](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax), the formatting that GitHub uses, is enough for most posts. Keep the main part short, so everyone can read it.

## Fold away the details

Not everyone needs every detail. Two things keep a post easy to read:

- A [table](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables) to compare things, like the options you see.
- A [collapsed section](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-collapsed-sections) for logs, background, and extra pictures. People open it when they need it:

  ```markdown
  <details>
  <summary>Logs</summary>

  Your logs go here.

  </details>
  ```

Share logs and configuration as text, not as a picture, so others can search and copy them.

## Add a picture

Use a picture when it shows something faster than words. To add one, paste it into the text box, or drag the file there. For a change, put the before and after next to each other. To show how parts connect, draw a small [Mermaid diagram](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams#creating-mermaid-diagrams): you write it as text, and GitHub draws it.

## Record a short video

A video is good for movement, or for a few steps in a row. For anything else, a picture is quicker to look at. Keep the video short, and make sure it makes sense without sound. Stay under 10 MB, the limit for a repository on a free GitHub plan. [Attaching files](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files) lists the other limits, and the file types you can use.

## Make a demo or a page

Sometimes a post on GitHub isn't the best place to show something. Make a demo or a web page of its own when:

- People need to try it before they can judge it.
- There is too much for one post, like the results of your research.
- People have to choose between options. Show each option, and say which one you prefer.

GitHub doesn't open an HTML file as a page. When you attach one, people download it, and in a repository, they see its code. So you need a place that hosts it:

- **To keep it online,** use [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). It publishes a website from a repository.
- **For something quick,** share a page from an AI tool, or use a site where you drop a folder and get a link. These links may not last.

## Before you share

- **Remove private data.** A picture, video, or demo of your own home can show names, addresses, or camera images. Everyone can see what you upload to a public repository, and [the file can stay online](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls#removing-github-hosted-attachments) after you remove it from your post. [Report a bug](/start/report-a-bug/#where-to-find-it) says what else to remove.
- **Make sure your post makes sense without the link.** Links stop working over time. Put the most important points in the post itself, with your question and a picture.

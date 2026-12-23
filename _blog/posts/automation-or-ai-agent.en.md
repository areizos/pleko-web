---
lang: en
slug: automation-or-ai-agent
pair: automatizacion-o-agente-de-ia
title: Automation or AI agent: which one do you need?
subtitle: I have a tool I call my agent. Strictly speaking it isn't one, and that turned out to be the interesting part.
date: 2026-12-10
tags: Automation, AI agents
---
I have a confession. At the start of December I built myself something to deal with my inbox, and I named it "pleko agent". I liked the name. It sounded like the future.

It isn't an agent.

I only noticed when I sat down to explain to someone what the difference is. So this post is partly me correcting myself in public, and partly the explanation I wish someone had given me a year ago, when "agentic AI" started turning up in every second headline.

## What my "agent" really does

Every hour, it looks at my new emails. An AI reads each one and answers a single question: does Alex need to do something about this? If the answer is yes, I get a short message on Telegram with three buttons: Done, Ignore, Tomorrow. Everything else is filed without bothering me.

That's it. I decided every step in advance. The AI does one small job in the middle, the reading, and it has no say in what happens before or after.

That is automation. Automation with AI inside it, but automation.

## So what is an agent?

The simplest way I've found to say it:

- **Automation: I decide the steps.** The same thing happens every time, in the same order.
- **Agent: I decide the goal.** The AI picks its own steps to get there.

If my inbox tool were an agent, I wouldn't give it a recipe. I'd say something like "keep my inbox under control", and it would work out the rest on its own: read the thread, look up what I promised that person last month, check my calendar, write the reply, maybe send it. If one route failed, it would try another. (There's a shorter version of this in the [FAQ](/en/faq/#q-ai-agent) and in the [AI glossary](/en/ai-glossary/).)

The people who build these models draw the line in the same place. Anthropic's engineers describe workflows as systems that follow paths set in advance, and agents as systems that direct their own process and choose their own tools ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Their advice, by the way, is to start with the simplest thing that works. I find it reassuring that the people selling the engine say that.

## Why I didn't build the real thing

I could have. I didn't, and not out of modesty.

For the first days, my tool could only read. It couldn't archive, reply or delete anything. I wanted to watch what it did with real emails before I let it touch one. When I saw it was sorting them sensibly, I let the Done and Ignore buttons archive the email. It still doesn't write to anyone on my behalf.

That's my honest position on agents today. The freedom that makes them useful is the same freedom that makes them harder to trust. With an automation, when something goes wrong I can point at the step that failed. With an agent, I first have to find out what it decided to do.

And "one more tool that could do everything for me" is the typical rabbit hole a curious, easily distracted mind like mine goes down. I've learnt to watch for it.

## Where an agent does earn its place

I don't want to be the person who says it's all hype. It isn't.

Some work has no fixed path. A customer writes three paragraphs that mix a complaint, a question and a change of address. A recipe breaks on that. Something that can read the mess, look things up and decide what to do next is the right tool there.

What I'd build, and what I see working, is a mix: an automation for everything that can be written down, an agent only for the step that needs judgement, and a person who looks before anything reaches a customer. In [the post about why I built pleko](/en/blog/why-i-built-pleko/) I mentioned a project where we spent more time deciding what the system should refuse to answer than on the AI itself. That's the same idea.

## If someone offers you "an agent"

The word sells right now, so it gets put on a lot of things. Gartner even has a name for it, "agent washing", and estimates that of the thousands of companies selling agentic AI, only about 130 are offering the real thing. The same analysts expect more than 40% of agent projects to be cancelled by the end of 2027, because of cost, unclear value or weak risk controls ([Gartner, June 2025](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027)).

I did my own small agent washing with that name, so I'm in no position to judge. But these are the three questions I'd ask:

1. **What does it decide on its own, and what is fixed?**
2. **Where does a person check its work?**
3. **When it gets something wrong, who finds out, and how?**

If the answers are clear, it doesn't much matter what it's called. If they're vague, the name won't save it.

## What I'd do with this

Write down the steps of the task that bothers you most. If you can write them all down, you don't need an agent. You need an automation, and it will be cheaper, quicker to build and easier to trust.

If you get stuck at one step, because "it depends", that step is where an agent might belong. Only that step.

If you've never drawn a process out, [the previous post](/en/blog/the-7-loose-threads-holding-your-business-back/) has the five questions I use.

Most of what I'm asked for turns out to be the first kind. I'm keeping the name "pleko agent", though. I've grown fond of it. I just know what it is now.

*If you're not sure which one you're looking at, get in touch. I'm happy to look at it with you.*

Next: [the same AI can clear your head or cloud it](/en/blog/the-same-ai-can-clear-your-head-or-cloud-it/).

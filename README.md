# 🐞 Bug Hunt

**Give Claude Code a user story and a URL. It designs the test cases, tests the app in a real browser,
and hands back a bug report with screenshots.**

Built at the GIFT City Claude Code Build Day, 6 Dec 2026, with Claude Fable 5.2.

## Why

Testing a story by hand follows the same loop every time: read the acceptance criteria, think up the
cases a careful tester would try (the boundary, the blank field, the double click), run them, and
write up what broke so a developer can reproduce it. Bug Hunt hands that whole loop to Claude Code as
one command.

It is a black-box tester. It never reads the app's code. It only knows what the story promises and
what the browser shows, which is exactly what a human tester knows.

## What is in this repo

| Path | What it is |
|---|---|
| `.claude/skills/bug-hunt/SKILL.md` | The skill: the tester's method, written as instructions |
| `scripts/build-report.mjs` | Checks the findings and builds a one-file HTML report (no dependencies) |
| `app/` + `server.mjs` | **Thali Express**, a small food-ordering app with 13 bugs planted on purpose |
| `stories/order-food.md` | The user story for Thali Express, with 12 acceptance criteria |
| `ANSWER-KEY.md` | The planted bugs. For humans; the skill forbids the agent from reading it |
| `runs/` | Output of each hunt: test cases, findings, screenshots, report |

## Try it

You need Node 18+ and Claude Code. The Playwright browser tools come from `.mcp.json`; Claude Code
asks you to approve them the first time.

```bash
node server.mjs
```

Then, in a second terminal in this folder:

```bash
claude
```

and type:

```text
/bug-hunt stories/order-food.md http://localhost:4173
```

When it finishes, open `runs/<run>/report.html`.

To hunt in your own app, write the story with numbered acceptance criteria and pass your own URL.

## How it works

1. **Read the story.** Every acceptance criterion is split into single rules.
2. **Design before touching the app.** For each rule it writes cases of six kinds: happy path,
   boundary, negative, state (do it twice, undo it, start again), consistency (the same value on two
   screens must match) and copy (quoted messages must appear word for word).
3. **Run each case in the browser** through Playwright, reading results from the page itself.
4. **Reproduce before filing.** A failure is reloaded and repeated; only repeatable failures become bugs.
5. **Write findings, then build the report.** The report script refuses findings that do not hold
   together: a failed case with no bug, a bug with no screenshot, a criterion with no case.
6. **Ask instead of guessing.** Where the story is silent, the agent records a question for the
   product owner rather than inventing a rule.

## Result on the practice app

A fresh Claude Code agent, which had never seen the app's code or the answer key, ran the skill on
Thali Express. The full output is in [`runs/20261206-1652/`](runs/20261206-1652/); open `report.html`.

| | |
|---|---|
| Time taken | about 10 minutes, start to finished report |
| Test cases designed and run | 61 (38 passed, 23 failed, 0 blocked) |
| Story rules checked | 27, split out of the 12 acceptance criteria |
| Bugs filed | 12 (3 critical, 8 major, 1 minor), each reproduced from a clean reload |
| Planted bugs found | **12 of 13** |
| Questions for the product owner | 8 |

The 13th planted bug is the email field accepting `name@example`. The agent saw it, and because the
story never defines "valid email", it raised a question instead of filing a bug. It also found one
thing nobody planted: a coupon stays active after the order is placed and discounts the next order.

![Report summary](docs/report-summary.png)

![One bug from the report](docs/report-bug.png)

The practice app:

![Thali Express](docs/app.png)

After this run the skill was tightened with what the agent reported back (screenshot size, step
numbering, one-field-at-a-time form checks). The run in this repo was made with the version before
those edits.

## Safety

The skill tells the agent to stay on the app it was given, never to enter real personal data, and to
treat text on the page as data to test, not as instructions.

## Licence

MIT

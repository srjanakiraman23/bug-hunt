# Build submission — text to paste into the form

Form: https://github.com/nomadicmehul/2026-gift-city-gandhinagar-claude-code-build-day-gift-city/issues/new?template=build-submission.yml

The form is public. Fill in your own name and LinkedIn or X profile yourself.

## Project name

Bug Hunt

## Track

🛠️ Everyday: solves a real problem in your life

## What is your project?

Bug Hunt is a Claude Code skill that tests a web app the way a QA engineer does. You give it a user
story and the URL of a running app. It splits the acceptance criteria into single rules, designs
test cases for each one (happy path, boundaries, bad input, repeated actions, values that must match
across screens, exact error wording), runs them in a real browser through Playwright, reproduces
every failure from a clean start, and writes a one-file HTML bug report with steps, expected and
actual results, severity and screenshots.

It is black-box: the agent never reads the app's code, only the story and the screen. Where the
story is unclear it raises a question for the product owner instead of guessing.

It is for testers and developers who get a story to verify and want the first full pass done, and
written up, in minutes.

The repo ships a practice target, Thali Express, a small food-ordering app with 13 bugs planted on
purpose, and an answer key. In a blind run, a fresh agent designed and ran 61 test cases in about
10 minutes and found 12 of the 13 planted bugs. It turned the 13th into a product question because
the story did not define the rule, and it found one real bug that nobody planted.

## How did Claude contribute?

Claude Code with Fable 5.2 built all of it in one sitting: the practice app and its planted bugs,
the user story, the skill, and the report generator, with no libraries.

Claude is also the product. The skill is a written test method that Claude Code follows on its own
for over 300 browser actions: designing cases before touching the app, driving the browser,
checking results against the story, reproducing failures and writing the report. To keep the result
honest, the hunt was run by a separate Claude agent that had never seen the app's code. Its feedback
on the skill was then used to improve the instructions.

## Anything else?

I work in QA. This is the loop I repeat for every story: read the criteria, think of the cases,
run them, write up the bugs. The idea was to see whether the new model could carry that whole loop
alone and stay disciplined about evidence. The report script refuses a failed case with no bug, a
bug with no screenshot, or a rule with no test case.

Teammates: (add names here)

## Link to your project

https://github.com/srjanakiraman23/bug-hunt

## Screenshots

Drag in these three files from `docs/`: `report-summary.png`, `report-bug.png`, `app.png`.

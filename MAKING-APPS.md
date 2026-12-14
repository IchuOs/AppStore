# Making an app for IchuOs

One app is one folder in `apps/`. Start with `node tools/store.mjs new <id> "<Name>"`, which copies `template/`.

## Files

| File | What it is |
|---|---|
| `app.json` | The card, see below. |
| `CHANGES.md` | What is new, one `## 6.0.1` part for each version, newest first. `bump` writes it. |
| `icon.svg` | 100 by 100 picture on a clear background. IchuOs puts it on a rounded tile in the app's colors. |
| `index.html` | The app. Must load `/kit/6/ichu.js`; load `/kit/6/kit.css` for the IchuOs look. |
| others | More `.js`, `.css`, `.svg`, `.png`, `.jpg`, `.webp`, `.mp3`, `.ogg`, `.wav`, `.json`. Link them without a leading `/`. |

### The card

| In `app.json` | |
|---|---|
| `name` | Up to 16 letters |
| `version`, `needs` | Its own version, such as `6.0.0`, and the oldest IchuOs it runs on, such as `6.0` |
| `about` | Up to 90 letters that say what the child does |
| `group` | `Learn`, `Programming`, `Play` or `Create`. `Programming` came with IchuOs 6.3, so `needs` must be at least `6.3` |
| `skills` | Up to 8, each up to 40 letters, named the way a parent would say them. A Learn or Programming app must have some |
| `ages` | Such as `[5, 8]` |
| `colors` | Two `#rrggbb`, light then dark, shown behind the app |
| `levels` | Optional, `3`: the parent can choose easy, medium or hard (from IchuOs 6.1). The app then follows `ichu.level` |
| `uses` | What it needs beyond the box. Always `[]` for now |
| `draft` | `true` while it is being made. A draft is never published |

No quotes, `<`, `>` or `&` in these texts; use ’ for an apostrophe.

## The box

An app runs locked in: no internet, no `fetch`, no `localStorage`, no links out, no pop-ups, no camera, and no way to read
IchuOs or another app. Everything it needs must be in its folder or in the kit. It gets the area under IchuOs's own bar
(Home, name, speaker, five stars), so it must not draw its own title, home button or star counter.

## The kit

`/kit/6/ichu.js` gives one object, `ichu`:

| Call | Use |
|---|---|
| `ichu.start(({name, saved}) => …)` | Draw the first screen here. `saved` is what `save` kept, or `null`. |
| `ichu.say(text)` | Reads it aloud if the parent allows it, and puts it behind the speaker button. Call it for every question: many players cannot read yet. |
| `ichu.answer({skill, ok, question, given, right, again, other})` | Once per finished question. `ok` means right on the first try; `given` is the first wrong answer. `skill` must be one from `app.json`. Shows up in Parents under Learning. `again: true` says the question makes sense as words alone: a missed one then comes back on later days; `other` is one more wrong choice for that. |
| `ichu.star()` | One star, the cheer and the burst. Once per finished question or round. |
| `ichu.sound(s)` | `'right'`, `'wrong'`, `'done'`, `'tap'`, or a number (a note in hertz). `star` already plays the cheer. |
| `ichu.save(data)` | Keeps up to 20,000 letters of JSON for next time (60,000 from IchuOs 6.1). |
| `ichu.onpause(f)`, `ichu.onresume(f)` | A stretch break covers the app. Stop timers and music. |
| `ichu.settings(f)` | From IchuOs 6.1. Shows a gear at the top right and calls `f` when it is tapped. Settings belong there, not on the main screen. |
| `ichu.level`, `ichu.goal` | From IchuOs 6.1. The level the parent chose (0 to 2, or `null`), and the skill to practice most, or `''`. `Skills` in `learn.js` uses both. |
| `ichu.colors(a, b)` | From IchuOs 6.1. Other colors behind the app. |
| `ichu.int(a, b)`, `ichu.pick(list)`, `ichu.shuffle(list)` | Chance. |
| `ichu.name`, `ichu.calm`, `ichu.volume` | The child's name; whether to leave out animation; how loud own sounds may be (0 to 1, 0 is off). |

`/kit/6/kit.css` has the colors (`--ink --soft --red --orange --yellow --green --teal --blue --purple --pink --good`), the Lexend font and
these parts: `.screen` (a card and a row of answers under it), `.card`, `.answers`, `.answer` (with `.yes` and `.no`), `.button`, `.pop`.

Ready pictures, `<img src="/kit/6/pictures/cat.svg">`: apple ball balloon bed bell boat bus cake car cat cloud crown cup drum egg fish flower hat heart
house key kite leaf moon robot rocket star sun tree.

More ready pictures: bee book bottle box bread bug camel chick coin cookie cork corn cow crab dog duck duckie flag fox frog hedgehog hen jam kangaroo lion llama log mango marble
monkey moose mug net pan pancakes panda pig pizza potato rice rock sheep shell ship snail sponge spoon taco tea teddy tiger toucan.

Optional helpers, each loaded with a `<script>` after `ichu.js`. The top of each file says how to use it; the apps show it.

| File | What it gives | See it in |
|---|---|---|
| `/kit/6/play.js` | `$`, `pic(name)`, `Ladder` (levels that go up and down), `ask` (one question with choices), `drag`, `ico(name)` | almost every app |
| `/kit/6/learn.js` + `learn.css` | From IchuOs 6.1. `Skills` (what to ask, following the child and the parent), `choices`, `win`, and the look of a question with answers | math, spelling |
| `/kit/6/blocks.js` + `blocks.css` | `Blocks`: coding blocks to tap or drag, with repeat and if, and a button that plays them | story-blocks, dance-code |
| `/kit/6/grid.js`, `defs.js`, `levels.js` | `Board`: squares with a robot on it; the robot's blocks; a maker of robot puzzles that can always be solved | robo-coder, level-maker |
| `/kit/6/turtle.js` | `Turtle`: a pen that draws while it walks | blocks-to-code |

## The page in the AppStore

Tapping an app in the store opens its page. What it shows beyond the card comes from `pages/`, next to `apps/`:

- `pages/words.json`: two or three sentences for each app, at most 400 letters.
- `pages/<id>-1.webp` up to `-4.webp`: real pictures of the app, 1024 by 576. `node shell/try-app.mjs <id> --scale 0.75 shot:<name>` takes them.

These can change without a new version of the app. `publish` puts them in the sealed list. The stars on the page are the child's own:
they stay on the child's computer.

## Checking and publishing

    node tools/store.mjs check             are the files in order?
    node --test tools/test.mjs             do the questions of the learning apps always have one right answer?
    node --test tools/python.test.mjs      Python for Kids: the same as real Python, and every lesson can be finished?
    node tools/store.mjs bump <id> fix|feature|big "What changed"
    node tools/store.mjs publish           needs the key of the store, which only its owner has

Inside the IchuOs project, `node shell/try-app.mjs <id>` plays an app in the real window, with pictures.

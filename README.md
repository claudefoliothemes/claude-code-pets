# Claude Code pets from ClaudeFolio

Sixteen pixel pets that stand on top of the Claude Code message box and react to what Claude is doing. They type while it edits, hold up a magnifying glass while it reads, jump when a turn is done, and nap when you are away. Each has moods, and says so in a speech bubble now and then. Click one to pet it, drag it to carry it, and keep more than one if you like.

See them all moving at [claudefolio.com/pets](https://claudefolio.com/pets).

| | |
|---|---|
| ![Mochi](previews/mochi-cat.gif)<br>**Mochi** the cat: An orange tabby with a cream face. Washes a paw when there is nothing to do, flicks that tail while you think, and curls up in a loaf to sleep.<br>`/plugin install mochi-cat --marketplace claudefoliothemes/claude-code-pets` | ![Pretzel](previews/pretzel-dachshund.gif)<br>**Pretzel** the dachshund: A long red wiener dog in a teal collar. Trots the whole length of the box on very short legs, and turns up with a bone between jobs.<br>`/plugin install pretzel-dachshund --marketplace claudefoliothemes/claude-code-pets` |
| ![Yuzu](previews/yuzu-capybara.gif)<br>**Yuzu** the capybara: Calm about everything, with a yuzu balanced on top. Takes a hot bath in a wooden tub when it's quiet. The fruit only falls off when something breaks.<br>`/plugin install yuzu-capybara --marketplace claudefoliothemes/claude-code-pets` | ![Pebble](previews/pebble-penguin.gif)<br>**Pebble** the penguin: A round blue penguin in a red scarf. Waddles from foot to foot, flaps when a job is done, and drops onto that white belly for a slide.<br>`/plugin install pebble-penguin --marketplace claudefoliothemes/claude-code-pets` |
| ![Bubbles](previews/bubbles-axolotl.gif)<br>**Bubbles** the axolotl: Pink, feathery, and always smiling. Blows bubbles between jobs, and scampers about low to the ground with a finned tail in the air.<br>`/plugin install bubbles-axolotl --marketplace claudefoliothemes/claude-code-pets` | ![Gumdrop](previews/gumdrop-slime.gif)<br>**Gumdrop** the slime: A mint slime with a sprout on top. Hops instead of walking, splits in two to keep itself company, and melts into a puddle for a nap.<br>`/plugin install gumdrop-slime --marketplace claudefoliothemes/claude-code-pets` |
| ![Shelby](previews/shelby-hermit-crab.gif)<br>**Shelby** the hermit crab: A golden hermit crab in a lavender shell. Types with both claws, and hides inside now and then until only two eyes are left in the dark.<br>`/plugin install shelby-hermit-crab --marketplace claudefoliothemes/claude-code-pets` | ![Clover](previews/clover-bunny.gif)<br>**Clover** the bunny: A lilac-gray bunny with one ear up and one that gave up. Hops along the box and works through a carrot bite by bite.<br>`/plugin install clover-bunny --marketplace claudefoliothemes/claude-code-pets` |
| ![Lily](previews/lily-frog.gif)<br>**Lily** the frog: A round green frog wearing a pink water lily. Takes big flat jumps, and spends quiet moments watching a fly that shouldn't have come so close.<br>`/plugin install lily-frog --marketplace claudefoliothemes/claude-code-pets` | ![Widget](previews/widget-robot.gif)<br>**Widget** the robot: A little teal robot with a screen for a face. Rolls around on one wheel, dances to a tune nobody else can hear, and powers down to rest.<br>`/plugin install widget-robot --marketplace claudefoliothemes/claude-code-pets` |
| ![Biscuit](previews/biscuit-corgi.gif)<br>**Biscuit** the corgi: A fawn and white corgi with big ears and a red bandana. Herds everything in sight on very short legs, and sploots flat on the floor between jobs.<br>`/plugin install biscuit-corgi --marketplace claudefoliothemes/claude-code-pets` | ![Honey](previews/honey-dachshund.gif)<br>**Honey** the cream dachshund: A cream long-haired dachshund puppy with feathery ears and a teal collar. Soft-spoken and gentle, and rests chin on paws to look up at you between jobs.<br>`/plugin install honey-dachshund --marketplace claudefoliothemes/claude-code-pets` |
| ![Hazel](previews/hazel-chipmunk.gif)<br>**Hazel** the chipmunk: A rust-red chipmunk with big round eyes, a striped face, and a bushy tail that wags. Hops along facing you, and stuffs acorns into both cheeks between jobs.<br>`/plugin install hazel-chipmunk --marketplace claudefoliothemes/claude-code-pets` | ![Waffles](previews/waffles-golden-retriever.gif)<br>**Waffles** the golden retriever: A golden puppy with floppy ears, a happy tongue, and a feathery tail that never stops. Fetches a tennis ball and drops it at your feet between jobs.<br>`/plugin install waffles-golden-retriever --marketplace claudefoliothemes/claude-code-pets` |
| ![Puddles](previews/puddles-rubber-duck.gif)<br>**Puddles** the rubber duck: A glossy yellow bath duck with an orange bill and a squeak. The rubber duck for your debugging: it listens while you explain the code, and now and then a light bulb comes on.<br>`/plugin install puddles-rubber-duck --marketplace claudefoliothemes/claude-code-pets` | ![Sesame](previews/sesame-black-cat.gif)<br>**Sesame** the black cat: A sleek black cat with big yellow-green eyes and a gold charm on its collar. Watches you work, judges gently, and now and then pushes a mug off the edge.<br>`/plugin install sesame-black-cat --marketplace claudefoliothemes/claude-code-pets` |

## Install

Paste a pet's install line at the prompt of a Claude Code session. Pets show in the Claude desktop app's Code tab, and in the terminal when Claude Code runs full screen. They need a recent Claude Code (tested with 2.1.347). An older one installs a pet but does not show it.

Each pet has a command of its own name: `/mochi` tells you how Mochi feels and how many turns you have finished together. After the name you can type `trick`, `nap`, `quiet` (no speech bubbles), `talk`, `hide`, or `show`.

## What a pet can see

When a turn starts and ends, which kind of tool is running, and whether it failed. What it says comes from a fixed list in `tools/pets/lines.mjs`. It does not read your files or your messages, sends nothing anywhere, and makes no calls to Claude. On your own computer it keeps two counts, turns finished and times petted, and whether you asked it to be quiet.

## Build

`node tools/pets/build.mjs --out pets` writes every pet from its drawing in `tools/pets/<animal>.mjs` and the shared code in `tools/pets/engine`. Run `claude plugin test pets/<name>` to test one.

## License

MIT. All sixteen are original characters by ClaudeFolio. Not made by Anthropic. Looking for a new backdrop too? See the [Claude Code themes](https://github.com/claudefoliothemes/claude-code-themes).

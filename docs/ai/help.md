# How to help

You can help with a graphics card, a voice, a spare hour or just a kind comment. Pick what suits you. Nobody has to do anything, and small things count.

**Go to:** [How it works](#how-free-computing-from-volunteers-works) · [Share your graphics card](#share-your-graphics-card) · [No graphics card](#no-graphics-card-needed) · [Help the Fellowship](#help-the-fellowship) · [Other good causes](#other-good-causes-for-a-spare-computer) · [Stay safe](#stay-safe)

## How free computing from volunteers works

Making AI pictures takes a strong graphics card, and many people don't have one. On the [AI Horde](https://aihorde.net), people who do have one share it:

1. You ask for a picture or a text.
2. The request goes into a line.
3. A volunteer's computer, called a **worker**, picks it up, makes it and sends it back.
4. The volunteer gets **kudos**, the thank-you points of the horde.

More kudos means an earlier place in line. They never expire and you may give them away, but [buying or selling them is against the rules](https://github.com/Haidra-Org/haidra-assets/blob/main/docs/kudos.md). Without kudos it still works, you just wait longer.

Our [slop machine](https://pacslim.github.io/fellowship-of-the-slop-toolkit/llms.txt), [membership card](https://pacslim.github.io/fellowship-of-the-slop-toolkit/membership-card.html) and character card maker use the AI Horde. Every worker that joins makes them faster for all of us.

## Share your graphics card

| You want to share | Use | What you need |
|---|---|---|
| Picture making | [AI Horde Worker reGen](https://github.com/Haidra-Org/horde-worker-reGen), free and open source | An Nvidia card with 8 GB of memory or more is the easy way. AMD support is experimental |
| Story and chat text | [KoboldCpp](https://github.com/LostRuins/koboldcpp), free and open source | A text model that runs well on your computer |

**Pictures, step by step**

1. [Register](https://aihorde.net/register) and sign in, so you can get your key back if you lose it. Treat the key like a password.
2. Install the worker with [its own guide](https://github.com/Haidra-Org/horde-worker-reGen#installation). Use a folder without spaces in its name.
3. Copy `bridgeData_template.yaml` to `bridgeData.yaml`. Fill in your key and a unique worker name, then take the settings the guide gives for your card.
4. Start `horde-bridge.cmd` on Windows or `horde-bridge.sh` on Linux.
5. Want your computer back? Press Ctrl+C. It finishes its job and stops.

**Text:** open KoboldCpp, load your model, go to the Online Worker tab, tick "Configure for Horde", then fill in your key and a worker name.

**Good to know**

- It uses power and makes heat. Don't play games while it runs.
- You decide which models you offer, and whether you accept adult requests. Look at those settings before you start.
- Only use a computer that's yours, or ask the owner first.

## No graphics card needed

- **Give kudos away.** Got more than you need? Send some to a fellow on [aihorde.net](https://aihorde.net).
- **Rate pictures** for the AI Horde. That earns kudos too.
- **Be gentle.** One job at a time, small pictures first. The [guide](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#7-use-the-ai-horde-fairly) explains how.

## Help the Fellowship

| You have | You can |
|---|---|
| One minute | Leave a real comment on someone's work in the [Fellowship Gallery](https://x.com/i/lists/2135037124755730730) or under [#FellowshipOfTheSlop](https://x.com/hashtag/FellowshipOfTheSlop) |
| Ten minutes | Watch a few videos in the [playlist](https://www.youtube.com/playlist?list=PLZc0aQXOYoTE) and tell a maker what you liked |
| A song | Send it to [AI Slop FM](https://www.aislop.fm/submit-ai-music), or rate the songs of others there |
| A video | [Send it to Slop TV](https://theslopshow.com/tv/), or [add it to the playlist](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#8-listen-to-and-join-the-youtube-playlist) |
| A character or a story | [Join an open project](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/projects.md#open-to-join) |
| Something you learned | [Write it down for the guides](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/contributing.md) |
| A sharp eye | [Tell us](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/contributing.md) about a broken link, a mistake or a missing credit |
| Some code | [Change the site](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/contributing.md#change-the-pages-yourself), or [keep a copy running](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/maintaining.md) |

Please keep it real: no paid likes, no fake accounts, no copy-paste comments. They harm the makers you want to help.

## Other good causes for a spare computer

These aren't about AI art. They're well known, free and run on volunteers.

| Project | What you give | What it's for |
|---|---|---|
| [Folding@home](https://foldingathome.org) | Computer time | Research into diseases |
| [BOINC](https://boinc.berkeley.edu) | Computer time | About 30 science projects, from climate to pulsars |
| [ArchiveTeam Warrior](https://wiki.archiveteam.org/index.php/ArchiveTeam_Warrior) | Internet connection and some disk space | Saving websites before they disappear |
| [Common Voice](https://commonvoice.mozilla.org) | Your voice | Open voice data, in many languages. Recordings are public |
| [Zooniverse](https://www.zooniverse.org) | Your eyes | Helping researchers sort pictures and texts |

Want to share your internet connection for a VPN? Read about [MystNodes](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/tools.md#just-for-fun-crypto-corner) first, the risks included.

## Stay safe

- Get programs only from the official links above.
- Never share your API key. Not in a chat, not in a screenshot.
- Don't put private things in a prompt. It goes to a stranger's computer.
- Nobody from the Fellowship will ask for your password, your key or money.

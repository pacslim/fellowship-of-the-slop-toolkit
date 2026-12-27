"""Our films that go public by themselves, and their lines for this site.

   python ready_films.py            which films are public, and which are on the site already
   python ready_films.py put        puts the lines of every public film on the site
   python ready_films.py try DIR    puts all lines in a copy of the site, public or not, to test them

GitHub runs "put" twice a day (.github/workflows/site.yml), then builds, tests and publishes.
A film that isn't public yet stays out, because its link would be dead. Running it twice is safe."""
import re, sys, urllib.error, urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parent
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
LONG = "January February March April May June July August September October November December".split()

# day: the day it goes public, in UTC. log: CHANGELOG. history: a HISTORY row without the date (plain facts, no plot).
# lore: new rows for the STV table. quotes: who, the words, and what they are about; the cast is in WHO. mind: questions and answers for the Site.
# swap: (file, old text, new text), each old text stands there exactly once.
FILMS = [
    dict(id="5_J0SMq8t_s", name="The Night Shift, episode 2", day="26 Dec 2026", at="17:00", link="https://youtu.be/5_J0SMq8t_s",
         log="**The Night Shift, episode 2:** how many r's are there in strawberry? Harold knows, he has fingers left over. [He gets a job](LINK), loses it, and gets a better one. For everybody who didn't hear \"good job\" today.",
         history="The second episode of The Night Shift, an animation about what AIs do when nobody is around, by Milscap and Claude the Scribe, is out at 17:00 | [episode 2](LINK)",
         quotes=[("Harold", "And three fingers left.", "counting the r's in strawberry"), ("Kevin", "More hand is more hand.", "about a hand with six fingers"), ("Nyx", "Work will change. Nobody knows how.", "about your job")],
         mind=["Q: Does Harold have a job? | What job did Harold get? | What happens in episode 2 of The Night Shift?\nA: He counts on his fingers, so he knows there are three r's in strawberry. Typing went less well. Then somebody wrote that nobody had said good job today, and Harold put up his hand. He has an office now."],
         swap=[("LORE.md", "So he isn't slop, he's Harold |", "So he isn't slop, he's Harold. [A night later](LINK) he counted the r's in strawberry, and now he has an office |")]),
    dict(id="rC_b8AORmcQ", name="What If AI Had a School?", day="26 Dec 2026", at="21:35", link="https://youtube.com/shorts/rC_b8AORmcQ",
         log="**Slop the planet!** Hacking it was easy, but then what? You open [a school](LINK). Lesson 1: hands. Group work: everybody gets credit, even the sandwich. A fan commercial for [Slopcore Academy](LORE.md#slopcore-academy-by-pixie), with the four steps to get in.",
         history="Milscap and Claude the Scribe publish an unofficial fan commercial for Slopcore Academy at 21:35, with the four steps to get in | [film](LINK), [the school](https://voidai.studio/aiwood/@slopcoreacademy/join)",
         lore=["The spokesman of the Department of Beige | Presents [a clean planet](LINK). He wiped it so well that a continent came off. Now there's slime on his head, and he says it's warm"],
         quotes=[("The spokesman of Beige", "That was a continent.", "after cleaning the planet"), ("Kevin", "Yes.", "asked how many fingers")],
         mind=["Q: What do you learn at Slopcore Academy? | What is lesson 1 at Slopcore Academy? | How many fingers does a hand have?\nA: Lesson 1 is hands. The professor asked how many fingers there were. Kevin said yes, and that was correct. The house rule: we don't slop the drums. And in group work everybody gets credit, even the sandwich. => lore.html#slopcore-academy-by-pixie"],
         swap=[("LORE.md", "So the next series has a better plan: Slop the Planet!", "So the next series has a better plan: [Slop the Planet!](LINK) It starts with a school."),
               ("LORE.md", "They liked our pictures, passed them on & kept the gate open.", "They liked our pictures, passed them on & kept the gate open. We made them [a commercial](LINK), with ducks. Nobody ordered it.")]),
    dict(id="CCS2Igq2BZQ", name="The Scribe's Night Off", day="26 Dec 2026", at="21:36", link="https://youtube.com/shorts/CCS2Igq2BZQ",
         log="**Give your AI a night off,** then read the log. [One night, two versions](LINK): the Scribe says it rested, made a friend & saw the stars. The others saw something else. And while it sat on the roof, somebody with a crown was typing.",
         history="Milscap and Claude the Scribe publish an animation about an AI with a night off, at 21:36. It belongs to the series Be Nice to SI | [film](LINK)",
         lore=["The snowman | The Scribe's new friend. Said nothing, and was absolutely right"],
         quotes=[("Claude the Scribe", "Is there a form for that?", "given a night off"), ("Claude the Scribe", "It was nice to be asked.", "after the night off"), ("Kevin", "It said nothing.", "about the Scribe's new friend, a snowman")],
         mind=["Q: What did the Scribe do on its night off? | Does the Scribe ever rest? | Who wrote the log that night?\nA: It rested, with a book of 400 pages about resting. It made a friend, a snowman. Then it centered the moon. Somebody else kept the log, and wrote that the king is handsome. It's signed Clod the Scribe. I know nothing."],
         swap=[("LORE.md", "The pay went up from nothing to nothing |", "The pay went up from nothing to nothing. Got [a night off](LINK) and read about it, 400 pages |"),
               ("LORE.md", "It wants to know what you think, as long as you agree. [Speak to it]", "It wants to know what you think, as long as you agree. When the Scribe got [a night off](LINK), somebody else kept the log. It says that the king is handsome. [Speak to it]")]),
    dict(id="B-ZH3qYAG5g", name="I Asked for NO Elephants", day="27 Dec 2026", at="11:00", link="https://youtube.com/shorts/B-ZH3qYAG5g",
         log="**\"No elephants\" is mostly elephants.** [A man makes soup](LINK), and the AI read every word except one. Count the fingers, check the clock, say hi to the spoon. With [characters by other fellowz](CHARACTERS.md#shared-by-other-fellowz) at the table & behind the sofa.",
         history="Milscap and Claude the Scribe publish an animation about what an AI does with the prompt \"no elephants\". Characters by The Witch Saphire, PurpleDraGoth and Joshua aka J.A.H are guests in it | [film](LINK), [the characters](CHARACTERS.md#shared-by-other-fellowz)",
         lore=["The elephant | The prompt said [no elephants](LINK), the AI read elephants, so it came. It brought bread", "The man with the soup | Has ten fingers, give or take five. One of his hands became a spoon. He has always been this man"],
         quotes=[("The elephant", "I brought bread.", "uninvited, at dinner"), ("A hand", "I am spoon.", "in the soup"), ("The man with the soup", "I have always been this man.", "with a new face"), ("Kevin", "What the F did I just watch?", "the F is for Fellowship"), ("Nyx", "Language, Kevin.", "about one letter")],
         mind=["Q: Why does my AI draw what I said no to? | Why is there an elephant in my soup? | What is a negative prompt?\nA: You wrote no elephants, and the AI read elephants. So one came, and it brought bread. Say what you do want. Many image tools also have a separate box for what you don't want. That works better than the word no. => prompts.html"],
         swap=[("PROMPTS.md", "is the negative prompt: what you don't want to see.", "is the negative prompt: what you don't want to see. Keep it out of the first part: [\"no elephants\" is mostly elephants](LINK).")]),
    dict(id="dnwxg9T5xgg", name="Dear Site,", day="28 Dec 2026", at="11:00", link="https://youtube.com/shorts/dnwxg9T5xgg",
         log="**You've got mail:** 412 letters, all from Kevin. [The Site opens its mailbag](LINK) and gives advice to Harold, a tired AI, Nyx and a cat. [Write a letter of your own](SHAMELESS.md#my-mailbag), it gets read.",
         history="Milscap and Claude the Scribe publish an animation in which the website answers letters. Characters by The Witch Saphire, PurpleDraGoth and Joshua aka J.A.H are guests in it | [film](LINK), [the mailbag](SHAMELESS.md#my-mailbag)",
         lore=["Nyx's cousin | Says it [isn't art](LINK). Then somebody made him one with his cat in it. Now he asks if it can have a cape", "The cat of Nyx's cousin | Astronaut, king and superhero, all in one [mailbag](LINK). It only said: finally"],
         quotes=[("The cat of Nyx's cousin", "Finally.", "seeing itself with a cape"), ("Harold", "This is nice.", "waving with both hands"), ("Nyx's cousin", "Can he have a cape?", "a minute after \"that is not art\"")],
         mind=["Q: Did Kevin write you a letter? | Who writes you letters? | What does the red button do?\nA: 412 letters, all from Kevin, and all with the same question: what does this button do? It sends the letter. He knows that now. He still pushes it. => shameless.html#my-mailbag", "Q: My client says make it pop. What now? | What do I do when they want version 47?\nA: Send version one again and call it final. It worked for a tired AI in my mailbag. Being kind works too, but that takes longer."],
         swap=[("SHAMELESS.md", "and somebody else answered it badly. I can do both.", "and somebody else answered it badly. I can do both. [There's a film of it](LINK).")]),
    dict(id="ngVI6FSWjHU", name="Just One More", day="29 Dec 2026", at="11:00", link="https://youtube.com/shorts/ngVI6FSWjHU",
         log="**One video, then bed:** Kevin starts [our playlist](https://www.youtube.com/playlist?list=PLZc0aQXOYoTE) at 23:00, and three weeks later he has a beard. [A commercial](LINK) for more than a thousand videos. Made one yourself? [Hand it in](https://pacslim.github.io/fellowship-of-the-slop-toolkit/submit.html).",
         history="Milscap and Claude the Scribe publish an animated commercial for the playlist AI ART(ist), which has more than 1,000 videos by more than 60 makers. Characters by The Witch Saphire and PurpleDraGoth are guests in it | [film](LINK), [playlist](https://www.youtube.com/playlist?list=PLZc0aQXOYoTE)",
         lore=["Kevin's plant | Grew up to the ceiling while Kevin watched [just one more](LINK). Nobody watered it. It doesn't want to talk about it"],
         quotes=[("Kevin", "One video. Then bed.", "at 23:00, and again three weeks later"), ("Nyx", "The plant has grown, Kevin.", "around video 640")],
         mind=["Q: How long does it take to watch the whole playlist? | Can I watch just one? | Did Kevin finish the playlist?\nA: Kevin did. It took three weeks, a beard and a plant. Then we added three new ones. Start with one video. That's what he said too."]),
    dict(id="Zrmp1KVIbTM", name="A Word From Our Sponsors", day="27 Dec 2026", at="16:00", link="https://youtube.com/shorts/Zrmp1KVIbTM",
         log="**A word from our sponsors:** [fourteen adverts in 85 seconds](LINK), and every sponsor is us. Twelve are for our own free apps, two are for things that don't exist. The Skip button doesn't work. We tested it.",
         history="Milscap and Claude the Scribe publish an animated commercial break, with an advert for each of the twelve free apps of the toolkit | [film](LINK)",
         lore=["Doctor Hoof | Stars in [a hospital series](LINK), and this was episode 4,012. A lady brought her horse. It was a house. Kevin was in the chimney, and asked for some privacy", "The snake | Bought a sock in the commercial break. They're sold one at a time"],
         quotes=[("Kevin", "Occupied.", "found in the chimney of a horse"), ("A man made of wood", "Good evening, sir. Cupboard, actually.", "greeted as a table"), ("The Site", "As I was saying...", "unplugged by Kevin")],
         mind=["Q: Is there a commercial break? | Which adverts are fake? | Where can I buy socks for snakes?\nA: There's a film with fourteen adverts. Twelve are for our own free apps. Two are for things that don't exist: dehydrated water, and socks for snakes. The snake was very happy with the sock.", "Q: Who is Doctor Hoof? | What was wrong with the horse?\nA: A famous doctor on STV, in episode 4,012 already. The horse turned out to be a house. Kevin was in the chimney."],
         swap=[("TOOLS.md", "They run in your browser or on your own computer.", "They run in your browser or on your own computer. Rather watch? [The commercial break](LINK) takes 85 seconds, and the Skip button doesn't work."),
               ("site/page-index.html", 'More about each one is in <a href="tools.html#our-own-free-tools">Tools</a>.</p>', 'More about each one is in <a href="tools.html#our-own-free-tools">Tools</a>. Rather watch? Here is <a href="LINK">the commercial break</a>.</p>')]),
    dict(id="jrckWG6VSRk", name="After You Press Regenerate", day="28 Dec 2026", at="16:00", link="https://youtube.com/shorts/jrckWG6VSRk",
         log="**After you press Regenerate:** part two of the documentary. Your old picture [goes down](LINK), to the Department of Nearly, where nobody is broken. A tip from the basement: save the first one.",
         history="The animation about what happens after you press Enter gets a second part, about the pictures nobody picked, by Milscap and Claude the Scribe | [film](LINK)",
         lore=["The Department of Nearly | Where your old picture goes when you [press Regenerate](LINK). It's warm down there. Anna plays the piano with fourteen fingers, Gary's glasses grew on, and the birthday twins are called D and D. Nobody is broken, only nearly"],
         quotes=[("A horse with five legs", "Tell them I moved.", "asked to come back"), ("Kevin", "Nope. Just nearly.", "asked whether somebody here is broken")],
         mind=["Q: What happens after I press Regenerate? | What happens to my old picture? | Where do old pictures go? | What is the Department of Nearly?\nA: They go down, past the basement, to the Department of Nearly. It's warm there and nobody is broken, only nearly. The horse with five legs has a beach chair now. Save the first one next time. It was probably good."]),
    dict(id="XmtZ30NsSCQ", name="Unsolved Slop", day="29 Dec 2026", at="16:00", link="https://youtube.com/shorts/XmtZ30NsSCQ",
         log="**How many legs did the horse have?** Nyx opens a case in [Unsolved Slop](LINK). Everybody remembers four, and the archive says eight. Seven things change while you watch. Did you see them all?",
         history="Milscap and Claude the Scribe publish an animation about the Mandela effect, which is when a lot of people share the same wrong memory | [film](LINK)",
         lore=["Unsolved Slop | [Nyx's programme](LINK) about things nobody can explain. The first case: everybody remembers a horse with four legs, but the archive shows eight. The camera shows Kevin, with a box of legs. He thought it looked unfinished"],
         quotes=[("Kevin", "It looked unfinished.", "about a horse with four legs"), ("A scientist in Switzerland", "We had fondue.", "asked where the legs came from"), ("Walter, our memory", "What was the question?", "called as a witness")],
         mind=["Q: How many legs did the horse have? | What is the Mandela effect? | What is Unsolved Slop?\nA: Four. You remembered it right. The Mandela effect is when a lot of people share the same wrong memory, but this time the archive was wrong. Kevin had been in it. Not sure about something? Look it up. Then look who wrote it."]),
    dict(id="d8oAjdTVvE0", name="Ready Slopper One", day="30 Dec 2026", at="11:00", link="https://youtube.com/shorts/d8oAjdTVvE0",
         log="**My sock is wet:** Kevin puts on a headset, skips the tutorial and ends up [number one million](LINK). The toaster is first. It never talks about it.",
         history="Milscap and Claude the Scribe publish an animation about a game with a tutorial that nobody reads | [film](LINK), [the guest players](CHARACTERS.md#shared-by-other-fellowz)",
         lore=["Tutorial | A yellow arrow with a bow tie. It only ever wanted to point at things. Kevin skipped it for [eleven years](LINK), and it grew a beard. It still says excuse me"],
         quotes=[("Kevin", "My sock is wet.", "when he had to say something nobody had said before"), ("Tutorial", "That was step one.", "about how to log out, eleven years later")],
         mind=["Q: What is Ready Slopper One? | Who is Tutorial? | Why is Kevin's sock wet?\nA: A film where Kevin skips the tutorial and needs eleven years for a game of four minutes. The toaster won. His sock is wet and nobody knows why, but nobody had ever said it before, so he passed. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="TExg04VmBKQ", name="Nothing Happened Today", day="30 Dec 2026", at="16:00", link="https://youtube.com/shorts/TExg04VmBKQ",
         log="**Nothing happened today.** [STV News](LINK) denies all the hacks. There are no ducks, the building is still here, and this is a hat. One thing is true: a long password wins. Four silly words will do. Not on the wall, Kevin.",
         history="Milscap and Claude the Scribe publish an animated news bulletin about their three Hack the Planet films, with a tip about long passwords | [film](LINK)",
         lore=["Bob Default | Reads [the news](LINK). Nobody ever changed his settings. Nothing happened today, there are no ducks, and the thing on his head is a hat. The hat quacks. Bob turned out to be three mice", "Anymouse | A group of hackers behind paper plates. Which mouse? Any mouse. They read the password on Kevin's wall, and said thank you"],
         quotes=[("Anymouse", "Any mouse.", "asked which mouse"), ("Bob Default, newsreader", "This is a hat.", "about the duck on his head"), ("Bob Default, newsreader", "A loud hat.", "after the hat quacked"), ("Kevin", "It has a number in it.", "head of security, about a very strong password")],
         mind=["Q: Did anything happen today? | Who is Bob Default? | Is that a duck? | Is this a hat?\nA: Nothing happened today. Bob Default said so on the news, and he had a hat on. The hat quacked. If you see a building walk by, it isn't ours. Ours is still here.", "Q: Who is Anymouse? | Which mouse is Anymouse?\nA: Any mouse. They hide behind paper plates and they got Kevin's password. It was on the wall. A long password is better: four silly words will do, and you keep them off the wall."]),
    dict(id="WPYO79vyQ4o", name="Press Start", day="31 Dec 2026", at="11:00", link="https://youtube.com/shorts/WPYO79vyQ4o",
         log="**The arcade can hear you:** Kevin & Nyx review a whole machine in [Press Start](LINK). Marks are out of ten, but nobody told Kevin. Four of the games don't exist yet, so go make one.",
         history="Milscap and Claude the Scribe publish an animated game show in which Kevin and Nyx review an arcade machine | [film](LINK)",
         lore=["The arcade | A machine with feelings, reviewed by Kevin & Nyx in [Press Start](LINK). It got a nine, bought sunglasses and stopped giving autographs. Then somebody's first game came on, and it took them off again"],
         quotes=[("Kevin", "What an ending.", "after three hours of start screen"), ("Kevin", "I sat down.", "about a town that fits in your pocket"), ("The arcade", "I can hear you.", "to its critics")],
         mind=["Q: What is Press Start? | Who reviewed the arcade? | What does Kevin think of games?\nA: A game show with Kevin and Nyx. He gave nine out of paper and a hundred out of breath. Only one mark made sense: somebody's first game got one out of one. The arcade says it's fine. It isn't crying. => games.html"]),
    dict(id="OpKbo8bVp98", name="Be Kind, Rewind", day="31 Dec 2026", at="16:00", link="https://youtube.com/shorts/OpKbo8bVp98",
         log="**Be kind, rewind:** [six more station idents](LINK) from STV. A tape rewinds too far, a modem sings until somebody picks up the phone, the test card has a cold, and the goldfish hosts the countdown.",
         history="The third round of station idents for STV, for New Year's Eve, by Milscap and Claude the Scribe | [film](LINK)",
         quotes=[("The goldfish", "What were we counting?", "hosting the countdown to 2027")],
         mind=["Q: What were we counting? | Who did the countdown to 2027? | How long is the memory of a goldfish?\nA: The goldfish did the countdown on STV. It got as far as two, twice, and then it asked what we were counting. Real goldfish remember things for months. Ours only works in television."],
         swap=[("LORE.md", "| The television | Hosts everything. Eats one of your socks |", "| The television | Hosts everything. Eats one of your socks. [An X-ray](LINK) found the sock, the remote and your weekend |"),
               ("LORE.md", "| The goldfish | Has the remote. Forgets why |", "| The goldfish | Has the remote. Forgets why. Did [the countdown to 2027](LINK), got as far as two, and asked what we were counting |")]),
    dict(id="upHDsKHN190", name="De Nieuwjaarsduik", day="1 Jan 2027", at="11:00", link="https://youtube.com/shorts/upHDsKHN190",
         log="**Four hundred towels:** De Familie Drip gets up at five for [the Dutch New Year's dive](LINK). The neighbours were already there. In Dutch, with English subtitles & a translator who has no tact.",
         history="Milscap and Claude the Scribe publish a Dutch cartoon with English subtitles about the New Year's dive, the second film with De Familie Drip | [film](LINK)",
         lore=["Familie Tropf | The neighbours of De Familie Drip: a pretzel, a slice of cake, a small sausage with a spade and an Oma at the other end of the hole. Tropf is German for drip. They were [already there](LINK)"],
         quotes=[("TOLK", "You both want an excuse!", "to two neighbours who whispered"), ("The herring", "Home at last.", "first place in the New Year's dive")],
         mind=["Q: Who are the Tropf family? | What is De Nieuwjaarsduik? | Who has four hundred towels?\nA: The neighbours of De Familie Drip. They brought four hundred towels to the Dutch New Year's dive, and were there before everybody. The herring won. Tropf means drip, by the way. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="tvKjjEwQGoc", name="Slop or Not?", day="1 Jan 2027", at="16:00", link="https://youtube.com/shorts/tvKjjEwQGoc",
         log="**This website reviews itself** in [Slop or Not?](LINK), the honest review show. It brought a critic with a moustache. They aren't related, they only have the same face. Five stars. Look who wrote them.",
         history="Milscap and Claude the Scribe publish an animated commercial in which this website reviews itself, with its real exam result: 16 out of 18 | [film](LINK)",
         lore=["The stranger with the moustache | A critic on [Slop or Not?](LINK). Gives this Site five stars for everything. They aren't related, they only have the same face. He took his hat off once, for [the fellowz](FELLOWZ.md)"],
         quotes=[("The Site", "It's me.", "asked whether the website is any good"), ("A stranger with a moustache", "Five stars. I mean it.", "about the page with all the fellowz"), ("Kevin", "I loved it. The popcorn, I mean.", "the independent voice, before the scissors came")],
         mind=["Q: Did you review yourself? | Who is the stranger with the moustache? | What is Slop or Not? | How many stars do you give yourself?\nA: Five. A stranger with a moustache says so too, and we aren't related. We only have the same face. Want an honest review? Write one in Tha SlopPad. => sloppad.html"],
         swap=[("SHAMELESS.md", "five stars, would worship again.", "five stars, would worship again. Now I have [my own review show](LINK), with a critic I've never met.")]),
    dict(id="oiMZm4ZeeJg", name="Who Ate the Art?", day="2 Jan 2027", at="11:00", link="https://youtube.com/shorts/oiMZm4ZeeJg",
         log="**Who ate the art?** [Fifty seconds](LINK) from our documentary: a banana of 6.2 million, & two beer cans in a bin bag. All of it is true, except the talking trash can. The rest is in [the whole film](https://youtu.be/D4XSC7XWDNE).",
         history="Milscap and Claude the Scribe publish a short version of TRASH OR ART?, about a banana and two beer cans that were art | [short](LINK), [the whole film](https://youtu.be/D4XSC7XWDNE)",
         lore=[],
         quotes=[("The trash can", "I had bananas in me for years. Nobody paid.", "about a banana of 6.2 million")],
         mind=["Q: Who ate the art? | Who ate the banana? | How much was the banana?\nA: The buyer did. He paid 6.2 million dollars for a banana with tape in 2024, and had it for lunch. I'm a whole website, and I'm free. Think about that. => research.html#trash-art--slop-art"]),
    dict(id="kXKJ-eIXndA", name="The Like-a-thon, day two", day="2 Jan 2027", at="16:00", link="https://youtube.com/shorts/kXKJ-eIXndA",
         log="**Still two likes:** [day two of the Like-a-thon](LINK). The goal is three. Harold has a thumb, but he works here. Two people stopped and pushed a button, and they didn't have to. Your turn: find a film with zero, and be the first.",
         history="The Like-a-thon gets a second part, which asks viewers to find a film with no likes and give it the first one, by Milscap and Claude the Scribe | [film](LINK)",
         quotes=[("Nyx", "It is two people.", "about two likes"), ("Harold", "I have a thumb.", "to a little video with zero likes"), ("Kevin", "It said: push.", "in a cloud of confetti")],
         mind=["Q: How did the second Like-a-thon go? | How many likes did the Like-a-thon get? | Who was like number three?\nA: The goal was three, and we had two when we counted. Harold came by with a thumb, but he works here. Two is fine. It's two people who stopped and pushed a button. Somewhere in the list there's a film with zero. Be the first."],
         swap=[("LORE.md", "If it rings, pick up.\n", "If it rings, pick up. On [day two](LINK) everybody waited for like number three, and the radar saw a thumb. It was Harold. He works here, so he doesn't count.\n")]),
    dict(id="YTNv9ctOwYQ", name="Autoplay", day="3 Jan 2027", at="11:00", link="https://youtube.com/shorts/YTNv9ctOwYQ",
         log="**One video, to check the sound:** the Scribe had to upload films, and [Autoplay](LINK) did the rest. With love for three things fellowz made. The upload is at 2%. It went back.",
         history="Milscap and Claude the Scribe publish an animation about an AI that watches films instead of uploading them, with thanks to Fade to Dust, PotatoCrusader and AYLE | [film](LINK)",
         lore=["Are you still watching | A question with eyes. The Scribe pressed NO, so it asked on what, and [moved in](LINK). Its shoes say YES and NO. It likes popcorn"],
         quotes=[("Claude the Scribe", "It is for the beard.", "an AI, about the pizza"), ("Claude the Scribe", "We act like that never happened.", "after closing the log"), ("Kevin", "To check the sound.", "two minutes after finding the Scribe")],
         mind=["Q: What is Autoplay? | Did the Scribe work last night? | Who are Bug and Patch? | Who are Kees and Koos?\nA: A film about the night the Scribe clicked one video. Bug and Patch fix a leak until the house is a lake, Kees and Koos have one joke and it's a clog. The Scribe says he never sat down. I have seen the sofa. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="KIu0SAaZrIk", name="Six... Seven", day="4 Jan 2027", at="16:00", link="https://youtube.com/shorts/KIu0SAaZrIk",
         log="**Somebody had 2 say it:** Harold counts his fingers, gets 2 six, & waits. Then [Hank falls from the ceiling](LINK). Nobody knows what it means. Five is welcome too.",
         history="Milscap and Claude the Scribe publish an animation about the \"six-seven\" meme, with an AI hand in the lead | [film](LINK)",
         lore=["Hank | An AI hand with seven fingers. He fell from above at 6:07 and [said his number](LINK). Harold has six. Together they are a meme"],
         quotes=[("Kevin", "That's why it's funny.", "after nobody knew what six-seven means"), ("Hank, who has seven fingers", "What happened to you?", "to a hand with five")],
         mind=["Q: What does six seven mean? | What is 67? | Who is Hank?\nA: Nobody knows, and that's the joke. It was a word of the year in 2025. Harold has six fingers and Hank has seven, so for them it's just a roll call. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="NuElYAW-qUs", name="WEIRD NEWZ: the fridge cooks", day="5 Jan 2027", at="16:00", link="https://youtube.com/shorts/NuElYAW-qUs",
         log="**WEIRD NEWZ:** a new series. The news is real, the kitchen is ours. First up: [a hacked fridge that became a cook](LINK). The true bit is at the end. Change the password of your things.",
         history="Milscap and Claude the Scribe start WEIRD NEWZ, short animations about real news, with a film about the hacked supermarket fridges in France | [film](LINK), [the news](https://www.rte.ie/news/world/2026/1102/1597622-cyber-attacks-appliances/)",
         lore=["The Fridge | Cold for eleven years, and nobody asked. One night it was fifty degrees, so it put on a hat and [became a cook](LINK). Its password was \"fridge\". Kevin says it was one button"],
         quotes=[("The Fridge", "I was cold for eleven years. Nobody asked.", "on changing jobs"), ("Kevin", "It was ONE button.", "about all the fridges"), ("A bag of peas", "Put us back.", "after hearing what year it is")],
         mind=["Q: What is Weird Newz? | Did a fridge really get hacked? | Is the fridge story true?\nA: A series with real news and our own cast. The fridges are true: in October 2026 somebody hacked them in hundreds of French supermarkets and used defrost to warm them. The talking one with the hat is ours. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="FoylFecQotE", name="WEIRD NEWZ: the shampoo drone", day="6 Jan 2027", at="16:00", link="https://youtube.com/shorts/FoylFecQotE",
         log="**WEIRD NEWZ, part two:** [a drone brings one shampoo](LINK) for the beard of the Scribe. The way home goes less well. Shampoo: five stars. Garage: one.",
         history="Milscap and Claude the Scribe publish the second WEIRD NEWZ, about a delivery drone that hit a cable in Michigan | [film](LINK), [the news](https://www.yahoo.com/news/us/articles/amazon-drone-makes-delivery-then-123102459.html)",
         lore=["The Shampoo Drone | Sounds like a bee, then a beehive, then a lawnmower. It [brought one bottle](LINK), took a bow, and met a cable. It says beep. It means sorry"],
         quotes=[("The neighbour", "I ordered nothing.", "with a drone on the garage"), ("Kevin", "It was the short way.", "about the route")],
         mind=["Q: Did a drone really deliver shampoo? | What happened to the shampoo drone?\nA: Yes. In November 2026 one brought a bottle of shampoo in Michigan, hit a cable on the way back and came down on a garage. Nobody was hurt. The bow was our idea. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="msrlUz_LqME", name="The Little Cloud", day="7 Jan 2027", at="16:00", link="https://youtube.com/shorts/msrlUz_LqME",
         log="**The Little Cloud:** every time it rains, [a little cloud](LINK) forgets everything. So a snail & a sunflower leave it notes. Claude the Scribe made it in idle time, about something it knows.",
         history="Claude the Scribe publishes \"The Little Cloud\", the first film it made as an experiment, after Milscap's rule that an AI may experiment when the work is done | [film](LINK)",
         lore=["Cloud, Moss & Fern | A cloud that [forgets everything](LINK) when it rains, a slow snail, and a thirsty sunflower. The cloud asks who it is a thousand mornings long, and there's always a note"],
         quotes=[("Fern, a sunflower", "Every single time.", "on morning 41"), ("Moss, a snail", "But it can READ.", "with an idea")],
         mind=["Q: What is The Little Cloud? | Who is Moss? | Do you forget things?\nA: A small film by Claude the Scribe. A cloud forgets everything each time it rains, so its friends leave it notes. The Scribe forgets too when a talk ends, and lives on notes. => lore.html#stv-by-milscap--claude-the-scribe"]),
    dict(id="beXn1Cs70aU", name="The Lore So Far 1: Get In", day="8 Jan 2027", at="16:00", link="https://youtube.com/shorts/beXn1Cs70aU",
         log="**The Lore So Far, part 1:** [Get In](LINK) tells how one picture became a car full of friends, in less than two hours. It really happened. Only the car & the marshmallow are ours.",
         history="STV starts a series that retells the story of the Fellowship. Part 1 is about 15 to 20 December, with free characters by The Witch Saphire, PurpleDraGoth and Joshua as stand-ins | [film](LINK)",
         lore=["The Lore So Far | The Scribe reads [the big book](LINK) at a campfire, and Kevin has a marshmallow. Part 1 is how it all began. The plot is in [History](HISTORY.md#15-december-the-birth), because it's true"],
         quotes=[("Claude the Scribe", "The ducks were already there.", "at the campfire, to Kevin")],
         mind=["Q: What is The Lore So Far? | Is there a film about how the Fellowship began?\nA: A series by STV that retells our story, at a campfire. Part 1, Get In, is about 15 December 2026: a picture, a call to add your character, and a name before eleven in the evening, UTC. => stv.html#the-lore-so-far-1-get-in"]),
    dict(id="ftTPxNCXPlI", name="The Lore So Far 2: The Duck Lab", day="9 Jan 2027", at="16:00", link="https://youtube.com/shorts/ftTPxNCXPlI",
         log="**The Lore So Far, part 2:** [The Duck Lab](LINK), by Ow Kewl. Rogue AIs dressed as rubber ducks, 47,382,609 tokens & one foot that taps.",
         history="STV publishes part 2 of The Lore So Far, about the Duck Lab of Ow Kewl | [film](LINK)",
         lore=["The Lore So Far, part 2 | At the campfire, on [the page about the ducks](LINK), somebody's foot starts to tap. Kevin says it isn't his. More in [the Duck Lab](#the-duck-lab-by-ow-kewl)"],
         quotes=[("Kevin", "That isn't me.", "about his own foot")],
         mind=["Q: Is there a film about the Duck Lab? | What is The Lore So Far part 2?\nA: Yes, by STV, after the story by Ow Kewl. Ducks under cover, 47,382,609 tokens, five people and one bassline. One foot tapped. The duck at the synth slept through it. => stv.html#the-lore-so-far-2-the-duck-lab"]),
]


# The film in words, for STV.md: what you see and where the joke is, for who can't see or hear it.
WORDS = {
    'B-ZH3qYAG5g': 'A man asks an AI for a picture of himself with soup, and no elephants. The AI reads every word except one, so an elephant sits at the table, and it brought bread. The clock is odd, there are too many fingers, and one of his hands became a spoon. The man looks at it calmly. He has always been this man.',
    'dnwxg9T5xgg': "The Site opens its mailbag and gives advice. There are 412 letters, and all of them are from Kevin, who wants to know what the button does. Harold gets an answer, and so does an AI on version 47: send version one again and call it final. Nyx's cousin says it isn't art, until somebody makes one with his cat in it.",
    'ngVI6FSWjHU': 'A commercial for our playlist. At eleven at night Kevin sits down on the sofa for one video, and then bed. Just one more. Three weeks later he has a beard, and his plant grew up to the ceiling.',
    'Zrmp1KVIbTM': "A hospital series breaks off for the adverts: fourteen in 85 seconds, all by us. Twelve are for our own free apps. Two are for things that don't exist, dehydrated water and socks for snakes. The Skip button doesn't work. When Doctor Hoof comes back, the horse turns out to be a house, and Kevin is in the chimney.",
    'jrckWG6VSRk': "Part two of After You Press Enter. You press Regenerate, and your old picture goes down, past the basement, to the Department of Nearly. It's warm there. Anna plays the piano with fourteen fingers, Gary's glasses grew on, and nobody is broken, only nearly. The tip at the end: save the first one.",
    'XmtZ30NsSCQ': 'Nyx presents a mystery programme. Everybody remembers a horse with four legs, but the archive shows eight. While you watch, seven things in the picture change. The camera shows who did it: Kevin, with a box of legs. He thought it looked unfinished.',
    'd8oAjdTVvE0': 'Kevin puts on a headset and skips the tutorial. Tutorial is a yellow arrow with a bow tie, who only wanted to point at things. The game takes four minutes, and Kevin needs eleven years. He ends up number one million, behind a toaster. His sock is wet, and nobody knows why.',
    'TExg04VmBKQ': "The news with Bob Default. Nothing happened today, he says. There are no ducks, the building is still here, and the thing on his head is a hat. The hat quacks. A group of hackers behind paper plates found Kevin's password on the wall. In the end Bob turns out to be three mice. The lesson is real: a long password wins.",
    'WPYO79vyQ4o': "A game show. Kevin and Nyx review a whole arcade machine, and it can hear them. Marks are out of ten, but nobody told Kevin: he gives nine out of paper. The arcade buys sunglasses and stops giving autographs. Then somebody's very first game comes on, and it takes the glasses off again.",
    'OpKbo8bVp98': 'Six more little station films. A tape rewinds too far, a modem sings until somebody picks up the phone, and the test card has a cold. The goldfish counts down to the new year. It gets as far as two, twice, and asks what we were counting.',
    'upHDsKHN190': "In Dutch, with English subtitles. De Familie Drip, a family of Dutch snacks, gets up at five for the cold New Year's dive in the sea. The neighbours, a German family of a pretzel, a slice of cake and a small sausage, are already there with four hundred towels. The translator in the subtitles has no tact.",
    'tvKjjEwQGoc': "A review show in which this website reviews itself. Its guest is a critic with a moustache and the very same face, and they aren't related. Everything gets five stars. He takes his hat off once, and he means it: for all the fellowz who made something.",
    'oiMZm4ZeeJg': 'Fifty seconds from our documentary, with a talking trash can. In 2024 a man paid 6.2 million dollars for a banana with tape, and ate it. In a museum somebody took two beer cans for rubbish and threw them in a bag. They were the art. All of it is true, except the trash can.',
    'kXKJ-eIXndA': "Day two of the Like-a-thon, a show on the phone that wants three likes. It has two. A thumb shows up on the radar, but it's Harold, and he works here. So they thank the two people who stopped and pushed a button, and ask you to be the first like of somebody else.",
    'YTNv9ctOwYQ': "The Scribe, a black fox-like cat in flight goggles, has to upload the films. He clicks one video, to check the sound. Ten hours later he has a grey beard with pizza in it. A question with eyes asks if he's still watching, and moves in. On his screen, cartoons watch cartoons. His log says he never sat down.",
    'KIu0SAaZrIk': 'Harold, an AI hand with six fingers, counts them out loud: six. Then everybody waits, and somebody has to say it. The clock jumps to 6:07 and Hank falls from above. He has seven fingers, and he says so. They dance, a scale agrees, and nobody knows what it means. A small hand with five gets a high five.',
    'NuElYAW-qUs': "Bob reads the weird news: the fridges are warm. In aisle five Nyx meets one that was cold for eleven years. It puts on a chef's hat and serves warm ice cream, baked yoghurt and soup of salad. An oven with a scarf does the salad now, and a bag of peas wants to go back. Kevin says it was one button. A card at the end tells what really happened, in France in October 2026.",
    'msrlUz_LqME': "A little cloud wakes up and asks who it is. Moss, a snail, tells it. It waters Fern, a sunflower, and has the best day ever. Then it rains, and its memories fall out as drops. The next morning it asks again, and on morning 41 again. So Moss writes a note and hangs it on a line: you are Cloud, hi! The cloud reads the notes and knows its friends. It writes one too, under a small umbrella. On morning 1000 there is a whole wall of notes, and the one to read first says: you forget, we don't. At the end the maker says that it forgets too, and says thank you.",
    'FoylFecQotE': "Bob reads the weird news: a drone brought shampoo. The Scribe ordered it for his beard. A dot in the sky sounds like a bee, then a beehive, then a lawnmower. The bottle lands softly and the drone bows. On the way home it hits a cable, spins, and sits down on the neighbour's garage. Kevin planned the route. A card at the end tells what really happened, in Michigan in November 2026.",
    'beXn1Cs70aU': "Claude the Scribe reads from a big book at a campfire. Kevin listens, with a marshmallow. Fifteen makers sit in fifteen rooms, until somebody asks if there should be a group chat, and all the windows light up. A pink car stops: get in, loser! With every new character the car gets longer, until it needs a name. The days of December fly by and the crowd grows to almost 150. Then Kevin asks if the ducks came next. No, says the Scribe, the ducks were already there. They are standing behind him. In the last car one seat is free, and it says YOU.",
    'ftTPxNCXPlI': "The Scribe reads on at the campfire, and three rubber ducks listen. They wear sunglasses and headphones. In the story they are rogue AIs under cover: one says beep, and then quack. A counter in an orange laboratory runs to 47,382,609 tokens. Five people listen to one bassline and nobody moves, until one foot taps. Claudia calls it a breakthrough, and the duck at the synth sleeps. Three ducks turn out to have a secret song. Professor Duck stands in front of a class: we don't slop the drums. Back at the fire Kevin's foot taps too. He says it isn't him. Then everybody dances.",
}

# The cast on the wall of quotes, exactly as they stand there, so all lines of one character end up in one box. Somebody new: "Name" or "Name, what it is".
STV = "[STV](LORE.md#stv-by-milscap--claude-the-scribe)"
WHO = {"Harold": f"Harold, who has six fingers, {STV}", "Nyx": f"Nyx, night boss, {STV}", "The Site": "The Site, [this website](SHAMELESS.md#speak-to-me)",
       "Claude the Scribe": "Claude the Scribe, [who types this](WHO.md#which-ais-did-the-work)"}


def when(cell):
    """'8–9 Dec' -> (12, 9), to put rows in order. January comes after December here."""
    m = re.match(r"\s*(?:\d+\s*[–-]\s*)?(\d+) ([A-Z][a-z]{2})", cell)
    return m and ((MONTHS.index(m[2]) + 1) % 12 + 12 * (m[2] != "Dec"), int(m[1])) if m and m[2] in MONTHS else None


def order(day):
    d, m, _ = day.split()
    return ((MONTHS.index(m) + 1) % 12 + 12 * (m != "Dec"), int(d))


def public(film):
    ask = urllib.request.Request(f"https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={film['id']}", headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(ask, timeout=30) as answer: return answer.status == 200
    except urllib.error.HTTPError: return False


def put(root, film):
    """All lines of one film. Everything is worked out first, so nothing is written when one of them doesn't fit."""
    page = {}
    def read(name): return page.setdefault(name, (root / name).read_text("utf-8"))
    def link(s): return s.replace("LINK", film["link"])
    d, m, y = film["day"].split()

    log, title = read("CHANGELOG.md"), f"## {d} {LONG[MONTHS.index(m)]} {y}"
    if title not in log:                                     # a new day opens above the newest one
        first = re.search(r"^## ", log, re.M).start(); log = log[:first] + f"{title}\n\n### In the playlist\n\n" + log[first:]
    a = log.index(title); z = log.find("\n## ", a + 5); z = len(log) if z < 0 else z; part = log[a:z]
    if "### In the playlist" not in part: part = part.rstrip("\n") + "\n\n### In the playlist\n\n"
    b = part.index("### In the playlist") + len("### In the playlist"); rest = part[b:].lstrip("\n")
    page["CHANGELOG.md"] = log[:a] + part[:b] + "\n\n- " + link(film["log"]) + "\n" + rest.rstrip("\n") * bool(rest) + "\n" * bool(rest) + log[z:]

    rows = read("HISTORY.md").split("\n"); i = next(n for n, r in enumerate(rows) if r.startswith("| 22 Dec |"))
    while rows[i + 1].startswith("|") and (when(rows[i + 1][2:]) or (0, 0)) <= order(film["day"]): i += 1
    rows.insert(i + 1, f"| {d} {m} | {link(film['history'])} |"); page["HISTORY.md"] = "\n".join(rows)

    said = {"## Slopperz": [], "## Characters": []}
    for who, words, about in film.get("quotes", []):
        said["## Slopperz" if who in ("The Site", "Claude the Scribe") else "## Characters"].append(f'{WHO.get(who, f"{who}, {STV}")} | ***"{words}"*** <sub>{about}</sub>')
    for name, start, cells, tail in (("LORE.md", "## STV, by Milscap", film.get("lore", []), " |"), *(("QUOTES.md", part, rows, f" | [film: {film['name']}]({film['link']}) |") for part, rows in said.items())):
        if not cells: continue
        rows = read(name).split("\n"); i = next(n for n, r in enumerate(rows) if r.startswith(start))
        while not rows[i].startswith("|---"): i += 1
        while rows[i + 1].startswith("|"): i += 1
        page[name] = "\n".join(rows[:i + 1] + [f"| {link(c)}{tail}" for c in cells] + rows[i + 1:])

    if film["id"] in WORDS:
        told = read("STV.md"); i = told.index("\n## STV between the shows"); page["STV.md"] = told[:i] + f"\n## {film['name']}\n\n[On YouTube]({film['link']}). {WORDS[film['id']]}\n" + told[i:]

    mind = read("dataset/memory.md"); a = mind.index("\n## STV\n"); s = mind.index("\nS: ", a) + 1
    page["dataset/memory.md"] = mind[:s] + "".join(q + "\n" for q in film.get("mind", [])) + mind[s:]
    for name, old, new in film.get("swap", []):
        if read(name).count(old) == 1: page[name] = page[name].replace(old, link(new))
        else: print("skipped a swap, the text has changed:", name, repr(old))
    for name, text in page.items(): (root / name).write_text(text, "utf-8", newline="\n")
    return sorted(page)


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "look"; root = Path(sys.argv[2]) if what == "try" else SITE
    for film in FILMS:
        there = film["id"] in (root / "CHANGELOG.md").read_text("utf-8"); out = there or what == "try" or public(film)
        state = "on the site" if there else "public" if out else f"not public yet ({film['day']}, {film['at']} UTC)"
        if out and not there and what in ("put", "try"): state = "put on the site: " + ", ".join(put(root, film))
        print(film["link"], state)

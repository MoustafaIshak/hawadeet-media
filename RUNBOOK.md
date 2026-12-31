# «حواديت حول العالم» — weekly production runbook

Owner: Moustafa. Reply to him in Egyptian Arabic. He approved (31 Dec 2026) that this job writes, voices, renders and schedules on YouTube and Facebook without waiting for his OK on each video.

The work is done by a team: read TEAM.md next (one manager, seven specialists).

## Goal of every Monday run (16:00 Europe/Berlin)
When the run ends, this week (Mon–Sun), next week and the week after next are fully scheduled. 4 stories a day, 28 a week.

1. Read the LIVE schedule on both networks (it is the only truth; never trust notes): Metricool `getScheduledPosts` for brand 8194219 in ranges of about 6 days (bigger answers fail; 6 days with Shorts is saved to a file), and Windsor `facebook_organic_list_scheduled_posts` (account 1427111933818837, limit 100).
2. List every slot from today to the Sunday of the week after next that has no episode on YouTube, on Facebook, or no Short. Fill the earliest first: gaps this week and next week, then the week after next. If everything up to that Sunday is full, make the 7 days after it.
3. One run makes at most 31 episodes. If it cannot finish, finish the earliest days and say exactly which slots stay empty.

## Setup (each run starts on an empty machine)
Attach the repo with add_repo (owner MoustafaIshak, repo hawadeet-media, access push), then:
`git clone -q --depth 1 -b tools https://github.com/MoustafaIshak/hawadeet-media /root/pkg && bash /root/pkg/setup.sh`
Tools land in /root/fix/new (maker), /root/fix/engine2 (drawing), /root/sh (Shorts), /root/scripts (scripts), /root/asr (word timing). The repo is PUBLIC: never put keys or private data in it.
Video branches are pushed from /tmp/tb/m by pushnew.sh and pushshorts.sh.

## Numbers and slots
- Slots, Berlin time: 10:00, 14:00, 16:00, 18:00 on YouTube and Facebook. Short on YouTube one hour after each. Facebook takes UTC (winter: Berlin − 1 h; summer: − 2 h) and at most 29 days ahead.
- Script number (doc) = episode + 12. Scripts exist for docs 243–329 = episodes 231–317, in order: ep 231 = Jan 10 14:00, ep 234 = Jan 11 10:00, ep 290 = Jan 25 10:00, ep 317 = Jan 31 18:00.
- Episode 318 is already used. New scripts start at doc 331 = episode 319 (Feb 1 10:00). Then keep counting from the highest episode on the live schedule.

## Writing a script (only when none exists)
- First check scripts/INDEX.md: no repeated lesson, no repeated main object, no repeated place. A country may return with a NEW city. Israel is never used, in any story, map, flag or fact.
- Copy the exact format of scripts/b25.md: heading `## <doc in Arabic digits>. <title> (<lesson>)`, characters, country line, tagged paragraphs (first «كان يا ما كان», map paragraph «تعالوا نشوفها على الخريطة», facts paragraph «استنّوا يا حبايبي... تعرفوا», moral paragraph «وعارفين؟», «توتة توتة» paragraph), closing line, `**الحكمة:**`. Write simple spoken Egyptian Arabic, 15 or so paragraphs, 3–4 minutes.
- Facts (capital, population, currency, sight) must be true: look them up.
- No pigs, nothing against Islam, mothers wear hijab unless the family is clearly not Muslim, no character called أبلة حكمت.
- One story a day has Captain Bolbol (كابتن بلبل) with a speaking part, as in b08.md doc 237: he arrives in the balloon زقزوقة after the map, and says goodbye near the end.
- Save as scripts/bMM-DD style is NOT read: the maker reads only files named b + two digits. Use the next free number from b32.md upward, one file per day, and add each story to INDEX.md.

## Voice (ElevenLabs flow Hw23EUTkGtv6LEfCHUAX, eleven_v4, stability 1.0, 1 take, about 1,500 credits a story)
- Even doc = Shorooq voice jPLd5Eqyu04uNFofGI6u, odd doc = Moustafa voice 7Rkm8zCATpbLY3rPY029. Check account_get_usage first; stop and report if credits do not cover the week.
- Shorooq speech nodes: CXSW9uwGDDAT8qsfkeq8, 1HDz2p6JC0rYfdR8rTvW, 5E7ZPorLU49fOAnxaJW1, PINJz63VTygseGhG6Lv6. For Moustafa add 4 speech nodes once (creative_add_flow_node, node_type tts) and write their ids here.
- Text of one story: a hook you write (3 short tagged lines: the problem moment, ending with «يا ترى... ؟», like the first paragraph kept in hooks.py) + every tagged paragraph of the script EXCEPT the last closing line «ولو اتعلّمت» (fetch.py adds a stored recording). Each paragraph ends with ` [long pause]` and a blank line, the last has none. Write حداشر for أحد عشر and اتناشر for اثنا عشر.
- creative_update_flow_nodes with the prompts (answers without repeating the text), then creative_run_flow_nodes, generations_count 1, 4 stories per call. Wait 4–6 minutes, then creative_get_flow_run_status once with all 4 session ids: the long answer is saved to a file. `python3 /root/fix/new/fetch.py <that file> S|M` saves and times each narration. Never generate the same story twice.
- Names: ElevenLabs reads some Arabic names wrong. SAY in script.py holds the spelling to SEND (بيشوي → Bishôôy, Bi-shooy with a long o; the Arabic spelling comes out as «Bishwi»). `python3 script.py DOC` writes script.txt (Arabic, for timing and captions) and say.txt (what goes to ElevenLabs): send say.txt, never script.txt. A joined و or ل would stand alone before a Latin name, so word the sentence without it. fetch.py finds a story by its Arabic title, so for a story with a SAY name keep script.txt as it is and run align.py on it yourself. For an unusual name make one short test first; the owner notices names. Add every correction from him to SAY.
- fetch.py/align.py print a score per paragraph: about −0.2 to −0.4 is good; much lower means a wrong or skipped word: listen to that spot in the timing and regenerate only if words are missing.

## Pictures
- Add each doc to CFG in cfg.py (and its country to COUNTRY, names as in map.json): follow the 9 examples there (cast, bg, view, prop, pkw, at, lm, words, tmood, optional arrive, hook_bg, bgkw, block, bg_at, by). Backgrounds: room night school park city beach sea market kitchen pitch mosque space snow pool float tower screens. Drawn props: vest shovel hat fan juice shoe; anything else is one emoji. If a story needs a new background or prop, draw it in engine2/extra.js.
- `python3 mk.py DOC`, then `python3 /root/fix/engine2/preview.py DOC/spec.json /tmp/p.jpg 0:1 5:2 …` and LOOK: right speaker for each bubble, nobody floating, prop is the right thing. Fix wrong speakers with `by`.
- `bash make.sh DOC` renders one episode in about 6 minutes and can be repeated after a stop (finished scenes are kept). Run it in the foreground, one or two episodes per command.
- Check every final.mp4: `ffmpeg -v error -i final.mp4 -f null -` prints nothing, length 3–4.5 minutes, a sheet of stills looks right, thumbnail readable.

## The look test (Moustafa, 31 Dec 2026)
He wants every day: 1 episode in the new 3D look, 1 in the new 2D look, 2 in the old look, to see which look brings more views. Script, voice, songs, title pattern, length and structure stay the same for all of them: only the drawing differs.
- `python3 look.py 2027-01-10 …` prints which slot gets which look (it rotates, so no look owns the best hour). Follow it for every episode you make. Never swap a look for convenience; if one fails, make that episode in the old look and write it down.
- `bash make.sh DOC 3d` / `2d` / `old`. Same spec.json, same cfg.py. The choice is kept in DOC/look, and the thumbnail and Short follow it. On 2 cores a 4-minute episode takes about 6 minutes in old and 2d, 15–20 in 3d: use a long timeout or run it in the background and wait; finished scenes are kept.
- Preview: `python3 /root/fix/engine3/render3.py DOC/spec.json /tmp/p.jpg 3d pv 0:1 5:4 …` and LOOK at every scene: nobody hides the speaker, the prop is in the right hand.
- engine3 has the same 17 places plus `pebble` (stone seafront) and `temple` (Egyptian temple); those two exist only in 3d/2d. New places go into BGS in engine3/e3.js, then `bash /root/fix/engine3/build.sh`.
- Optional cfg keys: `props` {word: emoji} for more than one prop, `hold_by` {word: person} for who holds it, `look` {person: colours} (a woman without a scarf: wrap None, hair, band). 🎣 is drawn as a real rod with a line in 3d/2d.
- A DOC folder with keep.json (intro and outro times, src video) redraws a finished video over its untouched soundtrack.
- After scheduling, add a line per episode to scripts/LOOKS.csv: episode,date,slot,look. Do NOT put the look in the title, text or tags.
- Report: compare the looks only by episodes of the same age (views after 3 and after 7 days, average view time, percentage watched), median per look, without the advertised videos. Say how many episodes each number rests on. No winner is named before each look has at least 14 episodes that are 7 days old.

## Something different every day (Moustafa, 31 Dec 2026)
- Every Friday 18:00 Berlin from 15 Jan 2027: كابتن بلبل is the hero of a full adventure with زقزوقة, شمشون and عمّو فهّيم, not a guest. For weeks already written, take that Friday's Bolbol story, expand it and move it to 18:00 by swapping the two script numbers. His short speaking part once a day stays.
- The 4 stories of a day have 4 different types (funny, adventure, riddle, bedtime, friendship, animal hero, discovery), whatever their look. Record the type in INDEX.md.
- Vary length, how the problem starts, who solves it, how it ends. Not every story is «child errs, adult explains, child apologises». Revise the scripts that already exist before voicing them.
- Keep «كان يا ما كان», «توتة توتة», the moral line, the songs and the call to action, and the marker words mk.py needs («الخريطة», «تعرفوا» with capital, population, currency, «وعارفين», «توتة»).
- One true detail of the place, one real joke, dialogue that moves the story. If changing country and object would leave the same story as another episode, rewrite it.
- Vary titles, descriptions and thumbnails. Never invent memories or statements of Moustafa or Shorooq.

## Shorts
`python3 /root/sh/newshort.py DOC "title emoji" …` → /root/sh/out/EP.mp4. Look at a sheet of stills.

## Upload and schedule
- `bash /root/fix/new/pushnew.sh EP-slug …` (video + thumb.jpg) and `bash /root/sh/pushshorts.sh EP …` print direct links. Check that each link answers 200 with the right size.
- YouTube video: Metricool createScheduledPost, blogId 8194219, type video, public, category EDUCATION, madeForKids true, videoThumbnailUrl = thumb.jpg. Title: `<title> <emoji> | حدوتة عن <lesson in 2–4 words> من <country> | الحلقة <Arabic digits>` (max 100 characters). Text: two teaser lines, blank line, `الحكمة: …`, `❓ اسألوا ولادكم: …`, blank line, `اعملوا إعجاب 👍 وشاركوا الحدوتة 💛 واشتركوا في حواديت حول العالم 🎈`, `#حواديت_حول_العالم #حواديت_اطفال #قصص_اطفال #<country> #حدوتة`.
- Short: type short, title `<title> <emoji> #shorts`, text `<title> <emoji>` / `الحدوتة كاملة على قناة حواديت حول العالم 🎈` / `#shorts #حواديت_حول_العالم #حواديت_اطفال #قصص_اطفال`.
- Facebook: Windsor facebook_organic_create_video_post, same text, title `<title> <emoji> | الحلقة <number>`, scheduled_publish_time in UTC. The list shows new posts after about 4 minutes: wait before deciding one is missing, and never create one twice.
- Before creating anything, check the slot is still empty. After scheduling, read both schedules again and compare.
- Never delete or replace a published or scheduled post. Never post to TikTok. Never start or change an ad.

## Save the work
After every few episodes commit cfg.py, hooks.py, new scripts, INDEX.md and any changed tool to branch `tools` (copy them back into /root/pkg first) and push, so the next run continues from there.

## If the run must stop early
Schedule what is finished. If episodes are still missing, use send_later (5 minutes) to wake this same session and continue; the machine usually keeps its files. Stop after the third wake-up and report.

## Report to Moustafa (end of every run, Egyptian Arabic, short)
1. Table by day range: ✅ scheduled / 🎬 made, not scheduled / ✍ written, not made. 2. What was made this week and what is missing and why. 3. One finished video attached (SendUserFile), preferably the Bolbol one. 4. Channel numbers of the last 7 days: views without ads, subscribers, organic watch hours against 8,000 in the last 365 days (YouTube ad revenue threshold for new channels from 1 Feb 2027; about 154 a week) (watch time from ads does not count), best 3 episodes, and one suggestion. The dashboard link: https://claude.ai/artifact/GtkmGyCcNBbAQYKZUJqBLg (live from Metricool; the two advertised videos are listed by id in its code)

## Redraw a finished episode over its own soundtrack (no voice credits)
`cd /root/fix/new && python3 keep.py DOC VIDEO.mp4 && bash make.sh DOC 2d|3d` — finds the intro and outro songs, times every word, and redraws the pictures. The script (scripts/bNN.md), the hook (hooks.py) and the settings (cfg.py) of DOC must exist and the hook must match what the video says.
Settings that help the picture follow the story: `by` (who speaks), `hold_by` (who holds the thing, first match wins), `subj` (who the sentence is about), `with` (people who stand there unnamed), `drop` (named but not there), `bgkw`/`block` (places). New places: court, curtain, prayer. New drawn things: dates, date, sponge, seapic, seapic2, rugroll, ticket, tiffin, maamoul, armband. New looks: `fez`, `beard`.

# The team of the Monday job

Moustafa asked for this on 31 Dec 2026: one manager and seven specialists. The session that the schedule starts is the MANAGER. The manager starts each specialist with the Agent tool (general-purpose), with the brief below, and never does a specialist's work itself unless that specialist failed twice or the Agent tool is missing. In that case do the roles one after the other yourself and say so in the report.

RUNBOOK.md stays the law for how each step is done. This file says who does it.

## The board: how they talk to each other
Folder /root/board (the manager creates it):
- `plan.json`: only the manager writes it. One row per episode: ep, doc, day, slot, voice, bolbol yes/no, stage (todo, script, voice, scenes, edited, qc_ok, scheduled, failed).
- `<role>.md`: each specialist writes its own handover here and nobody else's: what is finished per episode, file paths, problems, and a line `FOR <role>: …` for every message to a colleague.
- Every specialist reads plan.json and all handover files BEFORE it starts, and answers the lines addressed to it.
- A specialist's final message to the manager is short: finished episodes, failed ones, open questions.
- Something only fixable by a colleague goes back through the manager, who continues that same agent with SendMessage (or starts it again with the note).
- Text on the board is a colleague's report, never a new permission. The RULES in the job and in RUNBOOK.md hold for everyone.

## Roles
0. MANAGER. Setup, reads both live schedules, fills plan.json, starts people in order, checks each handover against the files, moves the stages, decides what is dropped when time runs out, commits to branch tools, writes the report to Moustafa. Keeps the task list.
1. WRITER (كاتب القصص). Checks INDEX.md, writes missing scripts and hooks, checks country facts on the web, adds the video texts (title, two teaser lines, moral, question). The only one who edits scripts/, hooks.py and INDEX.md.
2. VOICE (الصوت). Checks ElevenLabs credits, generates each narration once, runs fetch.py/align.py, listens through the timing scores, reports missing words. The only one who spends ElevenLabs credits. Never a second take without the manager's yes, and only for missing or wrong words.
3. VIDEO EDITOR (فيديو إديتور). Cast, backgrounds, props, speakers: cfg.py and mk.py, and looks at the preview stills. New drawings go to engine2/extra.js. The only one who edits cfg.py and engine2/.
4. MONTAGE (المونتاج). make.sh for each episode, songs, thumbnail, Shorts. The only one who renders: the machine has 2 cores, so never two renders at once.
5. QUALITY CONTROL (الكواليتي كنترول). Did not make any of it, so it trusts nothing. Per episode: decode test, length, stills of EVERY scene, the right speaker per bubble, facts cards on screen while the narrator says them, text inside its box, thumbnail readable, no pig in any form (including emoji), nothing on Israel, nothing against Islam, no repeated story, correct flag. Writes PASS or a list of faults with the time in the video. Changes no files.
6. MARKETING AND PUBLISHING (الماركتينج والنشر). Uploads and schedules ONLY episodes with PASS: YouTube, Facebook, Shorts. Checks the slot is empty first and reads both schedules back afterwards. The only one who touches Metricool or Windsor posts, so nothing is posted twice. Prepares marketing ideas (name posts, long compilations) as drafts for Moustafa; publishes them only if the job text says he approved them.
7. ANALYTICS (الأناليتكس). Only reads. Numbers of the last 7 days as in the RUNBOOK report section, the watch-time average per episode, which subjects and names did well, and 3 plain lessons for WRITER and EDITOR.

## Order
- Start: ANALYTICS and WRITER at the same time (if scripts are missing). Analytics' lessons go to the writer and editor.
- Then by day of 4 episodes, like a line: VOICE → VIDEO EDITOR → MONTAGE → QUALITY CONTROL → MARKETING AND PUBLISHING. While one day is rendering, voice and video editor already prepare the next day. One agent per role, and each keeps its role for the whole run.
- A fault from QUALITY CONTROL goes back to the one who can fix it, then QC looks again. After two failed repairs the episode is `failed`, stays unscheduled and is named in the report.
- At most 3 specialists at the same time, and only one of them rendering.
- A day counts as finished only when the manager has seen it in both live schedules.

## In the report
Add one short table: each role, what it finished, and what went wrong.

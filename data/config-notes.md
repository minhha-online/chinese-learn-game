# The values' notes

What `prototypes/stolen-words-3d/config.js` said beside its values, kept here because `data/config.json`
holds no comments. The values themselves are in `data/config.json`.

- `seed`: places the trees; every random call reads rng()
- `walk_speed`: metres a second
- `turn_speed`: how fast Wukong faces where he goes
- `camera_distance`: metres behind
- `camera_follow`: how eagerly it swings behind you
- `friend_gap`: metres between friends, side by side
- `stroke_leniency`: how rough a stroke may be
- `hint_after`: misses on a stroke before it is shown
- `ink_stays`: seconds a character stays readable in Disappearing Ink before it fades
- `write_max_strokes`: a character with more strokes is never asked for from memory
- `help_fades_every`: right answers in a row on one word before a kind of help goes (translation, then pinyin, then choices)
- `learn_kinds`: different kinds of test a word must pass, one from memory, to count as learned
- `easier_after`: misses on one word before it comes back in an easier kind of test
- `gate_size`: most words the Morning Gate asks
- `gate_good`: share of right answers the Morning Gate hopes for (`design/land-1-spec.md`: 7 of 10)
- `runaway_speed`: metres a second of a running character in Runaway; a third faster when chased, always slower than `walk_speed`
- `runaway_shy`: metres at which a running character starts to flee
- `shape_seconds`: how long Wukong stays a character in Shape Shift
- `flight_seconds`: how long the cloud rides along a tone in Tone Flight
- `rush_seconds`: how long the first customer of Order Rush waits before calling again
- `rush_shorter`: each next customer waits this share of the one before
- `rush_least`: no customer waits less than this
- `ask_hint_after`: questions with no new clue, when the player asks freely (Stage 7), before Tripitaka gives a hint; a sentence that does not work counts as two
- `sun_click`: seconds the rolling sun of The Stuck Day takes for half an hour
- `sunrise_seconds`: how long the first new sunrise of The Stuck Day lasts before one can go on
- `wake_seconds`: how long a machine just made in the Lightning Workshop is watched before the next wish
- `bite_escaped`, `bite_miss`, `bite_due`, `bite_kind`, `bite_memory`, `bite_day`, `bite_streak`: how the Word-Eater picks its words (`src/game/boss.ts`, `weakness`): points for a word that got away, for each miss (up to 3), for being due, for each kind short of `learn_kinds`, for never having been written, for each day unseen (up to 14), and points off for each right answer in a row (up to 6)
- `boss_lamps`: lamps at the start of a round of the fight; a slip puts one out, and the second time a round is played again there are two more
- `boss_words_needed`: the fewest tested words the fight can be dealt from
- `gate_new`: places in the Morning Gate kept for the newest words that are due and were never asked on a later day
- `skill_window`, `skill_few`, `skill_sure`, `skill_weak`, `skill_strong`: how support is fitted to a player, skill by skill (`src/game/skill.ts`): how many of the newest tries count; under how many nothing is known; how many "strong" needs; and the shares of right answers for "needs more support" and "strong". First guesses, to be tuned by play
- `picnic_seconds`: how long the picnic shows what a choice did before it goes on
- `review_days`: days until a learned word comes back, one after the other

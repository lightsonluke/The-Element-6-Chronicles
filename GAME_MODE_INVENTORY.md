# Game mode inventory — source-derived

The core fight-mode list comes from `PlatformFighter.jsx` (`GAME_MODES`). Sport components come from `ExperimentalMode.jsx` (`SPORT_COMPONENTS`). This is an inventory, not a verification report.

## Core fighter modes

| Mode | Offline check | Online counterpart/check | Test status |
|---|---|---|---|
| Regular Battle | Start/finish/restart/exit | Ranked/unranked fight lifecycle if routed | Pending |
| Time Battle | Timer, tie/sudden-death, results | Online timer parity/synchronization | Pending |
| HP Battle | HP/KO/end states | Online HP state and results | Pending |
| Super Only | Meter charge and super-only damage rules | Online meter and action parity | Pending |
| Sudden Death | One-stock/600% rules and match end | Online rule parity | Pending |
| Bot Ranked | CPU difficulty, rating/reward path | Ranked online is a distinct audit area | Pending |
| Coin Battle | Coin drop, pickup, coin loss, results | Online coin sync | Pending |
| Split City Brawl | HP-brawl rules, enlarged fighters, powers | Online brawl parity if available | Pending |
| The Challenge | Entry, challenge difficulty, payout | Online availability/parity | Pending |
| Bot Battle | Bot-vs-bot state, spectating, exit | Not assumed to be online | Pending |
| Low Gravity | Physics and win state | Online physics parity | Pending |
| Shapeshift | Team of 3, morph state, persistence | Online parity if available | Pending |
| Custom Battle | 8-player setup, human/CPU mix, stage and rules | Online custom-room parity | Pending |

## Sport components

| Sport | Component | Acceptance test status |
|---|---|---|
| Soccer | `SoccerFighter.jsx` | Pending full playthrough and online test |
| Volleyball | `VolleyballGame.jsx` | Pending full playthrough and online test; distinct bump/set/spike pose states implemented in overlay |
| Baseball | `BaseballGame.jsx` | Pending full playthrough and online test |
| Dodgeball | `DodgeballGame.jsx` | Pending full playthrough and online test |
| Banger | `BangerGame.jsx` | Pending full playthrough and online test |

## Additional activities requiring separate audit

- Story mode/campaign entry and progression
- Tournament/bracket setup and match transitions
- Training/practice and controller configuration
- Stage Editor and custom stage save/load
- World/community stages
- Online hub, ranked/unranked matchmaking, rooms, invites, rematches, reconnects
- Online sports hub and all five sport modes
- Challenge/event/reward paths

A future test run must record build/browser/device, entry path, actual actions performed, expected vs observed results, and any defect/fix. The rows above must not be changed to Pass based on a source read alone.

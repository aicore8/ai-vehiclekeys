# Changelog

## [0.3.1](https://github.com/aicore8/ai-vehiclekeys/compare/v0.3.0...v0.3.1) (2026-12-22)


### Documentation

* **rules:** match the note to the current code ([a4f96c9](https://github.com/aicore8/ai-vehiclekeys/commit/a4f96c9f7e925432ffcbcb5395489169714e3d34))

## [0.3.0](https://github.com/aicore8/ai-vehiclekeys/compare/v0.2.1...v0.3.0) (2026-11-28)


### New Features

* job vehicles, bike locks, lock feedback and advanced lockpick ([2fcd084](https://github.com/aicore8/ai-vehiclekeys/commit/2fcd0840a0042f525af2bb9841a8c7400b7c24bc))
* qb-vehiclekeys API with server-checked SetOwner key grants ([8b207fc](https://github.com/aicore8/ai-vehiclekeys/commit/8b207fc5f1a29909ffcea17a125ce6668ec3ded5))


### Bug Fixes

* job keys only for unowned vehicles, lock toggle rate, pick must still be held, bike locks on the qb and export paths ([4b84309](https://github.com/aicore8/ai-vehiclekeys/commit/4b843099b0a89003c7c1175b7395c87e1930e3a0))
* **locales:** lock key is U by default; job keys only for vehicles no player owns ([9915d9f](https://github.com/aicore8/ai-vehiclekeys/commit/9915d9f1a6ad4da1bed25fed008388d3d5cfac86))
* **qb:** take the grant token after the cheap checks, right before the vehicle walk ([4e3d00e](https://github.com/aicore8/ai-vehiclekeys/commit/4e3d00e7a29ce29f514330366a0ee665e6a5700d))
* **qb:** take trusted keys back when their plate turns out owned, limit key walks and copy notices ([b8cdda4](https://github.com/aicore8/ai-vehiclekeys/commit/b8cdda4553bd5468c572f9fc1705042d8253d660))


### Performance

* drop a player's trusted keys from their own set instead of walking every trusted plate; remove() untrusts too ([7399111](https://github.com/aicore8/ai-vehiclekeys/commit/7399111940b48a0b36b8c7b79ea75f61dcf15c9a))


### Documentation

* who writes the bike lock bag and where it is enforced ([7469cd2](https://github.com/aicore8/ai-vehiclekeys/commit/7469cd27d28107d21e56bbd9cdd72e95524ea89b))

## [0.2.1](https://github.com/aicore8/ai-vehiclekeys/compare/v0.2.0...v0.2.1) (2026-11-18)


### Miscellaneous Chores

* rename aifivem to aicore8 (aicore8.com, github.com/aicore8, [@aicore8](https://github.com/aicore8) npm scope) ([daa7cce](https://github.com/aicore8/ai-vehiclekeys/commit/daa7ccebfe124769d36c54c9da36df8ddbfb8e3b))

## [0.2.0](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.5...v0.2.0) (2026-11-02)


### New Features

* **vehiclekeys:** stop players smashing windows to get into locked parked cars ([79efb50](https://github.com/aicore8/ai-vehiclekeys/commit/79efb507c68a3d653f76954c9f2c382bffd081b6))


### Miscellaneous Chores

* **data:** write the no window smashing setting into the panel schema ([6bdb6e6](https://github.com/aicore8/ai-vehiclekeys/commit/6bdb6e66dfafb8d9b29597591e4fb95189f2235b))

## [0.1.5](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.4...v0.1.5) (2026-11-02)


### Documentation

* install from the release zip ([1878e6d](https://github.com/aicore8/ai-vehiclekeys/commit/1878e6d0da96c767155d31b9c69557efe80ed2d0))


### Miscellaneous Chores

* build files are no longer in git, the release zip carries them ([a168c8a](https://github.com/aicore8/ai-vehiclekeys/commit/a168c8a2eacbf635a099538bcf2c658a049b1523))

## [0.1.4](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.3...v0.1.4) (2026-11-02)


### Code Refactoring

* import the shared packages from [@aicore8](https://github.com/aicore8) ([86c1ef9](https://github.com/aicore8/ai-vehiclekeys/commit/86c1ef9317fed0fc30e0d27a4409efdd8a50fe62))

## [0.1.3](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.2...v0.1.3) (2026-11-01)


### Code Refactoring

* feature folders, side entries that only import, panel schema per tab ([57714ef](https://github.com/aicore8/ai-vehiclekeys/commit/57714efa4d43f189702f6423aff550a361561425))

## [0.1.2](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.1...v0.1.2) (2026-10-31)


### Miscellaneous Chores

* rebuild with the current lib ([b25956e](https://github.com/aicore8/ai-vehiclekeys/commit/b25956efa63fe36e06bf396744220171f3b4f7f5))

## [0.1.1](https://github.com/aicore8/ai-vehiclekeys/compare/v0.1.0...v0.1.1) (2026-10-31)


### Miscellaneous Chores

* rebuild with the current lib ([db3fcfa](https://github.com/aicore8/ai-vehiclekeys/commit/db3fcfaace6ebaa10f32491e0323ffbe6baf7c21))
* rebuild with the current lib ([0459bfd](https://github.com/aicore8/ai-vehiclekeys/commit/0459bfd67700e3176a9737e593a117f72399f7f3))
* rebuild with the current lib ([22c6377](https://github.com/aicore8/ai-vehiclekeys/commit/22c63773de295c597e7a052d958d133d9e4aa1ee))
* rebuild with the current lib ([17bbb8f](https://github.com/aicore8/ai-vehiclekeys/commit/17bbb8fb72bf1fd026ccaefbc9b2161b5d813b8b))
* rebuild with the current lib ([b073615](https://github.com/aicore8/ai-vehiclekeys/commit/b0736150787d03a3578e01ebc6b46af18d25f3f7))
* rebuild with the current lib ([f754929](https://github.com/aicore8/ai-vehiclekeys/commit/f754929927debcfd42026c94dbaa080552deb909))

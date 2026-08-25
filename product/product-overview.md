# MusicCrawd

## Description
MusicCrawd lets public venues (gyms, cafes, lounges) run background music that the crowd actually likes. Visitors join a live voting session tied to the venue and like/dislike the current track, while a recommendation engine builds the playlist from streaming catalogs (Spotify/YouTube Music) within the rules the venue owner sets.

## Problems & Solutions

### Problem 1: Music doesn't match the crowd's taste
Visitors vote like/dislike on the track currently playing, and the recommendation engine continuously adjusts the playlist toward the majority's real-time preferences.

### Problem 2: Venue owners have no control over what plays
A client panel lets owners define flexible rules for their instance — allowed genres, BPM/energy ranges, and a track/artist blacklist — so crowd voting always stays within the venue's brand.

### Problem 3: Managing music across multiple locations is hard
A platform admin area lets an operator create and manage a separate instance per location from one place, each with its own rules, link, and stats.

### Problem 4: No visibility into what the audience actually likes
Every like/dislike is captured per instance, giving owners aggregated data on audience music preferences over time instead of guesswork. The engine keeps a rolling 3-month history so recommendations reflect sustained taste, not just a single session's noise.

## Key Features
- Anonymous, geo-gated voting sessions — visitors verify they're within the venue's radius (100m default, configurable) to join; sessions expire after 4 hours
- Like/dislike voting on the currently playing track
- Playlist/recommendation engine that pulls tracks from streaming integrations (Spotify/YouTube Music) and re-ranks based on live votes, weighted against each instance's rolling 3-month voting history
- Client panel for per-instance rules: genres, BPM/energy range, blacklist, geofence radius, voting stats
- Platform admin area to create and manage instances across multiple venues, with billing and global analytics
- Client accounts can own and manage multiple venue instances (e.g. a gym chain)
- Simple, intuitive UI/UX across all areas, with in-app prompts and short descriptions explaining what each feature does

# Data Shape

## Entities

### ClientAccount
The venue owner's account on the platform. Can own and manage one or more venue instances (e.g. a single gym or a whole chain).

### Instance
A specific venue's configured deployment of MusicCrawd (e.g. one gym location). Holds its geolocation point, geofence radius, and shareable link/QR for visitors.

### PlaybackRule
The set of constraints a client defines for an instance's music selection: allowed genres, BPM/energy range, and a blacklist of tracks or artists.

### Session
An anonymous visitor session created after a successful geolocation check against an instance. Expires automatically after 4 hours or when the visitor leaves the radius.

### Track
A song sourced from a connected streaming catalog (Spotify/YouTube Music), including metadata like genre, BPM, and energy used for filtering and recommendations.

### Vote
A like or dislike cast by a session on the track currently playing at an instance. Retained per instance on a rolling 3-month basis so the recommendation engine can weigh sustained preference, not just the current session.

### Playlist
The live, ordered queue of tracks currently playing at an instance, continuously reordered by the recommendation engine based on votes.

## Relationships

- ClientAccount has many Instance
- Instance belongs to ClientAccount
- Instance has one PlaybackRule
- Instance has many Session
- Session belongs to Instance
- Session has many Vote
- Vote belongs to Session
- Vote belongs to Track
- Instance has one Playlist
- Playlist has many Track
- Track has many Vote

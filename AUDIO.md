# Narration in Hotel Orákulum preview

The Slovak interface starts with Slovak narration. The other interfaces start with English narration. Use the speaker menu to choose either recording, change speed or download the selected track. Each interface remembers its own choice on this device. Removing one track preserves the other. For the 1.7.2 to 1.7.4 preview update, the game fetches and verifies replacements for cached packs before offering the update. An old offline copy is retired only after a successful download or explicit removal.

Both tracks use synthetic voices for fictional characters generated with ElevenLabs Eleven v4 on a paid Creator plan. The files are edited, levelled and encoded as MP3. Playback uses the static files on this site without microphone access or calls to ElevenLabs. The previous English recordings used ZipVoice, Kokoro, Pocket TTS and OpenAI Sound. See the previous revision for those credits.

The MIT licence covers program code. No separate permission to redistribute the recordings is granted here.

## Preview playback checks

The direct MP3 for each key and the corresponding slice of the offline pack must contain identical bytes. On playback failure the player tries the other source once. The cache is scoped to the game path and checked against the selected track. A damaged pack can be downloaded again. For a new voice release regenerate direct files together with the indexes, update the service worker and keep the game save identifiers unchanged.

Run these from a clean checkout with Python, FFmpeg and Playwright Chromium.

    python3 _checks/audio.py --decode
    python3 _checks/browser.py
    python3 _checks/playback.py
    python3 _checks/modes.py

The initial preview revision was 60fc9c2e26e6b33c2ceedc9ace96bbb0a3bd8ee3. The 1.7.2 candidate passed decoding, mobile-width Chromium playback, simulated missing files, corrupted cached content, switching, offline playback and preservation of a synthetic save from previews 1.6.6 and 1.7.1. Physical handset and full listening tests are separate from these checks. Production must retain its own URLs, manifest and cache namespace.

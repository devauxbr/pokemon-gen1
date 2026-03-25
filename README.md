# Pokemon Gen 1 - OpenPeon Sound Pack

A [CESP-compatible](https://openpeon.com/spec) sound pack featuring the cries of all **151 original Pokemon** from Generation 1.

Every coding event plays a random Pokemon cry — because your IDE should sound like a Pokedex.

## What's inside

- **151 Pokemon cries** (modern/latest versions) in OGG Vorbis format
- **All 9 CESP categories** populated with every Pokemon for maximum variety
- Total size: ~2.5 MB

### Categories

| Category | Description |
|---|---|
| `session.start` | Session opens |
| `task.acknowledge` | Tool accepted work |
| `task.complete` | Work finished successfully |
| `task.error` | Something failed |
| `input.required` | Waiting for user input |
| `resource.limit` | Rate/token limit hit |
| `user.spam` | Commands sent too fast |
| `session.end` | Session closes |
| `task.progress` | Long task still running |

## Usage

Install with [peon-ping](https://openpeon.com):

```bash
peon-ping install devauxbr/openpeon-pokemon
```

## Regenerating the pack

The build script fetches names from [PokeAPI](https://pokeapi.co) and downloads cries from the [PokeAPI/cries](https://github.com/PokeAPI/cries) repository:

```bash
npx tsx scripts/build_pack.ts
```

This will:
1. Fetch English names for Pokemon 1-151 from PokeAPI
2. Download the latest `.ogg` cry files into `sounds/`
3. Compute SHA-256 hashes for each file
4. Generate `openpeon.json` with all categories populated

## Data sources

- **Pokemon names**: [PokeAPI](https://pokeapi.co/api/v2/pokemon/{id})
- **Pokemon cries**: [PokeAPI/cries](https://github.com/PokeAPI/cries) (latest versions)

## License

CC-BY-NC-4.0

Pokemon is a trademark of Nintendo/Game Freak/The Pokemon Company. This pack is a fan project for non-commercial use.

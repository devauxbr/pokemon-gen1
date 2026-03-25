import { createHash } from "node:crypto";
import { writeFileSync, readFileSync, mkdirSync, existsSync, createWriteStream } from "node:fs";
import { join, dirname } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOUNDS_DIR = join(ROOT, "sounds");
const MANIFEST_PATH = join(ROOT, "openpeon.json");
const TOTAL_POKEMON = 151;

const CATEGORIES = [
  "session.start",
  "task.acknowledge",
  "task.complete",
  "task.error",
  "input.required",
  "resource.limit",
  "user.spam",
  "session.end",
  "task.progress",
];

interface PokemonInfo {
  id: number;
  name: string;
  file: string;
  sha256: string;
}

async function fetchJson(url: string): Promise<any> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return res.json();
}

async function downloadFile(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`);
  const body = res.body;
  if (!body) throw new Error(`No body for ${url}`);
  await pipeline(Readable.fromWeb(body as any), createWriteStream(dest));
}

function computeSha256(filePath: string): string {
  const data = readFileSync(filePath);
  return createHash("sha256").update(data).digest("hex");
}

async function fetchPokemonName(id: number): Promise<string> {
  const data = await fetchJson(`https://pokeapi.co/api/v2/pokemon/${id}`);
  return data.name;
}

async function main() {
  mkdirSync(SOUNDS_DIR, { recursive: true });

  console.log("Fetching Pokemon names and downloading cries...");

  const pokemon: PokemonInfo[] = [];

  // Process in batches of 10 to avoid hammering the API
  for (let batchStart = 1; batchStart <= TOTAL_POKEMON; batchStart += 10) {
    const batchEnd = Math.min(batchStart + 9, TOTAL_POKEMON);
    const batchPromises: Promise<PokemonInfo>[] = [];

    for (let id = batchStart; id <= batchEnd; id++) {
      batchPromises.push(
        (async () => {
          const name = await fetchPokemonName(id);
          const filename = `${name}.ogg`;
          const filePath = join(SOUNDS_DIR, filename);

          if (!existsSync(filePath)) {
            const cryUrl = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${id}.ogg`;
            await downloadFile(cryUrl, filePath);
          }

          const sha256 = computeSha256(filePath);
          console.log(`  #${String(id).padStart(3, "0")} ${name}`);

          return { id, name, file: `sounds/${filename}`, sha256 };
        })()
      );
    }

    const results = await Promise.all(batchPromises);
    pokemon.push(...results);
  }

  // Sort by ID
  pokemon.sort((a, b) => a.id - b.id);

  // Build categories — all 151 in every category
  const categories: Record<string, { sounds: { file: string; label: string; sha256: string }[] }> = {};
  for (const cat of CATEGORIES) {
    categories[cat] = {
      sounds: pokemon.map((p) => ({
        file: p.file,
        label: p.name.charAt(0).toUpperCase() + p.name.slice(1),
        sha256: p.sha256,
      })),
    };
  }

  const manifest = {
    cesp_version: "1.0",
    name: "pokemon-gen1",
    display_name: "Pokemon Gen 1",
    version: "1.0.0",
    description: "Cries of the original 151 Pokemon from Generation 1",
    author: { name: "devauxbr", github: "devauxbr" },
    license: "CC-BY-NC-4.0",
    language: "en",
    categories,
  };

  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\nManifest written to ${MANIFEST_PATH}`);
  console.log(`Total Pokemon: ${pokemon.length}`);
  console.log(`Categories: ${CATEGORIES.length} (each with ${pokemon.length} sounds)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

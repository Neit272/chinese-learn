// Resume download of remaining Baolingo audio files
// Usage: node download_audio.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const audioDir = "/home/tieens/Github/Chinese-Learn/data/baolingo_audio";
const phoneticDir = join(audioDir, "phonetics");
const exampleDir = join(audioDir, "examples");
for (const d of [audioDir, phoneticDir, exampleDir]) {
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
}

const cards = JSON.parse(readFileSync(join(audioDir, "baolingo_extract_all_cards.json"), "utf8"));

const seen = new Set();
const entries = [];
for (const c of cards) {
  for (const [type, key] of [["male", "male"], ["female", "female"], ["example", "exampleAudio"]] as const) {
    const url = type === "example" ? c.exampleAudio : c.phonetic?.audio?.[type];
    if (url && !seen.has(url)) {
      seen.add(url);
      entries.push({ url, fid: c._id, type, word: c.word });
    }
  }
}

const existing = entries.filter(e => existsSync(join(audioDir, e.type === "example" ? "examples" : "phonetics", `${e.fid}_${e.type}.mp3`))).length;
const pending = entries.filter(e => !existsSync(join(audioDir, e.type === "example" ? "examples" : "phonetics", `${e.fid}_${e.type}.mp3`)));
console.log(`Total: ${entries.length}, Done: ${existing}, Pending: ${pending.length}`);

if (pending.length > 0) {
  let ok = existing, fail = 0, start = Date.now();
  for (let i = 0; i < pending.length; i += 20) {
    const batch = pending.slice(i, i + 20);
    const results = await Promise.all(batch.map(async (e) => {
      const subdir = e.type === "example" ? "examples" : "phonetics";
      const path = join(audioDir, subdir, `${e.fid}_${e.type}.mp3`);
      try {
        const resp = await fetch(e.url, { signal: AbortSignal.timeout(10000) });
        if (!resp.ok) return false;
        writeFileSync(path, Buffer.from(await resp.arrayBuffer()));
        return true;
      } catch { return false; }
    }));
    ok += results.filter(Boolean).length;
    fail += results.filter(r => !r).length;
    const el = ((Date.now() - start) / 1000).toFixed(0);
    if ((i / 20) % 5 === 0) console.log(`  ${((i / pending.length) * 100).toFixed(1)}% | ${ok} OK, ${fail} fail | ${el}s`);
  }
  console.log(`\nDone: ${ok} OK, ${fail} failed`);
}

import { readdirSync, readFileSync, existsSync } from "fs";
import { join } from "path";

// Load variables from .env if present
if (existsSync(".env")) {
  const envContent = readFileSync(".env", "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...vals] = trimmed.split("=");
    if (key && vals.length > 0) {
      const val = vals.join("=").trim().replace(/^["']|["']$/g, "");
      if (!process.env[key.trim()]) process.env[key.trim()] = val;
    }
  }
}

function getProjectUrl() {
  if (process.env.SUPABASE_URL) return process.env.SUPABASE_URL;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) return process.env.NEXT_PUBLIC_SUPABASE_URL;
  const dbUrl = process.env.DATABASE_URL || "";
  const match = dbUrl.match(/postgres\.([a-z0-9]+):/i);
  if (match) return `https://${match[1]}.supabase.co`;
  return null;
}

const SUPABASE_PROJECT_URL = getProjectUrl();
const BUCKET_NAME = process.env.SUPABASE_BUCKET || "Audio";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.argv[2];

if (!SUPABASE_PROJECT_URL) {
  console.error("Không tìm thấy Supabase URL trong DATABASE_URL hoặc SUPABASE_URL của file .env");
  process.exit(1);
}

if (!SERVICE_KEY) {
  console.error("Vui lòng cung cấp Supabase Service Role Key:");
  console.error("Cách 1: node scripts/upload_to_supabase.mjs <YOUR_SERVICE_ROLE_KEY>");
  console.error("Cách 2: Thêm SUPABASE_SERVICE_ROLE_KEY=ey... vào file .env rồi chạy node scripts/upload_to_supabase.mjs");
  process.exit(1);
}

const CONCURRENCY = 40;
const BASE_DIR = join(process.cwd(), "data", "baolingo_audio");

async function uploadFile(folder, filename) {
  const filePath = join(BASE_DIR, folder, filename);
  const fileBuffer = readFileSync(filePath);
  const storagePath = `${folder}/${filename}`;
  const url = `${SUPABASE_PROJECT_URL}/storage/v1/object/${BUCKET_NAME}/${storagePath}`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SERVICE_KEY}`,
          "Content-Type": "audio/mpeg",
          "x-upsert": "true",
        },
        body: fileBuffer,
      });

      if (res.ok || res.status === 409) {
        return true;
      }

      if (attempt === 3) {
        const text = await res.text();
        console.error(`\n[Lỗi ${res.status}] ${storagePath}: ${text}`);
        return false;
      }
    } catch (err) {
      if (attempt === 3) {
        console.error(`\n[Network error] ${storagePath}: ${err.message}`);
        return false;
      }
    }
    await new Promise((r) => setTimeout(r, 500 * attempt));
  }
  return false;
}

async function main() {
  console.log(`Bắt đầu upload audio lên Supabase Storage:`);
  console.log(`- Project URL: ${SUPABASE_PROJECT_URL}`);
  console.log(`- Bucket: ${BUCKET_NAME}`);
  console.log(`- Luồng song song: ${CONCURRENCY}\n`);

  const tasks = [];

  const phoneticsDir = join(BASE_DIR, "phonetics");
  try {
    const pFiles = readdirSync(phoneticsDir);
    for (const f of pFiles) {
      if (f.endsWith(".mp3")) tasks.push({ folder: "phonetics", file: f });
    }
  } catch (e) {
    console.warn("Không đọc được thư mục phonetics:", e.message);
  }

  const examplesDir = join(BASE_DIR, "examples");
  try {
    const eFiles = readdirSync(examplesDir);
    for (const f of eFiles) {
      if (f.endsWith(".mp3")) tasks.push({ folder: "examples", file: f });
    }
  } catch (e) {
    console.warn("Không đọc được thư mục examples:", e.message);
  }

  const total = tasks.length;
  console.log(`Tìm thấy tổng cộng ${total} tệp MP3 cần upload.\n`);

  let completed = 0;
  let successCount = 0;
  let failCount = 0;
  let currentIndex = 0;

  const startTime = Date.now();

  async function worker() {
    while (currentIndex < total) {
      const idx = currentIndex++;
      const task = tasks[idx];
      const ok = await uploadFile(task.folder, task.file);
      completed++;
      if (ok) successCount++;
      else failCount++;

      if (completed % 100 === 0 || completed === total) {
        const pct = ((completed / total) * 100).toFixed(1);
        const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
        const rate = (completed / (elapsedSec || 1)).toFixed(1);
        process.stdout.write(
          `\rTiến độ: ${completed}/${total} (${pct}%) - Tốc độ: ${rate} file/s - Lỗi: ${failCount} - Đã chạy: ${elapsedSec}s`
        );
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);

  const totalSec = Math.floor((Date.now() - startTime) / 1000);
  console.log(`\n\nHoàn thành!`);
  console.log(`- Thành công: ${successCount}`);
  console.log(`- Thất bại: ${failCount}`);
  console.log(`- Tổng thời gian: ${totalSec}s`);
}

main().catch(console.error);

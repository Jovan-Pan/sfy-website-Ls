import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "src", "data");

export type DataType = "menu" | "branches" | "settings" | "translations" | "gallery";

function getFilePath(type: DataType): string {
  return path.join(DATA_DIR, `${type}.json`);
}

export function readData<T = unknown>(type: DataType): T {
  const filePath = getFilePath(type);
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`Failed to read ${type}.json`);
  }
}

export function writeData<T = unknown>(type: DataType, data: T): void {
  const filePath = getFilePath(type);
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

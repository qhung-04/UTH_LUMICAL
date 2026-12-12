import fs from "node:fs";
import path from "node:path";

const SOURCE = "https://provinces.open-api.vn/api/v2";
const OUTPUT = path.join("src", "data", "vietnam-addresses.json");

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("Không tải được " + url + " (" + response.status + ")");
  return response.json();
}

const provinces = await fetchJson(SOURCE + "/p/");
const result = [];
for (const province of provinces) {
  const detail = await fetchJson(SOURCE + "/p/" + province.code + "?depth=2");
  result.push({
    code: province.code,
    name: province.name,
    wards: (detail.wards ?? []).map((ward) => ({ code: ward.code, name: ward.name })),
  });
  console.log(province.name + ": " + (detail.wards ?? []).length + " phường/xã");
}

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, JSON.stringify({ updatedAt: new Date().toISOString().slice(0, 10), provinces: result }));
const totalWards = result.reduce((sum, province) => sum + province.wards.length, 0);
console.log("Đã lưu " + result.length + " tỉnh/thành, " + totalWards + " phường/xã vào " + OUTPUT);

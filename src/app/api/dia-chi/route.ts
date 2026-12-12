import { NextResponse } from "next/server";
import addresses from "@/data/vietnam-addresses.json";

type Province = { code: number; name: string; wards: { code: number; name: string }[] };

const PROVINCES = (addresses as { provinces: Province[] }).provinces;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const provinceCode = Number(url.searchParams.get("province"));

  if (provinceCode) {
    const province = PROVINCES.find((item) => item.code === provinceCode);
    if (!province) return NextResponse.json({ success: false, message: "Không tìm thấy tỉnh/thành" }, { status: 404 });
    return NextResponse.json(
      { success: true, data: { code: province.code, name: province.name, wards: province.wards } },
      { headers: { "Cache-Control": "public, max-age=86400" } },
    );
  }

  return NextResponse.json(
    { success: true, data: PROVINCES.map((province) => ({ code: province.code, name: province.name })) },
    { headers: { "Cache-Control": "public, max-age=86400" } },
  );
}

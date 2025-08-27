export function polishIndonesianText(raw: string): string {
  if (!raw) return "";

  let s = raw.trim();

  // 1) Normalisasi spasi & baris
  s = s.replace(/[ \t]+\n/g, "\n")                 // spasi di akhir baris
       .replace(/\n{3,}/g, "\n\n")                 // maksimal 1 baris kosong
       .replace(/[ ]{2,}/g, " ");                  // spasi ganda dalam kalimat

  // 2) Kapitalisasi TB konsisten
  s = s.replace(/\btb\b/gi, "TB");

  // 3) Pastikan titik di akhir kalimat (kecuali sudah ada . ! ? atau : diakhiri daftar)
  s = s.replace(/([^\.\!\?\:\n])\n/g, "$1.\n");

  // 4) Ubah " - " atau "•" menjadi bullet markdown
  s = s.replace(/\n\s*[-•]\s+/g, "\n- ");

  // 5) Ubah daftar bernomor "1. 2. 3." menjadi ordered list markdown
  s = s.replace(/\n\s*(\d+)\.\s+/g, "\n1. ");

  // 6) Promosikan subbagian berbentuk **Judul:** menjadi ### Judul
  s = s.replace(/\*\*(.+?)\:\*\*/g, "### $1")
       .replace(/\*\*(Untuk [^\*]+?)\:\*\*/g, "### $1");

  // 7) Rapi tanda baca umum
  s = s.replace(/ ,/g, ", ")
       .replace(/ \./g, ". ")
       .replace(/\s+\)/g, ")")
       .replace(/\(\s+/g, "(")
       .replace(/:\s*,/g, ": ")
       .replace(/\.{3,}/g, "…");

  // 8) Potong kalimat terlalu panjang (opsional ringan)
  s = s.split("\n").map(line => {
    if (!line || line.startsWith("-") || line.startsWith("###")) return line;
    const parts = line.split(/(?<=\.)\s+/); // pecah berdasar titik
    return parts.map(p => {
      const words = p.trim().split(/\s+/);
      if (words.length > 28) {
        // sisipkan titik sebelum 24 kata untuk keterbacaan
        return words.slice(0, 24).join(" ") + ". " + words.slice(24).join(" ");
      }
      return p;
    }).join(" ");
  }).join("\n");

  return s.trim();
}
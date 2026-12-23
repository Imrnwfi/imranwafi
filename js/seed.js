// Data permulaan. Dipakai dalam mod cubaan dan sebagai sandaran jika database tidak dapat dicapai.
window.IW_SEED = {
  settings: {
    headline: "Kod dan link app yang saya guna dalam video",
    youtube: "https://www.youtube.com/@imranwafi", tiktok: "https://www.tiktok.com/@imrnwfi", telegram: "", whatsapp: "",
    disclosure: "Sesetengah link di sini ialah link referral. Saya mungkin dapat komisen bila anda mendaftar, tanpa kos tambahan kepada anda. Ganjaran dan syarat ditentukan oleh setiap app. Ini bukan nasihat kewangan."
  },
  apps: [
    { id: "contoh-simpanan", published: true, featured: true, name: "Contoh app simpanan", category: "Simpanan", color: "#FFC93C",
      reward: "Tulis ganjaran utama di sini", code: "KODANDA1", link: "https://example.com/", cta: "Buka app",
      terms: ["Syarat pertama, contohnya deposit minimum", "Syarat kedua, contohnya tempoh pegangan"],
      steps: ["Muat turun app melalui link di halaman ini", "Masukkan kod semasa mendaftar", "Penuhi syarat dan tunggu ganjaran masuk"],
      youtube: "", tiktok: "", expires: "", icon: "" },
    { id: "contoh-pelaburan", published: true, featured: false, name: "Contoh app pelaburan", category: "Pelaburan", color: "#FF6F62",
      reward: "Ganjaran pengguna baharu", code: "KODANDA2", link: "https://example.com/", cta: "Daftar",
      terms: ["Letak satu hingga tiga syarat penting"], steps: [], youtube: "", tiktok: "", expires: "", icon: "" },
    { id: "contoh-edit-video", published: true, featured: false, name: "Contoh app edit video", category: "Kreatif", color: "#12B886",
      reward: "App tanpa kod, link sahaja", code: "", link: "https://example.com/", cta: "Buka app",
      terms: ["Kosongkan ruang kod jika app hanya guna link"], steps: [], youtube: "", tiktok: "", expires: "", icon: "" }
  ]
};

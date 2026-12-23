# ImranWafi

Laman kod dan link app untuk penonton YouTube dan TikTok Imran Wafi.

- **Laman:** https://imrnwfi.github.io/imranwafi/
- **Admin:** https://imrnwfi.github.io/imranwafi/admin.html

Di admin anda boleh tambah, edit, susun, sembunyi dan buang app, serta lihat statistik klik mengikut hari, app, butang, kedudukan, sumber, peranti dan negara.

## Mod cubaan

Selagi `js/config.js` kosong, perubahan dan statistik hanya disimpan dalam pelayar yang anda guna. Sambungkan Supabase supaya semua pengunjung nampak perubahan anda.

## Sambung Supabase (sekali sahaja)

1. Cipta projek percuma di https://supabase.com, pilih region Singapore.
2. **Authentication > Users > Add user**: masukkan e-mel dan kata laluan anda, tandakan *Auto Confirm User*.
3. **Authentication > Sign In / Providers**: matikan *Allow new users to sign up*.
4. **SQL Editor**: tampal seluruh isi `supabase.sql` dan tekan *Run*.
5. **Project Settings > API Keys**: salin URL projek dan kunci *publishable*, kemudian isi dalam `js/config.js`.

Jangan sekali-kali letak kunci *secret* atau *service_role* dalam repo ini.

## Link untuk video

Tambah `?dari=yt` untuk YouTube dan `?dari=tt` untuk TikTok. Untuk terus ke satu app, tambah `#id-app`, contohnya `/?dari=yt#contoh-simpanan`.

## Terbitkan

**Settings > Pages > Deploy from a branch > main > / (root)**.

Fon Gabarito dilesenkan di bawah SIL Open Font License (`fonts/LICENSE.txt`).

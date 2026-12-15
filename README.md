<img src="./atelier-icon.jpeg" alt="Ikon Atelier" width="144">

# Atelier — Virtual Try-On Studio

Atelier adalah studio simulasi busana berbasis web. Susun foto wajah dan referensi pakaian untuk menghasilkan satu tampilan lookbook vertikal dengan latar putih dan pencahayaan studio.

## Fitur utama

- **Enam jenis referensi.** Tambahkan foto wajah, atasan, outer, celana atau rok, sepatu, dan aksesori kepala.
- **Detail visual.** Alur generasi diarahkan untuk mempertahankan kemiripan wajah, karakter rambut alami, skala motif kain, dan siluet busana. Hasil dapat berbeda menurut foto dan model yang digunakan.
- **Format lookbook.** Pratinjau vertikal menampilkan pose berdiri dengan latar putih polos.
- **Studio responsif.** Gunakan tampilan berdampingan di desktop atau alur bertahap di ponsel.
- **Pratinjau dan unduh.** Lihat foto referensi di browser sebelum memprosesnya, lalu unduh hasil dari studio.

## Pemrosesan foto

Pratinjau referensi dibuat di browser. Saat proses generasi dijalankan, alur yang digunakan dapat mengirim foto ke layanan AI eksternal. Penggunaan dan penyimpanan foto oleh layanan tersebut mengikuti ketentuan penyedianya.
## Pencarian referensi Cosmos

Status pengujian: pencarian berhasil dari lingkungan lokal. Cosmos mengembalikan HTTP 403 saat dipanggil dari Worker Cloudflare, sehingga fitur ini belum siap dipublikasikan di GitHub Pages.

Klik **Cari di Cosmos**, pilih Wajah, Baju, Outer, Celana / Rok, atau Sepatu, lalu masukkan kata kunci. Buka **Sumber** untuk melihat gambar di Cosmos. Setelah memastikan punya izin penggunaan, pilih **Pakai** untuk mengisi slot kategori di Atelier.

GitHub Pages menyajikan halaman Atelier. Worker di `cosmos-worker/` meneruskan kata kunci dan kategori ke API internal Cosmos yang juga dipakai oleh [cosmos-mcp](https://github.com/mrmos/cosmos-mcp). Worker membatasi permintaan, tidak memakai kredensial akun, dan tidak menerima foto unggahan. Jika API internal berubah, pencarian bisa terganggu.

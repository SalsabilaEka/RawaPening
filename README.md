<h1>Sistem Monitoring Eceng Gondok di Rawa Pening</h1>

<h3>Deskripsi</h3>
<p>
Sistem Monitoring Eceng Gondok di Danau Rawa Pening merupakan aplikasi WebGIS yang dikembangkan menggunakan Google Earth Engine Apps untuk mendukung pemantauan spasial dan temporal tutupan eceng gondok di Danau Rawa Pening. Aplikasi ini menyajikan informasi sebaran, perubahan luasan, kepadatan, dan hubungan spasial eceng gondok dengan Keramba Jaring Apung (KJA) secara interaktif.
</p>
<p>
Data yang digunakan berasal dari citra satelit Sentinel-2 periode Desember 2024 hingga Maret 2026 yang diolah menggunakan metode klasifikasi Random Forest. Hasil pengolahan kemudian disajikan dalam bentuk peta, grafik, tabel, dan statistik sehingga dapat digunakan sebagai dasar pemantauan, evaluasi, serta pengambilan keputusan dalam pengelolaan Danau Rawa Pening.
</p>

<h3>Tujuan</h3>
<p>Aplikasi ini dikembangkan untuk:</p>
<ol>
  <li>Menyediakan informasi sebaran tutupan eceng gondok di Danau Rawa Pening secara spasial dan temporal.</li>
  <li>Menganalisis perubahan luasan eceng gondok berdasarkan zona operasional BBWS Pemali Juana.</li>
  <li>Mengidentifikasi wilayah dengan kepadatan eceng gondok yang tinggi sebagai prioritas penanganan.</li>
  <li>Menganalisis kedekatan eceng gondok dengan Keramba Jaring Apung (KJA) sebagai salah satu faktor yang berpotensi memengaruhi pertumbuhan eceng gondok.</li>
  <li>Menyediakan media visualisasi yang mudah diakses oleh pengelola dan pemangku kepentingan dalam mendukung pengelolaan Danau Rawa Pening.</li>
</ol>

<h3>Periode Pengamatan</h3>
<p>Analisis dilakukan pada enam periode pengamatan menggunakan komposit citra Sentinel-2:</p>
<ol>
  <li>Desember 2024 = November 2024 - Januari 2025</li>
  <li>Maret 2025 = Februari - April 2025</li>
  <li>Juni 2025 = Mei - Juli 2025</li>
  <li>September 2025 = Agustus - Oktober 2025</li>
  <li>Desember 2025 = November 2025 - Januari 2026</li>
  <li>Maret 2026 = Februari - April 2026</li>
</ol>

<h3>Sumber Data</h3>
<ol>
  <li>Citra Sentinel-2 dari Earth Engine Data Catalog</li>
  <li>Foto udara wilayah Rawa Pening dari BBWS Pemali Juana</li>
  <li>Peta tutupan lahan wilayah Rawa Pening dari BBWS Pemali Juana</li>
  <li>Shapefile batas sempadan danau dan KJA dari BBWS Pemali Juana</li>
  <li>Shapefile zona operasional BBWS Pemali Juana</li>
  <li>Data pengerukan eceng gondok dari BBWS Pemali Juana</li>
  <li>Data rata-rata curah hujan dari BMKG Kab. Semarang</li>
</ol>

<h3>Metode</h3>
<ol>
  <li>Tahapan pra-pengolahan citra meliputi filtering citra Sentinel-2 berdasarkan waktu dan area penelitian, masking cloud menggunakan Scene Classification Layer (SCL), penyusunan komposit median untuk setiap periode pengamatan, serta perhitungan indeks WAVI (Water Adjusted Vegetation Index)</li>
  <li>Interpretasi visual tutupan lahan di Danau Rawa Pening pada citra Sentinel 2 menggunakan komposit true color serta komposit kombinasi NIR dan SWIR</li>
  <li>Klasifikasi tutupan lahan menggunakan algoritma Random Forest dengan enam kelas tutupan lahan (tubuh air, eceng gondok, rumput dan herba, tanaman semusim lahan basah (sawah), semak dan belukar, serta bangunan permukiman dan lainnya)</li>
  <li>Uji akurasi hasil klasifikasi menggunakan confusion matrix dengan memanfaatkan data foto udara, peta, dan survei lapangan di Danau Rawa Pening</li>
  <li>Ekstraksi data spasial sebaran eceng gondok dari hasil klasifikasi tutupan lahan</li>
  <li>Analisis dinamika eceng gondok, meliputi analisis perubahan luasan setiap periode, perubahan luasan menggunakan zona operasional BBWS, kepadatan, dan kedekatan eceng gondok dengan KJA</li>
  <li>Visualisasi hasil perubahan tutupan eceng gondok pada Earth Engine Apps</li>
</ol>

<h3>Fitur Aplikasi</h3>
<ol>
  <li>Visualisasi eceng gondok : Terdiri dari 5 layer (klasifikasi tutupan lahan, sebaran eceng gondok, perubahan luasan berdasarkan zona operasional BBWS, kepadatan eceng gondok, dan kedekatan eceng gondok dengan KJA)</li>
  <li>Perbandingan dua periode : Fitur split map digunakan untuk membandingkan kondisi eceng gondok antara dua periode secara berdampingan</li>
  <li>Statistik luasan : Menyajikan luas tutupan eceng gondok yang dinamis sesuai dengan periode pengamatan yang ditampilkan</li>
  <li>Grafik perubahan luasan : Menampilkan tren perubahan luasan eceng gondok dari waktu ke waktu</li>
  <li>Survei lapangan : Menampilkan dokumentasi lapangan yang dapat digunakan sebagai referensi kondisi aktual di lokasi</li>
</ol>

<h3>Cara Penggunaan</h3>
<p>Berikut buku panduan yang dapat diakses <a href="https://drive.google.com/drive/folders/1Z5b83B5qEv7qJgGezmm400xou6FE265v?usp=drive_link">Manual Book</a></p>
<ol>
  <li>Akses aplikasi menggunakan tautan sebagai berikut <a href="https://proyek-akhir-483313.projects.earthengine.app/view/rawapening">GEE Apps Rawa Pening</a></li>
  <li>Pilih layer peta yang ingin ditampilkan sesuai dengan kebutuhan analisis</li>
  <li>Tentukan periode pengamatan pada menu <i>Periode 1</i> dan <i>Periode 2</i> untuk membandingkan kondisi eceng gondok antarperiode</li>
  <li>Amati hasil analisis yang disajikan dalam bentuk peta, statistik, dan grafik</li>
  <li>Gunakan legenda untuk membantu interpretasi hasil</li>
</ol>

<h3>Tampilan GEE Apps</h3>
<ol>
    <li>Layer Klasifikasi Tutupan Lahan</li> <img src = "Layer Klasifikasi Tutupan Lahan 1.png" width = "600">
    <li>Layer Sebaran Eceng Gondok</li> <img src = "Layer Sebaran Eceng Gondok.png" width = "600">
    <li>Layer Perubahan per Zona BBWS</li> <img src = "Layer Perubahan Luas - Zona BBWS 1.png" width = "600">
    <li>Layer Kepadatan Eceng Gondok</li> <img src = "Layer Kepadatan Berbasis Grid.png" width = "600">
    <li>Layer Kedekatan Eceng Gondok dengan KJA</li> <img src = "Layer Kedekatan Eceng Gondok - KJA.png" width = "600">
    <li>Layer Hasil Survei Lapangan</li> <img src = "Layer Hasil Survei Lapangan 1.png" width = "600">
</ol>

<h3>Pengembang</h3>
<p>Dikembangkan oleh Salsabila Eka Fadila di bawah bimbingan Dr. Ari Cahyono, S.Si., M.Sc.</p>
<p>Sistem Monitoring Eceng Gondok di Danau Rawa Pening dikembangkan sebagai bagian dari penelitian tugas akhir Program Studi Sarjana Terapan Sistem Informasi Geografis, Universitas Gadjah Mada</p>

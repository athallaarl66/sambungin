# Referensi desain & layout — Sambung

Riset ini dikumpulkan Desember 2026 dari Awwwards (Site of the Day / Honorable Mention /
Nominee 2025–2026), Godly, Siteinspire, Peekpaper, dan site study ProUI, lalu situs live-nya
dibuka langsung untuk memeriksa isi dan struktur halamannya.

Tujuannya bukan meniru satu situs, melainkan mengambil **mekanik layout** yang membuat situs
terasa spesifik dan mahal, lalu menerapkannya ke identitas *Systems Editorial* Sambung.

## 1. Referensi utama

| Situs | Status / sumber | Kemiripan bisnis | Yang bisa dipungut |
| --- | --- | --- | --- |
| [Vooban](https://vooban.com/en) | Awwwards SOTD 24 Jul 2025 (Locomotive) | Konsultan data, AI, software development | Hero statement besar dengan italic emphasis; ticker kata berulang; studi kasus; logo klien; angka tim |
| [Magram](https://www.magram.fr/) | Awwwards HM 7 Agu 2025 (Agence Norry) | Software custom untuk operasional PME | Hero copy-led ("Excel calcule. Magram construit."); animasi huruf; krem/navy; mock layar admin; proses bernomor; footer logo raksasa |
| [Test Driven Solutions](https://www.testdrivensolutions.co.uk/) | Awwwards Nominee 18 Des 2026 | Tech delivery partner / embedded engineering | Editorial consulting: eyebrow uppercase, pilar layanan bernarasi, studi kasus panjang, "Five Cities, One Team" |
| [Focus Industries](https://www.focusindustries.tech/) | Awwwards Nominee 23 Nov 2026 (referensi user) | Autonomous systems / hardware | Spec-sheet typography: kode model, satuan, tabel hairline, label letterspaced; sticky product rail; inset grey page di dalam margin hitam; roll links |
| [Telemyr](https://telemyr.com/) | Awwwards HM 17 Nov 2026 (referensi user) | AI + ops studio, bantu brand scale | Interactive data-flow visualization; layanan bernomor 01–04; blog scroll/mouse-aware; editorial panjang + kutipan klien berpasangan gambar |
| [Mygom.tech](https://mygom.tech/) | Awwwards HM 27 Okt 2025 | Software development agency (AI/fintech/SaaS) | Interactive hero card; About split dengan timeline; case study gallery; contact form berkarakter |
| [One AM](https://oneam.it/it/) | Awwwards HM 15 Mei 2025 | Software house: CRM, ERP, app, web | Dashboard UI sebagai artefak hero; KPI di dalam mock produk; panel produk berlapis/tab; mega-menu |
| [The Content Architecture](https://www.contentarchitecture.dev/) | Awwwards SOTD 15 Des 2026 | Produk dev kit / arsitektur konten | Section "IDE" interaktif; breakdown hari 01–05; pricing + FAQ editorial; page transition |
| [NEUV](https://neuv.fr/) | Referensi user (studio site) | Art direction studio | Mark jadi tinta WebGL saat scroll; living grid 12 kolom; loop hitam → krem; Archivo 900 + Instrument Serif + JetBrains Mono |
| [aino.agency](https://aino.agency/) | Awwwards SOTD 20 Mei 2026 | Design & technology agency | Indeks karya bernomor (A001, A002…) sebagai list tipografis, bukan grid kartu; ASCII/2D physics; 30kb JS |
| [Locomotive](https://locomotive.ca/en) | Studio paling banyak SOTD di Awwwards | Creative/tech studio | "Logo is the hero": satu mark raksasa + nama + 3 tag layanan di layar pertama |
| [Grids — Obys](https://grids03.obys.agency/) | Awwwards SOTD 2 Nov 2026 | Eksperimen grid | Grid sebagai konten/eksplorasi komposisi, bukan cuma alat |
| [Palantir](https://www.palantir.com/) | Referensi user | Enterprise data/AI & integrasi sistem | Tone gelap, padat, serius; diagram sistem & modul produk; anti-startup-fluff |

## 2. Pola yang membuat situs terasa "out of the box"

1. **Hero copy-led, bukan komponen-led.** Satu kalimat statement dengan ketegangan tipografi
   (Magram, Vooban, Focus), bukan pill eyebrow + H1 gradien + dua tombol + blob 3D.
2. **Visual adalah artefak bisnisnya.** Focus memakai spec-sheet & satuan; Telemyr memakai
   data-flow interaktif; Content Architecture memakai IDE; One AM memakai dashboard asli.
   Untuk Sambung: peta sambungan/skema, tabel spesifikasi, kontrak data, dan tampilan proyek.
3. **Satu sistem visual dominan + pacing editorial.** Dua–tiga warna, grid kuat dengan
   pemisah bab bernomor (01–04), pergantian latar gelap ↔ kertas sebagai pergantian bab.
4. **Label teknis sebagai dekorasi.** Hairline rules, tick marks, label uppercase
   letterspaced, nomor proyek — terasa mahal karena disiplin, bukan karena banyak efek.
5. **Gerak punya arti.** Sinyal yang berjalan di diagram, hover roll, transisi halaman —
   bukan animasi tersebar di semua section.
6. **Copy yang punya suara & posisi.** Spesifik, manusiawi, berani tidak menjual berlebihan;
   hindari "seamless / end-to-end / solusi terdepan".

## 3. Tiga konsep layout untuk Sambung

| Konsep | Backbone halaman | Referensi campuran | Catatan |
| --- | --- | --- | --- |
| A. Wiring Diagram / Schematic | Rail kiri sticky, konten di grid 12 kolom + garis/node sambungan; hero = simbol + statement + peta sinyal; layanan = node dalam satu jalur, bukan 3 kartu; showcase = spec sheet proyek | Focus Industries + Locomotive + Telemyr | Paling nyambung dengan "Systems Editorial" dan tagline "menyambungkan" |
| B. Ledger / Editorial Dossier | Bab bernomor di atas kertas krem yang keluar dari scene gelap; hero statement dengan italic serif; marginal note mono; showcase sebagai indeks proyek bernomor; footer wordmark besar | Magram + Vooban + TDS + aino | Paling kuat untuk audiens bisnis; risiko teknis rendah |
| C. Control Room / Workbench | Peta sistem yang bisa di-toggle; layanan sebagai panel kerja; proses sebagai run log; CTA sebagai konsol | One AM + Telemyr + The Content Architecture | Paling interaktif; effort paling besar |

**Arah yang diimplementasikan:** A sebagai tulang punggung layout, B untuk pacing, copy, dan
bab gelap ↔ kertas, C hanya untuk panel panduan kebutuhan. Satu signature interaction: sinyal
Tiffany yang mengalir di peta sambungan hero; sisanya disiplin tipografi, hairline, dan ruang.

## 4. Checklist anti-AI-slop

- **Tolak:** hero center + pill eyebrow + H1 gradien ungu/indigo + glow, tiga kartu ikon
  generik, bento grid, logo klien/testimoni/metrik karangan.
- **Wajib:** grid asimetris dengan ruang kosong sengaja; satu font display yang membawa pesan;
  Tiffany `#81D8D0` tetap aksen tipis; pergantian gelap ↔ kertas sebagai bab.
- **Wajib:** setiap section punya artefak (diagram, tabel spec, kode/skema, screenshot nyata),
  bukan kartu berisi ikon garis.
- **Copy Indonesia yang spesifik dan manusiawi**; hindari "solusi digital inovatif/terdepan/
  terpercaya/seamless/end-to-end".
- **Motion semantik** dan `prefers-reduced-motion` tetap dihormati.

## 5. Yang dipakai di implementasi ini

- **Header polos + hamburger menu (ala ARG):** header fixed transparan hanya berisi simbol +
  wordmark Sambung di kiri dan ikon hamburger garis dua di kanan; saat scroll turun barunya
  memberi latar blur + hairline. Menu hamburger membuka overlay layar penuh berisi tautan
  besar bernomor (`01 Showcase` …), switch ID/EN, dan email kontak; tutup lewat Esc/klik
  tautan, scroll dikunci dan Lenis dijeda selama menu terbuka.
- **Hero terpusat di atas MicroSlats interaktif:** hanya judul EB Garamond di tengah
  (kata terakhir Old Standard TT italic), **tanpa deskripsi/CTA/kicker/logo**; latar memakai
  `MicroSlats` (React Bits/ogl) dengan konfigurasi yang sama seperti deployment sebelumnya
  (`preset="tide"`, `#43b0a8`/`#9be7e0`, slat 9×28, cursorStrength 0.8) sehingga bereaksi
  terhadap kursor/klik; `intro={false}`. Penanda "Gulir ke bawah" halus di kanan bawah, lalu
  ticker layanan bergaya marquee (roman/italic, pause saat hover).
- **Showcase sebagai spread editorial bertumpuk:** tiap proyek bergantian sisi antara plate
  gambar besar (`FIG. 0N — judul`) dan panel spesifikasi (tahun, nomor, caption, stack, CTA),
  jarak vertikal lega + reveal saat masuk viewport. Tanpa carousel autoplay/DepthCarousel.
- **Layanan sebagai bab kertas** (`#E8E7DD` / `#191F20`) dengan intro sticky di kiri,
  counter aktif `01 / 03`, dan daftar layanan sangat tinggi (tiap baris ±58vh) yang sorot
  baris aktifnya mengikuti scroll — pola sticky+panjang ala ARG Software.
- **Panduan sebagai editorial route sheet (statis, tanpa radio):** header dua kolom (judul
  kiri, helper copy kanan), lalu satu lembar bergaris dengan header kolom monospace
  (`Kondisi tim` / `Pendekatan awal`) dan tiga baris penuh: nomor `01–03` aksen, kondisi
  dalam EB Garamond, panah penghubung tipis, blok pendekatan (label layanan bertitik Tiffany
  + deskripsi), dan tombol outline `Diskusikan via WhatsApp` dengan pesan terisi otomatis
  sesuai baris. Catatan disclaimer di footer lembar. **Tidak ada radio button/state
  interaktif**; semua informasi terlihat sekaligus sehingga tidak ada beban memilih dulu.
  Di bawah 58rem header disembunyikan dan tiap baris menumpuk dengan tombol WA full-width.
  Satu-satunya kanal kontak di section ini adalah WhatsApp (tanpa email).
- **FAQ bernomor** dengan hairlines.
- **Footer sebagai closing sheet:** blok kontak 2 kolom yang proporsional, baris navigasi
  footer dengan hairlines (`01 Showcase` … `04 FAQ` + "Kembali ke atas"), wordmark EB
  Garamond selebar kontainer (`clamp(3.35rem, 25.7vw, 23.4rem)`) dengan titik Tiffany kecil
  (`0.34em`) dan descender tidak terpotong, lalu rail identitas + copyright.
- Halaman detail proyek diperlakukan seperti lembar dossier.
- **Heavy scroll:** Lenis smooth scroll (`anchors: true`), IntersectionObserver reveal
  (`data-reveal` → fade/translate), ticker marquee, dan sticky services. Dinonaktifkan di
  CMS preview iframe dan pada `prefers-reduced-motion`.
- Aset brand tetap memakai `web-assets/sambung-symbol-dark.png` tanpa diwarnai ulang
  (kini hanya di header/footer, bukan di latar hero).

## 6. Referensi hero alternatif yang lebih unik

Riset lanjutan setelah hero split copy + panel diagram diganti. Fokusnya: hero yang berdiri
di atas kekuatan tipografi dan komposisi, bukan animasi atau panel kanan.

| Situs | Status / sumber | Ide layout yang bisa dipungut |
| --- | --- | --- |
| [Paper Tiger](https://www.papertiger.com/) | Awwwards SOTD 17 Jan 2026 | Satu typeface besar memenuhi layar; headline memecah di sekitar gambar/poster; italic serif hanya untuk satu kata; satu warna flat per halaman |
| [Accept & Proceed](https://www.acceptandproceed.com/) | Studio design & systems, refero.design | "Editorial broadsheet": kanvas kertas hangat, satu sans-serif banyak ukuran, hierarki dari skala bukan bold, hairline sebagai pemisah, hero berani dengan tipografi overlay |
| [Office of Open Systems](https://www.open-systems.co/) | HeroGrids, captured Okt 2026 | Kanvas nyaris kosong; satu baris tengah berisi logo, label monospace, dan strip thumbnail proyek; tautan `index.md` + versi situs sebagai detail teknis |
| [Brandwork](https://herogrids.com/heroes/brandwork) | HeroGrids | Hero hitam editorial: judul roman + italic serif, diapit kredensial uppercase kecil dan tanda edisi (`/2026 Edition`) |
| [Bureau Cool](https://herogrids.com/heroes/bureau-cool) | landing.love / HeroGrids | Poster monokrom: huruf monospace kapital tebal di bawah wordmark serif halus; label data kecil; daftar judul dengan marker yang melangkah |
| [Goodside](https://herogrids.com/heroes/goodside) | HeroGrids | Wordmark kolosal selebar viewport, baris tagline serif, lalu filmstrip foto proyek di tepi bawah |
| [ARTWORLD](https://herogrids.com/heroes/artworld) | HeroGrids | Nama-nama bertumpuk dalam roman/italic serif bergantian, ditutup wordmark tebal kolosal di tepi bawah |
| [Extrafazant](https://dokle.design/awards/extrafazant-headline-typography-serif-on-motion) | Awwwards SOTD 8 Nov 2026 (dokle.design) | Headline grotesk tebal yang berganti ke serif tipis pada satu kata — suara berubah di tengah kalimat |
| [Revery](https://herogrids.com/heroes/revery) | HeroGrids | Satu puisi tipografis memenuhi kanvas, dengan foto-foto kecil diselipkan di antara kata |
| [The Verge — editorial feature hero](https://theuiindex.com/elements/c14fb07a-adac-4c96-830c-e3eaad658ab7/editorial-feature-hero-with-supporting-story-grid-the-verge) | TheUIIndex capture Sept 2026 | Hero feature editorial penuh dengan panel headline, deck, byline, lalu grid cerita pendukung |

**Yang dipilih untuk Sambung — "Broadsheet Masthead":**

- Judul hero satu baris besar memakai **EB Garamond 500** (font hero sebelumnya), dengan kata
  terakhir diganti **Old Standard TT Italic** — echo dari roman/italic Brandwork, Paper Tiger,
  dan Extrafazant tanpa menambah typeface baru.
- Simbol Sambung tetap hadir di hero sebagai watermark statis besar di kanan atas (tanpa
  animasi, tanpa panel). Judul menimpa mark seperti tipe di atas poster (Paper Tiger).
- Baris standfirst dipisahkan hairline: lead Libre Franklin di kiri, CTA + catatan kontak di
  kanan. Di bawahnya **ledger layanan** tiga kolom dengan nomor `01–03`, nama layanan dari CMS,
  dan panah turun ke `#layanan` — seperti daftar isi broadsheet (Accept & Proceed / Bureau Cool),
  bukan kartu atau diagram.
- Tidak ada animasi di sisi kanan hero; gerak hanya hover pada tautan/tombol dan reduced-motion
  tetap dihormati.

## 7. Referensi heavy scroll — ARG Software

[ARG Software](https://arg.software/) — *Architecture-first software engineering for fintech,
SaaS and high-growth tech.* Bisnis sangat mirip dengan Sambung dan situsnya dipakai sebagai
acuan pacing scroll:

- Halaman sangat panjang (±16.500 px di 1440×900), memakai **Lenis** smooth scroll (`lenis`
  + `ls-active` di `<html>`), tanpa scroll-jacking kasar.
- Setelah hero gelap penuh, section berganti terang/gelap dengan radius dan jarak antar-section
  besar; banyak white space, tipografi besar, tombol teks dengan hover roll.
- **Services ±2.165 px**: ilustrasi 3D `position: sticky` di kiri sementara daftar layanan
  bernomor panjang bergulir di kanan; tiap item punya nomor, judul besar, pill tag, deskripsi.
- **Projects ±3.746 px**: gambar proyek besar bertumpuk dengan stagger kiri/kanan dan jarak
  antar-proyek sangat lega, judul + kategori kecil di bawah gambar.
- Strip **marquee/infinity list** berisi kata kunci layanan di antara section; angka statistik
  count-up; reveal `fade-up` berbasis IntersectionObserver/animasi scroll; FAQ accordion;
  footer sticky.
- Intro/loader-nya (visual 3D + progres "scaling… %" + daftar status) **tidak dipakai** di
  Sambung sesuai permintaan; halaman langsung terbuka ke konten.

Adaptasi untuk Sambung: header polos + hamburger overlay menu dan hero judul terpusat tanpa
deskripsi seperti ARG; latar hero memakai kembali `MicroSlats` interaktif dari deployment
sebelumnya; `lenis` untuk smooth scroll, ticker layanan setelah hero, spread showcase
bertumpuk dengan reveal, services sticky + active row, FAQ/footer reveal — semua dalam palet
gelap/kertas + Tiffany dan tipografi Sambung.

## 8. Referensi Panduan & Footer

**Panduan / pemilih kebutuhan:**

- [Service Pathway — GSAP Vault](https://gsapvault.com/sections/service-pathway-section):
  rail tiga situasi di samping layanan terpilih (audience, outcome, scope, next step);
  accessible tabs (roving tabindex, Arrow/Home/End), live region sopan, reduced-motion
  instan, dan di ponsel pilihan tetap berdampingan dengan hasil. Catatan pentingnya:
  transisi bisa diinterupsi dan selalu selesai di pilihan terakhir; section tidak mencuri
  scroll halaman.
- [Feature showcase tabs — EnvyDesign](https://envydesign.jp/patterns/en/tabs-feature-showcase):
  daftar fitur di kiri, panel kanan berganti; **di mobile layar/hasil muncul tepat di bawah
  fitur terpilih seperti accordion** — alasan utama panel hasil dipindah ke inline di bawah
  opsi terpilih pada layar kecil. Jangan auto-switch tanpa tombol stop.
- [SERVICE FINDER — Framer Marketplace](https://www.framer.com/marketplace/components/service-finder)
  & [Diagnostic Quiz — Framer](https://www.framer.com/marketplace/components/diagnostic-quiz):
  alur rekomendasi layanan: pilihan kartu yang bisa diklik penuh, state terpilih jelas,
  hasil dengan deskripsi + satu tombol aksi yang membawa konteks jawaban.
- [Quiz Funnel — Framer](https://www.framer.com/marketplace/components/quiz-funnel) &
  [Product Finder Quiz — Framer](https://www.framer.com/marketplace/components/product-finder-quiz):
  kartu radio, fokus keyboard yang tidak melompat diam-diam, transisi cross-fade tanpa
  layout shift, dan CTA hasil yang bisa membawa jawaban ke link tujuan.
- [Guided Multi-Step Service Form — Contra](https://contra.com/p/RAkbrero-framer-build-guided-multi-step-service-form):
  prinsip "kurangi beban berpikir tiap langkah": pilih kondisi → lihat layanan → hubungi;
  opsi berupa kartu yang bisa diklik penuh, bukan radio kecil.
- [Tabs, Used Right — NN/g](https://www.nngroup.com/articles/tabs-used-right) &
  [Progressive Disclosure — Yber Digital](https://www.yberdigitals.com/post/progressive-disclosure-designing-complex-service-offerings-into-simple-decisions):
  label tab harus ringkas, hanya satu panel tampil, keputusan utama tetap terlihat,
  detail sekunder dibuka setelah pilihan.
- [W3C APG — Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)
  dan [Segmented controls — Apple HIG](https://developer.apple.com/design/human-interface-guidelines/segmented-controls):
  pertahankan input radio native untuk aksesibilitas/keyboard, tapi visualnya dibuat
  sebagai kartu pilihan yang jelas dengan state terpilih yang kontras.
- [Awwwards — Choose-Your-Path quiz template (PaneFlow)](http://paneflow.com/templates/choose-your-path-quiz),
  [Randstad Quiz SOTD](http://www.awwwards.com/sites/randstad-quiz), dan [Step-by-step
  project configurator — Web Smith](http://www.awwwards.com/inspiration/step-by-step-project-configurator-web-smith-digital-agency):
  pola hasil per pilihan punya CTA sendiri (bukan satu tautan kecil generik) dan feedback
  visual saat kartu dipilih.

**Alternatif non-radio yang dipilih (route sheet statis):**

- [Why I Use Editorial List Layouts Over Card Grids for Webflow Service Pages — Pravin Kumar](https://www.pravinkumar.co/blog/editorial-list-layouts-webflow-service-pages-2026):
  daftar layanan editorial full-width dengan hierarki judul → deskripsi → CTA kontekstual;
  tiap entri bernapas sendiri, 12 kolom, CTA sejajar dengan body, dan mobile menyederhana
  menjadi satu kolom. Cocok karena 3 kondisi hanya perlu dipetakan sekali, bukan dipilih
  lewat state.
- [Project list table — 3s Design (Awwwards)](https://www.awwwards.com/inspiration/project-list-table-3s-design-portfolio),
  [Services layout — Aura the Urban Retreat (Awwwards)](https://www.awwwards.com/inspiration/services-layout-aura-the-urban-retreat),
  [Services list with project previews — TJN Agency (Awwwards)](http://www.awwwards.com/inspiration/services-list-with-project-previews-tjn-agency),
  dan [Services Section — The First The Last® Agency (Awwwards)](https://www.awwwards.com/inspiration/services-section-the-first-the-last-agency):
  referensi baris/tabel editorial bergaris rambut dengan tipografi serif besar, nomor kecil,
  dan aksi di ujung baris.
- Prinsip pengambilan keputusan: karena hanya ada 3 pasangan kondisi → pendekatan, matrix
  statis menampilkan semuanya sekaligus (tanpa radio, tanpa klik dulu, tanpa state
  tersembunyi); hover baris + tombol WA langsung per baris sudah cukup sebagai affordance.

**Footer / contact:**

- [20 Best Website Footers — Design Details](https://designdetails.io/collections/website-footers)
  (Kelvin, Beauty In Stem): wordmark besar sebagai penutup, link & CTA dikelompokkan rapi;
  "keep the links above them short so the wordmark has room".
- [Omosa dark footer with giant wordmark — VASA Works](http://inspiration.vasa.works/item/website-sections/omosa-company-footer-design):
  baris CTA/kontak/index/social lalu wordmark besar di dasar.
- [Obvious minimal footer — VASA Works](https://inspiration.vasa.works/item/website-sections/obvious-company-footer-design):
  link horizontal, baris status kecil, wordmark besar di tepi bawah.
- [Giant Wordmark Footer — freedesignmd](https://freedesignmd.com/components/giant-wordmark-footer)
  & [Big-Type Footer Designs — We.Inc](https://we.inc/components/collections/footer-design):
  ukur wordmark dengan `clamp()` agar mengisi lebar kontainer tanpa wrap, dan jaga link/legal
  tetap mudah ditemukan.
- [Blog footer wordmark — BestSaaSWebDesigns](https://bestsaaswebdesigns.com/glossary/footer-wordmark):
  peringatan bahwa wordmark kontras penuh bisa bersaing dengan CTA — maka ukuran/ritme
  di-footer Sambung dibuat proporsional, titik Tiffany diperkecil, dan nav dipisah hairline.
- **Kontak langsung:** CTA footer, baris kontak footer, menu overlay, dan ketiga tombol
  baris Panduan mengarah ke WhatsApp `+62 896-9610-0068` (`wa.me/6289696100068`); pesan dari
  Panduan sudah terisi otomatis dengan layanan + kondisi baris tersebut. Section Panduan
  sengaja hanya memakai WhatsApp (tanpa email); email tetap tersedia di footer dan menu.
- [HUD-style footer — zrk.technology](https://save.design/element/3a5e3632-84d1-413d-8a1a-6c8c36e361fe)
  dan [Footer with Monospace Link Columns — diabrowser.com](https://save.design/element/949272c8-f007-4279-84d7-f7bc10f36ab7):
  referensi kolom link monospace kecil + headline serif.

## 9. Platform untuk riset lanjut

- Awwwards: `/websites/technology/`, `/websites/design-agencies/`, `/websites/business-corporate/`,
  plus kategori Developer Award & Typography Honors.
- Godly: `godly.design/sections` (hero/footer/CTA per bagian), `godly.website/websites/development`,
  `godly.website/websites/technology`.
- Siteinspire: `/websites/category/web-and-app-development`,
  `/inspiration/agency-development-websites`.
- Heygrids (`herogrids.com`) untuk filter hero per industri/layout/warna.
- MaxiBestOf (`maxibestof.one/websites/editorial/sections/hero`), Regards Design
  (`regards.design/hero-sections`), Save Design (`save.design/elements/hero-section`) untuk
  katalog hero editorial.
- Peekpaper (`peekpaper.com`) untuk bedah section per situs.
- Land-book, Httpster, Refero/Mobbin untuk pola UI produk.

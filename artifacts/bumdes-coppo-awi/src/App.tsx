import { useState, useEffect, type FormEvent } from 'react'
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import {
  getListNewsQueryKey,
  getListProductsQueryKey,
  useCreateNews,
  useCreateProduct,
  useDeleteNews,
  useDeleteProduct,
  useListNews,
  useListProducts,
  useUpdateNews,
  useUpdateProduct,
  type NewsInput,
  type ProductInput,
} from '@workspace/api-client-react'

// ─── Types ─────────────────────────────────────────────────────────────────

type Page =
  | 'home' | 'profile' | 'catalog' | 'product-detail' | 'contact'
  | 'news' | 'news-detail'
  | 'admin-login' | 'admin-dashboard' | 'admin-products' | 'admin-news'

interface Product {
  id: number
  name: string
  price: number
  unit: string
  unitUsaha: string
  description: string
  stock: number
  image: string
  featured: boolean
}

interface NewsItem {
  id: number
  title: string
  date: string
  excerpt: string
  content?: string
  image: string
  category: string
  author?: string
}

// ─── Seed Data ─────────────────────────────────────────────────────────────

const INIT_PRODUCTS: Product[] = [
  { id: 1, name: 'Beras Organik Premium', price: 15000, unit: 'kg', unitUsaha: 'Unit Pertanian', description: 'Beras organik pilihan dari sawah desa Coppo Awi, bebas pestisida, ditanam dengan metode tradisional ramah lingkungan. Kaya nutrisi dan memiliki cita rasa lebih pulen. Tersedia dalam kemasan 1 kg, 5 kg, dan 10 kg.', stock: 500, image: 'https://images.unsplash.com/photo-1536054428-a03c7b58c7a0?w=700&h=500&fit=crop&auto=format', featured: true },
  { id: 2, name: 'Sayuran Segar Mix', price: 8000, unit: 'ikat', unitUsaha: 'Unit Pertanian', description: 'Paket sayuran segar pilihan dipanen langsung dari kebun organik desa. Terdiri dari bayam, kangkung, selada, dan tomat segar. Bebas pestisida dan pestisida kimia.', stock: 200, image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&h=500&fit=crop&auto=format', featured: true },
  { id: 3, name: 'Madu Hutan Asli', price: 85000, unit: '250 ml', unitUsaha: 'Unit Pertanian', description: 'Madu murni dipanen dari hutan sekitar desa, diproses secara tradisional tanpa bahan tambahan. Kaya antioksidan dan khasiat alami untuk meningkatkan imunitas tubuh.', stock: 50, image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=700&h=500&fit=crop&auto=format', featured: true },
  { id: 4, name: 'Telur Ayam Kampung', price: 3000, unit: 'butir', unitUsaha: 'Unit Peternakan', description: 'Telur ayam kampung segar, diternakkan secara alami dengan pakan lokal. Kuning telur lebih orange, tekstur lebih kenyal, dan kandungan gizi lebih tinggi.', stock: 300, image: 'https://images.unsplash.com/photo-1569288052389-dac9b012b4c5?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 5, name: 'Ikan Lele Segar', price: 25000, unit: 'kg', unitUsaha: 'Unit Peternakan', description: 'Ikan lele segar hasil budidaya kolam desa dengan kualitas terjamin, bebas formalin dan zat kimia berbahaya. Dipanen segar setiap pagi.', stock: 100, image: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 6, name: 'Anyaman Bambu Tas', price: 120000, unit: 'pcs', unitUsaha: 'Unit Kerajinan', description: 'Tas anyaman bambu handmade berkualitas tinggi, dikerjakan pengrajin lokal dengan desain unik dan modern. Kuat, tahan lama, dan ramah lingkungan.', stock: 30, image: 'https://images.unsplash.com/photo-1574968986074-45c44a449e1d?w=700&h=500&fit=crop&auto=format', featured: true },
  { id: 7, name: 'Kopi Arabika Lokal', price: 45000, unit: '200 gr', unitUsaha: 'Unit Kuliner', description: 'Kopi arabika pilihan dari kebun lokal, diproses secara natural untuk menghasilkan cita rasa fruity dan aroma khas yang kuat. Tersedia dalam bentuk biji maupun bubuk.', stock: 80, image: 'https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 8, name: 'Gula Merah Asli', price: 20000, unit: '500 gr', unitUsaha: 'Unit Kuliner', description: 'Gula merah asli dari nira kelapa pilihan tanpa bahan pengawet. Cocok untuk masakan dan minuman tradisional. Rasa lebih kaya dan wangi dibanding gula pasar.', stock: 150, image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 9, name: 'Tempe Organik', price: 5000, unit: 'bungkus', unitUsaha: 'Unit Kuliner', description: 'Tempe organik berbahan kedelai lokal non-GMO, difermentasi secara alami. Padat, bergizi, dan lebih awet dari tempe biasa. Tanpa pewarna dan pengawet.', stock: 200, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 10, name: 'Kerajinan Bambu Dekorasi', price: 75000, unit: 'pcs', unitUsaha: 'Unit Kerajinan', description: 'Produk dekorasi rumah dari bambu pilihan: lampu hias, pot tanaman, dan aksesori interior bergaya etnik modern. Setiap produk dikerjakan tangan dan unik.', stock: 25, image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 11, name: 'Pupuk Organik', price: 12000, unit: 'kg', unitUsaha: 'Unit Pertanian', description: 'Pupuk organik kompos berkualitas tinggi dari bahan alami terpilih. Cocok untuk semua jenis tanaman, meningkatkan kesuburan tanah jangka panjang.', stock: 1000, image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&h=500&fit=crop&auto=format', featured: false },
  { id: 12, name: 'Nata de Coco', price: 8000, unit: 'cup', unitUsaha: 'Unit Kuliner', description: 'Nata de coco segar buatan tangan, diproduksi dari air kelapa segar berkualitas tinggi. Segar, kenyal, dan kaya serat. Cocok untuk minuman dan dessert.', stock: 100, image: 'https://images.unsplash.com/photo-1559181567-c3190bfa3e8a?w=700&h=500&fit=crop&auto=format', featured: false },
]

const INIT_NEWS: NewsItem[] = [
  {
    id: 1,
    title: 'BUMDes Coppo Awi Raih Penghargaan BUMDes Terbaik Kabupaten 2024',
    date: '2024-11-15',
    excerpt: 'BUMDes Coppo Awi berhasil meraih penghargaan BUMDes terbaik tingkat kabupaten atas inovasi pengelolaan dan peningkatan ekonomi masyarakat desa.',
    content: 'BUMDes Coppo Awi kembali menorehkan prestasi membanggakan di penghujung tahun 2024. Dalam ajang penghargaan tahunan yang diselenggarakan oleh Dinas Pemberdayaan Masyarakat Desa Kabupaten Barru, BUMDes Coppo Awi berhasil menyabet gelar "BUMDes Terbaik Tingkat Kabupaten" atas inovasi dan pencapaiannya sepanjang tahun ini.\n\nPenghargaan ini diterima langsung oleh Direktur BUMDes, Bapak Ahmad Syamsul, dalam sebuah seremoni yang berlangsung di Aula Kantor Bupati Barru pada 15 November 2024. Penilaian dilakukan berdasarkan sejumlah indikator, mulai dari tata kelola keuangan, pengembangan unit usaha, hingga dampak nyata terhadap perekonomian warga desa.\n\n"Penghargaan ini bukan milik pengurus semata, melainkan milik seluruh masyarakat Desa Coppo Awi yang telah bahu-membahu membangun BUMDes kita," ungkap Bapak Ahmad Syamsul dengan bangga.\n\nSalah satu faktor yang menjadi poin penilaian utama adalah peluncuran platform digital BUMDes Coppo Awi yang dikembangkan bersama tim KKN Tematik Universitas Hasanuddin. Platform ini memungkinkan produk-produk unggulan desa dijangkau oleh konsumen di seluruh Kabupaten Barru bahkan hingga ke luar daerah.\n\nKe depan, BUMDes Coppo Awi berkomitmen untuk terus berinovasi dan meningkatkan kualitas layanan demi kesejahteraan masyarakat desa.',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=500&fit=crop&auto=format',
    category: 'Prestasi',
    author: 'Tim Redaksi BUMDes',
  },
  {
    id: 2,
    title: 'Peluncuran Katalog Digital Produk BUMDes Coppo Awi',
    date: '2024-12-01',
    excerpt: 'Dengan dukungan tim KKN Tematik, BUMDes Coppo Awi kini hadir secara digital untuk memperluas jangkauan pemasaran produk unggulan desa.',
    content: 'Memasuki era digitalisasi, BUMDes Coppo Awi melakukan lompatan besar dengan meluncurkan katalog digital resmi yang dapat diakses oleh siapa saja dan dari mana saja. Peluncuran ini dilakukan pada 1 Desember 2024 dan menjadi momen bersejarah bagi perkembangan BUMDes.\n\nKatalog digital ini dikembangkan selama tiga bulan penuh oleh tim KKN Tematik Universitas Hasanuddin bersama pengurus BUMDes. Platform ini menampilkan seluruh produk unggulan dari empat unit usaha: Unit Pertanian, Unit Peternakan, Unit Kerajinan, dan Unit Kuliner.\n\nFitur unggulan platform ini antara lain pencarian produk, filter berdasarkan kategori, informasi stok real-time, hingga tombol pemesanan langsung melalui WhatsApp. Hal ini memudahkan konsumen untuk berinteraksi dengan BUMDes tanpa harus datang langsung ke desa.\n\n"Kami berharap kehadiran platform digital ini dapat memperluas pasar produk desa kami hingga ke seluruh Indonesia," ujar Ibu Rahmawati, Sekretaris BUMDes Coppo Awi.\n\nSejak diluncurkan, trafik pemesanan melalui WhatsApp meningkat hampir 40% dibandingkan bulan sebelumnya. Ini menjadi bukti bahwa digitalisasi adalah langkah yang tepat untuk BUMDes Coppo Awi.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop&auto=format',
    category: 'Digitalisasi',
    author: 'Tim KKN Tematik UNHAS',
  },
  {
    id: 3,
    title: 'Pelatihan Pengolahan Hasil Pertanian untuk Warga Desa',
    date: '2024-10-20',
    excerpt: 'BUMDes menyelenggarakan pelatihan pengolahan hasil pertanian guna meningkatkan nilai tambah produk lokal dan pendapatan anggota.',
    content: 'Dalam rangka meningkatkan kualitas sumber daya manusia di desa, BUMDes Coppo Awi bekerja sama dengan Dinas Pertanian Kabupaten Barru menyelenggarakan pelatihan pengolahan hasil pertanian pada 20 Oktober 2024.\n\nPelatihan yang berlangsung selama dua hari ini diikuti oleh 45 anggota aktif BUMDes dari berbagai unit usaha. Materi yang disampaikan meliputi teknik fermentasi produk, pengemasan higienis, labeling produk, dan strategi penetapan harga yang kompetitif.\n\nNarasumber utama dalam pelatihan ini adalah Ir. Hendra Wijaya, M.Si., pakar agroindustri dari Universitas Hasanuddin, yang membagikan pengetahuan praktisnya dalam mengolah bahan baku pertanian menjadi produk bernilai jual tinggi.\n\n"Dengan pengolahan yang tepat, beras organik biasa bisa dijual 3x lebih mahal sebagai beras premium bersertifikat organik," jelas Ir. Hendra kepada peserta pelatihan.\n\nPeserta sangat antusias dan aktif selama pelatihan. Beberapa anggota bahkan langsung mempraktikkan pembuatan produk olahan seperti tepung beras organik, kopi bubuk premium, dan keripik tempe yang akan segera dipasarkan melalui platform digital BUMDes.',
    image: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=800&h=500&fit=crop&auto=format',
    category: 'Kegiatan',
    author: 'Bapak Sudirman',
  },
  {
    id: 4,
    title: 'Panen Raya Beras Organik: Hasil Melimpah di Musim Ini',
    date: '2024-09-10',
    excerpt: 'Unit Pertanian BUMDes Coppo Awi berhasil mencatat rekor panen beras organik tertinggi sepanjang sejarah pada musim tanam 2024.',
    content: 'Musim panen September 2024 menjadi momen yang menggembirakan bagi Unit Pertanian BUMDes Coppo Awi. Sawah-sawah organik di Desa Coppo Awi menghasilkan gabah dengan produktivitas 6,5 ton per hektar, melampaui rata-rata nasional yang hanya 5,2 ton per hektar.\n\nKeberhasilan ini tidak lepas dari penerapan metode pertanian organik terpadu yang telah dilaksanakan secara konsisten selama dua musim tanam. Penggunaan pupuk kompos buatan sendiri, pengairan yang teratur, dan pemilihan bibit unggul lokal menjadi faktor kunci keberhasilan ini.\n\nPanen raya dilaksanakan secara gotong-royong dengan melibatkan seluruh anggota unit pertanian. Suasana hangat dan penuh kekeluargaan mewarnai pagi hari di petak-petak sawah yang menguning.\n\n"Ini adalah buah dari kerja keras kita bersama. Kita buktikan bahwa pertanian organik bisa lebih produktif dari pertanian konvensional," ujar Bapak Sudirman, Kepala Unit Pertanian BUMDes Coppo Awi dengan senyum bangga.\n\nHasil panen akan segera diproses dan dikemas untuk dipasarkan sebagai Beras Organik Premium BUMDes Coppo Awi, tersedia dalam kemasan 1 kg, 5 kg, dan 10 kg.',
    image: 'https://images.unsplash.com/photo-1536054428-a03c7b58c7a0?w=800&h=500&fit=crop&auto=format',
    category: 'Pertanian',
    author: 'Bapak Sudirman',
  },
  {
    id: 5,
    title: 'Kerajinan Bambu Coppo Awi Tembus Pasar Ekspor',
    date: '2024-08-05',
    excerpt: 'Produk anyaman bambu handmade dari Unit Kerajinan BUMDes Coppo Awi berhasil diminati oleh pembeli dari Malaysia dan Singapura.',
    content: 'Kabar membanggakan datang dari Unit Kerajinan BUMDes Coppo Awi. Produk anyaman bambu handmade yang selama ini hanya dipasarkan di tingkat lokal, kini berhasil menembus pasar internasional setelah mendapat perhatian dari pembeli asal Malaysia dan Singapura.\n\nTerobosan ini bermula dari pameran produk UMKM Nasional yang diikuti BUMDes Coppo Awi pada Juli 2024 di Makassar. Keunikan desain yang memadukan estetika tradisional Sulawesi dengan sentuhan modern membuat produk-produk ini menarik perhatian banyak pengunjung, termasuk beberapa buyer internasional.\n\nProduk yang paling diminati antara lain tas anyaman bambu ukuran medium, lampu hias etnik, dan set dekorasi meja. Harga jual produk ekspor berkisar antara Rp 150.000 hingga Rp 500.000 per item.\n\n"Kami tidak menyangka produk kami bisa sampai ke mancanegara. Ini motivasi besar bagi para pengrajin di desa kami untuk terus berkarya," ungkap Ibu Sumiati, Kepala Unit Kerajinan BUMDes Coppo Awi.\n\nUntuk memenuhi permintaan yang terus meningkat, BUMDes Coppo Awi berencana membuka bengkel kerajinan baru dan merekrut lebih banyak pengrajin dari kalangan pemuda desa.',
    image: 'https://images.unsplash.com/photo-1574968986074-45c44a449e1d?w=800&h=500&fit=crop&auto=format',
    category: 'Prestasi',
    author: 'Ibu Sumiati',
  },
  {
    id: 6,
    title: 'Program Beasiswa Anak Petani dari Dana BUMDes',
    date: '2024-07-17',
    excerpt: 'BUMDes Coppo Awi mengalokasikan sebagian keuntungan untuk program beasiswa bagi anak-anak anggota yang berprestasi.',
    content: 'Sebagai wujud komitmen terhadap pengembangan sumber daya manusia desa, BUMDes Coppo Awi meluncurkan program beasiswa pendidikan bagi anak-anak anggota yang berprestasi. Program ini didanai dari alokasi keuntungan bersih BUMDes tahun 2023.\n\nPada tahap pertama ini, sebanyak 12 siswa berprestasi dari jenjang SD hingga SMA mendapatkan beasiswa senilai total Rp 36.000.000. Penerima beasiswa dipilih berdasarkan kriteria prestasi akademik dan kondisi ekonomi keluarga.\n\nPenyerahan beasiswa dilaksanakan pada 17 Juli 2024 bertepatan dengan peringatan Hari Koperasi Nasional, dan disaksikan langsung oleh Kepala Desa Coppo Awi serta tokoh masyarakat setempat.\n\n"Investasi terbaik adalah investasi untuk generasi penerus. Kami ingin anak-anak desa kami bisa meraih mimpi setinggi-tingginya," tutur Bapak Ahmad Syamsul, Direktur BUMDes Coppo Awi.\n\nProgram ini rencananya akan berlanjut setiap tahun dengan jumlah penerima yang terus ditingkatkan seiring dengan pertumbuhan keuntungan BUMDes.',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=500&fit=crop&auto=format',
    category: 'Sosial',
    author: 'Ibu Rahmawati',
  },
]

// ─── Utils ─────────────────────────────────────────────────────────────────

const fmtPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)

const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })

const waLink = (product?: Product) => {
  const msg = product
    ? `Halo BUMDes Coppo Awi, saya ingin memesan *${product.name}* seharga ${fmtPrice(product.price)}/${product.unit}. Apakah masih tersedia?`
    : 'Halo BUMDes Coppo Awi, saya ingin menanyakan informasi produk.'
  return `https://wa.me/6281234567890?text=${encodeURIComponent(msg)}`
}

// ─── Shared UI ─────────────────────────────────────────────────────────────

function Badge({ label, variant = 'green' }: { label: string; variant?: 'green' | 'amber' | 'earth' | 'gray' | 'blue' }) {
  const v = {
    green: 'bg-forest-100 text-forest-700 border border-forest-200',
    amber: 'bg-amber-100 text-amber-700 border border-amber-200',
    earth: 'bg-earth-100 text-earth-700 border border-earth-200',
    gray: 'bg-gray-100 text-gray-600 border border-gray-200',
    blue: 'bg-blue-100 text-blue-700 border border-blue-200',
  }[variant]
  return <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${v}`}>{label}</span>
}

function UnitBadge({ unit }: { unit: string }) {
  const map: Record<string, 'green' | 'amber' | 'earth' | 'blue'> = {
    'Unit Pertanian': 'green',
    'Unit Peternakan': 'amber',
    'Unit Kerajinan': 'earth',
    'Unit Kuliner': 'blue',
  }
  return <Badge label={unit} variant={map[unit] ?? 'gray'} />
}

function StockPill({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-xs text-red-600 font-medium">Habis</span>
  if (stock < 20) return <span className="text-xs text-amber-600 font-medium">Stok terbatas ({stock})</span>
  return <span className="text-xs text-forest-600 font-medium">Tersedia</span>
}

// ─── Top Bar (3 Logos) ─────────────────────────────────────────────────────

function TopBar({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <div className="topbar-gradient text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-4">

          {/* Logo 1 – Pemerintah Desa */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center text-2xl shrink-0 backdrop-blur-sm shadow-inner">
              🏛️
            </div>
            <div className="hidden sm:block text-left min-w-0">
              <div className="text-[10px] text-green-200 font-medium uppercase tracking-wide leading-none">Pemerintah</div>
              <div className="text-xs font-bold text-white leading-tight truncate" style={{ fontFamily: 'Fraunces, serif' }}>Desa Coppo Awi</div>
              <div className="text-[10px] text-yellow-200 leading-none">Kab. Barru, Sulsel</div>
            </div>
          </div>

          {/* Logo 2 – BUMDes Coppo Awi (Center / Main) */}
          <button
            onClick={() => setPage('home')}
            className="flex flex-col items-center gap-1.5 group shrink-0 mx-auto"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl shadow-xl group-hover:scale-105 transition-transform duration-200 backdrop-blur-sm">
                🌿
              </div>
              {/* Glow ring */}
              <div className="absolute inset-0 rounded-2xl bg-green-300/20 group-hover:bg-yellow-300/20 transition-colors blur-sm -z-10 scale-110" />
            </div>
            <div className="text-center">
              <div className="text-[10px] text-green-200 font-medium uppercase tracking-widest leading-none">BUMDes</div>
              <div className="text-sm font-bold text-white leading-tight" style={{ fontFamily: 'Fraunces, serif' }}>Coppo Awi</div>
              <div className="text-[10px] text-yellow-200 leading-none">Est. 2019</div>
            </div>
          </button>

          {/* Logo 3 – KKN Tematik UNHAS */}
          <div className="flex items-center gap-2.5 min-w-0 justify-end">
            <div className="hidden sm:block text-right min-w-0">
              <div className="text-[10px] text-green-200 font-medium uppercase tracking-wide leading-none">KKN Tematik</div>
              <div className="text-xs font-bold text-white leading-tight truncate" style={{ fontFamily: 'Fraunces, serif' }}>Unhas 2024</div>
              <div className="text-[10px] text-yellow-200 leading-none">Universitas Hasanuddin</div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center text-2xl shrink-0 backdrop-blur-sm shadow-inner">
              🎓
            </div>
          </div>

        </div>
      </div>
      {/* Gradient accent bottom line */}
      <div className="h-0.5 bg-gradient-to-r from-green-400 via-yellow-300 to-amber-400 opacity-60" />
    </div>
  )
}

// ─── Navbar ────────────────────────────────────────────────────────────────

function Navbar({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const navLinks: { label: string; page: Page; icon: string }[] = [
    { label: 'Beranda', page: 'home', icon: '🏠' },
    { label: 'Profil', page: 'profile', icon: '📋' },
    { label: 'Katalog', page: 'catalog', icon: '🛒' },
    { label: 'Berita', page: 'news', icon: '📰' },
    { label: 'Kontak', page: 'contact', icon: '📞' },
  ]

  const isPublic = !page.startsWith('admin')
  if (!isPublic) return null

  return (
    <div className="sticky top-0 z-50">
      <nav className={`relative navbar-accent bg-white/95 backdrop-blur-md border-b border-forest-100 transition-shadow duration-300 ${scrolled ? 'shadow-lg' : 'shadow-sm'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">

            {/* Brand */}
            <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => setPage('home')}>
              <img src="/logo.png" alt="Logo BUMDes" className="w-8 h-8 object-contain group-hover:scale-105 transition-transform" />
              <div className="hidden sm:block leading-none">
                <div className="text-xs font-bold text-forest-700 tracking-wide uppercase">BUMDes</div>
                <div className="text-sm font-black text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Coppo Awi</div>
              </div>
            </div>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-0.5">
              {navLinks.map(l => (
                <button
                  key={l.page}
                  onClick={() => setPage(l.page)}
                  className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 group ${page === l.page
                      ? 'text-white shadow-md'
                      : 'text-stone-600 hover:text-forest-700'
                    }`}
                  style={page === l.page ? {
                    background: 'linear-gradient(135deg, #16a34a, #4ade80 50%, #eab308)',
                  } : {}}
                >
                  {page !== l.page && (
                    <span className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-forest-50" />
                  )}
                  <span className="relative">{l.label}</span>
                </button>
              ))}
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-forest-50 transition-colors"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              <div className="w-5 h-4 flex flex-col justify-between">
                <span className={`h-0.5 bg-forest-700 rounded transition-all duration-300 ${open ? 'rotate-45 translate-y-1.5' : ''}`} />
                <span className={`h-0.5 bg-forest-700 rounded transition-all duration-300 ${open ? 'opacity-0 scale-x-0' : ''}`} />
                <span className={`h-0.5 bg-forest-700 rounded transition-all duration-300 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
              </div>
            </button>
          </div>

          {/* Mobile menu */}
          {open && (
            <div className="md:hidden pb-4 border-t border-forest-100 mt-1 pt-3 space-y-1">
              {navLinks.map(l => (
                <button
                  key={l.page}
                  onClick={() => { setPage(l.page); setOpen(false) }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center gap-3 ${page === l.page
                      ? 'text-white shadow-md'
                      : 'text-stone-600 hover:bg-forest-50 hover:text-forest-700'
                    }`}
                  style={page === l.page ? {
                    background: 'linear-gradient(135deg, #16a34a, #4ade80 50%, #eab308)',
                  } : {}}
                >
                  <span>{l.icon}</span>
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────

function Footer({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <footer className="mt-20 relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-forest-900" />
      {/* Decorative gradient at the very top of footer */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-forest-500 via-earth-400 to-forest-500" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.png" alt="Logo BUMDes" className="w-12 h-12 object-contain" />
              <div>
                <div className="text-[10px] text-green-300 font-semibold uppercase tracking-widest">BUMDes</div>
                <div className="font-bold text-base bg-clip-text text-transparent bg-gradient-to-r from-white to-earth-200" style={{ fontFamily: 'Fraunces, serif' }}>Coppo Awi</div>
              </div>
            </div>
            <p className="text-green-100/70 text-sm leading-relaxed mt-4">
              Badan Usaha Milik Desa yang bergerak dalam pengelolaan potensi ekonomi lokal untuk kesejahteraan masyarakat.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-sm text-earth-300 mb-4 uppercase tracking-wider">Navigasi</h4>
            <ul className="space-y-2.5">
              {(['home', 'profile', 'catalog', 'news', 'contact'] as Page[]).map(p => (
                <li key={p}>
                  <button onClick={() => setPage(p)} className="text-green-100/70 hover:text-earth-300 text-sm transition-colors capitalize flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-earth-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {{ home: 'Beranda', profile: 'Profil', catalog: 'Katalog Produk', news: 'Berita', contact: 'Kontak' }[p as string]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Units */}
          <div>
            <h4 className="font-semibold text-sm text-earth-300 mb-4 uppercase tracking-wider">Unit Usaha</h4>
            <ul className="space-y-2.5 text-sm text-green-100/70">
              {['Unit Pertanian', 'Unit Peternakan', 'Unit Kerajinan', 'Unit Kuliner'].map(u => (
                <li key={u} className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-forest-500" />
                  {u}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm text-earth-300 mb-4 uppercase tracking-wider">Kontak</h4>
            <ul className="space-y-3 text-sm text-green-100/70">
              <li className="flex items-start gap-3">
                <span className="text-earth-400 mt-0.5">📍</span>
                <span className="leading-relaxed">Desa Gattareng, Kec. Marioriwawo, Kab. Soppeng, Sulsel</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-earth-400">📞</span>
                +62 812-3456-7890
              </li>
              <li className="flex items-center gap-3">
                <span className="text-earth-400">✉️</span>
                bumdes.coppoawi@gmail.com
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-green-100/50">
          <p>© 2024 BUMDes Coppo Awi. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider">Dikembangkan oleh</span>
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white font-medium">
              <img src="/unipol.png" alt="Logo UNIPOL" className="h-5 w-5 object-contain bg-white rounded-full p-0.5" />
              <span>KKN Tematik UNIPOL 2026</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

// ─── Product Card ───────────────────────────────────────────────────────────

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group text-left bg-white rounded-2xl overflow-hidden border border-earth-100 hover:border-forest-300 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="aspect-[4/3] overflow-hidden bg-earth-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <div className="mb-2">
          <UnitBadge unit={product.unitUsaha} />
        </div>
        <h3 className="font-semibold text-stone-800 text-sm leading-snug mb-1 group-hover:text-forest-700 transition-colors" style={{ fontFamily: 'Fraunces, serif' }}>
          {product.name}
        </h3>
        <p className="text-stone-500 text-xs line-clamp-2 mb-3">{product.description}</p>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-forest-700 font-bold text-base">{fmtPrice(product.price)}</div>
            <div className="text-stone-400 text-xs">/{product.unit}</div>
          </div>
          <StockPill stock={product.stock} />
        </div>
      </div>
    </button>
  )
}

// ─── Home Page ─────────────────────────────────────────────────────────────

function HomePage({ setPage, products, setSelectedProduct }: {
  setPage: (p: Page) => void
  products: Product[]
  setSelectedProduct: (p: Product) => void
}) {
  const featured = products.filter(p => p.featured).slice(0, 4)

  const unitCards = [
    { emoji: '🌾', name: 'Unit Pertanian', desc: 'Beras organik, sayuran segar, madu hutan, dan pupuk organik.', color: 'bg-forest-50 border-forest-200', iconBg: 'bg-forest-100', text: 'text-forest-700' },
    { emoji: '🐄', name: 'Unit Peternakan', desc: 'Telur ayam kampung, ikan lele segar, dan produk olahan ternak.', color: 'bg-amber-50 border-amber-200', iconBg: 'bg-amber-100', text: 'text-amber-700' },
    { emoji: '🧺', name: 'Unit Kerajinan', desc: 'Anyaman bambu, kerajinan rotan, dan produk dekorasi etnik.', color: 'bg-earth-50 border-earth-200', iconBg: 'bg-earth-100', text: 'text-earth-700' },
    { emoji: '🍜', name: 'Unit Kuliner', desc: 'Kopi lokal, gula merah, tempe organik, dan camilan tradisional.', color: 'bg-blue-50 border-blue-200', iconBg: 'bg-blue-100', text: 'text-blue-700' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #14532d 0%, #166534 25%, #15803d 50%, #a16207 80%, #713f12 100%)' }}>
        <img
          src="/bumdes_bg.png"
          alt="Latar belakang kegiatan BUMDes"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(20,83,45,0.3) 0%, transparent 40%, rgba(20,83,45,0.85) 100%)' }} />
        {/* Gradient orbs */}
        <div className="absolute top-20 right-20 w-64 h-64 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #facc15, transparent)' }} />
        <div className="absolute bottom-40 left-10 w-48 h-48 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, #4ade80, transparent)' }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border backdrop-blur-sm" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.3)', color: '#d1fae5' }}>
              <span className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" />
              Badan Usaha Milik Desa Coppo Awi
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-5" style={{ fontFamily: 'Fraunces, serif' }}>
              Dari Desa,
              <br />
              <span style={{ background: 'linear-gradient(90deg, #86efac, #fde047)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Untuk Semua</span>
            </h1>
            <p className="text-green-100 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
              Produk unggulan berkualitas dari unit-unit usaha BUMDes Coppo Awi — pertanian organik, peternakan, kerajinan tangan, dan kuliner lokal.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setPage('catalog')}
                className="gradient-btn px-6 py-3 text-white font-semibold rounded-xl transition-all shadow-lg text-sm hover:scale-105"
              >
                Lihat Produk Kami →
              </button>
              <button
                onClick={() => setPage('profile')}
                className="px-6 py-3 text-white font-semibold rounded-xl border border-white/20 backdrop-blur-sm transition-all text-sm hover:bg-white/20"
              >
                Tentang BUMDes
              </button>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="absolute bottom-0 left-0 right-0 backdrop-blur-md border-t" style={{ background: 'rgba(20,83,45,0.75)', borderColor: 'rgba(255,255,255,0.1)' }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { value: `${products.length}+`, label: 'Produk Tersedia' },
                { value: '4', label: 'Unit Usaha' },
                { value: '120+', label: 'Anggota Aktif' },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-xl sm:text-2xl font-bold" style={{ fontFamily: 'Fraunces, serif', background: 'linear-gradient(90deg, #86efac, #fde047)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
                  <div className="text-xs text-green-300">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Unit Usaha */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-forest-600 text-sm font-medium uppercase tracking-widest mb-2">Bidang Usaha</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Unit Usaha BUMDes</h2>
          <p className="text-stone-500 mt-2 max-w-md mx-auto text-sm">Empat bidang usaha yang dikelola untuk mengoptimalkan potensi lokal desa</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {unitCards.map(u => (
            <div key={u.name} className={`rounded-2xl border p-5 ${u.color} transition-all hover:shadow-md hover:-translate-y-0.5 duration-200`}>
              <div className={`w-12 h-12 rounded-xl ${u.iconBg} flex items-center justify-center text-2xl mb-4`}>{u.emoji}</div>
              <h3 className={`font-bold text-sm mb-2 ${u.text}`} style={{ fontFamily: 'Fraunces, serif' }}>{u.name}</h3>
              <p className="text-stone-500 text-xs leading-relaxed">{u.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-cream-100 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-forest-600 text-sm font-medium uppercase tracking-widest mb-2">Pilihan Terbaik</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Produk Unggulan</h2>
            </div>
            <button
              onClick={() => setPage('catalog')}
              className="text-sm font-medium text-forest-700 hover:text-forest-600 border border-forest-300 hover:border-forest-400 px-4 py-2 rounded-lg transition-colors"
            >
              Lihat Semua →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => { setSelectedProduct(p); setPage('product-detail') }} />
            ))}
          </div>
        </div>
      </section>

      {/* About Snippet */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-forest-600 text-sm font-medium uppercase tracking-widest mb-3">Tentang Kami</p>
            <h2 className="text-3xl font-bold text-stone-800 mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
              Membangun Ekonomi Desa yang Mandiri
            </h2>
            <p className="text-stone-600 text-sm leading-relaxed mb-4">
              BUMDes Coppo Awi berdiri sejak 2019 sebagai wadah pemberdayaan ekonomi masyarakat Desa Coppo Awi. Kami mengelola berbagai unit usaha yang memanfaatkan potensi lokal demi meningkatkan kesejahteraan warga.
            </p>
            <p className="text-stone-600 text-sm leading-relaxed mb-6">
              Dengan dukungan program KKN Tematik dan pemerintah desa, kami terus berinovasi dalam pemasaran produk, termasuk melalui platform digital ini.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setPage('profile')}
                className="gradient-btn px-5 py-2.5 text-white text-sm font-semibold rounded-xl hover:scale-105 transition-all shadow-md"
              >
                Profil Lengkap
              </button>
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 border border-forest-300 text-forest-700 text-sm font-semibold rounded-xl hover:bg-forest-50 transition-colors flex items-center gap-2"
              >
                💬 Chat WhatsApp
              </a>
            </div>
          </div>
          <div>
            <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=700&h=500&fit=crop&auto=format"
                alt="Kegiatan BUMDes"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { val: '5+', label: 'Tahun Beroperasi', bg: 'bg-forest-50 border-forest-100', text: 'text-forest-700' },
                { val: '120+', label: 'Anggota Aktif', bg: 'bg-earth-50 border-earth-100', text: 'text-earth-700' },
                { val: '4', label: 'Unit Usaha', bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700' },
              ].map(s => (
                <div key={s.label} className={`border rounded-xl p-3 text-center ${s.bg}`}>
                  <div className={`text-lg font-bold ${s.text}`} style={{ fontFamily: 'Fraunces, serif' }}>{s.val}</div>
                  <div className="text-xs text-stone-500 leading-tight mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="relative py-16 overflow-hidden" style={{ background: 'linear-gradient(135deg, #15803d 0%, #22c55e 40%, #eab308 80%, #a16207 100%)' }}>
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #fde047, transparent)' }} />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, #ffffff, transparent)' }} />
        <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3" style={{ fontFamily: 'Fraunces, serif' }}>
            Pesan Produk Langsung dari Desa
          </h2>
          <p className="text-green-100 text-sm mb-7">
            Hubungi kami via WhatsApp atau isi form pemesanan. Pengiriman tersedia untuk area Kabupaten Barru dan sekitarnya.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setPage('catalog')}
              className="px-6 py-3 bg-white text-forest-700 font-semibold rounded-xl hover:bg-forest-50 transition-all text-sm shadow-lg hover:scale-105"
            >
              Belanja Sekarang
            </button>
            <button
              onClick={() => setPage('contact')}
              className="px-6 py-3 bg-white/20 text-white font-semibold rounded-xl border border-white/30 hover:bg-white/30 transition-all text-sm backdrop-blur-sm"
            >
              Hubungi Kami
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

// ─── Page Header (Shared) ──────────────────────────────────────────────────

function PageHeader({ title, subtitle, icon, breadcrumbs, setPage, image }: {
  title: string
  subtitle?: string
  icon?: string
  image?: string
  breadcrumbs?: Array<{ label: string; page?: Page }>
  setPage?: (p: Page) => void
}) {
  return (
    <div className="relative overflow-hidden min-h-[180px] flex flex-col justify-end" style={{ background: 'linear-gradient(135deg, #14532d 0%, #15803d 55%, #a16207 100%)' }}>
      {/* Background photo */}
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.28 }}
        />
      )}
      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(20,83,45,0.90) 0%, rgba(20,83,45,0.55) 50%, rgba(20,83,45,0.35) 100%)' }}
      />
      {/* Yellow glow orb */}
      <div className="absolute top-0 right-0 w-72 h-72 -translate-y-1/3 translate-x-1/4 rounded-full opacity-15 blur-3xl" style={{ background: '#fde047' }} />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full">
        {breadcrumbs && (
          <nav className="flex items-center gap-1.5 text-xs text-green-300 mb-3 flex-wrap" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.label} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-green-500">›</span>}
                {crumb.page && setPage ? (
                  <button onClick={() => setPage!(crumb.page!)} className="hover:text-white transition-colors">
                    {crumb.label}
                  </button>
                ) : (
                  <span className="text-white font-medium">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-4">
          {icon && (
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl backdrop-blur-sm shrink-0">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: 'Fraunces, serif' }}>{title}</h1>
            {subtitle && <p className="text-green-100/80 text-sm mt-1 max-w-lg leading-relaxed">{subtitle}</p>}
          </div>
        </div>
      </div>
      <div className="relative h-0.5 bg-gradient-to-r from-transparent via-earth-300 to-transparent opacity-60" />
    </div>
  )
}

// ─── Back To Top ─────────────────────────────────────────────────────────────

function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 500)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Kembali ke atas"
      className={`fixed bottom-6 right-6 z-50 w-11 h-11 rounded-2xl text-white font-bold text-lg shadow-xl flex items-center justify-center transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      style={{ background: 'linear-gradient(135deg, #22c55e, #eab308)' }}
    >
      ↑
    </button>
  )
}

// ─── Profile Page ───────────────────────────────────────────────────────────

function ProfilePage({ setPage }: { setPage?: (p: Page) => void }) {
  const pengurus = [
    { jabatan: 'Direktur', nama: 'Bapak Ahmad Syamsul', foto: '👨‍💼' },
    { jabatan: 'Sekretaris', nama: 'Ibu Rahmawati', foto: '👩‍💼' },
    { jabatan: 'Bendahara', nama: 'Bapak Hasrul', foto: '👨‍💼' },
    { jabatan: 'Kepala Unit Pertanian', nama: 'Bapak Sudirman', foto: '👨‍🌾' },
    { jabatan: 'Kepala Unit Peternakan', nama: 'Bapak Nurdin', foto: '👨‍🌾' },
    { jabatan: 'Kepala Unit Kerajinan', nama: 'Ibu Sumiati', foto: '👩‍🎨' },
    { jabatan: 'Kepala Unit Kuliner', nama: 'Ibu Fatimah', foto: '👩‍🍳' },
  ]

  return (
    <div className="pb-12" style={{ background: 'linear-gradient(180deg, #f0fdf4 0%, #fefce8 100%)' }}>
      <PageHeader
        title="Profil BUMDes Coppo Awi"
        subtitle="Badan Usaha Milik Desa yang berdedikasi untuk mengembangkan potensi ekonomi lokal dan meningkatkan kesejahteraan masyarakat Desa Coppo Awi."
        icon="🌿"
        image="https://images.unsplash.com/photo-1500076001090-7a0b6041a2c7?w=1400&h=400&fit=crop&auto=format"
        breadcrumbs={[{ label: 'Beranda' }, { label: 'Profil' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* Sejarah */}
        <section>
          <h2 className="text-2xl font-bold text-stone-800 mb-5" style={{ fontFamily: 'Fraunces, serif' }}>Sejarah Singkat</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-cream-100 rounded-2xl p-6 border border-earth-100">
              <p className="text-stone-600 text-sm leading-relaxed">
                BUMDes Coppo Awi didirikan pada tahun 2019 berdasarkan Peraturan Desa Coppo Awi Nomor 04 Tahun 2019 tentang Pembentukan Badan Usaha Milik Desa. Inisiasi pendirian BUMDes dilakukan oleh pemerintah desa bersama tokoh masyarakat sebagai upaya meningkatkan PADes dan kesejahteraan warga.
              </p>
            </div>
            <div className="bg-forest-50 rounded-2xl p-6 border border-forest-100">
              <p className="text-stone-600 text-sm leading-relaxed">
                Saat ini BUMDes Coppo Awi mengelola empat unit usaha dengan lebih dari 120 anggota aktif. Dengan dukungan tim KKN Tematik, kami tengah mengembangkan sistem pemasaran digital untuk memperluas jangkauan produk unggulan desa ke pasar yang lebih luas.
              </p>
            </div>
          </div>
        </section>

        {/* Visi Misi */}
        <section>
          <h2 className="text-2xl font-bold text-stone-800 mb-5" style={{ fontFamily: 'Fraunces, serif' }}>Visi & Misi</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="text-white rounded-2xl p-7 shadow-md" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}>
              <div className="text-earth-200 text-xs font-semibold uppercase tracking-widest mb-3">Visi</div>
              <p className="text-lg font-semibold leading-snug" style={{ fontFamily: 'Fraunces, serif' }}>
                "Menjadi lembaga ekonomi desa yang mandiri, profesional, dan berkelanjutan untuk kesejahteraan masyarakat Desa Coppo Awi."
              </p>
            </div>
            <div className="bg-white rounded-2xl p-7 border border-earth-100 shadow-sm">
              <div className="text-earth-600 text-xs font-semibold uppercase tracking-widest mb-3">Misi</div>
              <ul className="space-y-3">
                {[
                  'Mengelola potensi sumber daya lokal secara optimal dan berkelanjutan',
                  'Meningkatkan pendapatan asli desa dan kesejahteraan anggota',
                  'Mendorong pertumbuhan ekonomi desa yang inklusif dan berkeadilan',
                  'Mengembangkan usaha berbasis kearifan lokal dan inovasi teknologi',
                ].map((m, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-stone-600">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-forest-100 text-forest-700 text-xs flex items-center justify-center flex-shrink-0 font-semibold">{i + 1}</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Struktur Organisasi */}
        <section>
          <h2 className="text-2xl font-bold text-stone-800 mb-2" style={{ fontFamily: 'Fraunces, serif' }}>Struktur Pengurus</h2>
          <p className="text-stone-500 text-sm mb-6">Periode 2023 — 2026</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {pengurus.map(p => (
              <div key={p.nama} className="bg-white border border-earth-100 rounded-2xl p-4 text-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div className="text-3xl mb-3">{p.foto}</div>
                <div className="text-stone-800 font-semibold text-xs leading-snug mb-1" style={{ fontFamily: 'Fraunces, serif' }}>{p.nama}</div>
                <div className="text-forest-600 text-xs">{p.jabatan}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Legalitas */}
        <section>
          <h2 className="text-2xl font-bold text-stone-800 mb-5" style={{ fontFamily: 'Fraunces, serif' }}>Legalitas</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '📜', label: 'SK Pendirian', detail: 'Perdes Coppo Awi No. 04 Tahun 2019', color: 'border-forest-200 bg-forest-50' },
              { icon: '🏛️', label: 'Nomor Induk Berusaha', detail: 'NIB: 1234567890123', color: 'border-earth-200 bg-earth-50' },
              { icon: '💳', label: 'NPWP Badan Usaha', detail: '00.123.456.7-789.000', color: 'border-amber-200 bg-amber-50' },
            ].map(l => (
              <div key={l.label} className={`rounded-2xl border p-5 ${l.color}`}>
                <div className="text-2xl mb-3">{l.icon}</div>
                <div className="text-xs text-stone-500 font-medium uppercase tracking-wide mb-1">{l.label}</div>
                <div className="text-stone-800 font-semibold text-sm">{l.detail}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

// ─── Catalog Page ───────────────────────────────────────────────────────────

function CatalogPage({ products, setPage, setSelectedProduct }: {
  products: Product[]
  setPage: (p: Page) => void
  setSelectedProduct: (p: Product) => void
}) {
  const [query, setQuery] = useState('')
  const [activeUnit, setActiveUnit] = useState('all')

  const filtered = products.filter(p => {
    const matchUnit = activeUnit === 'all' || p.unitUsaha === activeUnit
    const matchQ = query === '' || p.name.toLowerCase().includes(query.toLowerCase())
    return matchUnit && matchQ
  })

  const units = [
    { id: 'all', label: 'Semua Produk' },
    { id: 'Unit Pertanian', label: '🌾 Pertanian' },
    { id: 'Unit Peternakan', label: '🐄 Peternakan' },
    { id: 'Unit Kerajinan', label: '🧺 Kerajinan' },
    { id: 'Unit Kuliner', label: '🍜 Kuliner' },
  ]

  return (
    <div>
      <PageHeader
        title="Katalog Produk"
        subtitle="Temukan produk berkualitas langsung dari unit-unit usaha BUMDes Coppo Awi"
        icon="🛒"
        image="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1400&h=400&fit=crop&auto=format"
        breadcrumbs={[{ label: 'Beranda', page: 'home' }, { label: 'Katalog' }]}
        setPage={setPage}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Sticky Filter Bar */}
        <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md rounded-2xl border border-forest-100 shadow-md p-4 mb-7">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Cari produk..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-earth-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-white"
              />
            </div>
            <div className="flex flex-wrap gap-2 flex-1">
              {units.map(u => (
                <button
                  key={u.id}
                  onClick={() => setActiveUnit(u.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${activeUnit === u.id
                      ? 'text-white shadow-sm'
                      : 'bg-white border border-earth-200 text-stone-600 hover:border-forest-300 hover:text-forest-700'
                    }`}
                  style={activeUnit === u.id ? { background: 'linear-gradient(135deg, #16a34a, #eab308)' } : {}}
                >
                  {u.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-stone-400 whitespace-nowrap font-medium">{filtered.length} produk</span>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <div className="text-4xl mb-3">🔎</div>
            <p className="font-medium">Produk tidak ditemukan</p>
            <p className="text-sm mt-1">Coba kata kunci lain atau ubah filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => { setSelectedProduct(p); setPage('product-detail') }} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Product Detail Page ────────────────────────────────────────────────────

function ProductDetailPage({ product, setPage, products, setSelectedProduct }: {
  product: Product
  setPage: (p: Page) => void
  products: Product[]
  setSelectedProduct: (p: Product) => void
}) {
  const [qty, setQty] = useState(1)
  const related = products.filter(p => p.unitUsaha === product.unitUsaha && p.id !== product.id).slice(0, 4)

  const waMsg = `Halo BUMDes Coppo Awi, saya ingin memesan:\n\n*${product.name}*\nJumlah: ${qty} ${product.unit}\nHarga: ${fmtPrice(product.price * qty)}\n\nApakah masih tersedia?`
  const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(waMsg)}`

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-400 mb-8">
        <button onClick={() => setPage('home')} className="hover:text-forest-600 transition-colors">Beranda</button>
        <span>/</span>
        <button onClick={() => setPage('catalog')} className="hover:text-forest-600 transition-colors">Katalog</button>
        <span>/</span>
        <span className="text-stone-600">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div>
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-earth-50 shadow-md">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-2">
            <UnitBadge unit={product.unitUsaha} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-800 mt-2 mb-3" style={{ fontFamily: 'Fraunces, serif' }}>
            {product.name}
          </h1>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-3xl font-bold text-forest-700" style={{ fontFamily: 'Fraunces, serif' }}>{fmtPrice(product.price)}</span>
            <span className="text-stone-400 text-sm">/{product.unit}</span>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${product.stock > 0 ? 'bg-forest-100 text-forest-700' : 'bg-red-100 text-red-700'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? 'bg-forest-500' : 'bg-red-500'}`} />
              {product.stock > 0 ? `Stok: ${product.stock} ${product.unit}` : 'Stok Habis'}
            </div>
          </div>

          <p className="text-stone-600 text-sm leading-relaxed mb-6 flex-1">{product.description}</p>

          {/* Qty selector */}
          {product.stock > 0 && (
            <div className="mb-6">
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide block mb-2">Jumlah</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-lg border border-earth-200 text-stone-600 hover:bg-forest-50 hover:border-forest-300 transition-colors font-semibold"
                >
                  −
                </button>
                <span className="w-12 text-center font-semibold text-stone-800">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="w-9 h-9 rounded-lg border border-earth-200 text-stone-600 hover:bg-forest-50 hover:border-forest-300 transition-colors font-semibold"
                >
                  +
                </button>
                <span className="text-xs text-stone-400">{product.unit}</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-stone-700">
                Total: <span className="text-forest-700">{fmtPrice(product.price * qty)}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm transition-colors shadow-sm ${product.stock > 0
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-stone-100 text-stone-400 cursor-not-allowed pointer-events-none'
                }`}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              {product.stock > 0 ? 'Pesan via WhatsApp' : 'Stok Habis'}
            </a>
            <button
              onClick={() => setPage('contact')}
              className="px-6 py-3 rounded-xl border border-earth-200 text-stone-600 font-medium text-sm hover:bg-earth-50 transition-colors"
            >
              Hubungi Kami
            </button>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="text-xl font-bold text-stone-800 mb-6" style={{ fontFamily: 'Fraunces, serif' }}>Produk Lainnya dari {product.unitUsaha}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => { setSelectedProduct(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Contact Page ───────────────────────────────────────────────────────────

function ContactPage({ setPage }: { setPage?: (p: Page) => void }) {
  const [form, setForm] = useState({ nama: '', telepon: '', pesan: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.nama || !form.pesan) return
    const msg = `Halo BUMDes Coppo Awi,\n\nNama: ${form.nama}\nNo. Telepon: ${form.telepon || '-'}\n\nPesan:\n${form.pesan}`
    window.open(`https://wa.me/6281234567890?text=${encodeURIComponent(msg)}`, '_blank')
    setSent(true)
  }

  return (
    <div>
      <PageHeader
        title="Kontak & Pemesanan"
        subtitle="Sampaikan pertanyaan atau pesan Anda. Kami akan merespons melalui WhatsApp."
        icon="📞"
        image="https://images.unsplash.com/photo-1542010589005-d1eacc3918f2?w=1400&h=400&fit=crop&auto=format"
        breadcrumbs={[{ label: 'Beranda', page: 'home' }, { label: 'Kontak' }]}
        setPage={setPage}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Info */}
          <div className="md:col-span-2 space-y-4">
            {[
              { icon: '📍', title: 'Alamat', detail: 'Desa Gattareng, Kec. Marioriwawo, Kab. Soppeng, Sulawesi Selatan' },
              { icon: '📞', title: 'WhatsApp', detail: '+62 812-3456-7890', link: 'https://wa.me/6281234567890' },
              { icon: '✉️', title: 'Email', detail: 'bumdes.coppoawi@gmail.com', link: 'mailto:bumdes.coppoawi@gmail.com' },
              { icon: '🕐', title: 'Jam Operasional', detail: 'Senin – Sabtu: 08.00 – 16.00 WITA' },
            ].map(c => (
              <div key={c.title} className="flex gap-4 bg-white border border-earth-100 rounded-xl p-4 shadow-sm">
                <div className="text-xl mt-0.5">{c.icon}</div>
                <div>
                  <div className="text-xs font-semibold text-stone-500 uppercase tracking-wide">{c.title}</div>
                  {c.link ? (
                    <a href={c.link} target="_blank" rel="noopener noreferrer" className="text-sm text-forest-700 hover:underline mt-0.5 block">
                      {c.detail}
                    </a>
                  ) : (
                    <p className="text-sm text-stone-700 mt-0.5">{c.detail}</p>
                  )}
                </div>
              </div>
            ))}

            {/* WA Direct */}
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors text-sm shadow-sm"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              Chat WhatsApp Langsung
            </a>
          </div>

          {/* Form */}
          <div className="md:col-span-3">
            {sent ? (
              <div className="bg-forest-50 border border-forest-200 rounded-2xl p-10 text-center">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-lg font-bold text-forest-800 mb-2" style={{ fontFamily: 'Fraunces, serif' }}>Pesan Terkirim!</h3>
                <p className="text-stone-500 text-sm">WhatsApp terbuka dengan pesan Anda. Kami akan segera merespons.</p>
                <button onClick={() => setSent(false)} className="mt-5 text-sm font-medium text-forest-600 hover:underline">
                  Kirim pesan lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-earth-100 rounded-2xl p-7 shadow-sm space-y-5">
                <h2 className="text-lg font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Kirim Pesan</h2>
                {[
                  { id: 'nama', label: 'Nama Lengkap *', type: 'text', placeholder: 'Masukkan nama Anda', required: true },
                  { id: 'telepon', label: 'No. WhatsApp', type: 'tel', placeholder: '08xxxxxxxxxx', required: false },
                ].map(f => (
                  <div key={f.id}>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{f.label}</label>
                    <input
                      type={f.type}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={form[f.id as keyof typeof form]}
                      onChange={e => setForm(prev => ({ ...prev, [f.id]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-earth-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-cream-50"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Pesan / Pertanyaan *</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Tulis pesan atau pertanyaan Anda di sini..."
                    value={form.pesan}
                    onChange={e => setForm(prev => ({ ...prev, pesan: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-earth-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 resize-none bg-cream-50"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 bg-forest-700 hover:bg-forest-600 text-white font-semibold rounded-xl transition-colors text-sm shadow-sm"
                >
                  Kirim via WhatsApp
                </button>
                <p className="text-xs text-stone-400 text-center">Pesan akan diteruskan langsung ke WhatsApp kami</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Admin Login ────────────────────────────────────────────────────────────

function AdminLoginPage({ onLogin, setPage }: { onLogin: () => void; setPage: (p: Page) => void }) {
  const [creds, setCreds] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setTimeout(() => {
      if (creds.username === 'admin' && creds.password === 'bumdes2024') {
        onLogin()
      } else {
        setError('Username atau password salah.')
      }
      setLoading(false)
    }, 700)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f3e22 0%, #166534 50%, #0c311a 100%)' }}>
      {/* Background Photo */}
      <img
        src="/bumdes_bg.png"
        alt="Latar Belakang BUMDes"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      {/* Gradient Overlay from Home Page */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(12,49,26,0.6) 0%, transparent 40%, rgba(12,49,26,0.9) 100%)' }} />
      {/* Ambient Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #4ade80, transparent)' }} />
      <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #ffffff, transparent)' }} />
      <div className="relative w-full max-w-sm z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="bg-white/95 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(34,197,94,0.3)] border-4 border-white/20">
            <img src="/logo.png" alt="Logo BUMDes" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white drop-shadow-xl" style={{ fontFamily: 'Fraunces, serif' }}>Panel Admin</h1>
          <p className="text-forest-100 text-xs mt-2 font-semibold tracking-[0.2em] uppercase drop-shadow-md">BUMDes Coppo Awi</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/95 backdrop-blur-xl rounded-3xl p-7 shadow-2xl space-y-5 border border-white/20">
          <h2 className="text-lg font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Masuk ke Sistem</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Username</label>
            <input
              type="text"
              required
              placeholder="admin"
              value={creds.username}
              onChange={e => setCreds(p => ({ ...p, username: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-earth-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={creds.password}
              onChange={e => setCreds(p => ({ ...p, password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-earth-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-forest-700 hover:bg-forest-600 disabled:bg-forest-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors text-sm"
          >
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>

          <div className="text-center text-xs text-stone-400">
            Demo: username <code className="bg-stone-100 px-1 rounded">admin</code> / password <code className="bg-stone-100 px-1 rounded">bumdes2024</code>
          </div>
        </form>

        <button onClick={() => setPage('home')} className="mt-5 w-full text-center text-forest-300 hover:text-white text-sm transition-colors">
          ← Kembali ke Website
        </button>
      </div>
    </div>
  )
}

// ─── Admin Layout ───────────────────────────────────────────────────────────

function AdminLayout({ page, setPage, onLogout, children }: {
  page: Page
  setPage: (p: Page) => void
  onLogout: () => void
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems: { label: string; icon: string; page: Page }[] = [
    { label: 'Dashboard', icon: '📊', page: 'admin-dashboard' },
    { label: 'Kelola Produk', icon: '🛒', page: 'admin-products' },
    { label: 'Kelola Berita', icon: '📰', page: 'admin-news' },
  ]

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-forest-700">
        <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain brightness-0 invert opacity-90" />
        <div>
          <div className="text-xs text-forest-400">Panel Admin</div>
          <div className="text-sm font-bold text-white" style={{ fontFamily: 'Fraunces, serif' }}>BUMDes Coppo Awi</div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(n => (
          <button
            key={n.page}
            onClick={() => { setPage(n.page); setSidebarOpen(false) }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${page === n.page
                ? 'text-white shadow-md'
                : 'text-forest-100 hover:bg-forest-800 hover:text-white'
              }`}
            style={page === n.page ? { background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' } : {}}
          >
            <span className="text-base">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-forest-700 space-y-1">
        <button
          onClick={() => setPage('home')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-forest-300 hover:bg-forest-700 hover:text-white transition-colors"
        >
          <span>🌐</span> Lihat Website
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors"
        >
          <span>🚪</span> Keluar
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0 fixed h-full z-20" style={{ background: 'linear-gradient(180deg, #14532d 0%, #064e3b 100%)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 flex flex-col z-50" style={{ background: 'linear-gradient(180deg, #14532d 0%, #064e3b 100%)' }}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 md:ml-56 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="bg-white border-b border-stone-200 px-4 sm:px-6 h-14 flex items-center gap-3 sticky top-0 z-10">
          <button
            className="md:hidden p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1">
            <span className="text-sm font-semibold text-stone-700">
              {navItems.find(n => n.page === page)?.label ?? 'Admin Panel'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white font-bold shadow-sm" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}>A</div>
            <span className="text-xs text-stone-500 hidden sm:block">Administrator</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

// ─── Admin Dashboard ────────────────────────────────────────────────────────

function AdminDashboard({ products, news, setPage }: {
  products: Product[]
  news: NewsItem[]
  setPage: (p: Page) => void
}) {
  const totalStock = products.reduce((a, b) => a + b.stock, 0)
  const lowStock = products.filter(p => p.stock < 20 && p.stock > 0)

  const stats = [
    { label: 'Total Produk', value: products.length, icon: '🛒', color: 'bg-forest-50 border-forest-200 text-forest-700' },
    { label: 'Unit Usaha', value: 4, icon: '🏪', color: 'bg-amber-50 border-amber-200 text-amber-700' },
    { label: 'Total Stok', value: totalStock, icon: '📦', color: 'bg-earth-50 border-earth-200 text-earth-700' },
    { label: 'Berita Aktif', value: news.length, icon: '📰', color: 'bg-forest-50 border-forest-200 text-forest-700' },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 shadow-sm border border-stone-200 relative overflow-hidden bg-white">
        <div className="absolute inset-0 opacity-15" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }} />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Dashboard</h1>
          <p className="text-stone-600 text-sm mt-1">Selamat datang di panel admin BUMDes Coppo Awi</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
            <div className="text-xl mb-2">{s.icon}</div>
            <div className="text-2xl font-bold" style={{ fontFamily: 'Fraunces, serif' }}>{s.value}</div>
            <div className="text-xs font-medium mt-1 opacity-70">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low stock alert */}
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-stone-700 text-sm" style={{ fontFamily: 'Fraunces, serif' }}>⚠️ Stok Terbatas</h2>
            <button onClick={() => setPage('admin-products')} className="text-xs text-forest-600 hover:underline">Kelola →</button>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-stone-400 text-sm">Semua produk stok cukup ✓</p>
          ) : (
            <ul className="space-y-2">
              {lowStock.map(p => (
                <li key={p.id} className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
                  <span className="text-sm text-stone-700 font-medium">{p.name}</span>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{p.stock} tersisa</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <h2 className="font-bold text-stone-700 text-sm mb-4" style={{ fontFamily: 'Fraunces, serif' }}>🚀 Aksi Cepat</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Tambah Produk', icon: '➕', page: 'admin-products' as Page, color: 'bg-forest-50 hover:bg-forest-100 text-forest-700 border-forest-200' },
              { label: 'Tambah Berita', icon: '📝', page: 'admin-news' as Page, color: 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200' },
              { label: 'Lihat Katalog', icon: '🛍️', page: 'catalog' as Page, color: 'bg-earth-50 hover:bg-earth-100 text-earth-700 border-earth-200' },
              { label: 'Kelola Berita', icon: '📰', page: 'admin-news' as Page, color: 'bg-forest-50 hover:bg-forest-100 text-forest-700 border-forest-200' },
            ].map(a => (
              <button
                key={a.label}
                onClick={() => setPage(a.page)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-xs font-medium transition-colors ${a.color}`}
              >
                <span className="text-2xl">{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent products table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <h2 className="font-bold text-stone-700 text-sm" style={{ fontFamily: 'Fraunces, serif' }}>Produk Terbaru</h2>
          <button onClick={() => setPage('admin-products')} className="text-xs text-forest-600 hover:underline">Lihat semua →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['Produk', 'Unit Usaha', 'Harga', 'Stok'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 5).map((p, i) => (
                <tr key={p.id} className={`border-b border-stone-50 hover:bg-stone-50 transition-colors ${i % 2 === 0 ? '' : 'bg-stone-50/40'}`}>
                  <td className="px-5 py-3 font-medium text-stone-700">{p.name}</td>
                  <td className="px-5 py-3"><UnitBadge unit={p.unitUsaha} /></td>
                  <td className="px-5 py-3 text-stone-600">{fmtPrice(p.price)}/{p.unit}</td>
                  <td className="px-5 py-3"><StockPill stock={p.stock} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── Admin Products Page ────────────────────────────────────────────────────

const EMPTY_PRODUCT: Omit<Product, 'id'> = { name: '', price: 0, unit: 'kg', unitUsaha: 'Unit Pertanian', description: '', stock: 0, image: '', featured: false }

function AdminProducts({ products, onSave, onDelete }: {
  products: Product[]
  onSave: (product: Omit<Product, 'id'>, editing: Product | null) => Promise<void>
  onDelete: (id: number) => Promise<void>
}) {
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null })
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY_PRODUCT)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [file, setFile] = useState<File | null>(null)

  const filtered = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))

  const openAdd = () => { setForm(EMPTY_PRODUCT); setModal({ open: true, editing: null }); setFile(null); }
  const openEdit = (p: Product) => { setForm({ name: p.name, price: p.price, unit: p.unit, unitUsaha: p.unitUsaha, description: p.description, stock: p.stock, image: p.image, featured: p.featured }); setModal({ open: true, editing: p }); setFile(null); }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    let finalImage = form.image;
    if (file) {
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (res.ok) {
          const data = await res.json();
          finalImage = data.url;
        }
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
    try {
      await onSave({ ...form, image: finalImage }, modal.editing)
      setModal({ open: false, editing: null })
      setFile(null)
    } catch (err: any) {
      alert(`Gagal menyimpan produk: Pastikan server backend menyala! (Error: ${err.message || 'Unknown'})`)
    }
  }

  const handleDelete = async (id: number) => {
    await onDelete(id)
    setDeleteConfirm(null)
  }

  const units = ['Unit Pertanian', 'Unit Peternakan', 'Unit Kerajinan', 'Unit Kuliner']

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Kelola Produk</h1>
          <p className="text-stone-400 text-sm">{products.length} produk terdaftar</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 text-white text-sm font-medium rounded-xl transition-all hover:opacity-90 shadow-sm"
          style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}
        >
          + Tambah Produk
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
        <input
          type="text"
          placeholder="Cari produk..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['Produk', 'Unit Usaha', 'Harga', 'Stok', 'Unggulan', 'Aksi'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-stone-400 text-sm">Tidak ada produk ditemukan</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-earth-50 flex-shrink-0">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                      <div>
                        <div className="font-medium text-stone-800 text-xs">{p.name}</div>
                        <div className="text-stone-400 text-xs">/{p.unit}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><UnitBadge unit={p.unitUsaha} /></td>
                  <td className="px-4 py-3 text-stone-700 font-medium">{fmtPrice(p.price)}</td>
                  <td className="px-4 py-3"><StockPill stock={p.stock} /></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${p.featured ? 'text-amber-600' : 'text-stone-400'}`}>
                      {p.featured ? '⭐ Ya' : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="px-2.5 py-1 text-xs bg-forest-50 text-forest-700 rounded-lg hover:bg-forest-100 transition-colors font-medium">Edit</button>
                      {deleteConfirm === p.id ? (
                        <span className="flex gap-1">
                          <button onClick={() => handleDelete(p.id)} className="px-2 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">Hapus?</button>
                          <button onClick={() => setDeleteConfirm(null)} className="px-2 py-1 text-xs bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors">Batal</button>
                        </span>
                      ) : (
                        <button onClick={() => setDeleteConfirm(p.id)} className="px-2.5 py-1 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">Hapus</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 sticky top-0 bg-white">
              <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>
                {modal.editing ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button onClick={() => setModal({ open: false, editing: null })} className="text-stone-400 hover:text-stone-600 text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Nama Produk *</label>
                <input required type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" placeholder="Nama produk" />
              </div>

              {/* Unit usaha */}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Unit Usaha *</label>
                <select value={form.unitUsaha} onChange={e => setForm(f => ({ ...f, unitUsaha: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-white">
                  {units.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              {/* Price & Unit */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Harga (Rp) *</label>
                  <input required type="number" min={0} value={form.price || ''} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" placeholder="15000" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Satuan *</label>
                  <input required type="text" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" placeholder="kg, pcs, botol..." />
                </div>
              </div>

              {/* Stock */}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Stok</label>
                <input type="number" min={0} value={form.stock || ''} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" placeholder="0" />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Deskripsi *</label>
                <textarea required rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 resize-none" placeholder="Deskripsi produk..." />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Foto Produk</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-white" />
                {form.image && !file && <p className="text-xs text-stone-500 mt-1">Foto saat ini: <a href={form.image} target="_blank" className="text-forest-600 underline">Lihat Foto</a></p>}
                {file && <p className="text-xs text-forest-600 mt-1">Akan diunggah: {file.name}</p>}
              </div>

              {/* Featured */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="sr-only" />
                  <div className={`w-10 h-5 rounded-full transition-colors ${form.featured ? 'bg-forest-600' : 'bg-stone-300'}`} />
                  <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.featured ? 'translate-x-5' : ''}`} />
                </div>
                <span className="text-sm text-stone-600 font-medium">Tampilkan sebagai produk unggulan</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-2.5 text-white text-sm font-semibold rounded-xl transition-all hover:opacity-90 shadow-sm" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}>
                  {modal.editing ? 'Simpan Perubahan' : 'Tambah Produk'}
                </button>
                <button type="button" onClick={() => setModal({ open: false, editing: null })} className="px-5 py-2.5 border border-stone-200 text-stone-600 text-sm font-medium rounded-xl hover:bg-stone-50 transition-colors">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Admin News Page ────────────────────────────────────────────────────────

function AdminNews({ news, onSave, onDelete }: {
  news: NewsItem[]
  onSave: (item: Omit<NewsItem, 'id'>, editing: NewsItem | null) => Promise<void>
  onDelete: (id: number) => Promise<void>
}) {
  const EMPTY: Omit<NewsItem, 'id'> = { title: '', date: new Date().toISOString().slice(0, 10), excerpt: '', image: '', category: 'Kegiatan' }
  const [modal, setModal] = useState<{ open: boolean; editing: NewsItem | null }>({ open: false, editing: null })
  const [form, setForm] = useState<Omit<NewsItem, 'id'>>(EMPTY)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [file, setFile] = useState<File | null>(null)

  const openAdd = () => { setForm(EMPTY); setModal({ open: true, editing: null }); setFile(null); }
  const openEdit = (n: NewsItem) => { setForm({ title: n.title, date: n.date, excerpt: n.excerpt, image: n.image, category: n.category }); setModal({ open: true, editing: n }); setFile(null); }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    let finalImage = form.image;
    if (file) {
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (res.ok) {
          const data = await res.json();
          finalImage = data.url;
        }
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
    try {
      await onSave({ ...form, image: finalImage }, modal.editing)
      setModal({ open: false, editing: null })
      setFile(null)
    } catch (err: any) {
      alert(`Gagal menyimpan berita: Pastikan server backend menyala! (Error: ${err.message || 'Unknown'})`)
    }
  }

  const categories = ['Kegiatan', 'Prestasi', 'Digitalisasi', 'Pengumuman', 'Lainnya']

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>Kelola Berita</h1>
          <p className="text-stone-400 text-sm">{news.length} berita/kegiatan</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2 text-white text-sm font-medium rounded-xl transition-all hover:opacity-90 shadow-sm" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}>
          + Tambah Berita
        </button>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {news.map(n => (
          <div key={n.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="h-36 bg-earth-50 overflow-hidden">
              <img src={n.image} alt={n.title} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Badge label={n.category} variant="green" />
                <span className="text-xs text-stone-400">{fmtDate(n.date)}</span>
              </div>
              <h3 className="text-sm font-semibold text-stone-800 mb-1 line-clamp-2">{n.title}</h3>
              <p className="text-xs text-stone-500 line-clamp-2">{n.excerpt}</p>
            </div>
            <div className="flex gap-2 px-4 pb-4">
              <button onClick={() => openEdit(n)} className="flex-1 py-1.5 text-xs bg-forest-50 text-forest-700 rounded-lg hover:bg-forest-100 transition-colors font-medium">Edit</button>
              {deleteConfirm === n.id ? (
                <span className="flex gap-1 flex-1">
                  <button onClick={() => onDelete(n.id).then(() => setDeleteConfirm(null))} className="flex-1 py-1.5 text-xs bg-red-600 text-white rounded-lg font-medium">Hapus?</button>
                  <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-1.5 text-xs bg-stone-100 text-stone-600 rounded-lg">Batal</button>
                </span>
              ) : (
                <button onClick={() => setDeleteConfirm(n.id)} className="flex-1 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">Hapus</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 sticky top-0 bg-white">
              <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Fraunces, serif' }}>
                {modal.editing ? 'Edit Berita' : 'Tambah Berita Baru'}
              </h2>
              <button onClick={() => setModal({ open: false, editing: null })} className="text-stone-400 hover:text-stone-600 text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Judul Berita *</label>
                <input required type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" placeholder="Judul berita..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Tanggal *</label>
                  <input required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Kategori</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-white">
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Ringkasan *</label>
                <textarea required rows={4} value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 resize-none" placeholder="Ringkasan berita..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Foto Berita</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 bg-white" />
                {form.image && !file && <p className="text-xs text-stone-500 mt-1">Foto saat ini: <a href={form.image} target="_blank" className="text-forest-600 underline">Lihat Foto</a></p>}
                {file && <p className="text-xs text-forest-600 mt-1">Akan diunggah: {file.name}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-2.5 text-white text-sm font-semibold rounded-xl transition-all hover:opacity-90 shadow-sm" style={{ background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' }}>
                  {modal.editing ? 'Simpan Perubahan' : 'Tambah Berita'}
                </button>
                <button type="button" onClick={() => setModal({ open: false, editing: null })} className="px-5 py-2.5 border border-stone-200 text-stone-600 text-sm font-medium rounded-xl hover:bg-stone-50 transition-colors">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── News Page ─────────────────────────────────────────────────────────────

const NEWS_CATEGORIES = ['Semua', 'Prestasi', 'Digitalisasi', 'Kegiatan', 'Pertanian', 'Sosial']

function NewsPage({ news, setPage, setSelectedNews }: {
  news: NewsItem[]
  setPage: (p: Page) => void
  setSelectedNews: (n: NewsItem) => void
}) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')

  const filtered = news.filter(n => {
    const matchCat = activeCategory === 'Semua' || n.category === activeCategory
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const handleOpen = (item: NewsItem) => {
    setSelectedNews(item)
    setPage('news-detail')
  }

  return (
    <div className="pb-12 min-h-screen" style={{ background: 'linear-gradient(180deg, #f0fdf4 0%, #fefce8 100%)' }}>
      <PageHeader
        title="Berita & Artikel"
        subtitle="Ikuti perkembangan terbaru kegiatan, prestasi, dan program BUMDes Coppo Awi."
        icon="📰"
        image="https://images.unsplash.com/photo-1500076001090-7a0b6041a2c7?w=1400&h=400&fit=crop&auto=format"
        breadcrumbs={[{ label: 'Beranda', page: 'home' }, { label: 'Berita' }]}
        setPage={setPage}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-base">🔍</span>
            <input
              type="text"
              placeholder="Cari berita..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-earth-200 bg-white text-sm text-stone-700 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-400 transition"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {NEWS_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-150 border ${activeCategory === cat
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-stone-600 border-earth-200 hover:border-forest-300 hover:text-forest-700'
                  }`}
                style={activeCategory === cat ? { background: 'linear-gradient(135deg, #166534 0%, #ca8a04 100%)' } : {}}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <div className="text-5xl mb-4">📰</div>
            <p className="text-sm">Tidak ada berita yang ditemukan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => handleOpen(item)}
                className="group text-left bg-white rounded-2xl overflow-hidden border border-earth-100 hover:border-forest-300 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
              >
                <div className="aspect-[16/9] overflow-hidden bg-earth-50 relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {idx === 0 && activeCategory === 'Semua' && (
                    <span className="absolute top-3 left-3 bg-forest-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      Terbaru
                    </span>
                  )}
                  <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-stone-600 text-xs font-medium px-2.5 py-1 rounded-full border border-earth-100">
                    {item.category}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-xs text-stone-400 mb-2">{fmtDate(item.date)}</p>
                  <h2 className="font-bold text-stone-800 text-sm leading-snug mb-2 group-hover:text-forest-700 transition-colors line-clamp-2" style={{ fontFamily: 'Fraunces, serif' }}>
                    {item.title}
                  </h2>
                  <p className="text-stone-500 text-xs leading-relaxed line-clamp-3">{item.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-stone-400">{item.author ?? 'Tim Redaksi'}</span>
                    <span className="text-xs font-semibold text-forest-700 group-hover:underline">Baca →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── News Detail Page ───────────────────────────────────────────────────────

function NewsDetailPage({ item, news, setPage, setSelectedNews }: {
  item: NewsItem
  news: NewsItem[]
  setPage: (p: Page) => void
  setSelectedNews: (n: NewsItem) => void
}) {
  const related = news.filter(n => n.id !== item.id && n.category === item.category).slice(0, 3)
  const paragraphs = (item.content ?? item.excerpt).split('\n\n')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Back button */}
      <button
        onClick={() => setPage('news')}
        className="inline-flex items-center gap-2 text-forest-700 hover:text-forest-600 text-sm font-medium mb-8 group"
      >
        <span className="group-hover:-translate-x-1 transition-transform">←</span>
        Kembali ke Berita
      </button>

      {/* Article Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="bg-forest-100 text-forest-700 text-xs font-semibold px-3 py-1 rounded-full border border-forest-200">
            {item.category}
          </span>
          <span className="text-stone-400 text-xs">{fmtDate(item.date)}</span>
          {item.author && <span className="text-stone-400 text-xs">· ✍️ {item.author}</span>}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-stone-900 leading-tight mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
          {item.title}
        </h1>
        <p className="text-stone-500 text-base leading-relaxed border-l-4 border-forest-400 pl-4 italic">
          {item.excerpt}
        </p>
      </div>

      {/* Hero Image */}
      <div className="rounded-2xl overflow-hidden aspect-[16/7] bg-earth-100 mb-8 shadow-md">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Article Body */}
      <article className="prose prose-stone max-w-none">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-stone-700 text-sm sm:text-base leading-relaxed mb-5">
            {para}
          </p>
        ))}
      </article>

      {/* Share / action bar */}
      <div className="mt-10 pt-6 border-t border-earth-100 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => setPage('news')}
          className="text-sm font-medium text-forest-700 hover:text-forest-600 border border-forest-300 hover:border-forest-400 px-5 py-2.5 rounded-xl transition-colors"
        >
          ← Lihat Berita Lainnya
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(item.title + ' - BUMDes Coppo Awi')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-xl transition-colors"
        >
          💬 Bagikan via WhatsApp
        </a>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-stone-800 mb-5" style={{ fontFamily: 'Fraunces, serif' }}>Artikel Terkait</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(r => (
              <button
                key={r.id}
                onClick={() => { setSelectedNews(r); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className="group text-left bg-white rounded-2xl overflow-hidden border border-earth-100 hover:border-forest-300 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img src={r.image} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4">
                  <p className="text-xs text-stone-400 mb-1">{fmtDate(r.date)}</p>
                  <h3 className="font-bold text-stone-800 text-xs leading-snug group-hover:text-forest-700 transition-colors line-clamp-2" style={{ fontFamily: 'Fraunces, serif' }}>
                    {r.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

// ─── Main App ───────────────────────────────────────────────────────────────

function AppContent() {
  const [page, setPage] = useState<Page>(() => window.location.pathname === '/admin' ? 'admin-login' : 'home')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const queryClient = useQueryClient()
  const productsQuery = useListProducts()
  const newsQuery = useListNews()
  const createProductMutation = useCreateProduct()
  const updateProductMutation = useUpdateProduct()
  const deleteProductMutation = useDeleteProduct()
  const createNewsMutation = useCreateNews()
  const updateNewsMutation = useUpdateNews()
  const deleteNewsMutation = useDeleteNews()
  const products = Array.isArray(productsQuery.data) ? productsQuery.data : INIT_PRODUCTS
  const news = Array.isArray(newsQuery.data) ? newsQuery.data : INIT_NEWS
  const saveProduct = async (form: Omit<Product, 'id'>, editing: Product | null) => {
    const data: ProductInput = form
    if (editing) {
      await updateProductMutation.mutateAsync({ id: editing.id, data })
    } else {
      await createProductMutation.mutateAsync({ data })
    }
    await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() })
  }

  const deleteProduct = async (id: number) => {
    await deleteProductMutation.mutateAsync({ id })
    await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() })
  }

  const saveNews = async (form: Omit<NewsItem, 'id'>, editing: NewsItem | null) => {
    const data: NewsInput = form
    if (editing) {
      await updateNewsMutation.mutateAsync({ id: editing.id, data })
    } else {
      await createNewsMutation.mutateAsync({ data })
    }
    await queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() })
  }

  const deleteNews = async (id: number) => {
    await deleteNewsMutation.mutateAsync({ id })
    await queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() })
  }

  const navigate = (p: Page) => {
    setPage(p)
    window.history.replaceState({}, '', p.startsWith('admin') ? '/admin' : '/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogin = () => {
    setIsAdmin(true)
    navigate('admin-dashboard')
  }

  const handleLogout = () => {
    setIsAdmin(false)
    navigate('home')
  }

  // Admin pages
  if (page === 'admin-login') {
    return <AdminLoginPage onLogin={handleLogin} setPage={navigate} />
  }

  if (isAdmin && page.startsWith('admin-')) {
    return (
      <AdminLayout page={page} setPage={navigate} onLogout={handleLogout}>
        {page === 'admin-dashboard' && <AdminDashboard products={products} news={news} setPage={navigate} />}
        {page === 'admin-products' && <AdminProducts products={products} onSave={saveProduct} onDelete={deleteProduct} />}
        {page === 'admin-news' && <AdminNews news={news} onSave={saveNews} onDelete={deleteNews} />}
      </AdminLayout>
    )
  }

  // Public pages
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar page={page} setPage={navigate} />
      <main className="flex-1">
        {page === 'home' && (
          <HomePage setPage={navigate} products={products} setSelectedProduct={setSelectedProduct} />
        )}
        {page === 'profile' && <ProfilePage />}
        {page === 'catalog' && (
          <CatalogPage products={products} setPage={navigate} setSelectedProduct={setSelectedProduct} />
        )}
        {page === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            setPage={navigate}
            products={products}
            setSelectedProduct={setSelectedProduct}
          />
        )}
        {page === 'news' && (
          <NewsPage news={news} setPage={navigate} setSelectedNews={setSelectedNews} />
        )}
        {page === 'news-detail' && selectedNews && (
          <NewsDetailPage item={selectedNews} news={news} setPage={navigate} setSelectedNews={setSelectedNews} />
        )}
        {page === 'contact' && <ContactPage setPage={navigate} />}
      </main>
      <Footer setPage={navigate} />
      <BackToTop />
    </div>
  )
}

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  )
}

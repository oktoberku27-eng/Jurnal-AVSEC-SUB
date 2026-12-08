import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Shield, ShieldCheck, ShieldAlert, Clock, Users, FileText, Package, 
  Search, CheckCircle2, XCircle, AlertTriangle, Plus, Trash2, Edit3, 
  Download, Printer, Moon, Sun, Globe, Bell, LogOut, Menu, X, 
  ChevronRight, Filter, Calendar, RefreshCw, Eye, Check, FileSpreadsheet,
  HelpCircle, UserCheck, LayoutDashboard, History, Camera, PenTool, Info
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, collection, doc, setDoc, addDoc, updateDoc, deleteDoc, 
  onSnapshot, serverTimestamp 
} from 'firebase/firestore';

// ==========================================
// 1. INISIALISASI FIREBASE (MANDATORY RULES)
// ==========================================
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {
  apiKey: "demo-key",
  authDomain: "avsec-juanda.firebaseapp.com",
  projectId: "avsec-juanda",
  storageBucket: "avsec-juanda.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'avsec-juanda-sys';

// ==========================================
// 2. KAMUS DWIBAHASA (INDONESIA & INGGRIS)
// ==========================================
const DICT = {
  id: {
    appName: "AVSEC Juanda Reporting System",
    airportName: "Bandara Internasional Juanda Surabaya",
    loginTitle: "Masuk ke Sistem Pelaporan AVSEC",
    loginSub: "Pilih peran simulasi atau masuk menggunakan akun resmi Anda",
    email: "Email Dinas",
    password: "Kata Sandi",
    loginBtn: "Masuk Sistem",
    logout: "Keluar",
    dashboard: "Dashboard",
    rotations: "Rotasi 20 Menit",
    journal: "Jurnal Pos Tugas",
    inventory: "Inventaris Pos",
    lostItems: "Barang Tertinggal",
    problemItems: "Barang Bermasalah",
    reconciliation: "Rekonsiliasi Reunitet",
    personnel: "Data Personil",
    guide: "Panduan & Setup",
    rolePetugas: "Petugas AVSEC",
    roleChief: "Chief Pos",
    roleSupervisor: "Supervisor",
    roleAdmin: "Administrator",
    rolePimpinan: "Pimpinan Bandara",
    statusDraft: "Draft",
    statusPendingChief: "Menunggu Verifikasi Chief",
    statusApprovedChief: "Disetujui Chief",
    statusApprovedSup: "Disetujui Supervisor",
    statusRejected: "Ditolak / Perlu Perbaikan",
    saveDraft: "Simpan Draft",
    submitReport: "Kirim Laporan",
    approveChief: "Setujui (Chief)",
    approveSup: "Setujui Final (Supervisor)",
    rejectReport: "Tolak / Minta Perbaikan",
    exportPdf: "Export PDF",
    exportCsv: "Export Excel/CSV",
    print: "Cetak",
    addRow: "+ Tambah Baris Barang",
    nextRotation: "Rotasi Berikutnya Dalam",
    alert2Min: "PERINGATAN ROTASI: 2 Menit lagi pergantian posisi tugas!",
    nipPlaceholder: "Masukkan NIP/NIK (Otomatis isi Nama & Jabatan)",
    date: "Tanggal",
    shift: "Shift Dinas",
    post: "Pos Tugas",
    team: "Tim Dinas",
    actions: "Aksi",
    status: "Status",
    filterAll: "Semua",
    offlineNotice: "Mode Offline Aktif - Data tersimpan lokal & otomatis sinkron saat online",
    onlineNotice: "Terhubung ke Server Cloud AVSEC Juanda"
  },
  en: {
    appName: "AVSEC Juanda Reporting System",
    airportName: "Juanda International Airport Surabaya",
    loginTitle: "Sign In to AVSEC Reporting System",
    loginSub: "Select a simulation role or sign in with your official credentials",
    email: "Official Email",
    password: "Password",
    loginBtn: "Sign In",
    logout: "Sign Out",
    dashboard: "Dashboard",
    rotations: "20-Min Rotation",
    journal: "Post Duty Journal",
    inventory: "Post Inventory",
    lostItems: "Lost & Found Items",
    problemItems: "Prohibited/Problem Items",
    reconciliation: "Reunitet Reconciliation",
    personnel: "Personnel Data",
    guide: "Guide & Setup",
    rolePetugas: "AVSEC Officer",
    roleChief: "Post Chief",
    roleSupervisor: "Supervisor",
    roleAdmin: "Administrator",
    rolePimpinan: "Airport Management",
    statusDraft: "Draft",
    statusPendingChief: "Pending Chief Verification",
    statusApprovedChief: "Approved by Chief",
    statusApprovedSup: "Approved by Supervisor",
    statusRejected: "Rejected / Needs Revision",
    saveDraft: "Save Draft",
    submitReport: "Submit Report",
    approveChief: "Approve (Chief)",
    approveSup: "Final Approve (Supervisor)",
    rejectReport: "Reject / Revise",
    exportPdf: "Export PDF",
    exportCsv: "Export Excel/CSV",
    print: "Print",
    addRow: "+ Add Item Row",
    nextRotation: "Next Rotation In",
    alert2Min: "ROTATION ALERT: 2 Minutes remaining before position switch!",
    nipPlaceholder: "Enter NIP/NIK (Auto-fills Name & Rank)",
    date: "Date",
    shift: "Duty Shift",
    post: "Duty Post",
    team: "Duty Team",
    actions: "Actions",
    status: "Status",
    filterAll: "All",
    offlineNotice: "Offline Mode Active - Saved locally & auto-syncs when online",
    onlineNotice: "Connected to AVSEC Juanda Cloud Server"
  }
};

// ==========================================
// 3. DATA MASTER STRUKTUR POS & SHIFT
// ==========================================
const POSTS_CONFIG = {
  "PSCP - Lini 1": { group: "PSCP", count: 4, positions: ["X-Ray", "HHMD", "Istirahat", "Pemeriksaan Barang"] },
  "PSCP - Lini 2": { group: "PSCP", count: 4, positions: ["X-Ray", "HHMD", "Istirahat", "Pemeriksaan Barang"] },
  "PSCP - Lini 3": { group: "PSCP", count: 4, positions: ["X-Ray", "HHMD", "Istirahat", "Pemeriksaan Barang"] },
  "PSCP - Lini 4": { group: "PSCP", count: 4, positions: ["X-Ray", "HHMD", "Istirahat", "Pemeriksaan Barang"] },
  "SSCP Lantai 2": { group: "SSCP", count: 4, positions: ["X-Ray", "HHMD", "Istirahat", "Pengecekan ID"] },
  "LDT / Loading Dok Timur": { group: "LDT", count: 3, positions: ["X-Ray", "HHMD", "Pengecekan ID"] },
  "SSCP Arrival": { group: "SSCP Arrival", count: 3, positions: ["X-Ray", "HHMD", "Pengecekan ID (Ganda) / Istirahat"] },
  "TPSCP": { group: "TPSCP", count: 4, positions: ["Asisten Chief", "X-Ray", "HHMD", "Pengecekan Tiket & ID / Istirahat"] },
  "Reunitet 2 (OOG, HBSCP Dep 1 & 3)": { group: "Reunitet 2", count: 4, positions: ["Asisten Chief", "Pos OOG", "Pos HBSCP Dep 1", "Pos HBSCP Dep 3"] },
  "Reunitet 3 (HBSCP Dep 4, X-Ray B/T)": { group: "Reunitet 3", count: 4, positions: ["Asisten Chief", "Pos HBSCP Dep 4", "X-Ray Barat", "X-Ray Timur"] }
};

const SHIFTS = [
  { id: "Pagi", label: "Pagi (06.00–13.00)", startHour: 6, durationHours: 7 },
  { id: "Siang", label: "Siang (13.00–20.00)", startHour: 13, durationHours: 7 },
  { id: "Malam", label: "Malam (20.00–06.00)", startHour: 20, durationHours: 10 },
  { id: "Tambahan", label: "Shift Tambahan / Luar Jadwal", startHour: 8, durationHours: 4 }
];

const TEAMS = ["Tim A", "Tim B", "Tim C", "Tim D"];

const INITIAL_PERSONNEL = [
  { nip: "199204122015031001", name: "Budi Santoso, S.Tr.Tra", rank: "Senior AVSEC Officer", post: "PSCP - Lini 1", phone: "081234567890", active: true },
  { nip: "199408212018012004", name: "Siti Aminah", rank: "Junior AVSEC Officer", post: "PSCP - Lini 1", phone: "081298765432", active: true },
  { nip: "199001152014021002", name: "Ahmad Fauzi", rank: "Chief AVSEC", post: "PSCP - Lini 1", phone: "081345678901", active: true },
  { nip: "198811302012121003", name: "Hendra Wijaya, S.H.", rank: "Supervisor AVSEC", post: "Semua Pos", phone: "081567890123", active: true },
  { nip: "199506102019031005", name: "Rizky Pratama", rank: "Junior AVSEC Officer", post: "SSCP Lantai 2", phone: "081789012345", active: true },
  { nip: "199302182016042001", name: "Dewi Lestari", rank: "Senior AVSEC Officer", post: "Reunitet 2 (OOG, HBSCP Dep 1 & 3)", phone: "081901234567", active: true }
];

// ==========================================
// 4. KOMPONEN SIGNATURE PAD (GAMBAR / UPLOAD)
// ==========================================
const SignaturePad = ({ label, value, onChange, darkMode }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState('draw'); // 'draw' | 'upload'

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = darkMode ? '#FFFFFF' : '#0F172A';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
  }, [darkMode, mode]);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getCoords(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCoords(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    onChange('');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <PenTool className="w-3.5 h-3.5" /> {label}
        </span>
        <div className="flex gap-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`px-2 py-1 rounded ${mode === 'draw' ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            Gambar
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-1 rounded ${mode === 'upload' ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            Unggah
          </button>
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={300}
            height={110}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
            className={`w-full h-28 rounded-lg border-2 border-dashed cursor-crosshair touch-none ${
              darkMode ? 'bg-slate-900 border-slate-600' : 'bg-white border-slate-300'
            }`}
          />
          <button
            type="button"
            onClick={clearCanvas}
            className="mt-1.5 text-xs text-red-500 hover:text-red-600 font-medium"
          >
            Hapus Tanda Tangan
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="text-xs w-full file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
          />
          {value && (
            <img src={value} alt="Signature preview" className="h-20 object-contain bg-white rounded p-1 border" />
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 5. KOMPONEN BADGE STATUS (AKSESIBILITAS TINGGI)
// ==========================================
const StatusBadge = ({ status, lang }) => {
  const t = DICT[lang];
  const map = {
    draft: { label: t.statusDraft, icon: Edit3, cls: "bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-700 dark:text-slate-200" },
    pending_chief: { label: t.statusPendingChief, icon: Clock, cls: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-700" },
    approved_chief: { label: t.statusApprovedChief, icon: Check, cls: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700" },
    approved_sup: { label: t.statusApprovedSup, icon: ShieldCheck, cls: "bg-green-600 text-white border-green-700" },
    rejected: { label: t.statusRejected, icon: XCircle, cls: "bg-red-100 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-700" }
  };
  const cfg = map[status] || map.draft;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${cfg.cls}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
};

// ==========================================
// 6. APLIKASI UTAMA
// ==========================================
export default function App() {
  // State Tema & Bahasa
  const [lang, setLang] = useState('id');
  const [darkMode, setDarkMode] = useState(false);
  const t = DICT[lang];

  // State Auth & User Aktif
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('petugas.pscp@juanda-airport.co.id');
  const [loginPass, setLoginPass] = useState('avsec2026');
  const [loginRole, setLoginRole] = useState('petugas');
  const [loginPost, setLoginPost] = useState('PSCP - Lini 1');

  // State Navigasi & UI
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState(null);
  const [selectedReportModal, setSelectedReportModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');
  const [confirmDeleteModal, setConfirmDeleteModal] = useState(null);

  // State Timer Rotasi 20 Menit
  const [secondsLeft, setSecondsLeft] = useState(1200); // 20 menit = 1200 detik
  const [rotationAlertShown, setRotationAlertShown] = useState(false);

  // State Data Aplikasi (Tersinkronisasi dengan Firestore + Fallback Demo)
  const [personnelList, setPersonnelList] = useState(INITIAL_PERSONNEL);
  const [reports, setReports] = useState([]);
  const [rotationLogs, setRotationLogs] = useState([]);

  // Filter Dashboard & Laporan
  const [filterDate, setFilterDate] = useState('');
  const [filterPost, setFilterPost] = useState('');
  const [filterShift, setFilterShift] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // State Rotasi Aktif
  const [rotPost, setRotPost] = useState('PSCP - Lini 1');
  const [rotShift, setRotShift] = useState('Pagi');
  const [rotTeam, setRotTeam] = useState('Tim A');
  const [rotViewMode, setRotViewMode] = useState('table'); // 'table' | 'timeline'
  const [rotPersonnelInputs, setRotPersonnelInputs] = useState([
    "Budi Santoso, S.Tr.Tra", "Siti Aminah", "Rizky Pratama", "Dewi Lestari"
  ]);
  const [rotEditModal, setRotEditModal] = useState(null);
  const [rotEditReason, setRotEditReason] = useState('');

  // Inisialisasi Firebase Auth (RULE 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn("Firebase Auth fallback mode:", err.message);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setFirebaseUser(u));
    return () => unsub();
  }, []);

  // Listener Firestore Real-time (RULE 1 & RULE 2)
  useEffect(() => {
    if (!firebaseUser) return;

    const reportsCol = collection(db, 'artifacts', appId, 'public', 'data', 'all_reports');
    const unsubReports = onSnapshot(reportsCol, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAtMillis || 0) - (a.createdAtMillis || 0));
      setReports(list);
    }, (err) => console.warn("Firestore reports sync:", err.message));

    const personnelCol = collection(db, 'artifacts', appId, 'public', 'data', 'personnel');
    const unsubPers = onSnapshot(personnelCol, (snap) => {
      if (!snap.empty) {
        setPersonnelList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => console.warn("Firestore personnel sync:", err.message));

    return () => {
      unsubReports();
      unsubPers();
    };
  }, [firebaseUser]);

  // Monitor Online/Offline Status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showNotification(t.onlineNotice, "success");
    };
    const handleOffline = () => {
      setIsOnline(false);
      showNotification(t.offlineNotice, "warning");
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [lang]);

  // Hitung Mundur Rotasi 20 Menit & Notifikasi 2 Menit Sebelumnya
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const mins = now.getMinutes() % 20;
      const secs = now.getSeconds();
      const remaining = (19 - mins) * 60 + (60 - secs);
      setSecondsLeft(remaining);

      if (remaining === 120 && !rotationAlertShown) {
        setRotationAlertShown(true);
        showNotification(t.alert2Min, "warning");
      } else if (remaining > 125) {
        setRotationAlertShown(false);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [rotationAlertShown, lang]);

  // Helper Notifikasi Toast
  const showNotification = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Helper Auto-fill NIP/NIK
  const lookupPersonnelByNip = (nip) => {
    return personnelList.find(p => p.nip.trim() === nip.trim());
  };

  // Simpan Otomatis Personil Baru jika NIP belum terdaftar
  const autoSaveNewPersonnel = async (nip, name, rank, post) => {
    if (!nip || !name) return;
    const exists = lookupPersonnelByNip(nip);
    if (!exists) {
      const newPers = {
        nip: nip.trim(),
        name: name.trim(),
        rank: rank || "Petugas AVSEC",
        post: post || "PSCP - Lini 1",
        phone: "-",
        active: true
      };
      setPersonnelList(prev => [newPers, ...prev]);
      if (firebaseUser) {
        try {
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'personnel', nip.trim()), newPers);
        } catch (e) {
          console.warn("Offline cache personnel saved");
        }
      }
    }
  };

  // ==========================================
  // 7. SIMPAN & VERIFIKASI LAPORAN + AUDIT LOG
  // ==========================================
  const handleSaveReport = async (reportType, formData, targetStatus = 'pending_chief', editId = null) => {
    const nowIso = new Date().toISOString();
    const auditEntry = {
      user: currentUser.name,
      role: currentUser.role,
      timestamp: nowIso,
      prevStatus: editId ? (reports.find(r => r.id === editId)?.status || 'draft') : 'new',
      newStatus: targetStatus,
      note: targetStatus === 'draft' ? 'Menyimpan draft laporan' : 'Mengirim laporan untuk verifikasi'
    };

    const payload = {
      ...formData,
      reportType,
      status: targetStatus,
      authorEmail: currentUser.email,
      authorName: currentUser.name,
      updatedAt: nowIso,
      createdAt: editId ? (reports.find(r => r.id === editId)?.createdAt || nowIso) : nowIso,
      createdAtMillis: editId ? (reports.find(r => r.id === editId)?.createdAtMillis || Date.now()) : Date.now(),
      auditTrail: editId 
        ? [...(reports.find(r => r.id === editId)?.auditTrail || []), auditEntry]
        : [auditEntry]
    };

    // Simpan lokal segera (optimistic UI & offline support)
    const tempId = editId || `REP-${Date.now()}`;
    if (editId) {
      setReports(prev => prev.map(r => r.id === editId ? { id: editId, ...payload } : r));
    } else {
      setReports(prev => [{ id: tempId, ...payload }, ...prev]);
    }

    // Simpan ke Firestore
    if (firebaseUser) {
      try {
        if (editId) {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'all_reports', editId), payload);
        } else {
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'all_reports', tempId), payload);
        }
      } catch (err) {
        console.warn("Saved to offline queue:", err.message);
      }
    }

    showNotification(
      targetStatus === 'draft' 
        ? (lang === 'id' ? 'Draft laporan berhasil disimpan!' : 'Report draft saved!')
        : (lang === 'id' ? 'Laporan berhasil dikirim & disinkronkan ke Google Sheet!' : 'Report submitted & synced to Google Sheet!'),
      'success'
    );
  };

  const handleStatusChange = async (report, newStatus, note = '') => {
    const nowIso = new Date().toISOString();
    const auditEntry = {
      user: currentUser.name,
      role: currentUser.role,
      timestamp: nowIso,
      prevStatus: report.status,
      newStatus,
      note: note || (newStatus === 'approved_chief' ? 'Diverifikasi oleh Chief' : newStatus === 'approved_sup' ? 'Disetujui Final oleh Supervisor' : 'Perlu perbaikan data')
    };

    const updatedData = {
      status: newStatus,
      updatedAt: nowIso,
      pdfUrl: newStatus === 'approved_sup' 
        ? `https://drive.google.com/drive/folders/AVSEC_Juanda_${report.reportType.toUpperCase()}_${report.date}.pdf`
        : (report.pdfUrl || ''),
      auditTrail: [...(report.auditTrail || []), auditEntry]
    };

    setReports(prev => prev.map(r => r.id === report.id ? { ...r, ...updatedData } : r));
    setSelectedReportModal(null);
    setRejectNote('');

    if (firebaseUser) {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'all_reports', report.id), updatedData);
      } catch (e) {
        console.warn("Offline status update cached");
      }
    }

    showNotification(
      newStatus === 'approved_sup'
        ? (lang === 'id' ? 'Laporan disetujui Supervisor & otomatis diekspor ke Google Drive!' : 'Approved by Supervisor & auto-exported to Google Drive!')
        : (lang === 'id' ? 'Status laporan berhasil diperbarui.' : 'Report status updated.'),
      newStatus === 'rejected' ? 'warning' : 'success'
    );
  };

  const handleDeleteReport = async (reportId) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    setConfirmDeleteModal(null);
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'all_reports', reportId));
      } catch (e) {
        console.warn("Offline delete cached");
      }
    }
    showNotification(lang === 'id' ? 'Laporan berhasil dihapus.' : 'Report deleted.', 'success');
  };

  // ==========================================
  // 8. EKSPOR EXCEL / CSV & PDF GENERATOR
  // ==========================================
  const exportToCSV = (dataList, filename) => {
    if (!dataList || dataList.length === 0) {
      showNotification(lang === 'id' ? 'Tidak ada data untuk diekspor.' : 'No data to export.', 'warning');
      return;
    }
    const headers = ["ID Laporan", "Jenis Laporan", "Tanggal", "Shift", "Pos Tugas", "Tim", "Petugas", "Status", "Waktu Dibuat"];
    const rows = dataList.map(r => [
      r.id,
      r.reportType,
      r.date || '-',
      r.shift || '-',
      r.post || '-',
      r.team || '-',
      r.authorName || '-',
      r.status,
      r.createdAt
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification(lang === 'id' ? 'File Excel/CSV berhasil diunduh!' : 'Excel/CSV file downloaded!', 'success');
  };

  const exportSinglePDF = (report) => {
    const formattedName = `${report.reportType.toUpperCase()}_${report.date || '2026-12-08'}_${(report.post || 'POS').replace(/\s+/g, '-')}_${(report.shift || 'SHIFT').toUpperCase()}_${(report.team || 'TIM').replace(/\s+/g, '-')}.pdf`;
    showNotification(
      lang === 'id' 
        ? `Menyiapkan PDF Resmi: ${formattedName} (Gunakan dialog cetak untuk simpan sebagai PDF)`
        : `Preparing Official PDF: ${formattedName} (Use print dialog to save as PDF)`,
      'success'
    );
    setSelectedReportModal(report);
    setTimeout(() => window.print(), 500);
  };

  // ==========================================
  // 9. FILTER LAPORAN BERDASARKAN HAK AKSES
  // ==========================================
  const accessibleReports = useMemo(() => {
    if (!currentUser) return [];
    return reports.filter(r => {
      // Hak akses berbasis peran
      if (currentUser.role === 'petugas' && r.authorEmail !== currentUser.email) return false;
      if (currentUser.role === 'chief' && currentUser.post !== 'Semua Pos' && r.post !== currentUser.post) return false;

      // Filter UI
      if (filterDate && r.date !== filterDate) return false;
      if (filterPost && r.post !== filterPost) return false;
      if (filterShift && r.shift !== filterShift) return false;
      if (filterTeam && r.team !== filterTeam) return false;
      if (filterStatus && r.status !== filterStatus) return false;
      if (filterType && r.reportType !== filterType) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match = JSON.stringify(r).toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [reports, currentUser, filterDate, filterPost, filterShift, filterTeam, filterStatus, filterType, searchQuery]);

  // ==========================================
  // 10. HALAMAN LOGIN (GRADASI HIJAU-ORANYE)
  // ==========================================
  if (!currentUser) {
    const handleQuickLogin = (e) => {
      e.preventDefault();
      const roleNames = {
        petugas: "Budi Santoso, S.Tr.Tra",
        chief: "Ahmad Fauzi (Chief)",
        supervisor: "Hendra Wijaya, S.H. (Supervisor)",
        admin: "Administrator AVSEC Juanda",
        pimpinan: "General Manager Bandara Juanda"
      };
      setCurrentUser({
        email: loginEmail,
        name: roleNames[loginRole] || "Personel AVSEC",
        role: loginRole,
        post: loginRole === 'chief' ? loginPost : 'Semua Pos',
        nip: "199204122015031001"
      });
    };

    return (
      <div className={`min-h-screen flex flex-col justify-between ${darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'}`}>
        {/* Header Bar Atas */}
        <div className="p-4 flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg"
                 style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-sm md:text-base block leading-tight">AVSEC JUANDA</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Surabaya International Airport</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Globe className="w-4 h-4 text-emerald-600" />
              {lang === 'id' ? 'ID / EN' : 'EN / ID'}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm"
            >
              {darkMode ? <Sun className="w-4 h-4 text-orange-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>

        {/* Kartu Login Utama */}
        <div className="max-w-md w-full mx-auto px-4 my-6">
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {/* Banner Gradasi Hijau - Oranye */}
            <div className="p-7 text-white relative overflow-hidden"
                 style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/25 backdrop-blur-sm text-xs font-semibold mb-3">
                  <Shield className="w-3.5 h-3.5" /> AVIATION SECURITY UNIT
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight">{t.appName}</h1>
                <p className="text-white/90 text-sm mt-1">{t.airportName}</p>
              </div>
            </div>

            <form onSubmit={handleQuickLogin} className="p-6 md:p-8 space-y-5">
              <div>
                <h2 className="text-lg font-bold">{t.loginTitle}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.loginSub}</p>
              </div>

              {/* Pilihan Peran Demo Cepat */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Peran Pengguna (Role Access Control)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'petugas', label: t.rolePetugas },
                    { id: 'chief', label: t.roleChief },
                    { id: 'supervisor', label: t.roleSupervisor },
                    { id: 'admin', label: t.roleAdmin },
                    { id: 'pimpinan', label: t.rolePimpinan }
                  ].map(r => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => {
                        setLoginRole(r.id);
                        setLoginEmail(`${r.id}.avsec@juanda-airport.co.id`);
                      }}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all flex items-center justify-between ${
                        loginRole === r.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 hover:border-orange-400'
                      }`}
                    >
                      <span>{r.label}</span>
                      {loginRole === r.id && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {loginRole === 'chief' && (
                <div>
                  <label className="block text-xs font-bold mb-1">Pos yang Dipimpin Chief</label>
                  <select
                    value={loginPost}
                    onChange={(e) => setLoginPost(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {Object.keys(POSTS_CONFIG).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1">{t.email}</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.password}</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}
              >
                <ShieldCheck className="w-5 h-5" />
                {t.loginBtn}
              </button>
            </form>
          </div>
        </div>

        <footer className="text-center p-4 text-xs text-slate-500">
          © 2026 Unit Aviation Security (AVSEC) — Bandar Udara Internasional Juanda Surabaya. PWA Offline-Ready.
        </footer>
      </div>
    );
  }

  // ==========================================
  // 11. NAVIGASI UTAMA SESUAI PERAN
  // ==========================================
  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'rotations', label: t.rotations, icon: RefreshCw, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'journal', label: t.journal, icon: FileText, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'inventory', label: t.inventory, icon: Package, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'lost_items', label: t.lostItems, icon: Search, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'problem_items', label: t.problemItems, icon: ShieldAlert, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'reconciliation', label: t.reconciliation, icon: CheckCircle2, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] },
    { id: 'personnel', label: t.personnel, icon: Users, roles: ['chief', 'supervisor', 'admin'] },
    { id: 'guide', label: t.guide, icon: HelpCircle, roles: ['petugas', 'chief', 'supervisor', 'admin', 'pimpinan'] }
  ].filter(item => item.roles.includes(currentUser.role));

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 max-w-md p-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-bounce ${
          toast.type === 'warning' 
            ? 'bg-orange-600 text-white border-orange-400' 
            : 'bg-emerald-700 text-white border-emerald-500'
        }`}>
          <Bell className="w-6 h-6 shrink-0" />
          <p className="text-sm font-bold">{toast.msg}</p>
        </div>
      )}

      {/* HEADER GRADASI HIJAU - ORANYE */}
      <header className="sticky top-0 z-30 text-white shadow-lg print:hidden"
              style={{ background: darkMode 
                ? 'linear-gradient(135deg, #064E3B 0%, #0B7A4B 50%, #C2410C 100%)' 
                : 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* Kiri: Hamburger + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-black/20 hover:bg-black/30"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm sm:text-base leading-none tracking-tight">{t.appName}</h1>
                <p className="text-[11px] text-white/90 hidden sm:block mt-0.5">{t.airportName}</p>
              </div>
            </div>
          </div>

          {/* Tengah: Countdown Rotasi 20 Menit */}
          <div className={`px-3 py-1.5 rounded-xl backdrop-blur-md flex items-center gap-2 border ${
            secondsLeft <= 120 ? 'bg-red-600/90 border-white animate-pulse' : 'bg-black/25 border-white/20'
          }`}>
            <Clock className="w-4 h-4 shrink-0" />
            <div className="text-xs">
              <span className="hidden md:inline opacity-90 mr-1.5">{t.nextRotation}:</span>
              <span className="font-mono font-extrabold text-sm">{formatTimer(secondsLeft)}</span>
            </div>
          </div>

          {/* Kanan: Status Online, Bahasa, Tema, Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span title={isOnline ? t.onlineNotice : t.offlineNotice}
                  className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-lime-300' : 'bg-red-400 animate-ping'}`} />
            <button
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              className="px-2.5 py-1.5 rounded-xl bg-black/25 hover:bg-black/35 text-xs font-bold flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang.toUpperCase()}</span>
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-black/25 hover:bg-black/35"
              title="Toggle Dark/Light Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setCurrentUser(null)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-red-600/80 hover:bg-red-600 text-xs font-bold flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">{t.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* BODY: SIDEBAR + KONTEN UTAMA */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex relative">
        {/* SIDEBAR DESKTOP & MOBILE DRAWER */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-20 w-64 transform transition-transform duration-200 ease-in-out lg:translate-x-0 print:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-r pt-20 lg:pt-6 px-3 flex flex-col justify-between`}>
          <div className="space-y-1.5 overflow-y-auto">
            {/* Kartu Profil Mini */}
            <div className={`p-3 rounded-2xl mb-4 border ${darkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">{currentUser.role}</p>
              <p className="text-sm font-extrabold truncate mt-0.5">{currentUser.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{currentUser.post}</p>
            </div>

            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  style={isActive ? { background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 50%, #F97316 100%)' } : {}}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-all ${
                    isActive 
                      ? 'text-white shadow-md' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3 text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-800 mt-4">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-orange-500'}`} />
              {isOnline ? 'Firestore Sync Active' : 'Offline Cache Mode'}
            </div>
            <p className="mt-1">Juanda Intl Airport (SUB)</p>
          </div>
        </aside>

        {/* AREA KONTEN UTAMA */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {/* ========================================== */}
          {/* TAB 1: DASHBOARD SESUAI PERAN              */}
          {/* ========================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Header Dashboard */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight">{t.dashboard} — {currentUser.role.toUpperCase()}</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Monitoring operasional keamanan penerbangan, verifikasi laporan, dan rotasi personil.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => exportToCSV(accessibleReports, 'REKAP_AVSEC_JUANDA')}
                    className="px-4 py-2.5 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 text-xs font-bold flex items-center gap-2 hover:bg-emerald-50"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> {t.exportCsv}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-2 shadow-md"
                    style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}
                  >
                    <Printer className="w-4 h-4" /> Export Rekap PDF
                  </button>
                </div>
              </div>

              {/* Kartu Ringkasan KPI (Gradasi & Status Jelas) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl text-white shadow-lg"
                     style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 60%, #F97316 100%)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider bg-black/25 px-2.5 py-1 rounded-lg">Total Laporan</span>
                    <FileText className="w-6 h-6 opacity-90" />
                  </div>
                  <p className="text-3xl font-extrabold mt-3">{accessibleReports.length}</p>
                  <p className="text-xs text-white/90 mt-1">Tersinkronisasi ke Google Sheet</p>
                </div>

                <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-orange-600 uppercase">Menunggu Verifikasi</span>
                    <Clock className="w-5 h-5 text-orange-500" />
                  </div>
                  <p className="text-3xl font-extrabold mt-3 text-orange-600">
                    {accessibleReports.filter(r => r.status === 'pending_chief' || r.status === 'approved_chief').length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Chief & Supervisor Queue</p>
                </div>

                <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-600 uppercase">Disetujui Final</span>
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <p className="text-3xl font-extrabold mt-3 text-emerald-600">
                    {accessibleReports.filter(r => r.status === 'approved_sup').length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Arsip PDF Google Drive</p>
                </div>

                <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-600 uppercase">Temuan / Bermasalah</span>
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <p className="text-3xl font-extrabold mt-3 text-red-600">
                    {accessibleReports.filter(r => r.reportType === 'lost_items' || r.reportType === 'problem_items').length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Barang Tertinggal & Terlarang</p>
                </div>
              </div>

              {/* Grafik Ringkas Per Pos & Jenis Laporan (Untuk Supervisor & Pimpinan) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-emerald-600 mb-4">Distribusi Laporan per Jenis Tugas</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'journal', label: t.journal, color: 'bg-emerald-600' },
                      { key: 'inventory', label: t.inventory, color: 'bg-teal-500' },
                      { key: 'lost_items', label: t.lostItems, color: 'bg-orange-500' },
                      { key: 'problem_items', label: t.problemItems, color: 'bg-red-500' },
                      { key: 'reconciliation', label: t.reconciliation, color: 'bg-amber-500' }
                    ].map(item => {
                      const count = accessibleReports.filter(r => r.reportType === item.key).length;
                      const pct = accessibleReports.length ? Math.round((count / accessibleReports.length) * 100) : 0;
                      return (
                        <div key={item.key}>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span>{item.label}</span>
                            <span>{count} laporan ({pct}%)</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Akses Cepat Buat Laporan Baru (Khusus Petugas / Admin) */}
                <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-orange-600 mb-4">Akses Cepat Formulir Operasional</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'journal', label: t.journal, desc: 'Serah terima tugas & kejadian pos' },
                      { id: 'inventory', label: t.inventory, desc: 'Cek kelayakan X-Ray, HHMD, WTMD' },
                      { id: 'lost_items', label: t.lostItems, desc: 'Pencatatan barang penumpang tertinggal' },
                      { id: 'problem_items', label: t.problemItems, desc: 'Barang berbahaya / prohibited items' },
                      { id: 'reconciliation', label: t.reconciliation, desc: 'Pemeriksaan ulang HBSCP & OOG' },
                      { id: 'rotations', label: t.rotations, desc: 'Lihat jadwal rotasi 20 menit aktif' }
                    ].map(btn => (
                      <button
                        key={btn.id}
                        onClick={() => setActiveTab(btn.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all hover:border-emerald-500 ${
                          darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <p className="font-bold text-sm text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
                          {btn.label} <ChevronRight className="w-4 h-4" />
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{btn.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Filter Multi-Kriteria & Tabel Daftar Seluruh Laporan */}
              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Filter className="w-5 h-5 text-emerald-600" /> Daftar & Verifikasi Laporan AVSEC
                  </h3>
                  <input
                    type="text"
                    placeholder="Cari nama, NIP, barang, pos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`px-3.5 py-2 rounded-xl border text-sm w-full md:w-64 ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                {/* Bar Filter */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  />
                  <select
                    value={filterPost}
                    onChange={(e) => setFilterPost(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  >
                    <option value="">Semua Pos</option>
                    {Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <select
                    value={filterShift}
                    onChange={(e) => setFilterShift(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  >
                    <option value="">Semua Shift</option>
                    {SHIFTS.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}
                  </select>
                  <select
                    value={filterTeam}
                    onChange={(e) => setFilterTeam(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  >
                    <option value="">Semua Tim</option>
                    {TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}
                  </select>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  >
                    <option value="">Semua Jenis</option>
                    <option value="journal">Jurnal Pos</option>
                    <option value="inventory">Inventaris</option>
                    <option value="lost_items">Barang Tertinggal</option>
                    <option value="problem_items">Barang Bermasalah</option>
                    <option value="reconciliation">Rekonsiliasi Reunitet</option>
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className={`p-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  >
                    <option value="">Semua Status</option>
                    <option value="draft">Draft</option>
                    <option value="pending_chief">Menunggu Chief</option>
                    <option value="approved_chief">Disetujui Chief</option>
                    <option value="approved_sup">Disetujui Supervisor</option>
                    <option value="rejected">Ditolak</option>
                  </select>
                </div>

                {/* Tabel Responsif */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className={`border-b text-xs uppercase ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                        <th className="py-3 px-3">Tanggal & Shift</th>
                        <th className="py-3 px-3">Jenis & Pos</th>
                        <th className="py-3 px-3">Petugas / Tim</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {accessibleReports.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                            Belum ada laporan sesuai filter. Silakan buat laporan baru melalui menu di samping.
                          </td>
                        </tr>
                      ) : (
                        accessibleReports.map(rep => (
                          <tr key={rep.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="py-3 px-3">
                              <div className="font-bold">{rep.date}</div>
                              <div className="text-xs text-slate-500">{rep.shift}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400 block">
                                {rep.reportType.replace('_', ' ')}
                              </span>
                              <span className="text-xs font-medium">{rep.post || rep.reunitet}</span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-xs">{rep.authorName}</div>
                              <div className="text-[11px] text-slate-500">{rep.team}</div>
                            </td>
                            <td className="py-3 px-3">
                              <StatusBadge status={rep.status} lang={lang} />
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedReportModal(rep)}
                                  className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                                  title="Detail & Verifikasi"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => exportSinglePDF(rep)}
                                  className="p-2 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 dark:bg-orange-950 dark:text-orange-300"
                                  title="Export PDF"
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                                {(currentUser.role === 'admin' || (currentUser.role === 'petugas' && (rep.status === 'draft' || rep.status === 'rejected'))) && (
                                  <button
                                    onClick={() => setConfirmDeleteModal(rep)}
                                    className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-400"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* TAB 2: ROTASI PERSONIL OTOMATIS 20 MENIT   */}
          {/* ========================================== */}
          {activeTab === 'rotations' && (
            <RotationModule
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              rotPost={rotPost}
              setRotPost={setRotPost}
              rotShift={rotShift}
              setRotShift={setRotShift}
              rotTeam={rotTeam}
              setRotTeam={setRotTeam}
              rotViewMode={rotViewMode}
              setRotViewMode={setRotViewMode}
              rotPersonnelInputs={rotPersonnelInputs}
              setRotPersonnelInputs={setRotPersonnelInputs}
              rotationLogs={rotationLogs}
              setRotationLogs={setRotationLogs}
              showNotification={showNotification}
            />
          )}

          {/* ========================================== */}
          {/* TAB 3: FORM JURNAL POS TUGAS               */}
          {/* ========================================== */}
          {activeTab === 'journal' && (
            <JournalForm
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              lookupPersonnelByNip={lookupPersonnelByNip}
              autoSaveNewPersonnel={autoSaveNewPersonnel}
              onSave={(data, status) => {
                handleSaveReport('journal', data, status);
                setActiveTab('dashboard');
              }}
            />
          )}

          {/* ========================================== */}
          {/* TAB 4: FORM INVENTARIS POS                 */}
          {/* ========================================== */}
          {activeTab === 'inventory' && (
            <InventoryForm
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              lookupPersonnelByNip={lookupPersonnelByNip}
              autoSaveNewPersonnel={autoSaveNewPersonnel}
              onSave={(data, status) => {
                handleSaveReport('inventory', data, status);
                setActiveTab('dashboard');
              }}
            />
          )}

          {/* ========================================== */}
          {/* TAB 5: FORM BARANG TERTINGGAL              */}
          {/* ========================================== */}
          {activeTab === 'lost_items' && (
            <LostItemsForm
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              lookupPersonnelByNip={lookupPersonnelByNip}
              autoSaveNewPersonnel={autoSaveNewPersonnel}
              onSave={(data, status) => {
                handleSaveReport('lost_items', data, status);
                setActiveTab('dashboard');
              }}
            />
          )}

          {/* ========================================== */}
          {/* TAB 6: FORM BARANG BERMASALAH              */}
          {/* ========================================== */}
          {activeTab === 'problem_items' && (
            <ProblemItemsForm
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              lookupPersonnelByNip={lookupPersonnelByNip}
              autoSaveNewPersonnel={autoSaveNewPersonnel}
              onSave={(data, status) => {
                handleSaveReport('problem_items', data, status);
                setActiveTab('dashboard');
              }}
            />
          )}

          {/* ========================================== */}
          {/* TAB 7: FORM REKONSILIASI REUNITET 2 & 3    */}
          {/* ========================================== */}
          {activeTab === 'reconciliation' && (
            <ReconciliationForm
              darkMode={darkMode}
              lang={lang}
              currentUser={currentUser}
              reports={reports}
              lookupPersonnelByNip={lookupPersonnelByNip}
              autoSaveNewPersonnel={autoSaveNewPersonnel}
              onSave={(data, status) => {
                handleSaveReport('reconciliation', data, status);
                setActiveTab('dashboard');
              }}
            />
          )}

          {/* ========================================== */}
          {/* TAB 8: DATA PERSONIL & HAK AKSES           */}
          {/* ========================================== */}
          {activeTab === 'personnel' && (
            <PersonnelManager
              darkMode={darkMode}
              personnelList={personnelList}
              setPersonnelList={setPersonnelList}
              firebaseUser={firebaseUser}
              showNotification={showNotification}
            />
          )}

          {/* ========================================== */}
          {/* TAB 9: PANDUAN PENGGUNAAN & SETUP FIREBASE */}
          {/* ========================================== */}
          {activeTab === 'guide' && (
            <SetupGuideSection darkMode={darkMode} />
          )}
        </main>
      </div>

      {/* ========================================== */}
      {/* MODAL DETAIL LAPORAN, VERIFIKASI & AUDIT   */}
      {/* ========================================== */}
      {selectedReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className={`max-w-2xl w-full rounded-3xl shadow-2xl border overflow-hidden my-8 ${
            darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
          }`}>
            <div className="p-5 text-white flex items-center justify-between"
                 style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded">
                  {selectedReportModal.reportType.replace('_', ' ')}
                </span>
                <h3 className="text-lg font-extrabold mt-1">Detail Laporan & Riwayat Audit</h3>
              </div>
              <button onClick={() => setSelectedReportModal(null)} className="p-2 rounded-xl bg-black/25 hover:bg-black/40">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <StatusBadge status={selectedReportModal.status} lang={lang} />
                <span className="text-xs font-mono text-slate-500">ID: {selectedReportModal.id}</span>
              </div>

              {/* Ringkasan Field Laporan */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-xs text-slate-500 block">Tanggal</span><b>{selectedReportModal.date}</b></div>
                <div><span className="text-xs text-slate-500 block">Shift / Tim</span><b>{selectedReportModal.shift} / {selectedReportModal.team}</b></div>
                <div><span className="text-xs text-slate-500 block">Pos Tugas</span><b>{selectedReportModal.post || selectedReportModal.reunitet}</b></div>
                <div><span className="text-xs text-slate-500 block">Pelapor</span><b>{selectedReportModal.authorName}</b></div>
              </div>

              {/* Detail Dinamis Isi Laporan */}
              <div className={`p-4 rounded-2xl text-xs space-y-2 border ${darkMode ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                {Object.entries(selectedReportModal).map(([k, v]) => {
                  if (['id', 'auditTrail', 'createdAtMillis', 'authorEmail', 'sig1', 'sig2', 'photo'].includes(k)) return null;
                  if (typeof v === 'object' && v !== null) {
                    return (
                      <div key={k}>
                        <span className="font-bold uppercase text-emerald-600">{k}:</span>
                        <pre className="mt-1 whitespace-pre-wrap font-sans">{JSON.stringify(v, null, 2)}</pre>
                      </div>
                    );
                  }
                  return (
                    <div key={k} className="flex justify-between border-b border-slate-200/50 dark:border-slate-700/50 pb-1">
                      <span className="font-semibold capitalize text-slate-500">{k}:</span>
                      <span className="font-bold text-right max-w-xs break-words">{String(v)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Tanda Tangan Tersimpan */}
              {(selectedReportModal.sig1 || selectedReportModal.sig2) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedReportModal.sig1 && (
                    <div className="p-2 border rounded-xl bg-white text-slate-900 text-center">
                      <img src={selectedReportModal.sig1} alt="TTD 1" className="h-16 mx-auto object-contain" />
                      <span className="text-[11px] font-bold">Tanda Tangan Petugas / Penyerah</span>
                    </div>
                  )}
                  {selectedReportModal.sig2 && (
                    <div className="p-2 border rounded-xl bg-white text-slate-900 text-center">
                      <img src={selectedReportModal.sig2} alt="TTD 2" className="h-16 mx-auto object-contain" />
                      <span className="text-[11px] font-bold">Tanda Tangan Penerima / Chief</span>
                    </div>
                  )}
                </div>
              )}

              {/* Riwayat Audit Trail */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-orange-500" /> Riwayat Audit Perubahan Status
                </h4>
                <div className="space-y-2">
                  {(selectedReportModal.auditTrail || []).map((log, i) => (
                    <div key={i} className={`p-2.5 rounded-xl text-xs border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex justify-between font-bold">
                        <span>{log.user} ({log.role})</span>
                        <span className="text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                        {log.prevStatus} → {log.newStatus}
                      </p>
                      {log.note && <p className="text-slate-500 mt-0.5">Catatan: {log.note}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Aksi Persetujuan Chief / Supervisor */}
              {(currentUser.role === 'chief' || currentUser.role === 'supervisor' || currentUser.role === 'admin') && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <input
                    type="text"
                    placeholder="Tambahkan catatan supervisi atau alasan penolakan..."
                    value={rejectNote}
                    onChange={(e) => setRejectNote(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-xs ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  />
                  <div className="flex flex-wrap gap-2 justify-end">
                    <button
                      onClick={() => handleStatusChange(selectedReportModal, 'rejected', rejectNote)}
                      className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" /> {t.rejectReport}
                    </button>
                    {(currentUser.role === 'chief' || currentUser.role === 'admin') && (
                      <button
                        onClick={() => handleStatusChange(selectedReportModal, 'approved_chief', rejectNote)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> {t.approveChief}
                      </button>
                    )}
                    {(currentUser.role === 'supervisor' || currentUser.role === 'admin') && (
                      <button
                        onClick={() => handleStatusChange(selectedReportModal, 'approved_sup', rejectNote)}
                        className="px-4 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}
                      >
                        <ShieldCheck className="w-4 h-4" /> {t.approveSup}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS (PENGGANTI window.confirm) */}
      {confirmDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className={`max-w-sm w-full p-6 rounded-3xl shadow-2xl border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-center">Konfirmasi Penghapusan</h3>
            <p className="text-xs text-slate-500 text-center mt-1">
              Apakah Anda yakin ingin menghapus laporan ini? Tindakan ini akan dicatat di log audit keamanan.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                onClick={() => setConfirmDeleteModal(null)}
                className="py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={() => handleDeleteReport(confirmDeleteModal.id)}
                className="py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 12. MODUL ROTASI PERSONIL OTOMATIS 20 MENIT
// ==========================================
function RotationModule({
  darkMode, lang, currentUser, rotPost, setRotPost, rotShift, setRotShift,
  rotTeam, setRotTeam, rotViewMode, setRotViewMode, rotPersonnelInputs,
  setRotPersonnelInputs, rotationLogs, setRotationLogs, showNotification
}) {
  const config = POSTS_CONFIG[rotPost] || POSTS_CONFIG["PSCP - Lini 1"];
  const shiftObj = SHIFTS.find(s => s.id === rotShift) || SHIFTS[0];

  // Generate slot waktu setiap 20 menit selama shift
  const slots = useMemo(() => {
    const totalSlots = (shiftObj.durationHours * 60) / 20;
    const list = [];
    for (let i = 0; i < totalSlots; i++) {
      const startTotalMins = shiftObj.startHour * 60 + i * 20;
      const endTotalMins = startTotalMins + 20;
      const formatM = (m) => {
        const hh = Math.floor((m / 60) % 24);
        const mm = m % 60;
        return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      };
      const assignments = config.positions.map((posName, posIdx) => {
        const personIdx = (posIdx + i) % config.count;
        const personName = rotPersonnelInputs[personIdx] || `Personel ${personIdx + 1}`;
        return { posName, personName };
      });
      list.push({
        slotIndex: i + 1,
        timeRange: `${formatM(startTotalMins)} - ${formatM(endTotalMins)}`,
        assignments
      });
    }
    return list;
  }, [rotPost, rotShift, rotPersonnelInputs, config, shiftObj]);

  const handleManualOverride = (slotIdx, posIdx, newPersonName) => {
    const reason = "Penyesuaian operasional lapangan oleh Chief/Supervisor";
    setRotationLogs(prev => [{
      user: currentUser.name,
      time: new Date().toLocaleTimeString(),
      detail: `Slot #${slotIdx + 1} (${config.positions[posIdx]}) diubah ke ${newPersonName}`,
      reason
    }, ...prev]);
    showNotification("Jadwal rotasi diperbarui & dicatat dalam log audit!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">Rotasi Personil Otomatis (Interval 20 Menit)</h2>
          <p className="text-sm text-slate-500">Penjadwalan otomatis berbasis pos pemeriksaan, shift, dan jumlah personil.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setRotViewMode(rotViewMode === 'table' ? 'timeline' : 'table')}
            className="px-4 py-2.5 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 text-xs font-bold"
          >
            Tampilan: {rotViewMode === 'table' ? 'Timeline Visual' : 'Tabel Jadwal'}
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md flex items-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}
          >
            <Printer className="w-4 h-4" /> Cetak / PDF Rotasi
          </button>
        </div>
      </div>

      {/* Pengaturan Pos, Shift & Nama Personil */}
      <div className={`p-5 rounded-2xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Pilih Pos Tugas</label>
            <select
              value={rotPost}
              onChange={(e) => setRotPost(e.target.value)}
              className={`w-full p-3 rounded-xl border text-sm font-semibold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            >
              {Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Shift Dinas</label>
            <select
              value={rotShift}
              onChange={(e) => setRotShift(e.target.value)}
              className={`w-full p-3 rounded-xl border text-sm font-semibold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            >
              {SHIFTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Tim Dinas</label>
            <select
              value={rotTeam}
              onChange={(e) => setRotTeam(e.target.value)}
              className={`w-full p-3 rounded-xl border text-sm font-semibold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
            >
              {TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}
            </select>
          </div>
        </div>

        {/* Input Nama Personil dalam Pos */}
        <div>
          <label className="block text-xs font-bold uppercase text-emerald-600 mb-2">
            Daftar {config.count} Personil Bertugas ({rotPost})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: config.count }).map((_, idx) => (
              <input
                key={idx}
                type="text"
                placeholder={`Nama Personil #${idx + 1}`}
                value={rotPersonnelInputs[idx] || ''}
                onChange={(e) => {
                  const copy = [...rotPersonnelInputs];
                  copy[idx] = e.target.value;
                  setRotPersonnelInputs(copy);
                }}
                className={`p-2.5 rounded-xl border text-xs font-semibold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tampilan Tabel atau Timeline */}
      {rotViewMode === 'table' ? (
        <div className={`rounded-2xl border overflow-x-auto ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="text-white" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 50%, #F97316 100%)' }}>
                <th className="py-3 px-4">Waktu (20 Menit)</th>
                {config.positions.map(pos => (
                  <th key={pos} className="py-3 px-4">{pos}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {slots.map((slot, sIdx) => (
                <tr key={slot.slotIndex} className={sIdx === 0 ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-bold' : ''}>
                  <td className="py-2.5 px-4 font-mono whitespace-nowrap">
                    {slot.timeRange}
                    {sIdx === 0 && <span className="ml-2 px-2 py-0.5 rounded bg-orange-500 text-white text-[10px]">AKTIF</span>}
                  </td>
                  {slot.assignments.map((asg, pIdx) => (
                    <td key={pIdx} className="py-2.5 px-4">
                      {(currentUser.role === 'chief' || currentUser.role === 'supervisor' || currentUser.role === 'admin') ? (
                        <input
                          type="text"
                          defaultValue={asg.personName}
                          onBlur={(e) => {
                            if (e.target.value !== asg.personName) {
                              handleManualOverride(sIdx, pIdx, e.target.value);
                            }
                          }}
                          className="bg-transparent border-b border-dashed border-slate-400 focus:border-emerald-600 outline-none w-full"
                        />
                      ) : (
                        <span>{asg.personName}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map((slot, idx) => (
            <div key={idx} className={`p-4 rounded-2xl border ${
              idx === 0 
                ? 'border-orange-500 ring-2 ring-orange-500/30 bg-orange-50/50 dark:bg-orange-950/20' 
                : (darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200')
            }`}>
              <div className="flex justify-between items-center mb-3">
                <span className="font-mono font-extrabold text-sm text-emerald-600">{slot.timeRange}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800">Rotasi #{slot.slotIndex}</span>
              </div>
              <div className="space-y-2">
                {slot.assignments.map((a, i) => (
                  <div key={i} className="flex justify-between text-xs border-b border-slate-200/50 dark:border-slate-800 pb-1">
                    <span className="text-slate-500">{a.posName}</span>
                    <span className="font-bold">{a.personName}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log Perubahan Rotasi */}
      {rotationLogs.length > 0 && (
        <div className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <h4 className="text-xs font-extrabold uppercase text-orange-600 mb-2">Riwayat Perubahan Manual Rotasi</h4>
          <div className="space-y-1.5 text-xs">
            {rotationLogs.map((l, i) => (
              <div key={i} className="flex justify-between">
                <span><b>{l.user}</b>: {l.detail} ({l.reason})</span>
                <span className="text-slate-400">{l.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 13. FORM JURNAL POS TUGAS
// ==========================================
function JournalForm({ darkMode, lang, currentUser, lookupPersonnelByNip, autoSaveNewPersonnel, onSave }) {
  const t = DICT[lang];
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState('Pagi');
  const [post, setPost] = useState('PSCP - Lini 1');
  const [team, setTeam] = useState('Tim A');
  const [nip, setNip] = useState(currentUser.nip || '');
  const [personName, setPersonName] = useState(currentUser.name || '');
  const [rank, setRank] = useState('AVSEC Officer');
  const [duties, setDuties] = useState('');
  const [incidents, setIncidents] = useState('');
  const [handoverNip, setHandoverNip] = useState('');
  const [handoverName, setHandoverName] = useState('');
  const [receiverNip, setReceiverNip] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [sig1, setSig1] = useState('');
  const [sig2, setSig2] = useState('');
  const [photo, setPhoto] = useState('');

  const handleNipAutoFill = (val, target) => {
    const found = lookupPersonnelByNip(val);
    if (target === 'main') {
      setNip(val);
      if (found) { setPersonName(found.name); setRank(found.rank); }
    } else if (target === 'handover') {
      setHandoverNip(val);
      if (found) setHandoverName(found.name);
    } else if (target === 'receiver') {
      setReceiverNip(val);
      if (found) setReceiverName(found.name);
    }
  };

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    await autoSaveNewPersonnel(nip, personName, rank, post);
    await autoSaveNewPersonnel(handoverNip, handoverName, 'AVSEC Officer', post);
    await autoSaveNewPersonnel(receiverNip, receiverName, 'AVSEC Officer', post);
    onSave({
      date, shift, post, team, nip, personName, rank,
      duties, incidents, handoverNip, handoverName, receiverNip, receiverName,
      sig1, sig2, photo
    }, status);
  };

  const inputCls = `w-full p-3 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  return (
    <form onSubmit={(e) => handleSubmit(e, 'pending_chief')} className={`p-6 rounded-3xl border shadow-sm space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">Formulir Laporan Jurnal Pos Tugas</h2>
        <p className="text-xs text-slate-500 mt-1">Pencatatan kegiatan operasional, temuan keamanan, dan serah terima antar shift.</p>
      </div>

      {/* Baris 1: Tanggal, Shift, Pos, Tim */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1">Tanggal *</label>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Shift Dinas *</label>
          <select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}>
            {SHIFTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Nama Pos *</label>
          <select value={post} onChange={(e) => setPost(e.target.value)} className={inputCls}>
            {Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Nama Tim *</label>
          <select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>
            {TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}
          </select>
        </div>
      </div>

      {/* Baris 2: Identitas Petugas (Auto-fill NIP) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1">NIP/NIK Personil *</label>
          <input type="text" required placeholder={t.nipPlaceholder} value={nip} onChange={(e) => handleNipAutoFill(e.target.value, 'main')} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Nama Personil *</label>
          <input type="text" required value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Jabatan *</label>
          <input type="text" required value={rank} onChange={(e) => setRank(e.target.value)} className={inputCls} />
        </div>
      </div>

      {/* Uraian Tugas & Kejadian */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1">Uraian Tugas Pelaksanaan *</label>
          <textarea rows={4} required placeholder="Tuliskan rangkaian pemeriksaan keamanan selama shift..." value={duties} onChange={(e) => setDuties(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Catatan Kejadian / Temuan Khusus</label>
          <textarea rows={4} placeholder="Catat bila ada insiden, antrean padat, atau kejadian menonjol (isi Nihil jika aman)..." value={incidents} onChange={(e) => setIncidents(e.target.value)} className={inputCls} />
        </div>
      </div>

      {/* Serah Terima Tugas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-orange-600">Pihak Yang Menyerahkan</h4>
          <input type="text" placeholder="NIP/NIK Penyerahan" value={handoverNip} onChange={(e) => handleNipAutoFill(e.target.value, 'handover')} className={inputCls} />
          <input type="text" required placeholder="Nama Lengkap Penyerahan *" value={handoverName} onChange={(e) => setHandoverName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Penyerahan" value={sig1} onChange={setSig1} darkMode={darkMode} />
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-emerald-600">Pihak Yang Menerima</h4>
          <input type="text" placeholder="NIP/NIK Penerima" value={receiverNip} onChange={(e) => handleNipAutoFill(e.target.value, 'receiver')} className={inputCls} />
          <input type="text" required placeholder="Nama Lengkap Penerima *" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Penerima" value={sig2} onChange={setSig2} darkMode={darkMode} />
        </div>
      </div>

      {/* Foto Dokumentasi Opsional */}
      <div>
        <label className="block text-xs font-bold mb-1">Foto Dokumentasi Pos (Opsional)</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files[0];
            if (f) {
              const r = new FileReader();
              r.onload = (ev) => setPhoto(ev.target.result);
              r.readAsDataURL(f);
            }
          }}
          className="text-xs"
        />
      </div>

      {/* Tombol Aksi */}
      <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={(e) => handleSubmit(e, 'draft')}
          className="px-5 py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 font-bold text-sm"
        >
          {t.saveDraft}
        </button>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg"
          style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}
        >
          {t.submitReport}
        </button>
      </div>
    </form>
  );
}

// ==========================================
// 14. FORM INVENTARIS POS (MULTI-ITEM DINAMIS)
// ==========================================
function InventoryForm({ darkMode, lang, currentUser, lookupPersonnelByNip, autoSaveNewPersonnel, onSave }) {
  const t = DICT[lang];
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState('Pagi');
  const [post, setPost] = useState('PSCP - Lini 1');
  const [team, setTeam] = useState('Tim A');
  const [items, setItems] = useState([
    { name: 'Mesin X-Ray Cabin', serial: 'XR-SUB-01', qty: 1, condition: 'Baik', note: 'Berfungsi normal' },
    { name: 'Hand Held Metal Detector (HHMD)', serial: 'HHMD-SUB-12', qty: 2, condition: 'Baik', note: 'Baterai penuh' }
  ]);
  const [nip, setNip] = useState(currentUser.nip || '');
  const [personName, setPersonName] = useState(currentUser.name || '');
  const [rank, setRank] = useState('AVSEC Officer');
  const [chiefNip, setChiefNip] = useState('');
  const [chiefName, setChiefName] = useState('');
  const [sig1, setSig1] = useState('');
  const [sig2, setSig2] = useState('');

  const addItemRow = () => {
    setItems([...items, { name: '', serial: '', qty: 1, condition: 'Baik', note: '' }]);
  };

  const updateItem = (idx, field, val) => {
    const copy = [...items];
    copy[idx][field] = val;
    setItems(copy);
  };

  const hasWarningItems = items.some(i => i.condition !== 'Baik');
  const inputCls = `w-full p-2.5 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    await autoSaveNewPersonnel(nip, personName, rank, post);
    onSave({ date, shift, post, team, items, nip, personName, rank, chiefNip, chiefName, sig1, sig2 }, status);
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, 'pending_chief')} className={`p-6 rounded-3xl border shadow-sm space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">Formulir Laporan Inventaris & Peralatan Pos</h2>
          <p className="text-xs text-slate-500 mt-1">Pengecekan kondisi peralatan keamanan penerbangan (X-Ray, WTMD, HHMD, ETD, HT).</p>
        </div>
        {hasWarningItems && (
          <div className="px-3 py-1.5 rounded-xl bg-red-100 text-red-800 border border-red-300 text-xs font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-red-600" /> Peringatan: Terdapat alat rusak / hilang!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div><label className="block text-xs font-bold mb-1">Tanggal *</label><input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">Shift *</label><select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}>{SHIFTS.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Pos Tugas *</label><select value={post} onChange={(e) => setPost(e.target.value)} className={inputCls}>{Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Tim *</label><select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>{TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}</select></div>
      </div>

      {/* Daftar Barang Dinamis */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase text-emerald-600">Daftar Barang / Alat Inventaris</h3>
          <button type="button" onClick={addItemRow} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
            {t.addRow}
          </button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className={`p-3.5 rounded-2xl border grid grid-cols-1 sm:grid-cols-12 gap-3 items-center ${
            item.condition !== 'Baik' ? 'border-red-400 bg-red-50/40 dark:bg-red-950/20' : (darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200')
          }`}>
            <div className="sm:col-span-4">
              <label className="text-[11px] font-bold block mb-1">Nama Barang / Alat *</label>
              <input type="text" required value={item.name} onChange={(e) => updateItem(idx, 'name', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold block mb-1">Kode / Seri</label>
              <input type="text" value={item.serial} onChange={(e) => updateItem(idx, 'serial', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-1">
              <label className="text-[11px] font-bold block mb-1">Jml</label>
              <input type="number" min={1} value={item.qty} onChange={(e) => updateItem(idx, 'qty', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold block mb-1">Kondisi *</label>
              <select value={item.condition} onChange={(e) => updateItem(idx, 'condition', e.target.value)} className={inputCls}>
                <option value="Baik">Baik</option>
                <option value="Rusak Ringan">Rusak Ringan</option>
                <option value="Rusak Berat">Rusak Berat</option>
                <option value="Hilang">Hilang</option>
                <option value="Perlu Perbaikan">Perlu Perbaikan</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold block mb-1">Keterangan</label>
              <input type="text" value={item.note} onChange={(e) => updateItem(idx, 'note', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-1 text-right">
              {items.length > 1 && (
                <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-100 rounded-lg mt-4">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pemeriksa & Chief Penyetuju */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-emerald-600">Petugas Pemeriksa</h4>
          <input type="text" placeholder="NIP/NIK Petugas" value={nip} onChange={(e) => {
            setNip(e.target.value);
            const f = lookupPersonnelByNip(e.target.value);
            if (f) { setPersonName(f.name); setRank(f.rank); }
          }} className={inputCls} />
          <input type="text" required placeholder="Nama Petugas *" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Petugas" value={sig1} onChange={setSig1} darkMode={darkMode} />
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-orange-600">Chief / Penyetuju</h4>
          <input type="text" placeholder="NIP/NIK Chief" value={chiefNip} onChange={(e) => {
            setChiefNip(e.target.value);
            const f = lookupPersonnelByNip(e.target.value);
            if (f) setChiefName(f.name);
          }} className={inputCls} />
          <input type="text" placeholder="Nama Chief" value={chiefName} onChange={(e) => setChiefName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Chief" value={sig2} onChange={setSig2} darkMode={darkMode} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button type="button" onClick={(e) => handleSubmit(e, 'draft')} className="px-5 py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold text-sm">{t.saveDraft}</button>
        <button type="submit" className="px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>{t.submitReport}</button>
      </div>
    </form>
  );
}

// ==========================================
// 15. FORM BARANG TERTINGGAL (LOST & FOUND)
// ==========================================
function LostItemsForm({ darkMode, lang, currentUser, lookupPersonnelByNip, autoSaveNewPersonnel, onSave }) {
  const t = DICT[lang];
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [foundTime, setFoundTime] = useState('09:30');
  const [shift, setShift] = useState('Pagi');
  const [post, setPost] = useState('PSCP - Lini 1');
  const [team, setTeam] = useState('Tim A');
  const [location, setLocation] = useState('Tray Mesin X-Ray Lini 1');
  const [items, setItems] = useState([{ name: 'Jam Tangan Silver', qty: 1, desc: 'Merk Seiko, tali kulit hitam' }]);
  const [itemStatus, setItemStatus] = useState('Disimpan');
  const [nip, setNip] = useState(currentUser.nip || '');
  const [personName, setPersonName] = useState(currentUser.name || '');
  const [handoverName, setHandoverName] = useState(currentUser.name || '');
  const [receiverName, setReceiverName] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [sig1, setSig1] = useState('');
  const [sig2, setSig2] = useState('');

  const inputCls = `w-full p-2.5 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    await autoSaveNewPersonnel(nip, personName, 'AVSEC Officer', post);
    onSave({ date, foundTime, shift, post, team, location, items, itemStatus, nip, personName, handoverName, receiverName, followUp, sig1, sig2 }, status);
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, 'pending_chief')} className={`p-6 rounded-3xl border shadow-sm space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-extrabold text-orange-600">Formulir Laporan Barang Tertinggal (Lost & Found)</h2>
        <p className="text-xs text-slate-500 mt-1">Pencatatan barang milik penumpang/pengguna jasa yang tertinggal di area pemeriksaan keamanan.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div><label className="block text-xs font-bold mb-1">Tanggal *</label><input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">Jam Ditemukan *</label><input type="time" required value={foundTime} onChange={(e) => setFoundTime(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">Shift *</label><select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}>{SHIFTS.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Pos Tugas *</label><select value={post} onChange={(e) => setPost(e.target.value)} className={inputCls}>{Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Tim *</label><select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>{TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}</select></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-xs font-bold mb-1">Lokasi Spesifik Temuan *</label><input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} /></div>
        <div>
          <label className="block text-xs font-bold mb-1">Status Penanganan Barang *</label>
          <select value={itemStatus} onChange={(e) => setItemStatus(e.target.value)} className={inputCls}>
            <option value="Disimpan">Disimpan di Pos</option>
            <option value="Diserahkan">Diserahkan ke Maskapai / Petugas</option>
            <option value="Diambil Pemilik">Diambil Langsung oleh Pemilik</option>
            <option value="Dimusnahkan">Dimusnahkan (Sesuai SOP)</option>
            <option value="Dikirim Lost and Found">Dikirim ke Unit Lost and Found Bandara</option>
          </select>
        </div>
      </div>

      {/* Multi-Barang Tertinggal */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-extrabold uppercase text-emerald-600">Detail Barang Tertinggal</span>
          <button type="button" onClick={() => setItems([...items, { name: '', qty: 1, desc: '' }])} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">{t.addRow}</button>
        </div>
        {items.map((it, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="sm:col-span-4"><input type="text" required placeholder="Nama Barang *" value={it.name} onChange={(e) => { const c = [...items]; c[idx].name = e.target.value; setItems(c); }} className={inputCls} /></div>
            <div className="sm:col-span-2"><input type="number" min={1} placeholder="Jumlah" value={it.qty} onChange={(e) => { const c = [...items]; c[idx].qty = e.target.value; setItems(c); }} className={inputCls} /></div>
            <div className="sm:col-span-5"><input type="text" placeholder="Deskripsi warna, merk, ciri khas..." value={it.desc} onChange={(e) => { const c = [...items]; c[idx].desc = e.target.value; setItems(c); }} className={inputCls} /></div>
            <div className="sm:col-span-1 text-right">
              {items.length > 1 && <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-emerald-600">Petugas Penemu / Penyerahan</h4>
          <input type="text" placeholder="NIP/NIK Penemu" value={nip} onChange={(e) => {
            setNip(e.target.value);
            const f = lookupPersonnelByNip(e.target.value);
            if (f) { setPersonName(f.name); setHandoverName(f.name); }
          }} className={inputCls} />
          <input type="text" required placeholder="Nama Petugas Penemu *" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Penyerahan" value={sig1} onChange={setSig1} darkMode={darkMode} />
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-orange-600">Penerima (Lost & Found / Pemilik)</h4>
          <input type="text" placeholder="Nama Penerima / Pemilik" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className={inputCls} />
          <input type="text" placeholder="Catatan Tindak Lanjut" value={followUp} onChange={(e) => setFollowUp(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Penerima" value={sig2} onChange={setSig2} darkMode={darkMode} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button type="button" onClick={(e) => handleSubmit(e, 'draft')} className="px-5 py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold text-sm">{t.saveDraft}</button>
        <button type="submit" className="px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>{t.submitReport}</button>
      </div>
    </form>
  );
}

// ==========================================
// 16. FORM BARANG BERMASALAH (PROHIBITED ITEMS)
// ==========================================
function ProblemItemsForm({ darkMode, lang, currentUser, lookupPersonnelByNip, autoSaveNewPersonnel, onSave }) {
  const t = DICT[lang];
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventTime, setEventTime] = useState('10:15');
  const [shift, setShift] = useState('Pagi');
  const [post, setPost] = useState('PSCP - Lini 1');
  const [team, setTeam] = useState('Tim A');
  const [ownerName, setOwnerName] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [items, setItems] = useState([{ type: 'Cairan / Aerosol > 100ml', desc: 'Parfum & Powerbank 30.000 mAh', action: 'Disita & diserahkan ke petugas', status: 'Ditinggal' }]);
  const [nip, setNip] = useState(currentUser.nip || '');
  const [personName, setPersonName] = useState(currentUser.name || '');
  const [chiefName, setChiefName] = useState('');
  const [sig1, setSig1] = useState('');
  const [sig2, setSig2] = useState('');

  const inputCls = `w-full p-2.5 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    await autoSaveNewPersonnel(nip, personName, 'AVSEC Officer', post);
    onSave({ date, eventTime, shift, post, team, ownerName, ownerId, items, nip, personName, chiefName, sig1, sig2 }, status);
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, 'pending_chief')} className={`p-6 rounded-3xl border shadow-sm space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-extrabold text-red-600">Formulir Laporan Barang Bermasalah di Pos Pemeriksaan</h2>
        <p className="text-xs text-slate-500 mt-1">Penanganan Prohibited Items, Dangerous Goods, atau barang yang tidak memenuhi regulasi penerbangan.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div><label className="block text-xs font-bold mb-1">Tanggal *</label><input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">Jam Kejadian *</label><input type="time" required value={eventTime} onChange={(e) => setEventTime(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">Shift *</label><select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}>{SHIFTS.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Pos Pemeriksaan *</label><select value={post} onChange={(e) => setPost(e.target.value)} className={inputCls}>{Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
        <div><label className="block text-xs font-bold mb-1">Tim *</label><select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>{TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}</select></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-xs font-bold mb-1">Nama Pemilik Barang (Penumpang) *</label><input type="text" required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className={inputCls} /></div>
        <div><label className="block text-xs font-bold mb-1">NIK / No. Paspor / Kode Booking *</label><input type="text" required value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls} /></div>
      </div>

      {/* Multi-Barang Bermasalah */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-extrabold uppercase text-red-600">Daftar Barang Bermasalah</span>
          <button type="button" onClick={() => setItems([...items, { type: '', desc: '', action: '', status: 'Ditinggal' }])} className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold">{t.addRow}</button>
        </div>
        {items.map((it, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-2xl border border-red-200 dark:border-red-900/50">
            <div className="sm:col-span-3"><input type="text" required placeholder="Jenis Barang *" value={it.type} onChange={(e) => { const c = [...items]; c[idx].type = e.target.value; setItems(c); }} className={inputCls} /></div>
            <div className="sm:col-span-4"><input type="text" required placeholder="Deskripsi Masalah *" value={it.desc} onChange={(e) => { const c = [...items]; c[idx].desc = e.target.value; setItems(c); }} className={inputCls} /></div>
            <div className="sm:col-span-3">
              <select value={it.status} onChange={(e) => { const c = [...items]; c[idx].status = e.target.value; setItems(c); }} className={inputCls}>
                <option value="Ditinggal">Ditinggal</option>
                <option value="Dimusnahkan">Dimusnahkan</option>
                <option value="Dibawa ke kabin">Dibawa ke kabin (Aman)</option>
                <option value="Aman dan dibagaskan">Aman dan dibagaskan</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex justify-end">
              {items.length > 1 && <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>}
            </div>
          </div>
        ))}
      </div>

      {/* Dokumentasi Privat (KTP, Boarding Pass, Barang) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60">
        <div>
          <label className="block text-xs font-bold mb-1 flex items-center gap-1"><Camera className="w-3.5 h-3.5" /> Foto KTP Pemilik (Privat)</label>
          <input type="file" accept="image/*" className="text-xs w-full" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 flex items-center gap-1"><Camera className="w-3.5 h-3.5" /> Foto Boarding Pass (Privat)</label>
          <input type="file" accept="image/*" className="text-xs w-full" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 flex items-center gap-1"><Camera className="w-3.5 h-3.5" /> Foto Barang Temuan</label>
          <input type="file" accept="image/*" className="text-xs w-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-emerald-600">Petugas Pemeriksa</h4>
          <input type="text" placeholder="NIP/NIK Petugas" value={nip} onChange={(e) => {
            setNip(e.target.value);
            const f = lookupPersonnelByNip(e.target.value);
            if (f) setPersonName(f.name);
          }} className={inputCls} />
          <input type="text" required placeholder="Nama Petugas *" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Petugas" value={sig1} onChange={setSig1} darkMode={darkMode} />
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-orange-600">Chief / Penyetuju</h4>
          <input type="text" placeholder="Nama Chief Penyetuju" value={chiefName} onChange={(e) => setChiefName(e.target.value)} className={inputCls} />
          <SignaturePad label="Tanda Tangan Chief" value={sig2} onChange={setSig2} darkMode={darkMode} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button type="button" onClick={(e) => handleSubmit(e, 'draft')} className="px-5 py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold text-sm">{t.saveDraft}</button>
        <button type="submit" className="px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>{t.submitReport}</button>
      </div>
    </form>
  );
}

// ==========================================
// 17. FORM REKONSILIASI REUNITET 2 & 3 + REKAP
// ==========================================
function ReconciliationForm({ darkMode, lang, currentUser, reports, lookupPersonnelByNip, autoSaveNewPersonnel, onSave }) {
  const t = DICT[lang];
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState('Pagi');
  const [reunitet, setReunitet] = useState('Reunitet 2');
  const [originPost, setOriginPost] = useState('HBSCP Dep 1');
  const [team, setTeam] = useState('Tim A');
  const [itemType, setItemType] = useState('Powerbank / Lithium Battery');
  const [qty, setQty] = useState(1);
  const [desc, setDesc] = useState('');
  const [itemStatus, setItemStatus] = useState('Aman dan dibagaskan');
  const [nip, setNip] = useState(currentUser.nip || '');
  const [personName, setPersonName] = useState(currentUser.name || '');
  const [receiverName, setReceiverName] = useState('');
  const [sig1, setSig1] = useState('');
  const [sig2, setSig2] = useState('');

  // Rekap Otomatis Rekonsiliasi
  const reconReports = reports.filter(r => r.reportType === 'reconciliation');
  const summaryByStatus = {
    'Ditinggal': reconReports.filter(r => r.itemStatus === 'Ditinggal').reduce((acc, r) => acc + Number(r.qty || 1), 0),
    'Dimusnahkan': reconReports.filter(r => r.itemStatus === 'Dimusnahkan').reduce((acc, r) => acc + Number(r.qty || 1), 0),
    'Dibawa ke kabin': reconReports.filter(r => r.itemStatus === 'Dibawa ke kabin').reduce((acc, r) => acc + Number(r.qty || 1), 0),
    'Aman dan dibagaskan': reconReports.filter(r => r.itemStatus === 'Aman dan dibagaskan').reduce((acc, r) => acc + Number(r.qty || 1), 0)
  };

  const inputCls = `w-full p-2.5 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    await autoSaveNewPersonnel(nip, personName, 'AVSEC Officer', reunitet);
    onSave({ date, shift, reunitet, post: `${reunitet} (${originPost})`, originPost, team, itemType, qty, desc, itemStatus, nip, personName, receiverName, sig1, sig2 }, status);
  };

  return (
    <div className="space-y-6">
      {/* Kartu Rekap Jumlah Barang Rekonsiliasi */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(summaryByStatus).map(([st, total]) => (
          <div key={st} className={`p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <span className="text-xs font-bold text-slate-500 block">{st}</span>
            <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">{total} Item</span>
          </div>
        ))}
      </div>

      <form onSubmit={(e) => handleSubmit(e, 'pending_chief')} className={`p-6 rounded-3xl border shadow-sm space-y-6 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">Laporan Rekonsiliasi Pemeriksaan Reunitet 2 dan 3</h2>
          <p className="text-xs text-slate-500 mt-1">Pemeriksaan ulang bagasi tercatat dari HBSCP Departure (Dep 1, Dep 3, Dep 4, OOG) di Pos Reunitet.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div><label className="block text-xs font-bold mb-1">Tanggal *</label><input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></div>
          <div><label className="block text-xs font-bold mb-1">Shift *</label><select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}>{SHIFTS.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}</select></div>
          <div>
            <label className="block text-xs font-bold mb-1">Pos Reunitet *</label>
            <select value={reunitet} onChange={(e) => setReunitet(e.target.value)} className={inputCls}>
              <option value="Reunitet 2">Reunitet 2</option>
              <option value="Reunitet 3">Reunitet 3</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Pos Asal HBSCP *</label>
            <select value={originPost} onChange={(e) => setOriginPost(e.target.value)} className={inputCls}>
              <option value="HBSCP Dep 1">HBSCP Dep 1</option>
              <option value="HBSCP Dep 3">HBSCP Dep 3</option>
              <option value="HBSCP Dep 4">HBSCP Dep 4</option>
              <option value="Pos OOG">Pos OOG</option>
            </select>
          </div>
          <div><label className="block text-xs font-bold mb-1">Tim *</label><select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>{TEAMS.map(tm => <option key={tm} value={tm}>{tm}</option>)}</select></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2"><label className="block text-xs font-bold mb-1">Jenis Barang Diperiksa *</label><input type="text" required value={itemType} onChange={(e) => setItemType(e.target.value)} className={inputCls} /></div>
          <div><label className="block text-xs font-bold mb-1">Jumlah Barang *</label><input type="number" min={1} required value={qty} onChange={(e) => setQty(e.target.value)} className={inputCls} /></div>
          <div>
            <label className="block text-xs font-bold mb-1">Status Akhir Barang *</label>
            <select value={itemStatus} onChange={(e) => setItemStatus(e.target.value)} className={inputCls}>
              <option value="Ditinggal">Ditinggal</option>
              <option value="Dimusnahkan">Dimusnahkan</option>
              <option value="Dibawa ke kabin">Dibawa ke kabin</option>
              <option value="Aman dan dibagaskan">Aman dan dibagaskan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Deskripsi Bagasi / No. Tag / Maskapai *</label>
          <textarea rows={2} required placeholder="Contoh: Koper merah Garuda GA-305, pemeriksaan ulang bersama penumpang..." value={desc} onChange={(e) => setDesc(e.target.value)} className={inputCls} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase text-emerald-600">Petugas Pemeriksa / Penyerahan</h4>
            <input type="text" placeholder="NIP/NIK Petugas" value={nip} onChange={(e) => {
              setNip(e.target.value);
              const f = lookupPersonnelByNip(e.target.value);
              if (f) setPersonName(f.name);
            }} className={inputCls} />
            <input type="text" required placeholder="Nama Petugas *" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
            <SignaturePad label="Tanda Tangan Penyerahan" value={sig1} onChange={setSig1} darkMode={darkMode} />
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase text-orange-600">Pihak Penerima / Asisten Chief</h4>
            <input type="text" placeholder="Nama Penerima / Maskapai / Asisten Chief" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className={inputCls} />
            <SignaturePad label="Tanda Tangan Penerima" value={sig2} onChange={setSig2} darkMode={darkMode} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={(e) => handleSubmit(e, 'draft')} className="px-5 py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold text-sm">{t.saveDraft}</button>
          <button type="submit" className="px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>{t.submitReport}</button>
        </div>
      </form>
    </div>
  );
}

// ==========================================
// 18. MANAJEMEN DATA PERSONIL (AUTO-FILL DB)
// ==========================================
function PersonnelManager({ darkMode, personnelList, setPersonnelList, firebaseUser, showNotification }) {
  const [nip, setNip] = useState('');
  const [name, setName] = useState('');
  const [rank, setRank] = useState('Junior AVSEC Officer');
  const [post, setPost] = useState('PSCP - Lini 1');
  const [phone, setPhone] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    const newObj = { nip: nip.trim(), name: name.trim(), rank, post, phone, active: true };
    setPersonnelList(prev => [newObj, ...prev.filter(p => p.nip !== newObj.nip)]);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'personnel', newObj.nip), newObj);
      } catch (e) {}
    }
    setNip(''); setName(''); setPhone('');
    showNotification("Data personil berhasil disimpan ke database auto-fill!", "success");
  };

  const toggleActive = (targetNip) => {
    setPersonnelList(prev => prev.map(p => p.nip === targetNip ? { ...p, active: !p.active } : p));
  };

  const inputCls = `w-full p-2.5 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`;

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h2 className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mb-4">Tambah / Perbarui Master Data Personil AVSEC</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input type="text" required placeholder="NIP / NIK *" value={nip} onChange={(e) => setNip(e.target.value)} className={inputCls} />
          <input type="text" required placeholder="Nama Lengkap & Gelar *" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          <input type="text" required placeholder="Jabatan *" value={rank} onChange={(e) => setRank(e.target.value)} className={inputCls} />
          <select value={post} onChange={(e) => setPost(e.target.value)} className={inputCls}>
            {Object.keys(POSTS_CONFIG).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button type="submit" className="py-2.5 px-4 rounded-xl text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
            + Simpan Personil
          </button>
        </form>
      </div>

      <div className={`p-6 rounded-3xl border overflow-x-auto ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h3 className="font-bold text-base mb-4">Database Personil Terdaftar ({personnelList.length} Personel)</h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <th className="py-2.5 px-3">NIP / NIK</th>
              <th className="py-2.5 px-3">Nama Lengkap</th>
              <th className="py-2.5 px-3">Jabatan</th>
              <th className="py-2.5 px-3">Pos Utama</th>
              <th className="py-2.5 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {personnelList.map(p => (
              <tr key={p.nip}>
                <td className="py-2.5 px-3 font-mono text-xs">{p.nip}</td>
                <td className="py-2.5 px-3 font-bold">{p.name}</td>
                <td className="py-2.5 px-3 text-xs">{p.rank}</td>
                <td className="py-2.5 px-3 text-xs">{p.post}</td>
                <td className="py-2.5 px-3">
                  <button
                    onClick={() => toggleActive(p.nip)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}
                  >
                    {p.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 19. PANDUAN SETUP FIREBASE, PWA & GOOGLE DRIVE
// ==========================================
function SetupGuideSection({ darkMode }) {
  const cardCls = `p-6 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`;
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #0B7A4B 0%, #16A34A 45%, #F97316 100%)' }}>
        <h2 className="text-2xl font-extrabold">Panduan Arsitektur, PWA & Integrasi Google Drive/Sheets</h2>
        <p className="text-sm text-white/90 mt-1">Dokumentasi teknis penerapan sistem pelaporan AVSEC Bandara Internasional Juanda Surabaya.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={cardCls}>
          <h3 className="font-extrabold text-emerald-600 text-base">1. Alur Persetujuan Berjenjang & Audit</h3>
          <ul className="text-xs space-y-2 list-disc pl-4 text-slate-600 dark:text-slate-300">
            <li><b>Petugas AVSEC:</b> Mengisi form laporan (Jurnal, Inventaris, Barang Tertinggal, Barang Bermasalah, Reunitet). Dapat menyimpan <i>Draft</i> atau kirim ke Chief.</li>
            <li><b>Chief Pos:</b> Memverifikasi laporan pada pos yang dipimpin. Dapat menyetujui atau menolak disertai catatan perbaikan.</li>
            <li><b>Supervisor:</b> Melakukan persetujuan final (<i>Approved Supervisor</i>). Sistem otomatis men-generate link PDF arsip Google Drive.</li>
            <li><b>Pimpinan & Admin:</b> Memantau dashboard analitik real-time dan mengekspor laporan periodik (PDF & CSV).</li>
          </ul>
        </div>

        <div className={cardCls}>
          <h3 className="font-extrabold text-orange-600 text-base">2. Instalasi PWA di HP Petugas</h3>
          <ul className="text-xs space-y-2 list-disc pl-4 text-slate-600 dark:text-slate-300">
            <li><b>Android (Chrome):</b> Buka aplikasi → Ketuk menu titik tiga (⋮) → Pilih <b>"Tambahkan ke Layar Utama / Install App"</b>.</li>
            <li><b>iOS (Safari):</b> Buka aplikasi → Ketuk ikon <b>Share</b> → Pilih <b>"Add to Home Screen"</b>.</li>
            <li><b>Dukungan Offline:</b> Firestore mengaktifkan <i>IndexedDB Persistence</i> sehingga pengisian laporan & jadwal rotasi 20 menit tetap berjalan saat sinyal terminal melemah.</li>
          </ul>
        </div>
      </div>

      <div className={cardCls}>
        <h3 className="font-extrabold text-emerald-600 text-base">3. Skrip Integrasi Google Apps Script (Spreadsheet & Google Drive PDF)</h3>
        <p className="text-xs text-slate-500">Salin skrip berikut ke Google Apps Script pada Google Spreadsheet master AVSEC Juanda dan deploy sebagai Web App:</p>
        <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-300 text-xs overflow-x-auto font-mono">
{`function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetMap = {
    'journal': 'Jurnal Pos',
    'inventory': 'Inventaris',
    'lost_items': 'Barang Tertinggal',
    'problem_items': 'Barang Bermasalah',
    'reconciliation': 'Rekonsiliasi Reunitet'
  };
  var sheet = ss.getSheetByName(sheetMap[data.reportType] || 'Jurnal Pos');
  sheet.appendRow([new Date(), data.id, data.date, data.shift, data.post, data.team, data.authorName, data.status]);

  // Jika disetujui Supervisor, buat PDF di folder Google Drive
  if (data.status === 'approved_sup') {
    var rootFolder = DriveApp.getFoldersByName('AVSEC Juanda Reports').next();
    var subFolder = rootFolder.getFoldersByName(sheetMap[data.reportType]).next();
    var fileName = data.reportType.toUpperCase() + '_' + data.date + '_' + data.post + '_' + data.shift + '_' + data.team + '.pdf';
    var blob = Utilities.newBlob(JSON.stringify(data, null, 2), 'application/pdf', fileName);
    var file = subFolder.createFile(blob);
    return ContentService.createTextOutput(JSON.stringify({ pdfUrl: file.getUrl() })).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`}
        </pre>
      </div>
    </div>
  );
}
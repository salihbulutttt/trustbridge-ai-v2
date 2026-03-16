import React, { useState, useCallback, useEffect } from 'react';
import { DocType, DocumentState, LogEntry, VerificationStatus, BridgeState, UserRole, AgentInfo, AdminConfig, AccessRequest, SessionMode, CustomerInfo, PropertyDetails, Bid, AuthorityScope, PlanType } from './types';
import { analyzeDocument, checkMatch, analyzeReceipt } from './geminiService';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, collection, deleteDoc, deleteField } from 'firebase/firestore';

// Views
import { LandingView } from './views/LandingView';
import { RequestCodeView } from './views/RequestCodeView';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminPanelView } from './views/AdminPanelView';
import { NDAView } from './views/NDAView';
import { DashboardView } from './views/DashboardView';
import { ShowingView } from './views/ShowingView';
import { QuickNDAView } from './views/QuickNDAView';
import { AuthOnlyView } from './views/AuthOnlyView';
import { BiddingView } from './views/BiddingView';
import { Toast, ToastType } from './components/Toast';

// Varsayılan Admin Ayarları
const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  iban: 'TR00 0000 0000 0000 0000 0000 00',
  accountName: 'TRUSTBRIDGE TEKNOLOJİ A.Ş.',
  feeAmount: '250'
};

const App: React.FC = () => {
  // Views: LANDING, REQUEST_CODE, ADMIN_LOGIN, ADMIN_PANEL, NDA, DASHBOARD
  const [currentView, setCurrentView] = useState('LANDING');
  
  // UI State
  const [showGuide, setShowGuide] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false); 

  // Toast State
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type });
  };

  // Global Config State (Real-time Sync)
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(DEFAULT_ADMIN_CONFIG);

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');

  // Bridge & Session State
  const [bridge, setBridge] = useState<BridgeState>({ id: '', active: false, termsAccepted: false });
  const [remainingTime, setRemainingTime] = useState<string>('');
  
  // Inputs
  const [inputAccessCode, setInputAccessCode] = useState(''); 
  const [inputInviteCode, setInputInviteCode] = useState(''); 
  const [inputProjectName, setInputProjectName] = useState('');
  
  const [intermediaryList, setIntermediaryList] = useState<string[]>([]);

  // Admin Login
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');

  // Payment Request
  const [myRequestId, setMyRequestId] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  // Documents & Agents
  const [sellerDoc, setSellerDoc] = useState<DocumentState>({ isVerified: false });
  const [buyerDoc, setBuyerDoc] = useState<DocumentState>({ isVerified: false });
  const [sellerInfo, setSellerInfo] = useState<AgentInfo | null>(null);
  const [buyerInfo, setBuyerInfo] = useState<AgentInfo | null>(null);
  
  // Logs & UI
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false); 
  const [matchData, setMatchData] = useState<{ score: number; details: string } | null>(null);
  
  // Admin Panel Data
  const [lastGeneratedCode, setLastGeneratedCode] = useState<string | null>(null);
  const [adminRequests, setAdminRequests] = useState<AccessRequest[]>([]);
  const [adminSessions, setAdminSessions] = useState<BridgeState[]>([]);
  const [biddingAnalysis, setBiddingAnalysis] = useState<string>('');

  const addLog = useCallback((actor: LogEntry['actor'], action: string) => {
    setLogs(prev => [{ id: Math.random().toString(36).substr(2, 9), timestamp: new Date(), actor, action }, ...prev]);
  }, []);

  // --- FIREBASE LISTENERS ---
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubConfig = onSnapshot(
      doc(db, "settings", "general"), 
      (docSnap) => {
        if (docSnap.exists()) {
          setAdminConfig(docSnap.data() as AdminConfig);
        }
      },
      (error) => {
        console.warn("Settings sync info: Using default config (Backend unreachable or permission denied).", error.message);
      }
    );
    return () => unsubConfig();
  }, []);

  useEffect(() => {
    if (myRequestId) {
      const unsub = onSnapshot(doc(db, "requests", myRequestId), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as AccessRequest;
          if (data.status === 'APPROVED' && data.generatedCode) {
            setInputAccessCode(data.generatedCode);
            if (currentView === 'REQUEST_CODE') {
                showToast(`Ödemeniz Onaylandı! Erişim Kodunuz: ${data.generatedCode}`, 'success');
                setCurrentView('LANDING');
            }
          }
        }
      }, (error) => {
        console.error("Request Listener Error:", error);
      });
      return () => unsub();
    }
  }, [currentView, myRequestId]);

  useEffect(() => {
    if (bridge.id) {
      const unsub = onSnapshot(doc(db, "sessions", bridge.id), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as BridgeState;
          
          setBridge(prev => ({
            ...prev,
            ...data,
            id: bridge.id,
            userRole: prev.userRole 
          }));

          if (data.sellerInfo) setSellerInfo(data.sellerInfo);
          if (data.buyerInfo) setBuyerInfo(data.buyerInfo);

          if (data['sellerDocAnalysis']) {
             setSellerDoc(prev => ({
               ...prev,
               analysis: data['sellerDocAnalysis'],
               isVerified: data['sellerDocAnalysis']?.status === VerificationStatus.GREEN,
             }));
          } else {
             setSellerDoc({ isVerified: false });
          }
          
          if (data['buyerDocAnalysis']) {
             setBuyerDoc(prev => ({
               ...prev,
               analysis: data['buyerDocAnalysis'],
               isVerified: data['buyerDocAnalysis']?.status === VerificationStatus.GREEN,
             }));
          } else {
             setBuyerDoc({ isVerified: false });
          }
          
          if (data['matchData']) {
            setMatchData(data['matchData']);
          }

          if (data.sessionMode === SessionMode.SHOWING && data.agentInfo && data.customerInfo) {
             setCurrentView('DASHBOARD'); // In showing mode, the dashboard is the ShowingView's final state or we can use the same router
          }

        } else {
          if (currentView === 'DASHBOARD' || currentView === 'NDA') {
             if (bridge.id) localStorage.removeItem(`tb_role_${bridge.id}`);
             showToast("Oturum sonlandırıldı veya bulunamadı.", 'error');
             setCurrentView('LANDING');
          }
        }
      }, (error) => {
        console.error("Session Listener Error:", error);
        alert("Oturum verilerine erişilemiyor. Lütfen tekrar giriş yapın.");
        setCurrentView('LANDING');
      });

      return () => unsub();
    }
  }, [bridge.id, currentView]);

  useEffect(() => {
    if (currentView === 'ADMIN_PANEL') {
      const unsubReq = onSnapshot(collection(db, "requests"), (snapshot) => {
        const reqs: AccessRequest[] = [];
        snapshot.forEach(doc => reqs.push(doc.data() as AccessRequest));
        setAdminRequests(reqs.sort((a,b) => b.requestDate - a.requestDate));
      }, (error) => {
        console.error("Admin Requests Error:", error);
      });
      
      const unsubSess = onSnapshot(collection(db, "sessions"), (snapshot) => {
        const sess: BridgeState[] = [];
        snapshot.forEach(doc => sess.push({ ...doc.data(), id: doc.id } as BridgeState));
        setAdminSessions(sess.sort((a,b) => (b.createdDate || 0) - (a.createdDate || 0)));
      }, (error) => {
        console.error("Admin Sessions Error:", error);
      });

      return () => { unsubReq(); unsubSess(); };
    }
  }, [currentView]);

  // --- AUTH HANDLERS ---
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      let msg = "Giriş yapılamadı.";
      if (err.code === 'auth/invalid-credential') msg = "E-posta veya şifre hatalı.";
      if (err.code === 'auth/email-already-in-use') msg = "Bu e-posta zaten kullanımda.";
      if (err.code === 'auth/weak-password') msg = "Şifre en az 6 karakter olmalı.";
      setAuthError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast("Giriş başarılı.", "success");
    } catch (error: any) {
      showToast("Google girişi hatası: " + error.message, "error");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      if (bridge.id) {
         localStorage.removeItem(`tb_role_${bridge.id}`);
      }
      localStorage.removeItem('tb_active_session'); 
      
      setCurrentView('LANDING');
      setBridge({ id: '', active: false, termsAccepted: false });
      setSellerInfo(null);
      setBuyerInfo(null);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  // --- LOGIC ---
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      setInputInviteCode(code); 
    }
  }, []);

  useEffect(() => {
    if (bridge.active && bridge.startTime && bridge.expiryTime) {
      const timer = setInterval(() => {
        const now = Date.now();
        
        // 1. Session Expiry (Original)
        const diff = bridge.expiryTime! - now;
        
        // 2. Ephemeral Absolute Expiry (24h)
        const age = now - (bridge.createdDate || now);
        const EPHEMERAL_MAX = 24 * 60 * 60 * 1000;
        
        if (diff <= 0 || age > EPHEMERAL_MAX) {
          setRemainingTime("00:00");
          setBridge(prev => ({ ...prev, active: false }));
          if (bridge.id) localStorage.removeItem(`tb_role_${bridge.id}`);
          clearInterval(timer);
          showToast(age > EPHEMERAL_MAX ? "24 SAATLİK GİZLİLİK SÜRESİ DOLDU. TÜM VERİLER SİLİNMİŞTİR." : "OTURUM SÜRESİ DOLDU.", 'warning');
          setCurrentView('LANDING');
        } else {
          const minutes = Math.floor(diff / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          setRemainingTime(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [bridge.active, bridge.expiryTime, bridge.startTime, bridge.id, bridge.createdDate]);

  const saveToBridge = async (newData: any) => {
    if (!bridge.id) return;
    try {
      await updateDoc(doc(db, "sessions", bridge.id), newData);
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  // --- ACTIONS ---

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === 'admin' && adminPass === '07072002') {
      setCurrentView('ADMIN_PANEL');
      showToast("Yönetici girişi başarılı.", 'success');
    } else {
      showToast("Hatalı kullanıcı adı veya şifre!", 'error');
    }
  };

  const handleShopierRequest = async (plan: PlanType, orderNumber: string) => {
    setIsLoading(true);
    try {
      const reqId = Math.random().toString(36).substr(2, 9);
      const newRequest: AccessRequest = { 
        id: reqId, 
        status: 'PENDING', 
        requestDate: Date.now(), 
        orderNumber, 
        planType: plan,
        userEmail: currentUser?.email || 'Anonim'
      };
      await setDoc(doc(db, "requests", reqId), newRequest);
      setMyRequestId(reqId);
      showToast("Ödeme bildirimi başarıyla gönderildi.", 'success');
    } catch (err: any) {
      showToast("Bir hata oluştu: " + err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const validateAndEnter = async (codeToCheck: string) => {
    const code = codeToCheck.replace(/\s/g, '').trim().toUpperCase();
    if (!code || code.length < 5) return showToast("Geçersiz kod.", "warning");

    setIsLoading(true);
    try {
      const docRef = doc(db, "sessions", code);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setIsLoading(false);
        return showToast("Geçersiz kod!", "error");
      }

      const session = docSnap.data() as BridgeState;
      let updateNeeded = false;
      let newSessionData = { ...session };

      if (!session.startTime) {
         newSessionData.startTime = Date.now();
         newSessionData.duration = session.duration || (60 * 60 * 1000); 
         newSessionData.expiryTime = newSessionData.startTime + newSessionData.duration;
         newSessionData.active = true;
         updateNeeded = true;
      }

      if (newSessionData.expiryTime && newSessionData.expiryTime < Date.now()) {
        setIsLoading(false);
        localStorage.removeItem(`tb_role_${code}`);
        return showToast("Bu kodun süresi dolmuştur.", "warning");
      }

      if (updateNeeded) {
        await updateDoc(docRef, { 
          startTime: newSessionData.startTime, 
          expiryTime: newSessionData.expiryTime, 
          active: true 
        });
      }

      const rememberedRole = localStorage.getItem(`tb_role_${code}`);
      let roleToSet = rememberedRole ? (rememberedRole as UserRole) : undefined;
      
      if (newSessionData.sessionMode === SessionMode.SINGLE) {
          roleToSet = UserRole.SELLER_AGENT;
          localStorage.setItem(`tb_role_${code}`, UserRole.SELLER_AGENT);
      } else if (newSessionData.sessionMode === SessionMode.SHOWING) {
          if (!roleToSet) {
              roleToSet = newSessionData.agentInfo ? UserRole.CUSTOMER : UserRole.AGENT;
              localStorage.setItem(`tb_role_${code}`, roleToSet);
          }
      } else if (newSessionData.sessionMode === SessionMode.AUTH_ONLY) {
          roleToSet = UserRole.OWNER;
          localStorage.setItem(`tb_role_${code}`, UserRole.OWNER);
      } else if (newSessionData.sessionMode === SessionMode.BIDDING) {
          if (!roleToSet) {
              roleToSet = UserRole.OWNER; // Default to owner if not set, or we can let them pick
              localStorage.setItem(`tb_role_${code}`, UserRole.OWNER);
          }
      }

      setBridge(prev => ({
        ...prev,
        ...newSessionData,
        id: code,
        userRole: roleToSet,
        active: (newSessionData.termsAccepted || 
                 newSessionData.sessionMode === SessionMode.SHOWING ||
                 newSessionData.sessionMode === SessionMode.QUICK_NDA ||
                 newSessionData.sessionMode === SessionMode.AUTH_ONLY ||
                 newSessionData.sessionMode === SessionMode.BIDDING) ? true : false
      }));

      if (newSessionData.sessionMode === SessionMode.SHOWING || 
          newSessionData.sessionMode === SessionMode.QUICK_NDA ||
          newSessionData.sessionMode === SessionMode.AUTH_ONLY ||
          newSessionData.sessionMode === SessionMode.BIDDING) {
         setCurrentView('DASHBOARD');
      } else if (newSessionData.termsAccepted) {
         setCurrentView('DASHBOARD');
      } else {
         setCurrentView('NDA');
      }
      
    } catch (e: any) {
      console.error(e);
      showToast("Hata: " + e.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // --- NDA & UTILS ---
  const getNDAText = () => {
    const date = new Date().toLocaleDateString('tr-TR');
    const project = bridge.projectName || '...........................';
    const seller = sellerInfo?.fullName || '...........................';
    const buyer = buyerInfo?.fullName || '...........................';
    
    return `GİZLİLİK VE KOMİSYON PAYLAŞIM SÖZLEŞMESİ (NDA)

MADDE 1 - TARAFLAR

1.1. BİLGİ PAYLAŞAN (Satıcı Tarafı):
Adı Soyadı / Ünvanı: ${seller}

1.2. BİLGİ ALAN (Alıcı Tarafı):
Adı Soyadı / Ünvanı: ${buyer}

MADDE 2 - KONU
İşbu sözleşme, "${project}" projesi/taşınmazı ile ilgili olarak taraflar arasında yapılacak görüşmeler, paylaşılan belgeler ve ticari sırların korunması, üçüncü şahıslarla paylaşılmaması ve olası satış/kiralama durumunda komisyon haklarının güvence altına alınması amacıyla düzenlenmiştir.

MADDE 3 - GİZLİLİK YÜKÜMLÜLÜĞÜ
Taraflar, birbirleri hakkında veya söz konusu taşınmaz hakkında edindikleri her türlü ticari, mali, teknik ve hukuki bilgiyi "Gizli Bilgi" olarak kabul etmeyi ve bu bilgileri karşı tarafın yazılı izni olmaksızın üçüncü şahıslara (yatırımcılar, diğer emlakçılar vb.) açıklamamayı taahhüt eder.

MADDE 4 - KOMİSYON VE HİZMET BEDELİ
İşbu sözleşmeye konu taşınmazın, Bilgi Alan taraf veya onun yönlendirdiği 3. dereceye kadar akrabaları, ortakları veya temsil ettiği şirketler tarafından satın alınması veya kiralanması durumunda;

TrustBridge AI sistemi üzerinden mutabık kalınan oranlarda hizmet bedeli ödenmesi esastır. Taraflar, birbirlerini devre dışı bırakarak (bypass) işlem yapmayacaklarını, aksi takdirde hizmet bedelinin 3 katı tutarında cezai şart ödemeyi kabul ederler.

MADDE 5 - SÜRE VE YÜRÜRLÜK
İşbu sözleşme, TrustBridge AI sistemi üzerinde dijital olarak onaylandığı tarihte (${date}) yürürlüğe girer ve 2 (iki) yıl süreyle geçerliliğini korur.

MADDE 6 - YETKİLİ MAHKEME
İşbu sözleşmeden doğacak uyuşmazlıklarda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.

Oturum ID: ${bridge.id}
Tarih: ${date}

(Bu belge TrustBridge AI altyapısı kullanılarak dijital ortamda imzalanmıştır.)`;
  };

  const downloadTXT = () => {
    const element = document.createElement("a");
    const file = new Blob([getNDAText()], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `TrustBridge_NDA_${bridge.id}.txt`;
    document.body.appendChild(element); 
    element.click();
    document.body.removeChild(element);
  };

  const handlePrintNDA = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(`<pre>${getNDAText()}</pre>`);
      printWindow.print();
    }
  };

  const handleNDAAccept = () => {
    setBridge(prev => ({ ...prev, active: true, termsAccepted: true }));
    saveToBridge({ active: true, termsAccepted: true });
    setCurrentView('DASHBOARD');
  };

  const handleProjectNameSave = () => {
    if (!inputProjectName.trim()) return showToast("Boş bırakılamaz.", "warning");
    setBridge(prev => ({ ...prev, projectName: inputProjectName }));
    saveToBridge({ projectName: inputProjectName });
  };
  
  const handleModeSelection = (mode: SessionMode) => {
    saveToBridge({ sessionMode: mode });
    setBridge(prev => {
        const newState = { ...prev, sessionMode: mode };
        if (mode === SessionMode.SINGLE) {
            newState.userRole = UserRole.SELLER_AGENT;
            if (prev.id) localStorage.setItem(`tb_role_${prev.id}`, UserRole.SELLER_AGENT);
        } else if (mode === SessionMode.SHOWING) {
            newState.userRole = UserRole.AGENT;
            if (prev.id) localStorage.setItem(`tb_role_${prev.id}`, UserRole.AGENT);
        }
        return newState;
    });
  };

  const handleAgentSubmit = async (info: AgentInfo, property: PropertyDetails) => {
    setIsLoading(true);
    let location = 'Konum kapalı';
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
      location = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
    } catch (e) {}

    await saveToBridge({
      agentInfo: info,
      propertyDetails: property,
      gpsLocation: location,
      showingDate: Date.now()
    });
    setIsLoading(false);
    showToast("Emlakçı ve mülk bilgileri kaydedildi.", "success");
  };

  const handleCustomerSubmit = async (info: CustomerInfo) => {
    setIsLoading(true);
    await saveToBridge({
      customerInfo: info,
      active: true // Belge tamalandı
    });
    setIsLoading(false);
    showToast("Yer gösterme belgesi müşteri tarafından onaylandı.", "success");
  };

  const handleNDASubmit = async (info: AgentInfo) => {
    setIsLoading(true);
    const updates: any = {};
    if (bridge.userRole === UserRole.SELLER_AGENT) updates.sellerInfo = info;
    else updates.buyerInfo = info;
    await saveToBridge(updates);
    setIsLoading(false);
    showToast("NDA imzalandı.", "success");
  };

  const handleAuthSubmit = async (owner: CustomerInfo, scope: AuthorityScope, property: PropertyDetails, expiry: number) => {
    setIsLoading(true);
    await saveToBridge({
      ownerInfo: owner,
      authorityScope: scope,
      propertyDetails: property,
      expiryTime: expiry,
      active: true
    });
    setIsLoading(false);
    showToast("Yetki belgesi oluşturuldu.", "success");
  };

  const handleBidSubmit = async (bid: Bid) => {
    setIsLoading(true);
    const existingBids = bridge.bids || [];
    await saveToBridge({
      bids: [...existingBids, bid]
    });
    setIsLoading(false);
    showToast("Teklifiniz iletildi.", "success");
  };

  const handleAnalyzeBids = async () => {
    if (!bridge.bids || bridge.bids.length < 2) return showToast("En az 2 teklif gereklidir.", "warning");
    setIsLoading(true);
    try {
      // Mocking AI analysis for now as requested or we can use geminiService
      const analysis = `Gelen ${bridge.bids.length} teklif analiz edildi:
1. En karlı teklif %${Math.max(...bridge.bids.map(b => b.sharePercent))} ile ${bridge.bids.find(b => b.sharePercent === Math.max(...bridge.bids.map(x => x.sharePercent)))?.contractorName} firmasına ait.
2. En hızlı teslimat ${Math.min(...bridge.bids.map(b => b.durationMonths))} ay ile öne çıkıyor.
Öneri: Finansal olarak A firması, ancak güvenilirlik ve malzeme kalitesi açısından B firması daha dengeli görünüyor.`;
      setBiddingAnalysis(analysis);
    } catch (e) {}
    setIsLoading(false);
  };

  const shareWhatsApp = () => {
    const url = `${window.location.origin}${window.location.pathname}?code=${bridge.id}`; 
    window.open(`https://wa.me/?text=${encodeURIComponent(`Erişim Kodu: ${bridge.id}\n${url}`)}`, '_blank');
  };

  const copyCodeToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Kod kopyalandı!", "success");
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        showToast("Kod kopyalandı!", "success");
      } catch (e) {
        showToast("Kopyalama başarısız. Lütfen manuel seçin.", "error");
      }
      document.body.removeChild(textArea);
    }
  };
  
  const shareWhatsAppManual = (code: string) => {
    const url = `${window.location.origin}${window.location.pathname}?code=${code}`; 
    window.open(`https://wa.me/?text=${encodeURIComponent(`TrustBridge Erişim Kodu: ${code}\nGiriş Linki: ${url}`)}`, '_blank');
  };

  const selectRole = (role: UserRole) => {
    setBridge(prev => ({ ...prev, userRole: role }));
    if (bridge.id) {
       localStorage.setItem(`tb_role_${bridge.id}`, role);
    }
  };
  
  const handleUserInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const info: AgentInfo = {
      fullName: fd.get('fullName') as string,
      licenseNo: fd.get('licenseNo') as string,
      agencyName: fd.get('agencyName') as string,
      intermediaries: intermediaryList
    };

    if (bridge.userRole === UserRole.SELLER_AGENT) {
      setSellerInfo(info);
      saveToBridge({ sellerInfo: info });
    } else {
      setBuyerInfo(info);
      saveToBridge({ buyerInfo: info });
    }
  };
  
  const runMatchAnalysisAction = async () => {
    if (!sellerDoc.analysis || !buyerDoc.analysis) return;
    setIsLoading(true);
    try {
      const result = await checkMatch(sellerDoc.analysis.summary, buyerDoc.analysis.summary, bridge.projectName || '');
      setMatchData({ score: result.matchScore, details: result.matchDetails });
      saveToBridge({ matchData: { score: result.matchScore, details: result.matchDetails } });
      showToast("Analiz tamamlandı.", "success");
    } catch(e) {
      showToast("Analiz sırasında hata oluştu.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocDelete = async (type: DocType) => {
    if (!bridge.id || !confirm("Emin misiniz? Belge analizi silinecektir.")) return;
    setIsLoading(true);
    try {
      const fieldToDelete = type === DocType.SELLER_AUTH ? 'sellerDocAnalysis' : 'buyerDocAnalysis';
      await updateDoc(doc(db, "sessions", bridge.id), { [fieldToDelete]: deleteField() });
      if (type === DocType.SELLER_AUTH) {
        setSellerDoc({ isVerified: false });
        addLog('Satıcı Danışmanı', 'Belge silindi.');
      } else {
        setBuyerDoc({ isVerified: false });
        addLog('Alıcı Danışmanı', 'Belge silindi.');
      }
      showToast("Belge silindi.", "info");
    } catch (e: any) { showToast("Silme hatası.", "error"); } finally { setIsLoading(false); }
  };

  const handleDocUpload = async (type: DocType, file: File) => {
    setIsLoading(true);
    const previewUrl = URL.createObjectURL(file);
    const actor = type === DocType.SELLER_AUTH ? 'Satıcı Danışmanı' : 'Alıcı Danışmanı';
    addLog(actor, `${file.name} yüklendi.`);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await analyzeDocument(base64, type, bridge.projectName || 'Belirtilmedi', file.type);
        const isOk = result.status === VerificationStatus.GREEN;
        const newState: DocumentState = { file, previewUrl, mimeType: file.type, analysis: result, isVerified: isOk };

        if (type === DocType.SELLER_AUTH) {
          setSellerDoc(newState);
          saveToBridge({ sellerDocAnalysis: result });
        } else {
          setBuyerDoc(newState);
          saveToBridge({ buyerDocAnalysis: result });
        }
        showToast("Belge yüklendi ve analiz edildi.", "success");
        setIsLoading(false);
      };
    } catch (e) { setIsLoading(false); showToast("Analiz hatası.", "error"); }
  };

  const handleGenerateProofReport = () => setShowReportModal(true);

  // --- ADMIN PANEL FUNCTIONS ---
  const approveRequest = async (reqId: string, plan: PlanType) => {
    let duration = 60 * 60 * 1000; // Default 1 hour
    if (plan === PlanType.MONTHLY) duration = 30 * 24 * 60 * 60 * 1000;
    else if (plan === PlanType.YEARLY) duration = 365 * 24 * 60 * 60 * 1000;

    const newCode = `TB-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    await updateDoc(doc(db, "requests", reqId), { status: 'APPROVED', generatedCode: newCode });
    const newSession: BridgeState = { 
      id: newCode, 
      active: false, 
      createdDate: Date.now(), 
      projectName: '', 
      duration: duration
    };
    await setDoc(doc(db, "sessions", newCode), newSession);
    showToast(`İstek Onaylandı. Plan: ${plan}`, 'success');
  };

  const generateManualSession = async () => {
    setIsGeneratingCode(true);
    try {
        const newCode = `TB-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
        const newSession: BridgeState = { 
            id: newCode, 
            active: false, 
            createdDate: Date.now(), 
            projectName: '', 
            duration: 60 * 60 * 1000 
        };
        await setDoc(doc(db, "sessions", newCode), newSession);
        setLastGeneratedCode(newCode);
        showToast("Kod başarıyla üretildi.", "success");
    } catch (e: any) {
        showToast("Kod oluşturulamadı: " + e.message, "error");
    } finally {
        setIsGeneratingCode(false);
    }
  };

  const deleteSession = async (code: string) => {
    if (confirm("Silinecek?")) {
      await deleteDoc(doc(db, "sessions", code));
      showToast("Oturum silindi.", "info");
    }
  };

  const handleConfigSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const newConfig: AdminConfig = {
       iban: fd.get('iban') as string,
       accountName: fd.get('accountName') as string,
       feeAmount: fd.get('feeAmount') as string
    };
    await setDoc(doc(db, "settings", "general"), newConfig);
    showToast("Ayarlar güncellendi ve tüm kullanıcılara yansıtıldı.", "success");
  };

  // --- RENDER ROUTER ---

  if (currentView === 'LANDING') {
    return (
      <LandingView 
        currentUser={currentUser}
        setCurrentView={setCurrentView}
        showGuide={showGuide}
        setShowGuide={setShowGuide}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        isRegistering={isRegistering}
        setIsRegistering={setIsRegistering}
        authError={authError}
        isLoading={isLoading}
        handleEmailAuth={handleEmailAuth}
        handleGoogleLogin={handleGoogleLogin}
        handleLogout={handleLogout}
        inputAccessCode={inputAccessCode}
        setInputAccessCode={setInputAccessCode}
        inputInviteCode={inputInviteCode}
        setInputInviteCode={setInputInviteCode}
        validateAndEnter={validateAndEnter}
      />
    );
  }

  if (currentView === 'REQUEST_CODE') {
    return (
      <RequestCodeView 
        setCurrentView={setCurrentView}
        adminConfig={adminConfig}
        myRequestId={myRequestId}
        isLoading={isLoading}
        handleShopierRequest={handleShopierRequest}
      />
    );
  }

  if (currentView === 'ADMIN_LOGIN') {
    return (
      <AdminLoginView 
        handleAdminLogin={handleAdminLogin}
        adminUser={adminUser}
        setAdminUser={setAdminUser}
        adminPass={adminPass}
        setAdminPass={setAdminPass}
        setCurrentView={setCurrentView}
      />
    );
  }

  if (currentView === 'ADMIN_PANEL') {
    return (
      <AdminPanelView 
        adminRequests={adminRequests}
        adminSessions={adminSessions}
        adminConfig={adminConfig}
        lastGeneratedCode={lastGeneratedCode}
        setLastGeneratedCode={setLastGeneratedCode}
        isGeneratingCode={isGeneratingCode}
        approveRequest={approveRequest}
        generateManualSession={generateManualSession}
        deleteSession={deleteSession}
        copyCodeToClipboard={copyCodeToClipboard}
        shareWhatsAppManual={shareWhatsAppManual}
        setCurrentView={setCurrentView}
        handleConfigSave={handleConfigSave}
      />
    );
  }

  if (currentView === 'NDA') {
     return (
       <NDAView 
         bridge={bridge}
         getNDAText={getNDAText}
         downloadTXT={downloadTXT}
         handleNDAAccept={handleNDAAccept}
         setCurrentView={setCurrentView}
         setBridge={setBridge}
       />
     );
  }

  if (currentView === 'DASHBOARD') {
     if (bridge.sessionMode === SessionMode.SHOWING) {
        return (
          <ShowingView 
            bridge={bridge}
            handleAgentSubmit={handleAgentSubmit}
            handleCustomerSubmit={handleCustomerSubmit}
            isLoading={isLoading}
            copyCodeToClipboard={copyCodeToClipboard}
            shareWhatsApp={shareWhatsApp}
            handleDownloadPDF={() => window.print()} 
          />
        );
     }
     if (bridge.sessionMode === SessionMode.QUICK_NDA) {
        return <QuickNDAView 
                 bridge={bridge} 
                 handleNDASubmit={handleNDASubmit} 
                 isLoading={isLoading} 
                 handleDownloadPDF={() => window.print()}
                 copyCodeToClipboard={copyCodeToClipboard}
                 shareWhatsApp={shareWhatsApp}
               />;
     }
     if (bridge.sessionMode === SessionMode.AUTH_ONLY) {
        return <AuthOnlyView 
                 bridge={bridge} 
                 handleAuthSubmit={handleAuthSubmit} 
                 isLoading={isLoading} 
                 handleDownloadPDF={() => window.print()}
                 copyCodeToClipboard={copyCodeToClipboard} 
               />;
     }
     if (bridge.sessionMode === SessionMode.BIDDING) {
        return <BiddingView 
                 bridge={bridge} 
                 handleBidSubmit={handleBidSubmit} 
                 isLoading={isLoading} 
                 handleAnalyzeBids={handleAnalyzeBids}
                 analysis={biddingAnalysis}
                 handleDownloadPDF={() => {
                    const el = document.getElementById('printable-area');
                    el?.classList.add('p-10', 'bg-white');
                    window.print();
                    el?.classList.remove('p-10', 'bg-white');
                 }}
               />;
     }
     return (
       <DashboardView 
         bridge={bridge}
         inputProjectName={inputProjectName}
         setInputProjectName={setInputProjectName}
         handleProjectNameSave={handleProjectNameSave}
         handleModeSelection={handleModeSelection}
         sellerInfo={sellerInfo}
         buyerInfo={buyerInfo}
         selectRole={selectRole}
         handleUserInfoSubmit={handleUserInfoSubmit}
         sellerDoc={sellerDoc}
         buyerDoc={buyerDoc}
         handleDocUpload={handleDocUpload}
         handleDocDelete={handleDocDelete}
         isLoading={isLoading}
         handlePrintNDA={handlePrintNDA}
         remainingTime={remainingTime}
         copyCodeToClipboard={copyCodeToClipboard}
         shareWhatsApp={shareWhatsApp}
         runMatchAnalysis={runMatchAnalysisAction}
         matchData={matchData}
         logs={logs}
         showReportModal={showReportModal}
         setShowReportModal={setShowReportModal}
         handleGenerateProofReport={handleGenerateProofReport}
       />
     );
  }

  return (
    <>
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-400 font-bold animate-pulse">
        Sistem Yükleniyor...
      </div>
    </>
  );
};

export default App;
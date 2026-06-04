import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Bot, 
  ChevronRight, 
  Image as ImageIcon, 
  Upload, 
  X, 
  Check, 
  Sparkles, 
  Plus, 
  Trash2, 
  HelpCircle,
  RefreshCw,
  Lock,
  Search,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Eye,
  Settings,
  Menu,
  Activity,
  Layers,
  ShoppingBag,
  Zap,
  FolderOpen,
  MessageSquare,
  MousePointer2,
  Mail,
  Share2,
  ShoppingCart,
  Settings2
} from 'lucide-react';
import TemplateRenderer from './TemplateRenderer';
import { generateEditorCopy } from '../services/ai';

interface ContentStructureEditorProps {
  pageId: string;
  onBack: () => void;
  onPublishSuccess: () => void;
}

export default function ContentStructureEditor({ pageId, onBack, onPublishSuccess }: ContentStructureEditorProps) {
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState<any>(null);
  const [contentJson, setContentJson] = useState<any>(null);
  const [activeAccordion, setActiveAccordion] = useState<string>('hero');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Saving' | 'Error'>('Saved');
  const [editorToast, setEditorToast] = useState<string | null>(null);

  // AI Modal States
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiCommand, setAiCommand] = useState('');
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);

  // Sections List State (Allows Reordering & Activation)
  const [sections, setSections] = useState<any[]>([
    { id: 'logo', name: 'Logo Website', status: 'Aktif', icon: <ImageIcon className="w-4 h-4 text-brand-blue" /> },
    { id: 'navbar', name: 'Menu Navigasi', status: 'Aktif', icon: <Layers className="w-4 h-4 text-brand-blue" /> },
    { id: 'hero', name: 'Hero Banner', status: 'Aktif', icon: <Layout className="w-4 h-4 text-brand-blue" /> },
    { id: 'about', name: 'Tentang Usaha', status: 'Aktif', icon: <User className="w-4 h-4 text-brand-blue" /> },
    { id: 'products', name: 'Produk & Layanan', status: 'Aktif', icon: <ShoppingBag className="w-4 h-4 text-brand-blue" /> },
    { id: 'advantages', name: 'Keunggulan', status: 'Aktif', icon: <Zap className="w-4 h-4 text-brand-blue" /> },
    { id: 'gallery', name: 'Galeri Foto', status: 'Aktif', icon: <FolderOpen className="w-4 h-4 text-brand-blue" /> },
    { id: 'testimonials', name: 'Testimoni', status: 'Aktif', icon: <MessageSquare className="w-4 h-4 text-brand-blue" /> },
    { id: 'cta', name: 'CTA Penawaran', status: 'Aktif', icon: <MousePointer2 className="w-4 h-4 text-brand-blue" /> },
    { id: 'contact', name: 'Kontak', status: 'Aktif', icon: <Mail className="w-4 h-4 text-brand-blue" /> },
    { id: 'socialMedia', name: 'Media Sosial', status: 'Aktif', icon: <Share2 className="w-4 h-4 text-brand-blue" /> },
    { id: 'marketplaces', name: 'Toko Online (Marketplace)', status: 'Nonaktif', icon: <ShoppingCart className="w-4 h-4 text-slate-500" /> },
    { id: 'footer', name: 'Footer Halaman', status: 'Aktif', icon: <Settings2 className="w-4 h-4 text-brand-blue" /> }
  ]);

  const [sectionSearchQuery, setSectionSearchQuery] = useState('');

  const triggerToast = (msg: string) => {
    setEditorToast(msg);
    setTimeout(() => setEditorToast(null), 3000);
  };

  // Fetch page data on mount
  useEffect(() => {
    const fetchPage = async () => {
      try {
        const res = await fetch(`/api/landing-pages/${pageId}`);
        const data = await res.json();
        if (data.success && data.data) {
          setPageData(data.data);
          const page = data.data;
          const initialContent = page.content?.contentJson || page.template.defaultContent || {};
          
          // Ensure standard structure is populated
          const normalized = {
            logo: initialContent.logo || '',
            navbar: initialContent.navbar || { brand: page.businessName || 'Situs Baru', items: [{ id: 'home', label: 'Home' }, { id: 'about', label: 'Tentang' }, { id: 'products', label: 'Produk' }, { id: 'testimonials', label: 'Testimoni' }, { id: 'contact', label: 'Kontak' }] },
            hero: initialContent.hero || { headline: page.title || 'Kembangkan Bisnis Anda', subheadline: 'Deskripsi singkat layanan/produk Anda.', banner: '', cta: 'Hubungi Kami' },
            about: initialContent.about || { description: '', profile: '', story: '' },
            products: Array.isArray(initialContent.products) ? initialContent.products : [],
            advantages: Array.isArray(initialContent.advantages) ? initialContent.advantages : [
              { icon: 'Shield', title: 'Keamanan Terjamin', description: 'Perlindungan maksimal untuk seluruh data dan sistem Anda.' },
              { icon: 'Zap', title: 'Layanan Cepat', description: 'Respon instan dari tim support kami.' }
            ],
            gallery: Array.isArray(initialContent.gallery) ? initialContent.gallery : [],
            testimonials: Array.isArray(initialContent.testimonials) ? initialContent.testimonials : [],
            cta: initialContent.cta || { title: 'Mulai Sekarang!', description: 'Hubungi kami hari ini untuk penawaran khusus.', buttonText: 'Hubungi Kami' },
            contact: initialContent.contact || { whatsapp: '', email: '', address: '', operatingHours: '' },
            socialMedia: initialContent.socialMedia || { instagram: '', tiktok: '', facebook: '', youtube: '' },
            marketplaces: initialContent.marketplaces || { shopee: '', tokopedia: '', lazada: '', externalWebsite: '' },
            footer: initialContent.footer || { logo: '', businessName: page.businessName || 'Situs Baru', copyright: `© 2026 ${page.businessName || 'Situs Baru'}. All rights reserved.` }
          };
          
          setContentJson(normalized);
        } else {
          triggerToast('Gagal memuat data landing page.');
        }
      } catch (err) {
        console.error(err);
        triggerToast('Terjadi kesalahan koneksi.');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [pageId]);

  // Debounced auto-save hook
  const prevContentJson = useRef<any>(null);
  useEffect(() => {
    if (!contentJson) return;
    
    if (!prevContentJson.current) {
      prevContentJson.current = JSON.stringify(contentJson);
      return;
    }

    if (prevContentJson.current === JSON.stringify(contentJson)) return;

    setSaveStatus('Saving');
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/landing-pages/${pageId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentJson })
        });
        const data = await res.json();
        if (data.success) {
          setSaveStatus('Saved');
          prevContentJson.current = JSON.stringify(contentJson);
        } else {
          setSaveStatus('Error');
        }
      } catch (err) {
        setSaveStatus('Error');
      }
    }, 1200);

    return () => clearTimeout(delayDebounce);
  }, [contentJson, pageId]);

  // Handle file uploads
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, pathUpdater: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('landingPageId', pageId);

    try {
      setSaveStatus('Saving');
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.data?.fileUrl) {
        pathUpdater(data.data.fileUrl);
        setSaveStatus('Saved');
        triggerToast('Gambar berhasil diunggah!');
      } else {
        setSaveStatus('Error');
        triggerToast(data.message || 'Gagal mengunggah berkas.');
      }
    } catch (err) {
      setSaveStatus('Error');
      triggerToast('Koneksi upload bermasalah.');
    }
  };

  // Submit Publish Request
  const handlePublishClick = async () => {
    try {
      const res = await fetch(`/api/landing-pages/${pageId}/publish-request`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        triggerToast('Pengajuan publikasi berhasil terkirim!');
        setTimeout(() => {
          onPublishSuccess();
        }, 1500);
      } else {
        triggerToast(data.message || 'Gagal mengajukan publikasi.');
      }
    } catch (err) {
      triggerToast('Gagal terhubung ke server.');
    }
  };

  // Reorder sections
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= sections.length) return;
    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[nextIndex];
    newSections[nextIndex] = temp;
    setSections(newSections);
    triggerToast(`Urutan section diperbarui!`);
  };

  // Toggle active/inactive state of a section
  const toggleSectionActive = (id: string) => {
    const updatedSections = sections.map(sec => {
      if (sec.id === id) {
        const nextStatus = sec.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        return { ...sec, status: nextStatus };
      }
      return sec;
    });
    setSections(updatedSections);
    triggerToast(`Status section diperbarui!`);
  };

  // Submit AI Copywriting instruction
  const handleAiGenerateSubmit = async () => {
    if (!aiCommand.trim()) return;
    setIsGeneratingCopy(true);
    setAiSuggestions(null);

    try {
      const heroData = {
        headline: contentJson?.hero?.headline || '',
        subheadline: contentJson?.hero?.subheadline || '',
        cta: contentJson?.hero?.cta || ''
      };
      
      const result = await generateEditorCopy(aiCommand, heroData);
      setAiSuggestions(result);
    } catch (err) {
      console.warn("AI generation failed, applying mock response:", err);
      // Fallback premium copywriting suggestions matching brand
      setAiSuggestions({
        reply: `Saya merekomendasikan salinan persuasif berdasarkan brand Anda:`,
        suggestedData: {
          headline: `Solusi Pertanian Uni-LandFarm Madu Klanceng Alami`,
          subheadline: `Dapatkan madu klanceng murni berkualitas premium langsung dari peternak lokal. Kaya khasiat dan terjaga kemurniannya untuk kesehatan keluarga Anda.`,
          cta: `Pesan Madu Murni`
        }
      });
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  // Apply AI Copywriting suggestion
  const applyAiCopy = () => {
    if (!aiSuggestions?.suggestedData || !contentJson) return;
    const { headline, subheadline, cta: ctaText } = aiSuggestions.suggestedData;

    const updated = { ...contentJson };
    if (activeAccordion === 'hero') {
      updated.hero = { ...updated.hero, headline, subheadline, cta: ctaText };
    } else if (activeAccordion === 'cta') {
      updated.cta = { ...updated.cta, title: headline, description: subheadline, buttonText: ctaText };
    }
    setContentJson(updated);
    setIsAiModalOpen(false);
    setAiSuggestions(null);
    setAiCommand('');
    triggerToast('Konten AI berhasil diterapkan ke form!');
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#050816] flex items-center justify-center text-white z-[100]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs uppercase tracking-widest font-black text-slate-400">Memuat visual editor...</p>
        </div>
      </div>
    );
  }

  // Filter sections list based on query
  const filteredSections = sections.filter(s => s.name.toLowerCase().includes(sectionSearchQuery.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-[#050816] z-[100] flex flex-col font-sans text-slate-200">
      
      {/* 1. TOP BAR CONTROL PANEL (Tinggi 72px) */}
      <div className="h-[72px] border-b border-white/5 bg-[#0B1223] flex items-center justify-between px-6 shrink-0 relative z-30 shadow-md">
        {/* Left: Project Details */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="w-10 h-10 flex items-center justify-center bg-slate-900 border border-white/5 hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            title="Kembali ke Dashboard"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400 hover:text-white" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white tracking-tight uppercase">{pageData?.businessName || 'Visual Editor'}</span>
              <span className={`px-2 py-0.5 rounded-full text-[7.5px] font-black uppercase tracking-wider ${
                pageData?.status === 'Published' ? 'bg-emerald-500/10 text-emerald-400' :
                pageData?.status === 'Pending Publish' ? 'bg-amber-500/10 text-amber-400' :
                'bg-slate-800 text-slate-400'
              }`}>
                {pageData?.status || 'Draft'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-1">
              <span>Template: {pageData?.template?.name || pageData?.template}</span>
              <span>•</span>
              <span className={saveStatus === 'Saving' ? 'text-amber-500 animate-pulse' : saveStatus === 'Error' ? 'text-red-500' : 'text-emerald-500'}>
                {saveStatus === 'Saving' ? 'Menyimpan...' : saveStatus === 'Error' ? 'Gagal menyimpan' : 'Draft Tersimpan'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Device Viewport Controls */}
        <div className="flex items-center bg-slate-900 p-1 rounded-2xl border border-white/5">
          {[
            { id: 'desktop', label: 'Desktop', icon: <Monitor className="w-4 h-4" /> },
            { id: 'tablet', label: 'Tablet', icon: <Tablet className="w-4 h-4" /> },
            { id: 'mobile', label: 'Mobile', icon: <Smartphone className="w-4 h-4" /> }
          ].map(dev => (
            <button
              key={dev.id}
              onClick={() => setPreviewMode(dev.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                previewMode === dev.id
                  ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              {dev.icon}
              <span className="hidden md:inline">{dev.label}</span>
            </button>
          ))}
        </div>

        {/* Right: Publish Buttons & AI Modal trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-650 to-indigo-650 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer hover:scale-105"
          >
            <Bot className="w-4 h-4" />
            <span>Tulis Dengan AI</span>
          </button>

          {pageData?.status !== 'Pending Publish' && pageData?.status !== 'Published' && (
            <button 
              onClick={handlePublishClick}
              className="px-5 py-2.5 bg-gradient-to-r from-brand-blue to-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-md flex items-center gap-2 cursor-pointer font-black"
            >
              Publish <Send className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3-PANEL WORKSPACE WORKSTATION */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* PANEL KIRI: SECTION MANAGER (Lebar 300px) */}
        <aside className="w-[300px] bg-[#0B1223] border-r border-white/5 flex flex-col h-full shrink-0 shadow-2xl relative z-25 overflow-hidden">
          {/* Panel Header */}
          <div className="p-4 border-b border-white/5 space-y-3 shrink-0">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-350 flex items-center gap-2">
              <Menu className="w-4 h-4 text-brand-blue" />
              Section Manager
            </h2>
            {/* Search Sections */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={sectionSearchQuery}
                onChange={(e) => setSectionSearchQuery(e.target.value)}
                placeholder="Cari bagian landing page..."
                className="w-full bg-[#050816] border border-white/5 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-white outline-none focus:border-brand-blue/40"
              />
            </div>
          </div>
          
          {/* Sections List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {filteredSections.map((sec, idx) => {
              const isActive = activeAccordion === sec.id;
              const isSectionAktif = sec.status === 'Aktif';

              return (
                <div 
                  key={sec.id}
                  onClick={() => setActiveAccordion(sec.id)}
                  className={`group w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-brand-blue/10 border-brand-blue/30 text-white shadow-md' 
                      : 'bg-slate-900/40 border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Grip Icon for visual aesthetics */}
                    <GripVertical className="w-3.5 h-3.5 text-slate-600 shrink-0 select-none" />
                    
                    <div className="w-7 h-7 bg-slate-950/60 rounded-lg flex items-center justify-center shrink-0 border border-white/5">
                      {sec.icon}
                    </div>
                    
                    <div className="truncate">
                      <span className="text-[11px] font-black uppercase tracking-wider block truncate">{sec.name}</span>
                      <span className={`text-[7px] font-black uppercase tracking-widest ${isSectionAktif ? 'text-brand-blue' : 'text-slate-600'}`}>
                        {sec.status}
                      </span>
                    </div>
                  </div>

                  {/* Right side controls: Move up/down, status toggle */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, 'up');
                      }}
                      className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-200"
                      title="Pindahkan Ke Atas"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, 'down');
                      }}
                      className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-200"
                      title="Pindahkan Ke Bawah"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSectionActive(sec.id);
                      }}
                      className={`p-1 rounded text-xs font-black uppercase ${isSectionAktif ? 'text-red-500 hover:bg-red-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'}`}
                      title={isSectionAktif ? 'Nonaktifkan' : 'Aktifkan'}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tamat Section Button */}
          <div className="p-4 border-t border-white/5 shrink-0 bg-[#080d19]">
            <button
              onClick={() => {
                const inactive = sections.find(s => s.status === 'Nonaktif');
                if (inactive) {
                  toggleSectionActive(inactive.id);
                } else {
                  triggerToast('Semua bagian telah aktif!');
                }
              }}
              className="w-full py-3 bg-[#050816] hover:bg-slate-900 border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-350 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-brand-blue" /> Tambah Section Baru
            </button>
          </div>
        </aside>

        {/* PANEL TENGAH: RESPONSIVE LIVE PREVIEW CANVAS */}
        <main className="flex-1 bg-[#050816] flex flex-col items-center justify-center overflow-auto p-6 relative custom-scrollbar">
          
          {/* Zoom & Canvas controls at bottom left */}
          <div className="absolute bottom-6 left-6 z-20 flex items-center bg-slate-900/90 border border-white/5 p-1.5 rounded-xl backdrop-blur-md">
            <span className="text-[8.5px] font-black text-slate-500 uppercase tracking-widest px-2.5">Zoom: {Math.round(zoomScale * 100)}%</span>
            <button 
              onClick={() => setZoomScale(Math.max(0.5, zoomScale - 0.25))}
              className="px-2 py-1 bg-slate-800 text-[10px] font-black rounded-lg hover:bg-slate-700 cursor-pointer"
            >
              -
            </button>
            <button 
              onClick={() => setZoomScale(1)}
              className="px-2 py-1 mx-1 bg-slate-800 text-[10px] font-black rounded-lg hover:bg-slate-700 cursor-pointer"
            >
              Fit
            </button>
            <button 
              onClick={() => setZoomScale(Math.min(1.5, zoomScale + 0.25))}
              className="px-2 py-1 bg-slate-800 text-[10px] font-black rounded-lg hover:bg-slate-700 cursor-pointer"
            >
              +
            </button>
          </div>

          {/* Active Section Indicator at top center */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 border border-brand-blue/30 px-4 py-2 rounded-full backdrop-blur-md text-[9px] font-black uppercase tracking-[0.2em] text-brand-blue flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-ping" />
            Aktif Mengedit: {sections.find(s => s.id === activeAccordion)?.name || activeAccordion}
          </div>

          {/* Viewport Frame Container */}
          <div 
            className="transition-all duration-500 ease-out shadow-[0_30px_70px_rgba(0,0,0,0.85)] border border-white/5 relative overflow-hidden bg-slate-950 flex flex-col"
            style={{
              width: previewMode === 'mobile' ? '390px' : previewMode === 'tablet' ? '768px' : '95%',
              height: previewMode === 'mobile' ? '670px' : previewMode === 'tablet' ? '850px' : '90%',
              maxWidth: previewMode === 'desktop' ? '1200px' : 'none',
              transform: `scale(${zoomScale})`,
              transformOrigin: 'center center',
              borderRadius: previewMode === 'desktop' ? '24px' : '40px',
              borderWidth: previewMode === 'desktop' ? '1px' : '12px',
              borderColor: previewMode === 'desktop' ? 'rgba(255,255,255,0.06)' : '#0f172a'
            }}
          >
            {/* Browser Header for Desktop Mockup */}
            {previewMode === 'desktop' && (
              <div className="bg-slate-900/90 border-b border-white/5 px-4 py-2 flex items-center gap-3 shrink-0 select-none z-20">
                <div className="flex gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <div className="flex-1 max-w-[400px] mx-auto bg-slate-950/90 border border-white/5 rounded-lg py-1 px-3 flex items-center justify-between text-[9px] text-slate-500 font-bold leading-none">
                  <div className="flex items-center gap-1.5 truncate">
                    <Lock className="w-2.5 h-2.5 text-emerald-500" />
                    <span className="truncate">landfarm.id/site/{pageData?.slug}</span>
                  </div>
                  <RefreshCw className="w-2.5 h-2.5 opacity-55 hover:opacity-100 cursor-pointer" />
                </div>
              </div>
            )}

            {/* Mobile Notch Mock */}
            {previewMode === 'mobile' && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-[#0f172a] rounded-full z-30 flex items-center justify-center border border-white/5">
                <div className="w-2 h-2 rounded-full bg-slate-950 mr-8" />
                <div className="w-8 h-1 bg-slate-800 rounded-full" />
              </div>
            )}

            {/* Embed template renderer */}
            <div className="w-full h-full overflow-y-auto bg-white text-slate-900 custom-scrollbar pt-1">
              <TemplateRenderer 
                templateId={pageData?.template?.id || pageData?.template?.name} 
                contentJson={contentJson} 
              />
            </div>
          </div>
        </main>

        {/* PANEL KANAN: Focused Property Editor (Lebar 350px) */}
        <aside className="w-[350px] bg-[#0B1223] border-l border-white/5 flex flex-col h-full shrink-0 shadow-2xl relative z-25 overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#0e172d]">
            <div>
              <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-350 leading-none">Property Editor</h2>
              <span className="text-[8px] font-bold text-brand-blue uppercase tracking-wider block mt-1.5">
                {sections.find(s => s.id === activeAccordion)?.name || activeAccordion}
              </span>
            </div>
            
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 hover:text-purple-300 rounded-xl transition-all border border-purple-500/10 flex items-center gap-1.5 text-[8px] font-black uppercase tracking-wider"
              title="Gunakan AI untuk menulis konten section ini"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> AI Write
            </button>
          </div>

          {/* Contextual Properties Form Fields */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
            
            {/* properties for: navbar */}
            {activeAccordion === 'navbar' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Nama Brand / Judul Navigasi</label>
                  <input 
                    type="text"
                    value={contentJson?.navbar?.brand || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.navbar.brand = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs font-bold text-white outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Menu Link Navigasi</label>
                  {contentJson?.navbar?.items?.map((item: any, i: number) => (
                    <div key={item.id} className="flex gap-2 items-center">
                      <input 
                        type="text"
                        value={item.label}
                        placeholder="Label Menu"
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.navbar.items[i].label = e.target.value;
                          setContentJson(updated);
                        }}
                        className="flex-1 bg-[#050816] border border-white/5 rounded-xl p-2.5 text-[11px] text-white outline-none"
                      />
                      <button 
                        onClick={() => {
                          const updated = { ...contentJson };
                          updated.navbar.items.splice(i, 1);
                          setContentJson(updated);
                        }}
                        className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      const updated = { ...contentJson };
                      const newId = `menu-${Date.now()}`;
                      updated.navbar.items.push({ id: newId, label: 'Menu Baru' });
                      setContentJson(updated);
                    }}
                    className="text-[9px] font-black uppercase text-brand-blue bg-brand-blue/5 hover:bg-brand-blue/10 border border-brand-blue/10 px-4 py-2 rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Menu
                  </button>
                </div>
              </div>
            )}

            {/* properties for: logo */}
            {activeAccordion === 'logo' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Logo URL / Unggah Gambar</label>
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 bg-[#050816] border border-white/5 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                      {contentJson?.logo ? (
                        <img src={contentJson.logo} alt="Logo" className="w-full h-full object-contain" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                    <input 
                      type="text"
                      value={contentJson?.logo || ''}
                      onChange={(e) => {
                        const updated = { ...contentJson };
                        updated.logo = e.target.value;
                        setContentJson(updated);
                      }}
                      placeholder="https://link-logo.png"
                      className="flex-1 bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="pt-2">
                    <label className="flex items-center justify-center gap-2 w-full py-3 bg-slate-800/50 hover:bg-slate-700 border border-white/5 rounded-xl cursor-pointer transition-colors text-xs font-black text-slate-350">
                      <Upload className="w-4 h-4 text-brand-blue" /> Unggah File Logo
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleUpload(e, (url) => setContentJson({ ...contentJson, logo: url }))} 
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* properties for: hero */}
            {activeAccordion === 'hero' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Headline Utama</label>
                  <input 
                    type="text"
                    value={contentJson?.hero?.headline || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.hero.headline = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs font-bold text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Sub-headline Copywriter</label>
                  <textarea 
                    value={contentJson?.hero?.subheadline || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.hero.subheadline = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none resize-none h-24"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Gambar Utama (Banner)</label>
                  <div className="flex gap-3 items-center">
                    <input 
                      type="text"
                      value={contentJson?.hero?.banner || ''}
                      onChange={(e) => {
                        const updated = { ...contentJson };
                        updated.hero.banner = e.target.value;
                        setContentJson(updated);
                      }}
                      placeholder="https://link-gambar-banner.jpg"
                      className="flex-1 bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                    />
                    <label className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl cursor-pointer transition-colors border border-white/5">
                      <Upload className="w-4 h-4 text-brand-blue" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleUpload(e, (url) => {
                          const updated = { ...contentJson };
                          updated.hero.banner = url;
                          setContentJson(updated);
                        })} 
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Teks Tombol Aksi (CTA)</label>
                  <input 
                    type="text"
                    value={contentJson?.hero?.cta || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.hero.cta = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* properties for: about */}
            {activeAccordion === 'about' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Deskripsi Singkat</label>
                  <textarea 
                    value={contentJson?.about?.description || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.about.description = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none resize-none h-20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Profil Usaha</label>
                  <textarea 
                    value={contentJson?.about?.profile || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.about.profile = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none resize-none h-20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Sejarah Singkat / Kisah</label>
                  <textarea 
                    value={contentJson?.about?.story || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.about.story = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none resize-none h-20"
                  />
                </div>
              </div>
            )}

            {/* properties for: products */}
            {activeAccordion === 'products' && (
              <div className="space-y-6">
                {contentJson?.products?.map((prod: any, i: number) => (
                  <div key={i} className="bg-[#050816] p-4 border border-white/5 rounded-2xl relative space-y-3">
                    <button 
                      onClick={() => {
                        const updated = { ...contentJson };
                        updated.products.splice(i, 1);
                        setContentJson(updated);
                      }}
                      className="absolute top-4 right-4 text-slate-500 hover:text-red-500"
                      title="Hapus Produk"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="text-[9px] font-black text-brand-blue uppercase tracking-widest leading-none mb-1">PRODUK #{i + 1}</div>
                    
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Nama Produk</label>
                      <input 
                        type="text"
                        value={prod.name}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.products[i].name = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Harga Produk</label>
                      <input 
                        type="text"
                        value={prod.price}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.products[i].price = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Deskripsi Singkat</label>
                      <textarea 
                        value={prod.description}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.products[i].description = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white h-16 resize-none outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Gambar Produk</label>
                      <div className="flex gap-2">
                        <input 
                          type="text"
                          value={prod.image}
                          placeholder="https://link-gambar.jpg"
                          onChange={(e) => {
                            const updated = { ...contentJson };
                            updated.products[i].image = e.target.value;
                            setContentJson(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-white/5 rounded-lg p-2 text-[10px] text-white outline-none"
                        />
                        <label className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer flex items-center justify-center shrink-0 border border-white/5">
                          <Upload className="w-3.5 h-3.5 text-brand-blue" />
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handleUpload(e, (url) => {
                              const updated = { ...contentJson };
                              updated.products[i].image = url;
                              setContentJson(updated);
                            })} 
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    const updated = { ...contentJson };
                    updated.products.push({ name: 'Produk Baru', description: 'Deskripsi produk', price: 'Rp 10.000', image: '' });
                    setContentJson(updated);
                  }}
                  className="w-full text-center py-3 border-2 border-dashed border-slate-800 hover:border-brand-blue hover:text-brand-blue rounded-2xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  + Tambah Produk Baru
                </button>
              </div>
            )}

            {/* properties for: advantages */}
            {activeAccordion === 'advantages' && (
              <div className="space-y-4">
                {contentJson?.advantages?.map((adv: any, i: number) => (
                  <div key={i} className="bg-[#050816] p-4 border border-white/5 rounded-2xl relative space-y-3">
                    <button 
                      onClick={() => {
                        const updated = { ...contentJson };
                        updated.advantages.splice(i, 1);
                        setContentJson(updated);
                      }}
                      className="absolute top-4 right-4 text-slate-500 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="space-y-2">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Icon Keunggulan</label>
                      <select 
                        value={adv.icon}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.advantages[i].icon = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-slate-350 outline-none"
                      >
                        <option value="Shield">Keamanan (Shield)</option>
                        <option value="Zap">Kecepatan (Zap)</option>
                        <option value="Heart">Kepuasan (Heart)</option>
                        <option value="Sparkles">Premium (Sparkles)</option>
                        <option value="Star">Rating (Star)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Judul</label>
                      <input 
                        type="text"
                        value={adv.title}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.advantages[i].title = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Deskripsi Singkat</label>
                      <textarea 
                        value={adv.description}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.advantages[i].description = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white h-16 resize-none outline-none"
                      />
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    const updated = { ...contentJson };
                    updated.advantages.push({ icon: 'Sparkles', title: 'Fitur Unggulan', description: 'Nilai tambah bisnis Anda' });
                    setContentJson(updated);
                  }}
                  className="w-full text-center py-3 border-2 border-dashed border-slate-800 hover:border-brand-blue hover:text-brand-blue rounded-2xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  + Tambah Keunggulan Baru
                </button>
              </div>
            )}

            {/* properties for: gallery */}
            {activeAccordion === 'gallery' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {contentJson?.gallery?.map((img: string, i: number) => (
                    <div key={i} className="aspect-square bg-slate-950 border border-white/5 rounded-xl relative overflow-hidden group">
                      {img ? (
                        <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 text-[9px] font-black">[Kosong]</div>
                      )}
                      <button 
                        onClick={() => {
                          const updated = { ...contentJson };
                          updated.gallery.splice(i, 1);
                          setContentJson(updated);
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-500/90 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <label className="flex items-center justify-center gap-2 w-full py-3 bg-slate-800/50 hover:bg-slate-700 border border-white/5 rounded-xl cursor-pointer transition-colors text-xs font-black text-slate-350">
                    <Upload className="w-4 h-4 text-brand-blue" /> Tambah Foto Galeri
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleUpload(e, (url) => {
                        const updated = { ...contentJson };
                        updated.gallery.push(url);
                        setContentJson(updated);
                      })} 
                    />
                  </label>
                </div>
              </div>
            )}

            {/* properties for: testimonials */}
            {activeAccordion === 'testimonials' && (
              <div className="space-y-4">
                {contentJson?.testimonials?.map((t: any, i: number) => (
                  <div key={i} className="bg-[#050816] p-4 border border-white/5 rounded-2xl relative space-y-3">
                    <button 
                      onClick={() => {
                        const updated = { ...contentJson };
                        updated.testimonials.splice(i, 1);
                        setContentJson(updated);
                      }}
                      className="absolute top-4 right-4 text-slate-500 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Nama Klien</label>
                      <input 
                        type="text"
                        value={t.name}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.testimonials[i].name = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Isi Testimoni</label>
                      <textarea 
                        value={t.content}
                        onChange={(e) => {
                          const updated = { ...contentJson };
                          updated.testimonials[i].content = e.target.value;
                          setContentJson(updated);
                        }}
                        className="w-full bg-slate-900 border border-white/5 rounded-lg p-2 text-xs text-white h-16 resize-none outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider">Foto Klien (URL/Upload)</label>
                      <div className="flex gap-2">
                        <input 
                          type="text"
                          value={t.photo || ''}
                          placeholder="https://link-avatar.jpg"
                          onChange={(e) => {
                            const updated = { ...contentJson };
                            updated.testimonials[i].photo = e.target.value;
                            setContentJson(updated);
                          }}
                          className="flex-1 bg-slate-900 border border-white/5 rounded-lg p-2 text-[10px] text-white outline-none"
                        />
                        <label className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer flex items-center justify-center shrink-0 border border-white/5">
                          <Upload className="w-3.5 h-3.5 text-brand-blue" />
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handleUpload(e, (url) => {
                              const updated = { ...contentJson };
                              updated.testimonials[i].photo = url;
                              setContentJson(updated);
                            })} 
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    const updated = { ...contentJson };
                    updated.testimonials.push({ name: 'Nama Pelanggan', content: 'Pelayanan sangat bagus!', photo: '' });
                    setContentJson(updated);
                  }}
                  className="w-full text-center py-3 border-2 border-dashed border-slate-800 hover:border-brand-blue hover:text-brand-blue rounded-2xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  + Tambah Testimoni Baru
                </button>
              </div>
            )}

            {/* properties for: cta */}
            {activeAccordion === 'cta' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Judul Penawaran</label>
                  <input 
                    type="text"
                    value={contentJson?.cta?.title || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.cta.title = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Deskripsi Penawaran</label>
                  <textarea 
                    value={contentJson?.cta?.description || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.cta.description = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white h-20 resize-none outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Teks Tombol CTA</label>
                  <input 
                    type="text"
                    value={contentJson?.cta?.buttonText || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.cta.buttonText = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* properties for: contact */}
            {activeAccordion === 'contact' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Nomor WhatsApp (Format: 628xxxx)</label>
                  <input 
                    type="text"
                    value={contentJson?.contact?.whatsapp || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.contact.whatsapp = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Email Bisnis</label>
                  <input 
                    type="email"
                    value={contentJson?.contact?.email || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.contact.email = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Alamat Fisik</label>
                  <textarea 
                    value={contentJson?.contact?.address || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.contact.address = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white h-20 resize-none outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Jam Operasional</label>
                  <input 
                    type="text"
                    value={contentJson?.contact?.operatingHours || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.contact.operatingHours = e.target.value;
                      setContentJson(updated);
                    }}
                    placeholder="Senin - Jumat, 09:00 - 17:00 WIB"
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* properties for: socialMedia */}
            {activeAccordion === 'socialMedia' && (
              <div className="space-y-4">
                {['instagram', 'tiktok', 'facebook', 'youtube'].map((sm) => (
                  <div key={sm} className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">{sm}</label>
                    <input 
                      type="text"
                      value={contentJson?.socialMedia?.[sm] || ''}
                      onChange={(e) => {
                        const updated = { ...contentJson };
                        if (!updated.socialMedia) updated.socialMedia = {};
                        updated.socialMedia[sm] = e.target.value;
                        setContentJson(updated);
                      }}
                      placeholder={`https://${sm}.com/username`}
                      className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* properties for: marketplaces */}
            {activeAccordion === 'marketplaces' && (
              <div className="space-y-4">
                {['shopee', 'tokopedia', 'lazada', 'externalWebsite'].map((mp) => (
                  <div key={mp} className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">{mp === 'externalWebsite' ? 'Website Eksternal' : mp}</label>
                    <input 
                      type="text"
                      value={contentJson?.marketplaces?.[mp] || ''}
                      onChange={(e) => {
                        const updated = { ...contentJson };
                        if (!updated.marketplaces) updated.marketplaces = {};
                        updated.marketplaces[mp] = e.target.value;
                        setContentJson(updated);
                      }}
                      placeholder="https://..."
                      className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* properties for: footer */}
            {activeAccordion === 'footer' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Logo Footer (URL)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={contentJson?.footer?.logo || ''}
                      onChange={(e) => {
                        const updated = { ...contentJson };
                        updated.footer.logo = e.target.value;
                        setContentJson(updated);
                      }}
                      className="flex-1 bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                    />
                    <label className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl cursor-pointer border border-white/5">
                      <Upload className="w-4 h-4 text-brand-blue" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleUpload(e, (url) => {
                          const updated = { ...contentJson };
                          updated.footer.logo = url;
                          setContentJson(updated);
                        })} 
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Nama Bisnis Footer</label>
                  <input 
                    type="text"
                    value={contentJson?.footer?.businessName || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.footer.businessName = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Teks Copyright</label>
                  <input 
                    type="text"
                    value={contentJson?.footer?.copyright || ''}
                    onChange={(e) => {
                      const updated = { ...contentJson };
                      updated.footer.copyright = e.target.value;
                      setContentJson(updated);
                    }}
                    className="w-full bg-[#050816] border border-white/5 rounded-xl p-3 text-xs text-white outline-none"
                  />
                </div>
              </div>
            )}

          </div>
        </aside>
      </div>

      {/* 2. MODAL POP-UP: AI COPYWRITING HELPER */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setIsAiModalOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-[#0B1223] rounded-[24px] overflow-hidden shadow-2xl border border-white/10 z-10 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#0e172d]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center border border-purple-500/20">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">AI Copywriting Assistant</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Tulis konten landing page persuasif otomatis</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAiModalOpen(false)}
                className="p-1.5 bg-slate-900 border border-white/5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow p-6 overflow-y-auto space-y-5 custom-scrollbar text-xs">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pilih Preset Rekomendasi</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    "Buat Headline Hero Persuasif Madu Klanceng",
                    "Buat Deskripsi About Penjualan Madu Premium",
                    "Rekomendasikan CTA Ajakan Klik Beli WA",
                    "Buat Kalimat Promosi Keunggulan Layanan"
                  ].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAiCommand(preset)}
                      className="text-left p-3 bg-slate-900/60 hover:bg-slate-900 border border-white/5 rounded-xl text-[10px] font-bold text-slate-350 hover:text-white transition-all"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Instruksi Kustom ke AI</label>
                <textarea
                  value={aiCommand}
                  onChange={(e) => setAiCommand(e.target.value)}
                  placeholder="Contoh: Tulis headline yang fokus pada khasiat lebah trigona, menggunakan gaya bahasa premium dan hangat..."
                  className="w-full bg-[#050816] border border-white/5 rounded-xl p-4 text-xs text-white outline-none resize-none h-24 focus:border-purple-500/50"
                />
              </div>

              {/* Action Button */}
              <button
                onClick={handleAiGenerateSubmit}
                disabled={isGeneratingCopy || !aiCommand.trim()}
                className="w-full py-4 bg-gradient-to-r from-purple-650 to-indigo-650 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-purple-500/10 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingCopy ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Menulis salinan copywriting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Bangun Teks Copywriting
                  </>
                )}
              </button>

              {/* AI Suggestion Output Display */}
              {aiSuggestions && (
                <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between border-b border-purple-500/10 pb-2">
                    <span className="text-[8.5px] font-black text-purple-400 uppercase tracking-widest">Rekomendasi Konten AI</span>
                    <span className="text-[7.5px] text-slate-500 font-bold uppercase">Gaya: Premium & Persuasif</span>
                  </div>

                  <div className="space-y-3">
                    {aiSuggestions.suggestedData?.headline && (
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Rekomendasi Headline / Title</span>
                        <p className="font-bold text-white text-xs">{aiSuggestions.suggestedData.headline}</p>
                      </div>
                    )}
                    {aiSuggestions.suggestedData?.subheadline && (
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Rekomendasi Subheadline / Deskripsi</span>
                        <p className="text-slate-300 text-xs leading-relaxed">{aiSuggestions.suggestedData.subheadline}</p>
                      </div>
                    )}
                    {aiSuggestions.suggestedData?.cta && (
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Rekomendasi CTA Button</span>
                        <p className="font-bold text-brand-blue text-xs uppercase">{aiSuggestions.suggestedData.cta}</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={applyAiCopy}
                    className="w-full py-3 bg-purple-650 hover:bg-purple-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
                    style={{ backgroundColor: '#7c3aed' }}
                  >
                    <Check className="w-4 h-4" /> Terapkan ke Property Editor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {editorToast && (
        <div className="fixed bottom-6 right-6 bg-[#0B1223] border border-brand-blue/30 text-white px-5 py-3 rounded-2xl shadow-2xl z-[200] animate-in slide-in-from-bottom-8 duration-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-blue animate-pulse" />
          <span className="text-xs font-black uppercase tracking-wider">{editorToast}</span>
        </div>
      )}
    </div>
  );
}

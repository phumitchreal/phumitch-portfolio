import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftIcon as ArrowLeft,
  ArrowSquareOutIcon as ArrowSquareOut,
  BriefcaseIcon as Briefcase,
  CheckCircleIcon as CheckCircle,
  EyeIcon as Eye,
  EyeSlashIcon as EyeSlash,
  FloppyDiskIcon as FloppyDisk,
  LockKeyIcon as LockKey,
  PencilSimpleIcon as PencilSimple,
  PlusIcon as Plus,
  SignOutIcon as SignOut,
  TrashIcon as Trash,
  UserIcon as User,
  WarningCircleIcon as WarningCircle,
  XIcon as X,
  ArrowUpIcon as ArrowUp,
  ArrowDownIcon as ArrowDown,
  MagnifyingGlassIcon as MagnifyingGlass,
  SquaresFourIcon as SquaresFour,
  ListBulletsIcon as ListBullets,
  StarIcon as Star,
  GlobeIcon as Globe,
  RobotIcon as Robot,
  UsersIcon as Users,
  UploadSimpleIcon as UploadSimple,
  ArrowCounterClockwiseIcon as ArrowCounterClockwise,
  PaletteIcon as Palette,
  HeartIcon as Heart,
  type Icon,
} from "@phosphor-icons/react";
import { supabase } from "../../db/supabase.js";
import { assertSaved, authMessage } from "../../lib/adminAuth.ts";
import { defaultProfile, defaultPartners, mergeGirlfriend, type DBProfile, type DBPartner } from "../../lib/portfolioData.ts";
import { emptyGirlfriend, type GirlfriendProfile } from "../../content/girlfriend.ts";
import { compressAndReadFile } from "../../lib/imageUpload.ts";
import ThemeToggle from "../ThemeToggle.tsx";
import PartnerPreview from "./PartnerPreview.tsx";
import SaveBar from "./SaveBar.tsx";

/** Written by the old login; removed on sight. */
const OLD_SESSION_KEY = "phumitch_admin_session";

const AVAILABLE_COVERS = [
  { label: "Zexta Studio", url: "/works/zexta.avif" },
  { label: "Fuyuri TR", url: "/works/fuyuri.avif" },
  { label: "Aven Labs", url: "/works/aven-labs.avif" },
  { label: "FiguraTH", url: "/works/figurath.avif" },
  { label: "phumitch.space", url: "/works/phumitch.avif" },
  { label: "studio.lol", url: "/works/studio-lol.avif" },
];

const AVAILABLE_PARTNER_PRESETS: DBPartner[] = defaultPartners;

type TabId = "projects" | "profile" | "girlfriend" | "partners" | "account";

const tabs: { id: TabId; label: string; title: string; desc: string; icon: Icon }[] = [
  { id: "projects", label: "ผลงาน", title: "ผลงาน", desc: "", icon: Briefcase },
  { id: "profile", label: "ข้อมูล", title: "ข้อมูลส่วนตัว", desc: "ข้อความและรูปในหน้าแรกกับหน้าเกี่ยวกับ", icon: User },
  { id: "girlfriend", label: "แฟน", title: "ข้อมูลแฟน", desc: "ข้อมูลในหน้า /mygirlfirends", icon: Heart },
  { id: "partners", label: "พาร์ทเนอร์", title: "พาร์ทเนอร์และลูกค้า", desc: "โลโก้ที่แสดงบนฉากเปิดของหน้าแรก", icon: Users },
  { id: "account", label: "บัญชี", title: "บัญชีผู้ดูแล", desc: "เปลี่ยนรหัสผ่าน", icon: LockKey },
];

export default function AdminApp() {
  const [loading, setLoading] = useState(true);
  const [sessionUser, setSessionUser] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>("projects");

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Auth forms
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Projects State
  const [projects, setProjects] = useState<any[]>([]);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");

  // Delete Confirmation Modal
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{ id: string; title: string } | null>(null);

  const [clearGirlfriendOpen, setClearGirlfriendOpen] = useState(false);

  // Profile State
  const [profile, setProfile] = useState<DBProfile>(defaultProfile);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileHasChanges, setProfileHasChanges] = useState(false);
  const [uploadingAboutPhoto, setUploadingAboutPhoto] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPartnerIndex, setUploadingPartnerIndex] = useState<{ idx: number; mode: "light" | "dark" } | null>(null);
  const [uploadingGirlfriendPhoto, setUploadingGirlfriendPhoto] = useState(false);

  // Account State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.removeItem(OLD_SESSION_KEY);
    } catch {}
    // Fires once with the stored session, then on every sign-in, refresh and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user.email ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sessionUser) return;
    loadProjects();
    // Signing back in after a timeout must not throw away unsaved edits.
    if (!profileHasChanges) loadProfile();
  }, [sessionUser]);

  // Lock body scroll and pause Lenis smooth scroll while any modal is open
  useEffect(() => {
    const isModalOpen = Boolean(editingProject || deleteConfirmTarget || clearGirlfriendOpen);
    const html = document.documentElement;
    const body = document.body;

    if (isModalOpen) {
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.stop();
      }
      const prevHtml = html.style.overflow;
      const prevBody = body.style.overflow;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";

      return () => {
        if (typeof window !== "undefined" && (window as any).__lenis) {
          (window as any).__lenis.start();
        }
        html.style.overflow = prevHtml;
        body.style.overflow = prevBody;
      };
    } else {
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.start();
      }
      html.style.overflow = "";
      body.style.overflow = "";
    }
  }, [editingProject, deleteConfirmTarget, clearGirlfriendOpen]);

  useEffect(() => {
    if (!editingProject && !deleteConfirmTarget && !clearGirlfriendOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (clearGirlfriendOpen) setClearGirlfriendOpen(false);
      else if (deleteConfirmTarget) setDeleteConfirmTarget(null);
      else setEditingProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingProject, deleteConfirmTarget, clearGirlfriendOpen]);

  const loadProjects = async () => {
    setProjectsLoading(true);
    try {
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading projects:", error);
        showToast("โหลดผลงานไม่สำเร็จ ลองรีเฟรชหน้า", "error");
      } else {
        setProjects(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProjectsLoading(false);
    }
  };

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("portfolio_profile")
        .select("data")
        .eq("id", "main")
        .maybeSingle();

      if (error) throw error;
      if (data && data.data) {
        setProfile({
          ...defaultProfile,
          ...data.data,
          personal: { ...defaultProfile.personal, ...(data.data.personal || {}) },
          home: { ...defaultProfile.home, ...(data.data.home || {}) },
          about: { ...defaultProfile.about, ...(data.data.about || {}) },
          partners: data.data.partners || defaultPartners,
          girlfriend: mergeGirlfriend(data.data.girlfriend),
        });
      }
      setProfileLoaded(true);
    } catch (err) {
      console.error(err);
      showToast("โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้า", "error");
    }
  };

  // Partners Management Handlers
  const handleAddPartner = () => {
    const current = profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners;
    const newPartner: DBPartner = {
      name: `พาร์ทเนอร์ใหม่ ${current.length + 1}`,
      href: "",
      monogram: "NEW",
      image: "",
      imageDark: "",
    };
    setProfile({
      ...profile,
      partners: [...current, newPartner],
    });
    setProfileHasChanges(true);
    showToast("เพิ่มพาร์ทเนอร์ใหม่แล้ว อย่าลืมกดบันทึก", "success");
  };

  const handleUpdatePartner = (index: number, patch: Partial<DBPartner>) => {
    const current = [...(profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners)];
    current[index] = { ...current[index], ...patch };
    setProfile({
      ...profile,
      partners: current,
    });
    setProfileHasChanges(true);
  };

  const handleDeletePartner = (index: number) => {
    const current = [...(profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners)];
    const deleted = current[index]?.name || "พาร์ทเนอร์";
    current.splice(index, 1);
    setProfile({
      ...profile,
      partners: current,
    });
    setProfileHasChanges(true);
    showToast(`ลบ "${deleted}" เรียบร้อย อย่าลืมกดบันทึก`, "success");
  };

  const handleReorderPartner = (index: number, direction: "up" | "down") => {
    const current = [...(profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners)];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= current.length) return;
    const temp = current[index];
    current[index] = current[target];
    current[target] = temp;
    setProfile({
      ...profile,
      partners: current,
    });
    setProfileHasChanges(true);
    showToast("ปรับลำดับพาร์ทเนอร์แล้ว", "success");
  };

  const handleResetPartnersToDefault = () => {
    if (!confirm("ต้องการรีเซ็ตรายชื่อพาร์ทเนอร์กลับเป็นค่าเริ่มต้น 4 รายการใช่หรือไม่?")) return;
    setProfile({
      ...profile,
      partners: [...defaultPartners],
    });
    setProfileHasChanges(true);
    showToast("รีเซ็ตพาร์ทเนอร์เป็นค่าเริ่มต้นแล้ว อย่าลืมกดบันทึก", "success");
  };

  const handleUploadPartnerLogo = async (file: File, index: number, mode: "light" | "dark") => {
    if (!file) return;
    try {
      setUploadingPartnerIndex({ idx: index, mode });
      let dataUrl: string;
      if (file.type === "image/svg+xml") {
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } else {
        dataUrl = await compressAndReadFile(file, { maxWidth: 500, maxHeight: 500, quality: 0.9 });
      }
      const currentPartners = [...(profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners)];
      const updated = { ...currentPartners[index] };
      if (mode === "light") {
        updated.image = dataUrl;
      } else {
        updated.imageDark = dataUrl;
      }
      currentPartners[index] = updated;
      setProfile({ ...profile, partners: currentPartners });
      setProfileHasChanges(true);
      showToast(`อัปโหลดโลโก้ (${mode === "light" ? "Light / Black" : "Dark / White"}) เรียบร้อย`, "success");
    } catch (err: any) {
      showToast(err.message || "อัปโหลดรูปภาพไม่สำเร็จ", "error");
    } finally {
      setUploadingPartnerIndex(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passwordInput,
    });
    setAuthLoading(false);
    if (error) {
      setAuthError(authMessage(error));
      return;
    }
    setPasswordInput("");
  };

  const handleLogout = async () => {
    // This device only, so it also works when the network does not.
    await supabase.auth.signOut({ scope: "local" });
    setProfileHasChanges(false);
    setProfileLoaded(false);
    setProfile(defaultProfile);
    setEmailInput("");
    setPasswordInput("");
  };

  // Projects Filtering & Search
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        !searchQuery.trim() ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.desc_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.desc_th?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.tags || []).some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat =
        selectedCategory === "all" ||
        (p.categories || []).includes(selectedCategory);

      return matchesSearch && matchesCat;
    });
  }, [projects, searchQuery, selectedCategory]);

  // Moving a project means nothing while some of the list is hidden.
  const isFiltering = selectedCategory !== "all" || Boolean(searchQuery.trim());

  // Project Add / Edit
  const handleOpenAddProject = () => {
    setIsNewProject(true);
    setNewTagInput("");
    setEditingProject({
      title: "",
      desc_en: "",
      desc_th: "",
      href: "",
      tags: ["Website"],
      categories: ["website"],
      year: new Date().getFullYear().toString(),
      role_en: "Design + Build",
      role_th: "ออกแบบและพัฒนา",
      monogram: "",
      cover_url: "/works/zexta.avif",
      featured: false,
      sort_order: Math.max(-1, ...projects.map((p) => p.sort_order ?? 0)) + 1,
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject.title.trim()) {
      showToast("กรุณากรอกชื่อโปรเจกต์", "error");
      return;
    }

    const payload = {
      title: editingProject.title.trim(),
      desc_en: editingProject.desc_en || "",
      desc_th: editingProject.desc_th || "",
      href: editingProject.href || "",
      tags: Array.isArray(editingProject.tags) ? editingProject.tags : [],
      categories: Array.isArray(editingProject.categories) && editingProject.categories.length > 0 ? editingProject.categories : ["website"],
      year: editingProject.year || "2026",
      role_en: editingProject.role_en || "",
      role_th: editingProject.role_th || "",
      monogram: editingProject.monogram || editingProject.title.slice(0, 2),
      cover_url: editingProject.cover_url || "",
      featured: Boolean(editingProject.featured),
      sort_order: Number(editingProject.sort_order ?? 0),
      updated_at: new Date().toISOString(),
    };

    try {
      if (isNewProject) {
        assertSaved(await supabase.from("portfolio_projects").insert([payload]).select("id"));
        showToast("เพิ่มผลงานสำเร็จ!", "success");
      } else {
        assertSaved(
          await supabase.from("portfolio_projects").update(payload).eq("id", editingProject.id).select("id")
        );
        showToast("บันทึกการแก้ไขผลงานสำเร็จ!", "success");
      }

      setEditingProject(null);
      loadProjects();
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการบันทึกผลงาน", "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmTarget) return;
    try {
      assertSaved(
        await supabase.from("portfolio_projects").delete().eq("id", deleteConfirmTarget.id).select("id")
      );
      showToast(`ลบผลงาน "${deleteConfirmTarget.title}" เรียบร้อย`, "success");
      setDeleteConfirmTarget(null);
      loadProjects();
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการลบผลงาน", "error");
    }
  };

  const handleToggleFeatured = async (project: any) => {
    try {
      const updatedStatus = !project.featured;
      assertSaved(
        await supabase
          .from("portfolio_projects")
          .update({ featured: updatedStatus })
          .eq("id", project.id)
          .select("id")
      );
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, featured: updatedStatus } : p))
      );
      showToast(
        updatedStatus ? `ตั้ง "${project.title}" เป็นผลงานเด่นแล้ว` : `ยกเลิกผลงานเด่นแล้ว`,
        "success"
      );
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาด", "error");
    }
  };

  const handleReorder = async (id: string, direction: "up" | "down") => {
    // Look the project up in the full list: a filtered list has different positions.
    const index = projects.findIndex((p) => p.id === id);
    if (index < 0) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const moved = [...projects];
    [moved[index], moved[targetIndex]] = [moved[targetIndex], moved[index]];
    // Number the whole list again: older rows can share a number, and swapping two would not fix that.
    const changed = moved.map((p, i) => ({ id: p.id, sort_order: i })).filter((p, i) => moved[i].sort_order !== p.sort_order);

    setProjects(moved.map((p, i) => ({ ...p, sort_order: i })));

    try {
      const saved = await Promise.all(
        changed.map(({ id, sort_order }) =>
          supabase.from("portfolio_projects").update({ sort_order }).eq("id", id).select("id")
        )
      );
      saved.forEach(assertSaved);
      showToast("ปรับลำดับผลงานแล้ว", "success");
    } catch (err: any) {
      showToast(err.message || "ปรับลำดับไม่สำเร็จ", "error");
      loadProjects();
    }
  };

  // ── Girlfriend profile (stored inside portfolio_profile.data.girlfriend) ──
  const updateGirlfriend = (patch: Partial<GirlfriendProfile>) => {
    setProfileHasChanges(true);
    setProfile((prev) => ({
      ...prev,
      girlfriend: { ...prev.girlfriend, ...patch },
    }));
  };

  const updateGirlfriendLike = (index: number, key: "th" | "en", value: string) => {
    const likes = [...profile.girlfriend.likes];
    likes[index] = { ...likes[index], [key]: value };
    updateGirlfriend({ likes });
  };

  const girlfriendVisible = profile.girlfriend.isVisible !== false;

  const saveProfile = async (next: DBProfile, done: string): Promise<boolean> => {
    if (!profileLoaded) {
      // The form still holds the built-in defaults: saving would overwrite the real data.
      showToast("ยังโหลดข้อมูลเดิมไม่สำเร็จ รีเฟรชหน้าก่อนบันทึก", "error");
      return false;
    }
    setSavingProfile(true);
    try {
      assertSaved(
        await supabase
          .from("portfolio_profile")
          .upsert({ id: "main", data: next, updated_at: new Date().toISOString() })
          .select("id")
      );
      setProfileHasChanges(false);
      showToast(done, "success");
      return true;
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการบันทึก", "error");
      return false;
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    void saveProfile(profile, "บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว!");
  };

  const handleClearGirlfriend = async () => {
    const next = { ...profile, girlfriend: { ...emptyGirlfriend, isVisible: profile.girlfriend.isVisible } };
    setClearGirlfriendOpen(false);
    if (await saveProfile(next, "ล้างข้อมูลแฟนแล้ว")) setProfile(next);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast("รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร", "error");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast("รหัสผ่านใหม่ไม่ตรงกัน", "error");
      return;
    }

    if (!sessionUser) return;

    const check = await supabase.auth.signInWithPassword({ email: sessionUser, password: oldPassword });
    if (check.error) {
      const wrong = check.error.code === "invalid_credentials";
      showToast(wrong ? "รหัสผ่านปัจจุบันไม่ถูกต้อง" : authMessage(check.error), "error");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showToast(authMessage(error), "error");
      return;
    }
    // Anyone still signed in with the old password is out.
    const others = await supabase.auth.signOut({ scope: "others" });

    setOldPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    if (others.error) showToast("เปลี่ยนรหัสผ่านแล้ว แต่เครื่องอื่นอาจยังค้างอยู่ในระบบ", "error");
    else showToast("เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นออกจากระบบทั้งหมด", "success");
  };

  const confirmDialog = deleteConfirmTarget
    ? {
        title: "ยืนยันการลบผลงาน?",
        body: `ลบผลงาน "${deleteConfirmTarget.title}" ออกจากฐานข้อมูล ย้อนกลับไม่ได้`,
        action: "ลบผลงาน",
        confirm: handleConfirmDelete,
        cancel: () => setDeleteConfirmTarget(null),
      }
    : clearGirlfriendOpen
      ? {
          title: "ล้างข้อมูลแฟนทั้งหมด?",
          body: `ลบออกจากฐานข้อมูลทันที ย้อนกลับไม่ได้${profileHasChanges ? " การแก้ไขอื่นที่ยังไม่ได้บันทึกจะถูกบันทึกไปด้วย" : ""}`,
          action: "ล้างข้อมูล",
          confirm: handleClearGirlfriend,
          cancel: () => setClearGirlfriendOpen(false),
        }
      : null;

  const currentTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const partnerList = profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners;

  // --- LOADING STATE ---
  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
        <div className="relative flex size-14 items-center justify-center">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/20" />
          <div className="size-10 animate-spin rounded-full border-2 border-line border-t-accent" />
        </div>
        <p className="mt-5 text-[14px] font-medium text-fg-muted">กำลังโหลดข้อมูลระบบ...</p>
      </div>
    );
  }

  // --- UNAUTHENTICATED ---
  if (!sessionUser) {
    return (
      <div className="adm adm-login">
        <div className="adm-login__guy" aria-hidden="true">
          <img src="/character.svg" alt="" width={461} height={1512} />
        </div>
        <div className="contents">
          <div className="adm-card adm-login__card">
            <h1>ยินดีต้อนรับกลับ</h1>
            <p className="mt-1 text-center text-[15px] text-fg-muted">
              เข้าสู่ระบบเพื่อจัดการเว็บของคุณ
            </p>

            {authError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-5 flex items-center gap-2.5 rounded-2xl bg-danger/10 px-4 py-3 text-[13px] text-danger"
              >
                <WarningCircle size={18} weight="fill" className="shrink-0" />
                <span>{authError}</span>
              </motion.div>
            )}

            <form
              onSubmit={handleLogin}
              className="mt-6 space-y-4"
            >
              <label className="adm-field">
                <span className="adm-label">
                  อีเมล
                </span>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-dim">
                    <User size={18} />
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="adm-input !pl-10"
                  />
                </div>
              </label>

              <div>
                <label className="adm-label" htmlFor="adm-password">
                  รหัสผ่าน
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-dim">
                    <LockKey size={18} />
                  </span>
                  <input
                    id="adm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="adm-input !pl-10 !pr-11"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-fg-dim transition-colors hover:text-fg"
                  >
                    {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="btn-primary mt-6 w-full cursor-pointer justify-center py-3.5 text-[14px] font-medium shadow-lg shadow-accent/20 transition-all hover:shadow-xl"
              >
                {authLoading ? (
                  <div className="size-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  "เข้าสู่ระบบ"
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-line pt-5 text-center">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-muted transition-colors hover:text-fg"
              >
                <ArrowLeft size={14} />
                <span>กลับสู่หน้าแรกเว็บไซต์</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD ---
  return (
    <div className="adm adm--in">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`fixed top-4 left-4 right-4 z-50 flex items-center gap-2.5 rounded-2xl px-5 py-3.5 text-[13px] font-semibold shadow-2xl backdrop-blur-xl sm:left-auto sm:right-6 sm:max-w-md ${
              toast.type === "success"
                ? "bg-fg text-bg"
                : "bg-danger text-bg"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={20} weight="fill" />
            ) : (
              <WarningCircle size={20} weight="fill" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <aside className="adm-side">
        <a href="/" className="adm-brand">
          <img src="/character-head.webp" alt="" width={32} height={32} />
          หลังบ้าน
        </a>
        <nav className="adm-nav" aria-label="เมนูหลังบ้าน">
          {tabs.map((tab) => {
            const IconCmp = tab.icon;
            const isActive = activeTab === tab.id;
            const count = tab.id === "projects" ? projects.length : tab.id === "partners" ? partnerList.length : undefined;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-active-tab"
                    className="adm-nav__pill"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <IconCmp size={20} />
                <span>{tab.label}</span>
                {count !== undefined && <span className="adm-nav__count">{count}</span>}
              </button>
            );
          })}
        </nav>
        <div className="adm-foot">
          <span className="adm-foot__user">{sessionUser}</span>
          <a href="/" target="_blank" rel="noopener" className="adm-icon" aria-label="ดูหน้าเว็บ" title="ดูหน้าเว็บ">
            <ArrowSquareOut size={18} />
          </a>
          <ThemeToggle />
          <button type="button" onClick={handleLogout} className="adm-icon adm-icon--danger" aria-label="ออกจากระบบ" title="ออกจากระบบ">
            <SignOut size={18} />
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <div className="adm-head">
          <div>
            <h1>{currentTab.title}</h1>
            <p>
              {activeTab === "projects"
                ? `${projects.length} ชิ้น ตั้งเป็นผลงานเด่น ${projects.filter((p) => p.featured).length} ชิ้น`
                : currentTab.desc}
            </p>
          </div>
          <div className="adm-head__actions">
            {activeTab === "projects" && (
              <button type="button" onClick={handleOpenAddProject} className="btn-primary cursor-pointer">
                <Plus size={16} />
                เพิ่มผลงาน
              </button>
            )}
            {activeTab === "partners" && (
              <>
                <button type="button" onClick={handleResetPartnersToDefault} className="btn-ghost cursor-pointer">
                  <ArrowCounterClockwise size={16} />
                  รีเซ็ตเริ่มต้น
                </button>
                <button type="button" onClick={handleAddPartner} className="btn-primary cursor-pointer">
                  <Plus size={16} />
                  เพิ่มพาร์ทเนอร์
                </button>
              </>
            )}
          </div>
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === "projects" && (
          <section className="space-y-6">
            {/* Filter & Action Bar */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {/* Search Input */}
                <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-dim">
                    <MagnifyingGlass size={16} />
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาผลงานหรือแท็ก..."
                    className="adm-input !pl-9"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fg-dim hover:text-fg"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Category Filter Pills */}
                <div className="adm-filters">
                  {[
                    { id: "all", label: "ทั้งหมด" },
                    { id: "website", label: "Website" },
                    { id: "bot", label: "Bot" },
                    { id: "community", label: "Community" },
                    { id: "design", label: "Design" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      aria-pressed={selectedCategory === cat.id}
                      className="adm-chip"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: View Toggle + Add Button */}
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <div className="hidden sm:flex items-center rounded-xl border border-line bg-mist/60 p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    title="Grid View"
                    className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                      viewMode === "grid" ? "bg-surface text-fg shadow-xs" : "text-fg-dim hover:text-fg"
                    }`}
                  >
                    <SquaresFour size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    title="List View"
                    className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                      viewMode === "list" ? "bg-surface text-fg shadow-xs" : "text-fg-dim hover:text-fg"
                    }`}
                  >
                    <ListBullets size={16} />
                  </button>
                </div>

              </div>
            </div>

            {/* Projects List/Grid */}
            {projectsLoading ? (
              <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-line bg-surface p-12 text-fg-muted">
                <div className="size-6 animate-spin rounded-full border-2 border-line border-t-accent" />
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-line bg-surface p-12 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-mist text-fg-dim">
                  <Briefcase size={28} />
                </div>
                <h3 className="mt-4 text-[16px] font-semibold text-fg">
                  {searchQuery ? "ไม่พบผลงานที่ตรงกับการค้นหา" : "ยังไม่มีผลงานในระบบ"}
                </h3>
                <p className="mt-1 max-w-sm text-[15px] text-fg-muted">
                  {searchQuery
                    ? `ไม่พบคำว่า "${searchQuery}" ในชื่อผลงานหรือแท็ก`
                    : "เริ่มต้นเพิ่มผลงานแรกของคุณเพื่อแสดงผลบนหน้าเว็บไซต์"}
                </p>
                {searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                    }}
                    className="btn-ghost mt-4 text-[13px]"
                  >
                    ล้างการค้นหา
                  </button>
                ) : (
                  <button
                    onClick={handleOpenAddProject}
                    className="btn-primary mt-4 cursor-pointer text-[13px]"
                  >
                    <Plus size={16} weight="bold" />
                    <span>เพิ่มผลงานใหม่</span>
                  </button>
                )}
              </div>
            ) : viewMode === "grid" ? (
              /* GRID VIEW */
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((proj, idx) => (
                  <motion.div
                    key={proj.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-surface p-4"
                  >
                    {/* Top Media Thumbnail */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-bg ring-1 ring-black/[0.04]">
                      {proj.cover_url ? (
                        <img
                          src={proj.cover_url}
                          alt={proj.title}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center font-bold text-fg-dim text-[24px]">
                          {proj.monogram || proj.title.slice(0, 2)}
                        </div>
                      )}

                      {/* Featured Star Toggle */}
                      <button
                        onClick={() => handleToggleFeatured(proj)}
                        title={proj.featured ? "ยกเลิก Featured" : "ตั้งเป็น Featured"}
                        className={`absolute left-3 top-3 flex size-8 cursor-pointer items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all ${
                          proj.featured
                            ? "bg-accent text-white"
                            : "bg-surface/85 text-fg-dim hover:text-warning"
                        }`}
                      >
                        <Star size={16} weight={proj.featured ? "fill" : "bold"} />
                      </button>

                      {/* Monogram tag */}
                      <span className="absolute right-3 top-3 rounded-full bg-surface/85 px-2.5 py-1 text-[13px] font-bold text-fg-muted backdrop-blur-md">
                        {proj.monogram || proj.title.slice(0, 2)}
                      </span>
                    </div>

                    {/* Meta info */}
                    <div className="mt-4 flex-1">
                      <div className="flex items-center justify-between text-[13px] text-fg-dim">
                        <span className="truncate">{proj.role_th || proj.role_en}</span>
                        <span className="tabular-nums">{proj.year}</span>
                      </div>

                      <h3 className="mt-1 text-[18px] font-semibold tracking-tight text-fg">
                        {proj.title}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-fg-muted">
                        {proj.desc_th || proj.desc_en}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {(proj.tags || []).slice(0, 3).map((t: string) => (
                          <span
                            key={t}
                            className="rounded-md bg-mist px-2 py-0.5 text-[13px] font-medium text-fg-dim"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <div className="flex items-center gap-1">
                        <button
                          disabled={isFiltering || idx === 0}
                          onClick={() => handleReorder(proj.id, "up")}
                          title="เลื่อนขึ้น"
                          className="adm-icon"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          disabled={isFiltering || idx === filteredProjects.length - 1}
                          onClick={() => handleReorder(proj.id, "down")}
                          title="เลื่อนลง"
                          className="adm-icon"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setIsNewProject(false);
                            setNewTagInput("");
                            setEditingProject({ ...proj });
                          }}
                          className="adm-chip inline-flex items-center gap-1.5"
                        >
                          <PencilSimple size={14} />
                          <span>แก้ไข</span>
                        </button>

                        <button
                          onClick={() =>
                            setDeleteConfirmTarget({ id: proj.id, title: proj.title })
                          }
                          className="adm-icon adm-icon--danger"
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              /* LIST VIEW */
              <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-xs">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                  <thead className="border-b border-line bg-mist/50 text-[13px] font-semibold tracking-wider text-fg-dim uppercase">
                    <tr>
                      <th className="py-3 pl-4 pr-2">ลำดับ</th>
                      <th className="px-4 py-3">ผลงาน</th>
                      <th className="px-4 py-3 hidden sm:table-cell">หมวดหมู่</th>
                      <th className="px-4 py-3 hidden md:table-cell">ปี</th>
                      <th className="px-4 py-3 text-center">Featured</th>
                      <th className="py-3 pl-2 pr-4 text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredProjects.map((proj, idx) => (
                      <tr key={proj.id} className="transition-colors hover:bg-mist/40">
                        <td className="py-3 pl-4 pr-2 text-fg-dim tabular-nums">
                          <div className="flex items-center gap-1">
                            <span>#{idx + 1}</span>
                            <div className="flex flex-col">
                              <button
                                disabled={isFiltering || idx === 0}
                                onClick={() => handleReorder(proj.id, "up")}
                                className="cursor-pointer text-fg-dim hover:text-fg disabled:opacity-20"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                disabled={isFiltering || idx === filteredProjects.length - 1}
                                onClick={() => handleReorder(proj.id, "down")}
                                className="cursor-pointer text-fg-dim hover:text-fg disabled:opacity-20"
                              >
                                <ArrowDown size={12} />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="size-10 shrink-0 overflow-hidden rounded-xl bg-bg ring-1 ring-black/[0.04]">
                              {proj.cover_url ? (
                                <img
                                  src={proj.cover_url}
                                  alt={proj.title}
                                  className="size-full object-cover"
                                />
                              ) : (
                                <div className="flex size-full items-center justify-center font-bold text-fg-dim text-[13px]">
                                  {proj.monogram || proj.title.slice(0, 2)}
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-fg">{proj.title}</p>
                              <p className="text-[13px] text-fg-dim">{proj.role_th || proj.role_en}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <div className="flex gap-1">
                            {(proj.categories || []).map((cat: string) => (
                              <span
                                key={cat}
                                className="rounded-full bg-mist px-2 py-0.5 text-[13px] font-medium text-fg-muted"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell tabular-nums text-fg-muted">
                          {proj.year}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggleFeatured(proj)}
                            className={`cursor-pointer rounded-full p-1.5 transition-colors ${
                              proj.featured
                                ? "text-warning hover:text-warning"
                                : "text-fg-dim hover:text-fg"
                            }`}
                          >
                            <Star size={18} weight={proj.featured ? "fill" : "regular"} />
                          </button>
                        </td>
                        <td className="py-3 pl-2 pr-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setIsNewProject(false);
                                setNewTagInput("");
                                setEditingProject({ ...proj });
                              }}
                              className="rounded-lg p-1.5 text-fg-dim transition-colors hover:bg-mist hover:text-fg cursor-pointer"
                            >
                              <PencilSimple size={16} />
                            </button>
                            <button
                              onClick={() =>
                                setDeleteConfirmTarget({ id: proj.id, title: proj.title })
                              }
                              className="rounded-lg p-1.5 text-fg-dim transition-colors hover:bg-danger/10 hover:text-danger cursor-pointer"
                            >
                              <Trash size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PROFILE & PERSONAL INFO */}
        {activeTab === "profile" && (
          <section className="space-y-6">
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Profile / About Photo */}
              <div className="adm-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div>
                      <h3 className="text-fg">รูปภาพประจำตัว</h3>
                      <p className="text-[15px] text-fg-muted">รูปภาพที่แสดงในหน้าแรก (ส่วน About) และหน้า /about ทั้งหมด</p>
                    </div>
                  </div>
                  {profile.about?.photo_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          about: { ...profile.about, photo_url: undefined },
                        });
                      }}
                      className="flex cursor-pointer items-center gap-1 text-[13px] font-medium text-fg-dim hover:text-danger"
                    >
                      <ArrowCounterClockwise size={14} />
                      <span>รีเซ็ตเป็นรูปเริ่มต้น</span>
                    </button>
                  )}
                </div>

                <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="relative size-32 shrink-0 overflow-hidden rounded-2xl bg-bg ring-1 ring-black/[0.08] shadow-md">
                    <img
                      src={profile.about?.photo_url || "/about-photo.avif"}
                      alt="About portrait"
                      className="size-full object-cover"
                      style={{ objectPosition: "center 30%" }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity hover:opacity-100 flex items-end p-2">
                      <span className="text-[13px] text-white/90 font-medium">ภาพตัวอย่าง</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <label className="btn-primary cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-[13px]">
                        <UploadSimple size={16} weight="bold" />
                        <span>{uploadingAboutPhoto ? "กำลังอัปโหลด..." : "อัปโหลดรูปภาพใหม่"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingAboutPhoto}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setUploadingAboutPhoto(true);
                              const dataUrl = await compressAndReadFile(file, {
                                maxWidth: 800,
                                maxHeight: 1000,
                                quality: 0.85,
                              });
                              setProfileHasChanges(true);
                              setProfile({
                                ...profile,
                                about: { ...profile.about, photo_url: dataUrl },
                              });
                            } catch (err: any) {
                              alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูป");
                            } finally {
                              setUploadingAboutPhoto(false);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <p className="text-[15px] text-fg-muted leading-relaxed">
                      รองรับไฟล์ภาพ JPEG, PNG, WebP โดยระบบจะปรับขนาดและแปลงไฟล์ให้อัตโนมัติ พร้อมอัปเดตแสดงผลทันทีทั้งหน้าแรกและหน้า About
                    </p>

                    <label className="adm-field">
                      <span className="adm-label">หรือใส่ลิงก์รูปภาพโดยตรง</span>
                      <input
                        type="text"
                        placeholder="https://... หรือ /works/..."
                        value={profile.about?.photo_url || ""}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({
                            ...profile,
                            about: { ...profile.about, photo_url: e.target.value || undefined },
                          });
                        }}
                        className="adm-input"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div className="adm-card">
                <div className="flex items-center gap-2.5">
                  <div>
                    <h3 className="text-fg">ข้อมูลส่วนตัว</h3>
                    <p className="text-[15px] text-fg-muted">ชื่อ วันเกิด สถานะ และการศึกษา</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="adm-field">
                    <span className="adm-label">ชื่อ-นามสกุล (EN)</span>
                    <input
                      type="text"
                      value={profile.personal.fullName[0]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, fullName: [e.target.value, profile.personal.fullName[1]] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ชื่อ-นามสกุล (TH)</span>
                    <input
                      type="text"
                      value={profile.personal.fullName[1]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, fullName: [profile.personal.fullName[0], e.target.value] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  <label className="adm-field">
                    <span className="adm-label">ชื่อเล่น (EN)</span>
                    <input
                      type="text"
                      value={profile.personal.nickname[0]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, nickname: [e.target.value, profile.personal.nickname[1]] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ชื่อเล่น (TH)</span>
                    <input
                      type="text"
                      value={profile.personal.nickname[1]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, nickname: [profile.personal.nickname[0], e.target.value] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  <label className="adm-field">
                    <span className="adm-label">วันเกิด (EN)</span>
                    <input
                      type="text"
                      value={profile.personal.birthday[0]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, birthday: [e.target.value, profile.personal.birthday[1]] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">วันเกิด (TH)</span>
                    <input
                      type="text"
                      value={profile.personal.birthday[1]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, birthday: [profile.personal.birthday[0], e.target.value] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  <label className="adm-field">
                    <span className="adm-label">ที่อยู่ (EN)</span>
                    <input
                      type="text"
                      value={profile.personal.location[0]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, location: [e.target.value, profile.personal.location[1]] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ที่อยู่ (TH)</span>
                    <input
                      type="text"
                      value={profile.personal.location[1]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, location: [profile.personal.location[0], e.target.value] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  <label className="adm-field">
                    <span className="adm-label">การศึกษา (EN)</span>
                    <input
                      type="text"
                      value={profile.personal.education[0]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, education: [e.target.value, profile.personal.education[1]] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">การศึกษา (TH)</span>
                    <input
                      type="text"
                      value={profile.personal.education[1]}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: { ...profile.personal, education: [profile.personal.education[0], e.target.value] },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  {/* Status (สถานะ) */}
                  <label className="adm-field">
                    <span className="adm-label">สถานะ (EN)</span>
                    <input
                      type="text"
                      placeholder="Single หรือ Available for work"
                      value={profile.personal.status ? profile.personal.status[0] : ""}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: {
                            ...profile.personal,
                            status: [e.target.value, profile.personal.status ? profile.personal.status[1] : ""],
                          },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">สถานะ (TH)</span>
                    <input
                      type="text"
                      placeholder="โสด หรือ พร้อมรับงาน"
                      value={profile.personal.status ? profile.personal.status[1] : ""}
                      onChange={(e) => {
                        setProfileHasChanges(true);
                        setProfile({
                          ...profile,
                          personal: {
                            ...profile.personal,
                            status: [profile.personal.status ? profile.personal.status[0] : "", e.target.value],
                          },
                        });
                      }}
                      className="adm-input"
                    />
                  </label>

                  <div className="sm:col-span-2 flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[13px] text-fg-dim">สถานะด่วน:</span>
                    {[
                      { en: "Single", th: "โสด" },
                      { en: "Available for work", th: "พร้อมรับงาน" },
                      { en: "Open to opportunities", th: "เปิดรับโอกาสงาน" },
                      { en: "Freelance", th: "รับงานฟรีแลนซ์" },
                      { en: "Busy", th: "ติดโปรเจกต์" },
                    ].map((st) => (
                      <button
                        key={st.en}
                        type="button"
                        onClick={() => {
                          setProfileHasChanges(true);
                          setProfile({
                            ...profile,
                            personal: { ...profile.personal, status: [st.en, st.th] },
                          });
                        }}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                          profile.personal.status?.[0] === st.en
                            ? "bg-accent text-white"
                            : "bg-mist text-fg-muted hover:bg-mist-strong hover:text-fg"
                        }`}
                      >
                        {st.th} ({st.en})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Taglines & About */}
              <div className="adm-card">
                <div className="flex items-center gap-2.5">
                  <div>
                    <h3 className="text-fg">สโลแกน & ข้อความแนะนำตัว</h3>
                    <p className="text-[15px] text-fg-muted">ข้อความคำโปรยที่แสดงในหน้าแรกและหน้า About</p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="adm-field">
                      <span className="adm-label">หน้าแรก สโลแกน 1 (EN)</span>
                      <input
                        type="text"
                        value={profile.home.tag1_en}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, home: { ...profile.home, tag1_en: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">หน้าแรก สโลแกน 1 (TH)</span>
                      <input
                        type="text"
                        value={profile.home.tag1_th}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, home: { ...profile.home, tag1_th: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="adm-field">
                      <span className="adm-label">หน้าแรก สโลแกน 2 (EN)</span>
                      <input
                        type="text"
                        value={profile.home.tag2_en}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, home: { ...profile.home, tag2_en: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">หน้าแรก สโลแกน 2 (TH)</span>
                      <input
                        type="text"
                        value={profile.home.tag2_th}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, home: { ...profile.home, tag2_th: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="adm-field">
                      <span className="adm-label">เกี่ยวกับตัวเอง (About Desc EN)</span>
                      <textarea
                        rows={3}
                        value={profile.about.desc_en}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, about: { ...profile.about, desc_en: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">เกี่ยวกับตัวเอง (About Desc TH)</span>
                      <textarea
                        rows={3}
                        value={profile.about.desc_th}
                        onChange={(e) => {
                          setProfileHasChanges(true);
                          setProfile({ ...profile, about: { ...profile.about, desc_th: e.target.value } });
                        }}
                        className="adm-input"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* What I Do */}
              <div className="adm-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div>
                      <h3 className="text-fg">สิ่งที่ฉันทำ</h3>
                      <p className="text-[15px] text-fg-muted">จุดเด่นที่แสดงในหน้าแรกและหน้า About</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileHasChanges(true);
                      setProfile({
                        ...profile,
                        what_i_do: [...profile.what_i_do, { en: "New Skill · Tool", th: "ทักษะใหม่ · เครื่องมือ" }],
                      });
                    }}
                    className="flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-accent hover:underline"
                  >
                    <Plus size={14} weight="bold" />
                    <span>เพิ่มข้อ</span>
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {profile.what_i_do.map((item, idx) => (
                    <div key={idx} className="adm-group">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-bold tracking-wider text-accent uppercase">
                          ข้อ 0{idx + 1}
                        </span>
                        {profile.what_i_do.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileHasChanges(true);
                              setProfile({
                                ...profile,
                                what_i_do: profile.what_i_do.filter((_, i) => i !== idx),
                              });
                            }}
                            className="adm-icon adm-icon--danger"
                            title="ลบข้อนี้"
                          >
                            <Trash size={14} />
                          </button>
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="adm-field">
                          <span className="adm-label">ภาษาอังกฤษ (EN)</span>
                          <input
                            type="text"
                            value={item.en}
                            onChange={(e) => {
                              setProfileHasChanges(true);
                              const next = [...profile.what_i_do];
                              next[idx].en = e.target.value;
                              setProfile({ ...profile, what_i_do: next });
                            }}
                            className="adm-input"
                          />
                        </label>
                        <label className="adm-field">
                          <span className="adm-label">ภาษาไทย (TH)</span>
                          <input
                            type="text"
                            value={item.th}
                            onChange={(e) => {
                              setProfileHasChanges(true);
                              const next = [...profile.what_i_do];
                              next[idx].th = e.target.value;
                              setProfile({ ...profile, what_i_do: next });
                            }}
                            className="adm-input"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div className="adm-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div>
                      <h3 className="text-fg">ช่องทางติดต่อ</h3>
                      <p className="text-[15px] text-fg-muted">ลิงก์โซเชียลมีเดียสำหรับผู้ติดต่อ</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileHasChanges(true);
                      setProfile({
                        ...profile,
                        socials: [...profile.socials, { label: "New", handle: "@handle", href: "https://" }],
                      });
                    }}
                    className="flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-accent hover:underline"
                  >
                    <Plus size={14} weight="bold" />
                    <span>เพิ่มช่องทาง</span>
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {profile.socials.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 adm-group"
                    >
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2">
                        <input
                          type="text"
                          placeholder="Label"
                          value={s.label}
                          onChange={(e) => {
                            setProfileHasChanges(true);
                            const next = [...profile.socials];
                            next[idx].label = e.target.value;
                            setProfile({ ...profile, socials: next });
                          }}
                          className="adm-input sm:w-28"
                        />
                        <input
                          type="text"
                          placeholder="@handle"
                          value={s.handle}
                          onChange={(e) => {
                            setProfileHasChanges(true);
                            const next = [...profile.socials];
                            next[idx].handle = e.target.value;
                            setProfile({ ...profile, socials: next });
                          }}
                          className="adm-input sm:w-36"
                        />
                      </div>
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={s.href}
                          onChange={(e) => {
                            setProfileHasChanges(true);
                            const next = [...profile.socials];
                            next[idx].href = e.target.value;
                            setProfile({ ...profile, socials: next });
                          }}
                          className="adm-input min-w-0 flex-1"
                        />
                        <a
                          href={s.href}
                          target="_blank"
                          rel="noopener"
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-fg-dim hover:bg-surface hover:text-fg"
                          title="ทดสอบเปิดลิงก์"
                        >
                          <ArrowSquareOut size={16} />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileHasChanges(true);
                            setProfile({
                              ...profile,
                              socials: profile.socials.filter((_, i) => i !== idx),
                            });
                          }}
                          className="adm-icon adm-icon--danger"
                          title="ลบ"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <SaveBar dirty={profileHasChanges} saving={savingProfile} label="บันทึกข้อมูล" />
            </form>
          </section>
        )}

        {/* TAB: GIRLFRIEND */}
        {activeTab === "girlfriend" && (
          <section className="space-y-6">
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="adm-card">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${girlfriendVisible ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                      {girlfriendVisible ? <Eye size={20} weight="bold" /> : <EyeSlash size={20} weight="bold" />}
                    </span>
                    <div>
                      <h3 className="text-fg">การแสดงผลหน้าแฟน</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-fg-muted">
                        เปิด/ปิดการ์ด “แฟนของผม” ในหน้าแรก และหน้า <code className="rounded bg-mist px-1 py-0.5">/mygirlfirends</code>
                      </p>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 self-start sm:self-auto">
                    <span className={`text-[13px] font-semibold ${girlfriendVisible ? "text-success" : "text-fg-dim"}`}>
                      {girlfriendVisible ? "เปิดอยู่" : "ปิดอยู่"}
                    </span>
                    <span className="relative inline-flex">
                      <input
                        type="checkbox"
                        checked={girlfriendVisible}
                        onChange={(e) => updateGirlfriend({ isVisible: e.target.checked })}
                        className="peer sr-only"
                      />
                      <span className="block h-7 w-12 rounded-full bg-mist-strong transition-colors peer-checked:bg-success peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2" />
                      <span className="pointer-events-none absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
                    </span>
                  </label>
                </div>

                <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-[13px] leading-relaxed text-fg-dim">
                  ข้อมูลยังอยู่ใน Supabase — ปิดแล้วหน้าเว็บจะซ่อนการ์ดและแสดงสถานะปิดที่หน้า /mygirlfirends
                  <span className="mt-1 block font-medium text-warning">ต้อง build/deploy ใหม่เพื่อให้มีผลกับหน้าเว็บ</span>
                </p>
              </div>

              <div className="adm-card">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <div>
                      <h3 className="text-fg">ข้อมูลแฟน</h3>
                      <p className="text-[15px] text-fg-muted">
                        แสดงในหน้า <a href="/mygirlfirends" target="_blank" className="text-accent hover:underline">/mygirlfirends</a> — เก็บใน Supabase
                      </p>
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-fg-body">
                    <input
                      type="checkbox"
                      checked={!profile.girlfriend.isPlaceholder}
                      onChange={(e) => updateGirlfriend({ isPlaceholder: !e.target.checked })}
                      className="size-4 cursor-pointer accent-[var(--accent)]"
                    />
                    ใช้ข้อมูลจริงแล้ว (ซ่อนป้ายตัวอย่าง)
                  </label>
                </div>

                <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-start">
                  <div className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-2xl bg-bg ring-1 ring-black/[0.08] shadow-md">
                    {profile.girlfriend.photo ? (
                      <img
                        src={profile.girlfriend.photo}
                        alt="Girlfriend portrait"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="grid size-full place-items-center text-[28px] font-bold text-fg-dim">
                        {profile.girlfriend.fullName.en
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <label className="btn-primary cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-[13px]">
                        <UploadSimple size={16} weight="bold" />
                        <span>{uploadingGirlfriendPhoto ? "กำลังอัปโหลด..." : "อัปโหลดรูปแฟน"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingGirlfriendPhoto}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setUploadingGirlfriendPhoto(true);
                              const dataUrl = await compressAndReadFile(file, {
                                maxWidth: 900,
                                maxHeight: 1100,
                                quality: 0.85,
                              });
                              updateGirlfriend({ photo: dataUrl });
                            } catch (err: any) {
                              alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูป");
                            } finally {
                              setUploadingGirlfriendPhoto(false);
                            }
                          }}
                        />
                      </label>
                      {profile.girlfriend.photo && (
                        <button
                          type="button"
                          onClick={() => updateGirlfriend({ photo: undefined })}
                          className="flex cursor-pointer items-center gap-1 rounded-xl border border-line px-3 py-2 text-[13px] font-medium text-fg-dim hover:text-danger"
                        >
                          <ArrowCounterClockwise size={14} />
                          ลบรูป
                        </button>
                      )}
                    </div>

                    <label className="adm-field">
                      <span className="adm-label">หรือใส่ลิงก์รูปภาพ</span>
                      <input
                        type="text"
                        placeholder="https://... หรือ /girlfriend.avif"
                        value={profile.girlfriend.photo || ""}
                        onChange={(e) => updateGirlfriend({ photo: e.target.value })}
                        className="adm-input"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-card">
                <h3 className="text-fg">ชื่อและวันเกิด</h3>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="adm-field">
                    <span className="adm-label">ชื่อจริง (EN)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.fullName.en}
                      onChange={(e) =>
                        updateGirlfriend({ fullName: { ...profile.girlfriend.fullName, en: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ชื่อจริง (TH)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.fullName.th}
                      onChange={(e) =>
                        updateGirlfriend({ fullName: { ...profile.girlfriend.fullName, th: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ชื่อเล่น (EN)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.nickname.en}
                      onChange={(e) =>
                        updateGirlfriend({ nickname: { ...profile.girlfriend.nickname, en: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ชื่อเล่น (TH)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.nickname.th}
                      onChange={(e) =>
                        updateGirlfriend({ nickname: { ...profile.girlfriend.nickname, th: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">วันเกิด (ใช้คำนวณอายุ)</span>
                    <input
                      type="date"
                      value={profile.girlfriend.birthDate}
                      onChange={(e) => updateGirlfriend({ birthDate: e.target.value })}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">คบกันตั้งแต่วันที่</span>
                    <input
                      type="date"
                      value={profile.girlfriend.togetherSince || ""}
                      onChange={(e) => updateGirlfriend({ togetherSince: e.target.value })}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">บ้านเกิด (EN)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.hometown.en}
                      onChange={(e) =>
                        updateGirlfriend({ hometown: { ...profile.girlfriend.hometown, en: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">บ้านเกิด (TH)</span>
                    <input
                      type="text"
                      value={profile.girlfriend.hometown.th}
                      onChange={(e) =>
                        updateGirlfriend({ hometown: { ...profile.girlfriend.hometown, th: e.target.value } })
                      }
                      className="adm-input"
                    />
                  </label>
                </div>
              </div>

              <div className="adm-card">
                <h3 className="text-fg">แนะนำตัวสั้น ๆ</h3>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="adm-field">
                    <span className="adm-label">Bio (EN)</span>
                    <textarea
                      rows={4}
                      value={profile.girlfriend.bio.en}
                      onChange={(e) => updateGirlfriend({ bio: { ...profile.girlfriend.bio, en: e.target.value } })}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Bio (TH)</span>
                    <textarea
                      rows={4}
                      value={profile.girlfriend.bio.th}
                      onChange={(e) => updateGirlfriend({ bio: { ...profile.girlfriend.bio, th: e.target.value } })}
                      className="adm-input"
                    />
                  </label>
                </div>
              </div>

              <div className="adm-card">
                <div className="flex items-center justify-between">
                  <h3 className="text-fg">สิ่งที่เธอชอบ</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateGirlfriend({ likes: [...profile.girlfriend.likes, { th: "", en: "" }] })
                    }
                    className="flex cursor-pointer items-center gap-1 rounded-xl bg-mist px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-mist-strong"
                  >
                    <Plus size={14} weight="bold" /> เพิ่ม
                  </button>
                </div>
                <div className="mt-4 space-y-2">
                  {profile.girlfriend.likes.map((like, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="EN"
                        value={like.en}
                        onChange={(e) => updateGirlfriendLike(index, "en", e.target.value)}
                        className="adm-input"
                      />
                      <input
                        type="text"
                        placeholder="TH"
                        value={like.th}
                        onChange={(e) => updateGirlfriendLike(index, "th", e.target.value)}
                        className="adm-input"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateGirlfriend({
                            likes: profile.girlfriend.likes.filter((_, i) => i !== index),
                          })
                        }
                        className="adm-icon adm-icon--danger"
                        aria-label="ลบรายการ"
                      >
                        <Trash size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-fg">ล้างข้อมูลแฟน</h3>
                  <p className="mt-1 text-[15px] text-fg-muted">
                    ลบชื่อ รูป วันเกิด และข้อความทั้งหมด หน้าเว็บจะซ่อนให้เอง กรอกใหม่ได้ทุกเมื่อ
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={() => setClearGirlfriendOpen(true)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-danger/10 px-5 py-2.5 text-[15px] font-semibold text-danger"
                >
                  <Trash size={16} />
                  ล้างข้อมูล
                </button>
              </div>

              <SaveBar dirty={profileHasChanges} saving={savingProfile} label="บันทึกข้อมูลแฟน" />
            </form>
          </section>
        )}

        {/* TAB 3: PARTNERS & CLIENTS */}
        {activeTab === "partners" && (
          <section className="space-y-6">
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="adm-card">
                <h3 className="mb-4">ตัวอย่างบนหน้าแรก</h3>
                <PartnerPreview partners={partnerList} />
              </div>

              {/* Partner Cards List */}
              <div className="space-y-4">
                {(profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners).map(
                  (partner, index) => {
                    const isUploadingLight =
                      uploadingPartnerIndex?.idx === index && uploadingPartnerIndex?.mode === "light";
                    const isUploadingDark =
                      uploadingPartnerIndex?.idx === index && uploadingPartnerIndex?.mode === "dark";

                    return (
                      <div
                        key={index}
                        className="adm-card space-y-4 transition-all"
                      >
                        {/* Card top bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-mist font-mono text-[13px] font-bold text-fg">
                              {partner.monogram || (partner.name ? partner.name.slice(0, 2).toUpperCase() : "P")}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[13px] font-mono text-fg-dim">#{index + 1}</span>
                                <h4 className="text-[15px] font-semibold text-fg">
                                  {partner.name || "ยังไม่ได้ตั้งชื่อ"}
                                </h4>
                              </div>
                              {partner.href ? (
                                <a
                                  href={partner.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[13px] text-accent hover:underline"
                                >
                                  <span>{partner.href}</span>
                                  <ArrowSquareOut size={12} />
                                </a>
                              ) : (
                                <span className="text-[13px] text-fg-dim">ไม่มีลิ้งก์ (แสดงเป็นป้ายชื่อ)</span>
                              )}
                            </div>
                          </div>

                          {/* Reorder and Delete controls */}
                          <div className="flex items-center gap-1.5 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleReorderPartner(index, "up")}
                              disabled={index === 0}
                              className="adm-icon"
                              title="ย้ายขึ้น"
                            >
                              <ArrowUp size={15} weight="bold" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReorderPartner(index, "down")}
                              disabled={index === (profile.partners || defaultPartners).length - 1}
                              className="adm-icon"
                              title="ย้ายลง"
                            >
                              <ArrowDown size={15} weight="bold" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePartner(index)}
                              className="adm-icon adm-icon--danger"
                              title="ลบพาร์ทเนอร์นี้"
                            >
                              <Trash size={15} weight="bold" />
                            </button>
                          </div>
                        </div>

                        {/* Fields Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <label className="adm-field">
                            <span className="adm-label">
                              ชื่อพาร์ทเนอร์ / ลูกค้า
                            </span>
                            <input
                              type="text"
                              value={partner.name}
                              onChange={(e) => handleUpdatePartner(index, { name: e.target.value })}
                              placeholder="เช่น Zexta Studio"
                              className="adm-input"
                              required
                            />
                          </label>

                          <label className="adm-field">
                            <span className="adm-label">
                              เว็บไซต์ / ลิ้งก์ (ไม่ใส่ก็ได้)
                            </span>
                            <div className="relative">
                              <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-dim" />
                              <input
                                type="url"
                                value={partner.href || ""}
                                onChange={(e) => handleUpdatePartner(index, { href: e.target.value })}
                                placeholder="https://..."
                                className="adm-input !pl-8"
                              />
                            </div>
                          </label>

                          <label className="adm-field">
                            <span className="adm-label">
                              ตัวย่อ / Monogram
                            </span>
                            <input
                              type="text"
                              maxLength={4}
                              value={partner.monogram || ""}
                              onChange={(e) => handleUpdatePartner(index, { monogram: e.target.value.toUpperCase() })}
                              placeholder="เช่น ZS, FY, AL"
                              className="adm-input font-mono uppercase"
                            />
                            <p className="mt-1 text-[13px] text-fg-dim">
                              แสดงเป็นตัวย่อเมื่อไม่มีรูปภาพโลโก้
                            </p>
                          </label>
                        </div>

                        {/* Logo Uploads: Light & Dark */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                          {/* Light Logo (For Light Theme - Black Logo) */}
                          <div className="adm-group space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-[13px] font-semibold text-fg flex items-center gap-1.5">
                                <span>โลโก้ธีมสว่าง</span>
                                <span className="text-[13px] font-normal text-fg-muted">(โลโก้สีดำ / สีเข้ม)</span>
                              </label>
                              {partner.image && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdatePartner(index, { image: "" })}
                                  className="text-[13px] text-danger hover:underline"
                                >
                                  ลบรูป
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              {/* Preview Box on white */}
                              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white p-2 shadow-xs overflow-hidden">
                                {partner.image ? (
                                  <img
                                    src={partner.image}
                                    alt="Light logo"
                                    className="max-h-full max-w-full object-contain"
                                  />
                                ) : (
                                  <span className="font-mono text-[13px] text-neutral-400 font-bold">
                                    {partner.monogram || "NONE"}
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 space-y-2">
                                <input
                                  type="text"
                                  value={partner.image || ""}
                                  onChange={(e) => handleUpdatePartner(index, { image: e.target.value })}
                                  placeholder="/works/... หรือ data:image/..."
                                  className="adm-input font-mono"
                                />
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-fg hover:border-line-strong hover:bg-mist transition-colors">
                                    <UploadSimple size={14} weight="bold" />
                                    <span>{isUploadingLight ? "กำลังอัปโหลด..." : "อัปโหลดรูป/SVG"}</span>
                                    <input
                                      type="file"
                                      accept="image/*,.svg"
                                      className="hidden"
                                      disabled={isUploadingLight}
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleUploadPartnerLogo(file, index, "light");
                                      }}
                                    />
                                  </label>
                                  <span className="text-[13px] text-fg-dim">รองรับ SVG, PNG, WebP</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Dark Logo (For Dark Theme - White Logo) */}
                          <div className="adm-group space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-[13px] font-semibold text-fg flex items-center gap-1.5">
                                <span>โลโก้ธีมมืด</span>
                                <span className="text-[13px] font-normal text-fg-muted">(โลโก้สีขาว / สีสว่าง)</span>
                              </label>
                              {partner.imageDark && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdatePartner(index, { imageDark: "" })}
                                  className="text-[13px] text-danger hover:underline"
                                >
                                  ลบรูป
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              {/* Preview Box on black */}
                              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 p-2 shadow-xs overflow-hidden">
                                {partner.imageDark || partner.image ? (
                                  <img
                                    src={partner.imageDark || partner.image}
                                    alt="Dark logo"
                                    className="max-h-full max-w-full object-contain"
                                  />
                                ) : (
                                  <span className="font-mono text-[13px] text-neutral-500 font-bold">
                                    {partner.monogram || "NONE"}
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 space-y-2">
                                <input
                                  type="text"
                                  value={partner.imageDark || ""}
                                  onChange={(e) => handleUpdatePartner(index, { imageDark: e.target.value })}
                                  placeholder="/works/... หรือ data:image/..."
                                  className="adm-input font-mono"
                                />
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-fg hover:border-line-strong hover:bg-mist transition-colors">
                                    <UploadSimple size={14} weight="bold" />
                                    <span>{isUploadingDark ? "กำลังอัปโหลด..." : "อัปโหลดรูป/SVG"}</span>
                                    <input
                                      type="file"
                                      accept="image/*,.svg"
                                      className="hidden"
                                      disabled={isUploadingDark}
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleUploadPartnerLogo(file, index, "dark");
                                      }}
                                    />
                                  </label>
                                  <span className="text-[13px] text-fg-dim">รองรับ SVG, PNG, WebP</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Presets Chips */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[13px] text-fg-dim">
                          <span>เติมค่าด่วนจากพาร์ทเนอร์แนะนำ:</span>
                          {AVAILABLE_PARTNER_PRESETS.map((preset) => (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() =>
                                handleUpdatePartner(index, {
                                  name: preset.name,
                                  href: preset.href,
                                  monogram: preset.monogram,
                                  image: preset.image,
                                  imageDark: preset.imageDark,
                                })
                              }
                              className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-fg-muted hover:border-accent hover:text-accent transition-colors"
                            >
                              + {preset.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Add Partner button at bottom */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleAddPartner}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-2.5 text-[13px] font-medium text-fg-muted hover:border-fg hover:bg-surface hover:text-fg transition-colors"
                >
                  <Plus size={16} weight="bold" />
                  <span>เพิ่มพาร์ทเนอร์อีกรายการ</span>
                </button>
              </div>

              <SaveBar dirty={profileHasChanges} saving={savingProfile} label="บันทึกพาร์ทเนอร์" />
            </form>
          </section>
        )}

        {/* TAB 4: ACCOUNT & SECURITY */}
        {activeTab === "account" && (
          <section className="max-w-xl space-y-6">
            <div className="adm-card">
              <div className="flex items-center gap-2.5">
                <div>
                  <h3 className="text-fg">ความปลอดภัยของบัญชีผู้ดูแล</h3>
                  <p className="text-[15px] text-fg-muted">
                    เข้าสู่ระบบด้วย <strong className="break-all">{sessionUser}</strong>
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <label className="adm-field">
                  <span className="adm-label">
                    รหัสผ่านปัจจุบัน *
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    className="adm-input"
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-label">
                    รหัสผ่านใหม่ *
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="อย่างน้อย 8 ตัวอักษร"
                    className="adm-input"
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-label">
                    ยืนยันรหัสผ่านใหม่ *
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="adm-input"
                  />
                </label>

                <button
                  type="submit"
                  className="btn-primary mt-2 w-full cursor-pointer justify-center py-3 text-[14px]"
                >
                  <FloppyDisk size={16} weight="bold" />
                  <span>บันทึกการเปลี่ยนรหัสผ่าน</span>
                </button>
              </form>
            </div>
          </section>
        )}
      </div>

      {/* PROJECT ADD / EDIT MODAL WITH LIVE PREVIEW */}
      <AnimatePresence>
        {editingProject && (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/60 p-4 sm:p-6 backdrop-blur-md"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingProject(null);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative my-auto flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-line bg-surface px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[18px] font-semibold text-fg">
                    {isNewProject ? "เพิ่มผลงานใหม่" : `แก้ไขผลงาน: ${editingProject.title}`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="adm-icon"
                >
                  <X size={18} />
                </button>
              </div>

              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  {/* Form Inputs (7 Cols) */}
                <form onSubmit={handleSaveProject} className="space-y-4 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="adm-field sm:col-span-2">
                      <span className="adm-label">ชื่อโปรเจกต์ *</span>
                      <input
                        type="text"
                        required
                        value={editingProject.title}
                        onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                        placeholder="เช่น Zexta Studio"
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">Monogram (ตัวย่อ)</span>
                      <input
                        type="text"
                        value={editingProject.monogram || ""}
                        onChange={(e) => setEditingProject({ ...editingProject, monogram: e.target.value })}
                        placeholder="Zx"
                        className="adm-input"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="adm-field sm:col-span-2">
                      <span className="adm-label">ลิงก์เว็บไซต์ (URL) — สำหรับงานภาพไม่ใส่ก็ได้</span>
                      <input
                        type="text"
                        value={editingProject.href || ""}
                        onChange={(e) => setEditingProject({ ...editingProject, href: e.target.value })}
                        placeholder="https://... (หากไม่ใส่ คลิกที่การ์ดจะเปิดดูรูปภาพผลงาน)"
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">ปี</span>
                      <input
                        type="text"
                        value={editingProject.year || "2026"}
                        onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                        className="adm-input"
                      />
                    </label>
                  </div>

                  {/* Cover URL with upload button and quick chips */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="adm-label">รูปภาพหน้าปก</label>
                      {editingProject.cover_url && (
                        <button
                          type="button"
                          onClick={() => setEditingProject({ ...editingProject, cover_url: "" })}
                          className="cursor-pointer text-[13px] text-danger hover:underline"
                        >
                          ลบรูปหน้าปก
                        </button>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
                      <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-mist/40 p-2.5 text-center transition-colors hover:border-accent hover:bg-mist/70">
                        <UploadSimple size={16} className="text-accent" />
                        <span className="text-[13px] font-medium text-fg">
                          {uploadingCover ? "กำลังอัปโหลด..." : "อัปโหลดรูปภาพจากเครื่อง"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingCover}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setUploadingCover(true);
                              const dataUrl = await compressAndReadFile(file, {
                                maxWidth: 1200,
                                maxHeight: 800,
                                quality: 0.85,
                              });
                              setEditingProject({ ...editingProject, cover_url: dataUrl });
                            } catch (err: any) {
                              alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
                            } finally {
                              setUploadingCover(false);
                            }
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={editingProject.cover_url || ""}
                        onChange={(e) => setEditingProject({ ...editingProject, cover_url: e.target.value })}
                        placeholder="หรือใส่ลิงก์ /works/zexta.avif"
                        className="adm-input flex-1"
                      />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      <span className="text-[13px] text-fg-dim">รูปภาพที่มีในระบบ:</span>
                      {AVAILABLE_COVERS.map((cov) => (
                        <button
                          key={cov.url}
                          type="button"
                          onClick={() => setEditingProject({ ...editingProject, cover_url: cov.url })}
                          className={`cursor-pointer rounded-md px-2 py-0.5 text-[13px] font-medium transition-colors ${
                            editingProject.cover_url === cov.url
                              ? "bg-accent text-white"
                              : "bg-mist text-fg-muted hover:bg-mist-strong"
                          }`}
                        >
                          {cov.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Categories Pills */}
                  <div>
                    <label className="adm-label">หมวดหมู่ Categories</label>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {[
                        { id: "website", label: "Website", icon: Globe },
                        { id: "bot", label: "Bot", icon: Robot },
                        { id: "community", label: "Community", icon: Users },
                        { id: "design", label: "ออกแบบภาพ (Design)", icon: Palette },
                      ].map((cat) => {
                        const isSelected = (editingProject.categories || []).includes(cat.id);
                        const IconCmp = cat.icon;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              const set = new Set(editingProject.categories || []);
                              if (isSelected) set.delete(cat.id);
                              else set.add(cat.id);
                              setEditingProject({ ...editingProject, categories: Array.from(set) });
                            }}
                            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[13px] font-medium transition-all ${
                              isSelected
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-line bg-mist/40 text-fg-muted hover:text-fg"
                            }`}
                          >
                            <IconCmp size={15} />
                            <span>{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Design Template Button */}
                    {(editingProject.categories || []).includes("design") && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface p-2.5 text-[13px]">
                        <span className="font-semibold text-accent flex items-center gap-1">
                          <Palette size={13} weight="bold" />
                          <span>แม่แบบสำหรับงานออกแบบ:</span>
                        </span>
                        {[
                          { label: "Graphic Design", roleEn: "Graphic Designer", roleTh: "นักออกแบบกราฟิก", tag: "Graphic" },
                          { label: "Banner & Poster", roleEn: "Banner / Poster Design", roleTh: "ออกแบบแบนเนอร์และโปสเตอร์", tag: "Poster" },
                          { label: "Logo & Branding", roleEn: "Logo & Brand Identity", roleTh: "ออกแบบโลโก้และแบรนด์", tag: "Logo" },
                          { label: "Illustration / Art", roleEn: "Digital Illustration", roleTh: "ภาพวาดและภาพประกอบดิจิทัล", tag: "Artwork" },
                        ].map((tpl) => (
                          <button
                            key={tpl.label}
                            type="button"
                            onClick={() => {
                              const currentTags = new Set(editingProject.tags || []);
                              currentTags.add(tpl.tag);
                              currentTags.add("Design");
                              setEditingProject({
                                ...editingProject,
                                role_en: tpl.roleEn,
                                role_th: tpl.roleTh,
                                tags: Array.from(currentTags),
                              });
                            }}
                            className="rounded-lg border border-line bg-mist/60 px-2 py-0.5 text-fg-muted hover:border-accent hover:text-accent transition-colors cursor-pointer"
                          >
                            + {tpl.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Roles */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="adm-field">
                      <span className="adm-label">บทบาท (EN)</span>
                      <input
                        type="text"
                        value={editingProject.role_en || ""}
                        onChange={(e) => setEditingProject({ ...editingProject, role_en: e.target.value })}
                        placeholder="Studio · Full-stack"
                        className="adm-input"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">บทบาท (TH)</span>
                      <input
                        type="text"
                        value={editingProject.role_th || ""}
                        onChange={(e) => setEditingProject({ ...editingProject, role_th: e.target.value })}
                        placeholder="สตูดิโอ · Full-stack"
                        className="adm-input"
                      />
                    </label>
                  </div>

                  {/* Descriptions */}
                  <label className="adm-field">
                    <span className="adm-label">คำอธิบายภาษาอังกฤษ (Desc EN)</span>
                    <textarea
                      rows={2}
                      value={editingProject.desc_en || ""}
                      onChange={(e) => setEditingProject({ ...editingProject, desc_en: e.target.value })}
                      className="adm-input"
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">คำอธิบายภาษาไทย (Desc TH)</span>
                    <textarea
                      rows={2}
                      value={editingProject.desc_th || ""}
                      onChange={(e) => setEditingProject({ ...editingProject, desc_th: e.target.value })}
                      className="adm-input"
                    />
                  </label>

                  {/* Tag Chips Editor */}
                  <div>
                    <label className="adm-label">แท็ก</label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-mist/40 p-2">
                      {(editingProject.tags || []).map((t: string, i: number) => (
                        <span
                          key={i}
                          className="flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1 text-[13px] font-medium text-fg shadow-xs"
                        >
                          #{t}
                          <button
                            type="button"
                            onClick={() => {
                              const next = (editingProject.tags || []).filter((_: any, idx: number) => idx !== i);
                              setEditingProject({ ...editingProject, tags: next });
                            }}
                            className="cursor-pointer text-fg-dim hover:text-danger"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}

                      <input
                        type="text"
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && newTagInput.trim()) {
                            e.preventDefault();
                            const set = new Set([...(editingProject.tags || []), newTagInput.trim()]);
                            setEditingProject({ ...editingProject, tags: Array.from(set) });
                            setNewTagInput("");
                          }
                        }}
                        placeholder="+ พิมพ์แท็กแล้วกด Enter"
                        className="flex-1 min-w-[120px] bg-transparent px-2 py-0.5 text-[13px] text-fg outline-none"
                      />
                    </div>

                    {/* Quick Tag Suggestions */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[13px] text-fg-dim">
                      <span>แท็กแนะนำ:</span>
                      {["Artwork", "Graphic", "Banner", "Poster", "Logo", "Illustration", "UI/UX", "Photoshop", "Website", "Discord Bot"].map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => {
                            const set = new Set([...(editingProject.tags || []), tg]);
                            setEditingProject({ ...editingProject, tags: Array.from(set) });
                          }}
                          className="rounded-md border border-line bg-surface px-1.5 py-0.5 hover:border-accent hover:text-accent transition-colors cursor-pointer"
                        >
                          +{tg}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Featured Toggle */}
                  <div className="flex items-center justify-between rounded-xl border border-line bg-mist/40 p-3">
                    <div>
                      <p className="text-[13px] font-medium text-fg">แสดงเป็นผลงานเด่น</p>
                      <p className="text-[15px] text-fg-muted">ผลงานเด่นจะแสดงขนาดใหญ่ที่ตำแหน่งแรกของหน้าแรก</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({ ...editingProject, featured: !editingProject.featured })
                      }
                      className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${
                        editingProject.featured ? "bg-accent" : "bg-mist-strong"
                      }`}
                    >
                      <span
                        className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                          editingProject.featured ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="w-full sm:w-auto cursor-pointer rounded-xl px-4 py-2 text-[13px] text-fg-muted hover:bg-mist text-center"
                    >
                      ยกเลิก
                    </button>
                    <button type="submit" className="btn-primary w-full sm:w-auto cursor-pointer text-[13px] justify-center">
                      <FloppyDisk size={16} weight="bold" />
                      <span>{isNewProject ? "เพิ่มผลงานใหม่" : "บันทึกการแก้ไข"}</span>
                    </button>
                  </div>
                </form>

                {/* Right: Real-time Live Preview (5 Cols) */}
                <div className="lg:col-span-5">
                  <div className="sticky top-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-fg-dim uppercase tracking-wider">
                      <Eye size={14} />
                      <span>ตัวอย่างแสดงผลจริง</span>
                    </div>

                    <div className="overflow-hidden rounded-3xl border border-line bg-mist p-4 shadow-md ring-1 ring-black/[0.04]">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface ring-1 ring-black/[0.04]">
                        {editingProject.cover_url ? (
                          <img
                            src={editingProject.cover_url}
                            alt={editingProject.title || "Preview"}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center font-bold text-fg-dim text-[24px]">
                            {editingProject.monogram || editingProject.title?.slice(0, 2) || "P."}
                          </div>
                        )}

                        {editingProject.featured && (
                          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-1 text-[13px] font-semibold text-accent backdrop-blur-md">
                            <Star size={12} weight="fill" />
                            Featured
                          </span>
                        )}

                        <span className="absolute right-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[13px] font-bold text-fg-muted backdrop-blur-md">
                          {editingProject.monogram || editingProject.title?.slice(0, 2) || "P."}
                        </span>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[13px] text-fg-dim">
                          <span>{editingProject.role_th || editingProject.role_en || "บทบาท"}</span>
                          <span className="tabular-nums">{editingProject.year || "2026"}</span>
                        </div>
                        <h4 className="mt-1 text-[18px] font-bold text-fg">
                          {editingProject.title || "ชื่อโปรเจกต์"}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-fg-muted">
                          {editingProject.desc_th || editingProject.desc_en || "คำอธิบายโปรเจกต์จะแสดงผลตรงนี้"}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {(editingProject.tags || ["Tag"]).map((t: string) => (
                            <span
                              key={t}
                              className="rounded-md bg-surface px-2 py-0.5 text-[13px] font-medium text-fg-dim"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    {/* CUSTOM DELETE CONFIRMATION DIALOG */}
    <AnimatePresence>
      {confirmDialog && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-2xl"
          >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
                <Trash size={24} weight="bold" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold text-fg">{confirmDialog.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-fg-muted">
                {confirmDialog.body}
              </p>
              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={confirmDialog.cancel}
                  className="w-full sm:w-auto cursor-pointer rounded-xl px-4 py-2 text-[13px] font-medium text-fg-muted hover:bg-mist text-center"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={confirmDialog.confirm}
                  className="w-full sm:w-auto cursor-pointer rounded-xl bg-danger px-4 py-2 text-[13px] font-medium text-bg shadow-md shadow-danger/20 transition-all hover:bg-danger text-center"
                >
                  {confirmDialog.action}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

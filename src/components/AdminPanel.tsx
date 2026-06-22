"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Lock,
  UtensilsCrossed,
  MapPin,
  Settings,
  Languages,
  Save,
  Plus,
  Trash2,
  Pencil,
  ChevronRight,
  LogOut,
  Check,
  X,
  AlertTriangle,
  Loader2,
  Search,
  Image as ImageIcon,
  Clock,
  Share2,
  Star,
  Megaphone,
  Phone,
  Globe,
  Images,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import Image from "next/image";

/* ─── Types ─────────────────────────────────────────── */

interface MenuItem {
  name: string;
  nameCn: string;
  nameEn: string;
  price: string;
  img: string | null;
}

interface MenuCategoryData {
  id: string;
  label: string;
  labelCn: string;
  labelEn: string;
  items: MenuItem[];
}

interface BranchData {
  name: string;
  nameCn: string;
  address: string;
  phone: string;
  waLink: string;
  mapsLink: string;
  mapEmbed: string;
}

interface SiteSettings {
  operatingHours: {
    open: string;
    close: string;
    lastOrder: string;
    timezone: string;
    days: string;
  };
  socialLinks: {
    instagram: string;
    facebook: string;
    whatsapp: string;
    whatsappDisplay: string;
    instagramHandle: string;
    facebookName: string;
  };
  heroSection: {
    heroLine1A: string;
    heroNonHalal: string;
    heroLine2A: string;
    heroBatam: string;
  };
  promoPopup: {
    enabled: boolean;
    image: string;
    title: string;
    description: string;
  };
  contactInfo: {
    location: string;
    type: string;
  };
}

type TranslationValue = { en: string; cn: string; id: string };
type TranslationsData = Record<string, TranslationValue>;

type DataType = "menu" | "branches" | "settings" | "translations";

/* ─── Color constants ───────────────────────────────── */
const GREEN = "#1B5E3B";
const GREEN_DARK = "#0F3D25";
const GOLD = "#C9A84C";
const RED = "#C3272B";
const BROWN = "#2C1810";
const CREAM = "#F5EFE6";

/* ─── API helpers ───────────────────────────────────── */

async function apiLogin(password: string) {
  const res = await fetch("/api/sfy-panel/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return res.json();
}

async function apiLogout() {
  await fetch("/api/sfy-panel/login", { method: "DELETE" });
}

async function apiCheckAuth() {
  const res = await fetch("/api/sfy-panel/check");
  const data = await res.json();
  return data.authenticated as boolean;
}

async function apiGetData(type: DataType) {
  const res = await fetch(`/api/sfy-panel/data?type=${type}`);
  const data = await res.json();
  return data.data;
}

async function apiSaveData(type: DataType, data: unknown) {
  const res = await fetch(`/api/sfy-panel/data?type=${type}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  return res.json();
}

/* ─── Toast component ───────────────────────────────── */
function Toast({
  message,
  type = "success",
  onClose,
}: {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-[9999] flex items-center gap-2 px-5 py-3 rounded-lg shadow-xl text-white text-sm font-medium animate-in slide-in-from-top-2 duration-300 ${
        type === "success" ? "bg-[#1B5E3B]" : "bg-[#C3272B]"
      }`}
    >
      {type === "success" ? (
        <Check className="w-4 h-4" />
      ) : (
        <AlertTriangle className="w-4 h-4" />
      )}
      {message}
      <button onClick={onClose} className="ml-2 hover:opacity-70">
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

/* ─── Login Screen ──────────────────────────────────── */

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await apiLogin(password);
      if (result.success) {
        onLogin();
      } else {
        setError(result.error || "Invalid password");
      }
    } catch {
      setError("Connection error");
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: GREEN_DARK }}
    >
      <div className="w-full max-w-sm">
        <Card className="p-8 shadow-2xl border-0 overflow-hidden relative">
          <div
            className="absolute top-0 left-0 right-0 h-1"
            style={{ backgroundColor: GOLD }}
          />
          <div className="text-center mb-8">
            <div className="relative w-28 h-20 mx-auto mb-4">
              <Image
                src="/images/logo_new.png"
                alt="Si Fang Yuan"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-2xl font-black" style={{ color: GREEN }}>
              Si Fang Yuan 四方缘
            </h1>
            <p className="text-sm mt-1" style={{ color: GOLD }}>
              Admin Dashboard
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Restaurant Management System
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full text-white font-semibold h-11"
              style={{ backgroundColor: GREEN }}
              disabled={loading || !password}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Lock className="w-4 h-4 mr-2" />
              )}
              Login
            </Button>
          </form>

          <Separator className="my-6" />

          <div className="text-center">
            <p className="text-xs text-gray-400">
              Protected admin area · Si Fang Yuan
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ─── Menu Management ───────────────────────────────── */

function MenuManager() {
  const [menuData, setMenuData] = useState<MenuCategoryData[]>([]);
  const [selectedCatIdx, setSelectedCatIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Dialog states
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [showCatDialog, setShowCatDialog] = useState(false);
  const [editingItemIdx, setEditingItemIdx] = useState<number | null>(null);
  const [editingCatIdx, setEditingCatIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imageVersion, setImageVersion] = useState(0); // cache-buster for image preview

  // DnD sensors for menu items
  const menuSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleMenuDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setMenuData(prev => {
      const newMenu = [...prev];
      const cat = newMenu[selectedCatIdx];
      if (!cat) return prev;
      const items = cat.items;
      const oldIdx = items.findIndex((_, i) => `item-${selectedCatIdx}-${i}` === active.id);
      const newIdx = items.findIndex((_, i) => `item-${selectedCatIdx}-${i}` === over.id);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const moved = arrayMove(items, oldIdx, newIdx);
      newMenu[selectedCatIdx] = { ...cat, items: moved };
      return newMenu;
    });
    setHasChanges(true);
  };

  // Form state
  const [itemForm, setItemForm] = useState<MenuItem>({
    name: "",
    nameCn: "",
    nameEn: "",
    price: "",
    img: null,
  });
  const [catForm, setCatForm] = useState<Omit<MenuCategoryData, "items">>({
    id: "",
    label: "",
    labelCn: "",
    labelEn: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiGetData("menu");
      if (data && Array.isArray(data)) {
        setMenuData(data);
      }
    } catch {
      setToast({ message: "Failed to load menu data", type: "error" });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await apiSaveData("menu", menuData);
      if (result.success) {
        setHasChanges(false);
        setToast({ message: "Menu saved successfully!", type: "success" });
      } else {
        setToast({ message: result.error || "Save failed", type: "error" });
      }
    } catch {
      setToast({ message: "Connection error", type: "error" });
    }
    setSaving(false);
  };

  const updateMenuData = (newData: MenuCategoryData[]) => {
    setMenuData(newData);
    setHasChanges(true);
  };

  // Item CRUD
  const openAddItem = () => {
    setEditingItemIdx(null);
    setItemForm({ name: "", nameCn: "", nameEn: "", price: "", img: null });
    setShowItemDialog(true);
  };

  const openEditItem = (idx: number) => {
    const item = menuData[selectedCatIdx].items[idx];
    setEditingItemIdx(idx);
    setItemForm({ ...item });
    setShowItemDialog(true);
  };

  const saveItem = () => {
    const newData = [...menuData];
    if (editingItemIdx !== null) {
      newData[selectedCatIdx] = {
        ...newData[selectedCatIdx],
        items: newData[selectedCatIdx].items.map((it, i) =>
          i === editingItemIdx ? itemForm : it
        ),
      };
    } else {
      newData[selectedCatIdx] = {
        ...newData[selectedCatIdx],
        items: [...newData[selectedCatIdx].items, itemForm],
      };
    }
    updateMenuData(newData);
    setShowItemDialog(false);
  };

  const deleteItem = (idx: number) => {
    if (!confirm("Delete this item?")) return;
    const newData = [...menuData];
    newData[selectedCatIdx] = {
      ...newData[selectedCatIdx],
      items: newData[selectedCatIdx].items.filter((_, i) => i !== idx),
    };
    updateMenuData(newData);
  };

  // Category CRUD
  const openAddCat = () => {
    setEditingCatIdx(null);
    setCatForm({ id: "", label: "", labelCn: "", labelEn: "" });
    setShowCatDialog(true);
  };

  const openEditCat = (idx: number) => {
    const cat = menuData[idx];
    setEditingCatIdx(idx);
    setCatForm({
      id: cat.id,
      label: cat.label,
      labelCn: cat.labelCn,
      labelEn: cat.labelEn,
    });
    setShowCatDialog(true);
  };

  const saveCat = () => {
    const newData = [...menuData];
    if (editingCatIdx !== null) {
      newData[editingCatIdx] = {
        ...newData[editingCatIdx],
        ...catForm,
      };
    } else {
      newData.push({ ...catForm, items: [] });
    }
    updateMenuData(newData);
    setShowCatDialog(false);
  };

  const deleteCat = (idx: number) => {
    if (
      !confirm(
        `Delete category "${menuData[idx].label}" and all its items?`
      )
    )
      return;
    const newData = menuData.filter((_, i) => i !== idx);
    updateMenuData(newData);
    if (selectedCatIdx >= newData.length) {
      setSelectedCatIdx(Math.max(0, newData.length - 1));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: GREEN }} />
      </div>
    );
  }

  const currentCat = menuData[selectedCatIdx];
  const totalItems = menuData.reduce((acc, c) => acc + c.items.length, 0);

  return (
    <div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header with save */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: GREEN }}>
            Menu Management
          </h2>
          <p className="text-sm text-gray-500">
            {totalItems} items across {menuData.length} categories
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="text-white font-semibold shadow-md"
          style={{
            backgroundColor: hasChanges ? GREEN : "#999",
          }}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save All Changes
        </Button>
      </div>

      {hasChanges && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          You have unsaved changes. Click &quot;Save All Changes&quot; to apply.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories sidebar */}
        <div className="lg:col-span-1">
          <Card className="shadow-md border-0">
            <CardHeader className="pb-3 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold" style={{ color: BROWN }}>
                  Categories
                </CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openAddCat}
                  className="h-7 text-xs"
                  style={{ borderColor: GREEN, color: GREEN }}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-2 pb-3">
              <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                {menuData.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all text-sm ${
                      idx === selectedCatIdx
                        ? "text-white font-semibold shadow-sm"
                        : "hover:bg-gray-100 text-gray-700"
                    }`}
                    style={
                      idx === selectedCatIdx
                        ? { backgroundColor: GREEN }
                        : undefined
                    }
                    onClick={() => setSelectedCatIdx(idx)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChevronRight
                        className={`w-3 h-3 shrink-0 transition-transform ${
                          idx === selectedCatIdx ? "rotate-90" : ""
                        }`}
                      />
                      <span className="truncate">{cat.label}</span>
                      <Badge
                        className={`text-[10px] px-1.5 py-0 h-4 ${
                          idx === selectedCatIdx
                            ? "bg-white/20 text-white border-0"
                            : "bg-gray-100 text-gray-500 border-0"
                        }`}
                      >
                        {cat.items.length}
                      </Badge>
                    </div>
                    <div
                      className="flex gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => openEditCat(idx)}
                        className="p-1 hover:bg-white/20 rounded transition-colors"
                        title="Edit category"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteCat(idx)}
                        className="p-1 hover:bg-red-500/30 rounded transition-colors text-red-300"
                        title="Delete category"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Items list */}
        <div className="lg:col-span-3">
          {currentCat ? (
            <Card className="shadow-md border-0">
              <CardHeader className="pb-3 pt-4 px-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle style={{ color: GREEN }}>
                      {currentCat.label}
                    </CardTitle>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {currentCat.labelCn} · {currentCat.labelEn}
                    </p>
                  </div>
                  <Button
                    onClick={openAddItem}
                    className="text-white text-sm h-9 shadow-sm"
                    style={{ backgroundColor: GREEN }}
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Item
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                {/* Table header */}
                <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide border-b">
                  <div className="col-span-1">Image</div>
                  <div className="col-span-3">Name</div>
                  <div className="col-span-2">Chinese</div>
                  <div className="col-span-2">English</div>
                  <div className="col-span-2">Price</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>

                <div className="space-y-1 max-h-[55vh] overflow-y-auto">
                  {currentCat.items.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <UtensilsCrossed className="w-10 h-10 mx-auto mb-3 opacity-20" />
                      <p className="font-medium">No items in this category</p>
                      <p className="text-xs mt-1">
                        Click &quot;Add Item&quot; to get started
                      </p>
                    </div>
                  ) : (
                    <DndContext sensors={menuSensors} collisionDetection={closestCenter} onDragEnd={handleMenuDragEnd}>
                      <SortableContext items={currentCat.items.map((_, idx) => `item-${selectedCatIdx}-${idx}`)} strategy={verticalListSortingStrategy}>
                        {currentCat.items.map((item, idx) => (
                          <SortableMenuItem key={`item-${selectedCatIdx}-${idx}`} id={`item-${selectedCatIdx}-${idx}`} item={item} idx={idx} imageVersion={imageVersion} onEdit={openEditItem} onDelete={deleteItem} />
                        ))}
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-10 text-center text-gray-400 shadow-md border-0">
              <UtensilsCrossed className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>Select a category to view items</p>
            </Card>
          )}
        </div>
      </div>

      {/* Item Dialog */}
      <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: GREEN }}>
              {editingItemIdx !== null ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Name (Indonesian) *</Label>
              <Input
                value={itemForm.name}
                onChange={(e) =>
                  setItemForm({ ...itemForm, name: e.target.value })
                }
                placeholder="e.g. Hakau Kristal"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Name (Chinese) *</Label>
              <Input
                value={itemForm.nameCn}
                onChange={(e) =>
                  setItemForm({ ...itemForm, nameCn: e.target.value })
                }
                placeholder="e.g. 水晶蝦餃"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Name (English) *</Label>
              <Input
                value={itemForm.nameEn}
                onChange={(e) =>
                  setItemForm({ ...itemForm, nameEn: e.target.value })
                }
                placeholder="e.g. Crystal Har Gow"
                className="mt-1"
              />
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Price *</Label>
                <Input
                  value={itemForm.price}
                  onChange={(e) =>
                    setItemForm({ ...itemForm, price: e.target.value })
                  }
                  placeholder="e.g. Rp 31.800"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Dish Image</Label>
                {/* Image preview + upload */}
                <div className="mt-1 flex items-start gap-3">
                  {/* Preview thumbnail (with cache-buster for fresh image after upload) */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center border border-gray-300">
                    {itemForm.img ? (
                      <img
                        key={`${itemForm.img}-${imageVersion}`}
                        src={`/images/menu/${itemForm.img}?v=${imageVersion}`}
                        alt="Preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                          const parent = (e.target as HTMLImageElement).parentElement;
                          if (parent) parent.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                        }}
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>

                  {/* Upload button + status */}
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#1B5E3B] text-white text-sm font-semibold rounded-lg cursor-pointer hover:bg-[#2D8B5E] transition-colors">
                      <ImageIcon className="w-4 h-4" />
                      {uploading ? "Uploading..." : itemForm.img ? "Change Image" : "Upload Image"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploading(true);
                          try {
                            const formData = new FormData();
                            formData.append("file", file);
                            formData.append("dishName", itemForm.name || "dish");
                            const res = await fetch("/api/sfy-panel/upload", {
                              method: "POST",
                              body: formData,
                            });
                            const data = await res.json();
                            if (data.success) {
                              setItemForm({ ...itemForm, img: data.imgKey });
                              setImageVersion(Date.now()); // bump cache-buster
                            } else {
                              alert("Upload failed: " + data.error);
                            }
                          } catch (err) {
                            alert("Upload error: " + (err as Error).message);
                          } finally {
                            setUploading(false);
                          }
                        }}
                      />
                    </label>
                    {itemForm.img && (
                      <button
                        type="button"
                        onClick={() => setItemForm({ ...itemForm, img: null })}
                        className="ml-2 text-xs text-red-500 hover:text-red-700 underline"
                      >
                        Remove
                      </button>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {itemForm.img
                        ? `Auto-named: ${itemForm.img}.png`
                        : "Upload a photo — filename auto-generated. Leave empty for beverages."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowItemDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveItem}
              disabled={!itemForm.name || !itemForm.price}
              className="text-white"
              style={{ backgroundColor: GREEN }}
            >
              {editingItemIdx !== null ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={showCatDialog} onOpenChange={setShowCatDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: GREEN }}>
              {editingCatIdx !== null ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Category ID *</Label>
              <Input
                value={catForm.id}
                onChange={(e) =>
                  setCatForm({ ...catForm, id: e.target.value })
                }
                placeholder="e.g. kukus (lowercase, no spaces)"
                className="mt-1"
                disabled={editingCatIdx !== null}
              />
              {editingCatIdx !== null && (
                <p className="text-xs text-gray-400 mt-1">
                  Category ID cannot be changed after creation
                </p>
              )}
            </div>
            <Separator />
            <div>
              <Label>Label (Indonesian) *</Label>
              <Input
                value={catForm.label}
                onChange={(e) =>
                  setCatForm({ ...catForm, label: e.target.value })
                }
                placeholder="e.g. Dim Sum Kukus"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Label (Chinese) *</Label>
              <Input
                value={catForm.labelCn}
                onChange={(e) =>
                  setCatForm({ ...catForm, labelCn: e.target.value })
                }
                placeholder="e.g. 蒸点心"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Label (English) *</Label>
              <Input
                value={catForm.labelEn}
                onChange={(e) =>
                  setCatForm({ ...catForm, labelEn: e.target.value })
                }
                placeholder="e.g. Steamed Dim Sum"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCatDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveCat}
              disabled={!catForm.id || !catForm.label}
              className="text-white"
              style={{ backgroundColor: GREEN }}
            >
              {editingCatIdx !== null ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Branches Management ───────────────────────────── */

function BranchManager() {
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [form, setForm] = useState<BranchData>({
    name: "",
    nameCn: "",
    address: "",
    phone: "",
    waLink: "",
    mapsLink: "",
    mapEmbed: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiGetData("branches");
      if (data && Array.isArray(data)) {
        setBranches(data);
      }
    } catch {
      setToast({ message: "Failed to load branches", type: "error" });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await apiSaveData("branches", branches);
      if (result.success) {
        setHasChanges(false);
        setToast({ message: "Branches saved successfully!", type: "success" });
      } else {
        setToast({ message: result.error || "Save failed", type: "error" });
      }
    } catch {
      setToast({ message: "Connection error", type: "error" });
    }
    setSaving(false);
  };

  const openAdd = () => {
    setEditingIdx(null);
    setForm({
      name: "",
      nameCn: "",
      address: "",
      phone: "",
      waLink: "",
      mapsLink: "",
      mapEmbed: "",
    });
    setShowDialog(true);
  };

  const openEdit = (idx: number) => {
    setEditingIdx(idx);
    setForm({ ...branches[idx] });
    setShowDialog(true);
  };

  const saveBranch = () => {
    const newBranches = [...branches];
    if (editingIdx !== null) {
      newBranches[editingIdx] = form;
    } else {
      newBranches.push(form);
    }
    setBranches(newBranches);
    setHasChanges(true);
    setShowDialog(false);
  };

  const deleteBranch = (idx: number) => {
    if (!confirm(`Delete "${branches[idx].name}"?`)) return;
    setBranches(branches.filter((_, i) => i !== idx));
    setHasChanges(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: GREEN }} />
      </div>
    );
  }

  return (
    <div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: GREEN }}>
            Branches Management
          </h2>
          <p className="text-sm text-gray-500">
            {branches.length} branch(es)
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={openAdd}
            className="text-white shadow-sm"
            style={{ backgroundColor: GREEN }}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Branch
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="text-white shadow-sm"
            style={{ backgroundColor: hasChanges ? GREEN : "#999" }}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save
          </Button>
        </div>
      </div>

      {hasChanges && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          You have unsaved changes.
        </div>
      )}

      <div className="space-y-4">
        {branches.map((branch, idx) => (
          <Card key={idx} className="shadow-md border-0 overflow-hidden">
            <div
              className="h-1"
              style={{ backgroundColor: GOLD }}
            />
            <CardContent className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" style={{ color: RED }} />
                    <h3
                      className="font-bold text-lg"
                      style={{ color: GREEN }}
                    >
                      {branch.name}
                    </h3>
                    <Badge
                      className="border-0 text-white"
                      style={{ backgroundColor: GOLD }}
                    >
                      {branch.nameCn}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-1 ml-6">
                    {branch.address}
                  </p>
                  <p className="text-sm text-gray-500 ml-6">
                    {branch.phone}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(idx)}
                    className="shadow-sm"
                  >
                    <Pencil className="w-4 h-4 mr-1" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 shadow-sm"
                    onClick={() => deleteBranch(idx)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {branches.length === 0 && (
          <Card className="p-10 text-center text-gray-400 shadow-md border-0">
            <MapPin className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No branches yet</p>
            <p className="text-xs mt-1">Click &quot;Add Branch&quot; to add one</p>
          </Card>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: GREEN }}>
              {editingIdx !== null ? "Edit Branch" : "Add Branch"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Branch Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Penuin Branch"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Chinese Name</Label>
                <Input
                  value={form.nameCn}
                  onChange={(e) => setForm({ ...form, nameCn: e.target.value })}
                  placeholder="e.g. 本尼分店"
                  className="mt-1"
                />
              </div>
            </div>
            <Separator />
            <div>
              <Label>Address *</Label>
              <Textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full address"
                className="mt-1"
                rows={2}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. 0811 7707 703"
                className="mt-1"
              />
            </div>
            <Separator />
            <div>
              <Label>WhatsApp Link</Label>
              <Input
                value={form.waLink}
                onChange={(e) => setForm({ ...form, waLink: e.target.value })}
                placeholder="e.g. https://wa.me/628117707703"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Google Maps Link</Label>
              <Input
                value={form.mapsLink}
                onChange={(e) => setForm({ ...form, mapsLink: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
                className="mt-1"
              />
            </div>
            <div>
              <Label>Google Maps Embed URL</Label>
              <Textarea
                value={form.mapEmbed}
                onChange={(e) => setForm({ ...form, mapEmbed: e.target.value })}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="mt-1"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveBranch}
              disabled={!form.name || !form.address}
              className="text-white"
              style={{ backgroundColor: GREEN }}
            >
              {editingIdx !== null ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Settings Management ───────────────────────────── */

function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiGetData("settings");
      if (data) {
        setSettings(data as SiteSettings);
      }
    } catch {
      setToast({ message: "Failed to load settings", type: "error" });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const result = await apiSaveData("settings", settings);
      if (result.success) {
        setHasChanges(false);
        setToast({ message: "Settings saved successfully!", type: "success" });
      } else {
        setToast({ message: result.error || "Save failed", type: "error" });
      }
    } catch {
      setToast({ message: "Connection error", type: "error" });
    }
    setSaving(false);
  };

  const updateSetting = useCallback((path: string, value: unknown) => {
    setSettings((prev) => {
      if (!prev) return prev;
      const newSettings = { ...prev };
      const keys = path.split(".");
      let obj: Record<string, unknown> = newSettings as unknown as Record<
        string,
        unknown
      >;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...(obj[keys[i]] as Record<string, unknown>) };
        obj = obj[keys[i]] as Record<string, unknown>;
      }
      obj[keys[keys.length - 1]] = value;
      return newSettings;
    });
    setHasChanges(true);
  }, []);

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: GREEN }} />
      </div>
    );
  }

  return (
    <div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <h2 className="text-xl font-bold" style={{ color: GREEN }}>
          Settings
        </h2>
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="text-white shadow-sm"
          style={{ backgroundColor: hasChanges ? GREEN : "#999" }}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save
        </Button>
      </div>

      {hasChanges && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          You have unsaved changes.
        </div>
      )}

      <div className="space-y-6">
        {/* Operating Hours */}
        <Card className="shadow-md border-0 overflow-hidden">
          <div className="h-1" style={{ backgroundColor: GOLD }} />
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle
              className="flex items-center gap-2 text-base"
              style={{ color: GREEN }}
            >
              <Clock className="w-4 h-4" style={{ color: GOLD }} /> Operating
              Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <div>
                <Label>Open Time</Label>
                <Input
                  value={settings.operatingHours.open}
                  onChange={(e) =>
                    updateSetting("operatingHours.open", e.target.value)
                  }
                  placeholder="07:00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Close Time</Label>
                <Input
                  value={settings.operatingHours.close}
                  onChange={(e) =>
                    updateSetting("operatingHours.close", e.target.value)
                  }
                  placeholder="22:00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Last Order</Label>
                <Input
                  value={settings.operatingHours.lastOrder}
                  onChange={(e) =>
                    updateSetting("operatingHours.lastOrder", e.target.value)
                  }
                  placeholder="21:30"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Timezone</Label>
                <Input
                  value={settings.operatingHours.timezone}
                  onChange={(e) =>
                    updateSetting("operatingHours.timezone", e.target.value)
                  }
                  placeholder="WIB"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Days</Label>
                <Input
                  value={settings.operatingHours.days}
                  onChange={(e) =>
                    updateSetting("operatingHours.days", e.target.value)
                  }
                  placeholder="Every Day"
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card className="shadow-md border-0 overflow-hidden">
          <div className="h-1" style={{ backgroundColor: GOLD }} />
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle
              className="flex items-center gap-2 text-base"
              style={{ color: GREEN }}
            >
              <Share2 className="w-4 h-4" style={{ color: GOLD }} /> Social
              Links
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Instagram URL</Label>
                <Input
                  value={settings.socialLinks.instagram}
                  onChange={(e) =>
                    updateSetting("socialLinks.instagram", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Instagram Handle</Label>
                <Input
                  value={settings.socialLinks.instagramHandle}
                  onChange={(e) =>
                    updateSetting(
                      "socialLinks.instagramHandle",
                      e.target.value
                    )
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Facebook URL</Label>
                <Input
                  value={settings.socialLinks.facebook}
                  onChange={(e) =>
                    updateSetting("socialLinks.facebook", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Facebook Name</Label>
                <Input
                  value={settings.socialLinks.facebookName}
                  onChange={(e) =>
                    updateSetting("socialLinks.facebookName", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>WhatsApp URL</Label>
                <Input
                  value={settings.socialLinks.whatsapp}
                  onChange={(e) =>
                    updateSetting("socialLinks.whatsapp", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Display Phone Number</Label>
                <Input
                  value={settings.socialLinks.whatsappDisplay}
                  onChange={(e) =>
                    updateSetting(
                      "socialLinks.whatsappDisplay",
                      e.target.value
                    )
                  }
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hero Section */}
        <Card className="shadow-md border-0 overflow-hidden">
          <div className="h-1" style={{ backgroundColor: GOLD }} />
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle
              className="flex items-center gap-2 text-base"
              style={{ color: GREEN }}
            >
              <Star className="w-4 h-4" style={{ color: GOLD }} /> Hero Section
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>heroLine1A</Label>
                <Input
                  value={settings.heroSection.heroLine1A}
                  onChange={(e) =>
                    updateSetting("heroSection.heroLine1A", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>heroNonHalal</Label>
                <Input
                  value={settings.heroSection.heroNonHalal}
                  onChange={(e) =>
                    updateSetting("heroSection.heroNonHalal", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>heroLine2A</Label>
                <Input
                  value={settings.heroSection.heroLine2A}
                  onChange={(e) =>
                    updateSetting("heroSection.heroLine2A", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>heroBatam</Label>
                <Input
                  value={settings.heroSection.heroBatam}
                  onChange={(e) =>
                    updateSetting("heroSection.heroBatam", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Promo Popup */}
        <Card className="shadow-md border-0 overflow-hidden">
          <div className="h-1" style={{ backgroundColor: GOLD }} />
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle
              className="flex items-center gap-2 text-base"
              style={{ color: GREEN }}
            >
              <Megaphone className="w-4 h-4" style={{ color: GOLD }} /> Promo
              Popup
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-4">
            <div className="flex items-center gap-3">
              <Switch
                checked={settings.promoPopup.enabled}
                onCheckedChange={(checked) =>
                  updateSetting("promoPopup.enabled", checked)
                }
                className="data-[state=checked]:bg-[#1B5E3B]"
              />
              <Label className="cursor-pointer">
                Show promo popup on website
              </Label>
              <Badge
                className={`border-0 ${
                  settings.promoPopup.enabled
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {settings.promoPopup.enabled ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Promo Title</Label>
                <Input
                  value={settings.promoPopup.title}
                  onChange={(e) =>
                    updateSetting("promoPopup.title", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Promo Description</Label>
                <Input
                  value={settings.promoPopup.description}
                  onChange={(e) =>
                    updateSetting("promoPopup.description", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Promo Image URL</Label>
              <Input
                value={settings.promoPopup.image}
                onChange={(e) =>
                  updateSetting("promoPopup.image", e.target.value)
                }
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="shadow-md border-0 overflow-hidden">
          <div className="h-1" style={{ backgroundColor: GOLD }} />
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle
              className="flex items-center gap-2 text-base"
              style={{ color: GREEN }}
            >
              <Phone className="w-4 h-4" style={{ color: GOLD }} /> Contact
              Info
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Location</Label>
                <Input
                  value={settings.contactInfo.location}
                  onChange={(e) =>
                    updateSetting("contactInfo.location", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Type</Label>
                <Input
                  value={settings.contactInfo.type}
                  onChange={(e) =>
                    updateSetting("contactInfo.type", e.target.value)
                  }
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Website Photos Section ── */}
        <Card className="shadow-md border-0 mt-6">
          <CardHeader className="bg-gray-50/80 rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-base" style={{ color: BROWN }}>
              <ImageIcon className="w-4 h-4" style={{ color: GREEN }} />
              Website Photos
            </CardTitle>
            <p className="text-xs text-gray-500 mt-1">
              Upload foto untuk About, Promo, dan Gallery section. Foto akan otomatis menggantikan yang lama.
            </p>
          </CardHeader>
          <CardContent className="p-4 space-y-6">

            {/* Promo Carousel Photos */}
            <div>
              <h4 className="text-sm font-bold mb-3" style={{ color: GREEN }}>Promo Carousel (4 photos)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <PhotoUploader
                    key={i}
                    label={`Promo ${i}`}
                    currentSrc={`/promo/promo${i}.${i === 3 ? 'webp' : 'jpg'}`}
                    targetPath={`/promo/promo${i}.${i === 3 ? 'webp' : 'jpg'}`}
                    onUploaded={() => setHasChanges(true)}
                  />
                ))}
              </div>
            </div>

            {/* About Section Photos */}
            <div>
              <h4 className="text-sm font-bold mb-3" style={{ color: GREEN }}>About Section (2 photos)</h4>
              <div className="grid grid-cols-2 gap-3">
                <PhotoUploader
                  label="Restaurant Interior"
                  currentSrc="/images/about_restaurant.png"
                  targetPath="/images/about_restaurant.png"
                  onUploaded={() => setHasChanges(true)}
                />
                <PhotoUploader
                  label="About Photo"
                  currentSrc="/images/about_photo.png"
                  targetPath="/images/about_photo.png"
                  onUploaded={() => setHasChanges(true)}
                />
              </div>
            </div>

            {/* Gallery Photos */}
            <div>
              <h4 className="text-sm font-bold mb-3" style={{ color: GREEN }}>Gallery Section (6 photos)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { src: "/images/gallery/dim1.jpg", label: "Gallery 1" },
                  { src: "/images/gallery/dim2.jpg", label: "Gallery 2" },
                  { src: "/images/gallery/dim3.jpg", label: "Gallery 3" },
                  { src: "/images/gallery/dim4.jpg", label: "Gallery 4" },
                  { src: "/images/gallery/dim5.jpg", label: "Gallery 5" },
                  { src: "/images/gallery/dim6.jpg", label: "Gallery 6" },
                ].map((g) => (
                  <PhotoUploader
                    key={g.label}
                    label={g.label}
                    currentSrc={g.src}
                    targetPath={g.src}
                    onUploaded={() => setHasChanges(true)}
                  />
                ))}
              </div>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}

/* ─── Photo Uploader Component (for Settings) ─── */
function PhotoUploader({ label, currentSrc, targetPath, onUploaded }: {
  label: string;
  currentSrc: string;
  targetPath: string;
  onUploaded: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [version, setVersion] = useState(0);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("targetPath", targetPath);
      const res = await fetch("/api/sfy-panel/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setVersion(Date.now());
        onUploaded();
      } else {
        alert("Upload failed: " + data.error);
      }
    } catch (err) {
      alert("Upload error: " + (err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <div className="mt-1 relative w-full aspect-square rounded-lg overflow-hidden bg-gray-200 border border-gray-300 group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={`${currentSrc}-${version}`}
          src={`${currentSrc}?v=${version}`}
          alt={label}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/* Upload overlay on hover */}
        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
          <div className="text-white text-xs font-semibold flex flex-col items-center gap-1">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ImageIcon className="w-5 h-5" />
                <span>Change</span>
              </>
            )}
          </div>
          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
        </label>
      </div>
    </div>
  );
}

/* ─── Translations Management ───────────────────────── */

function TranslationsManager() {
  const [translations, setTranslations] = useState<TranslationsData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<string>("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiGetData("translations");
      if (data && typeof data === "object") {
        setTranslations(data as TranslationsData);
      }
    } catch {
      setToast({ message: "Failed to load translations", type: "error" });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await apiSaveData("translations", translations);
      if (result.success) {
        setHasChanges(false);
        setToast({
          message: "Translations saved successfully!",
          type: "success",
        });
      } else {
        setToast({ message: result.error || "Save failed", type: "error" });
      }
    } catch {
      setToast({ message: "Connection error", type: "error" });
    }
    setSaving(false);
  };

  const updateTranslation = (
    key: string,
    lang: "en" | "cn" | "id",
    value: string
  ) => {
    setTranslations((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [lang]: value,
      },
    }));
    setHasChanges(true);
  };

  // Group translations by section
  const sections = useMemo(() => {
    const groups: Record<string, string[]> = {};
    const keyPrefixes: Record<string, string> = {
      hero: "Hero",
      nav: "Navigation",
      about: "About",
      value: "Our Value",
      signature: "Signature",
      menu: "Menu",
      cat: "Categories",
      promo: "Promo",
      branches: "Branches",
      branch: "Branches",
      gallery: "Gallery",
      communal: "Communal",
      contact: "Contact",
      operating: "Operating Hours",
      everyday: "Operating Hours",
      open: "Operating Hours",
      close: "Operating Hours",
      footer: "Footer",
    };

    Object.keys(translations).forEach((key) => {
      const prefix = key
        .replace(/([A-Z])/g, "_$1")
        .split("_")[0]
        .toLowerCase();
      const section = keyPrefixes[prefix] || "Other";
      if (!groups[section]) groups[section] = [];
      groups[section].push(key);
    });

    return groups;
  }, [translations]);

  // Filter translations
  const filteredKeys = useMemo(() => {
    let keys: string[] = [];

    if (selectedSection === "all") {
      keys = Object.keys(translations);
    } else {
      keys = sections[selectedSection] || [];
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      keys = keys.filter(
        (k) =>
          k.toLowerCase().includes(q) ||
          translations[k]?.en?.toLowerCase().includes(q) ||
          translations[k]?.cn?.includes(q) ||
          translations[k]?.id?.toLowerCase().includes(q)
      );
    }

    return keys;
  }, [translations, selectedSection, sections, searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: GREEN }} />
      </div>
    );
  }

  return (
    <div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: GREEN }}>
            Website Content
          </h2>
          <p className="text-sm text-gray-500">
            Edit semua text website (Hero, About, Value, Promo, dll) dalam 3 bahasa
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="text-white shadow-sm"
          style={{ backgroundColor: hasChanges ? GREEN : "#999" }}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save
        </Button>
      </div>

      {hasChanges && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          You have unsaved changes.
        </div>
      )}

      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search translations..."
            className="pl-10"
          />
        </div>
        <Select value={selectedSection} onValueChange={setSelectedSection}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Filter by section" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sections</SelectItem>
            {Object.keys(sections)
              .sort()
              .map((section) => (
                <SelectItem key={section} value={section}>
                  {section} ({sections[section].length})
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      {/* Translations table */}
      <Card className="shadow-md border-0 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-44 bg-gray-50">
                  <span className="flex items-center gap-1">
                    <Globe className="w-3 h-3" style={{ color: GOLD }} /> Key
                  </span>
                </TableHead>
                <TableHead className="bg-blue-50/50">English</TableHead>
                <TableHead className="bg-red-50/50">Chinese</TableHead>
                <TableHead className="bg-green-50/50">Indonesian</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKeys.map((key) => (
                <TableRow key={key} className="hover:bg-gray-50/50">
                  <TableCell className="font-mono text-xs whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className="font-mono text-[10px] px-1.5 max-w-[140px] truncate"
                      style={{ borderColor: GOLD, color: BROWN }}
                    >
                      {key}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={translations[key]?.en || ""}
                      onChange={(e) =>
                        updateTranslation(key, "en", e.target.value)
                      }
                      className="text-sm h-8 min-w-[140px]"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={translations[key]?.cn || ""}
                      onChange={(e) =>
                        updateTranslation(key, "cn", e.target.value)
                      }
                      className="text-sm h-8 min-w-[140px]"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={translations[key]?.id || ""}
                      onChange={(e) =>
                        updateTranslation(key, "id", e.target.value)
                      }
                      className="text-sm h-8 min-w-[140px]"
                    />
                  </TableCell>
                </TableRow>
              ))}
              {filteredKeys.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-8 text-gray-400"
                  >
                    No translations found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

/* ─── Main Admin Dashboard ──────────────────────────── */

export function AdminPanel({ onClose }: { onClose?: () => void }) {
  const [isAuth, setIsAuth] = useState(false);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("menu");

  const checkAuth = async () => {
    try {
      const authenticated = await apiCheckAuth();
      setIsAuth(authenticated);
    } catch {
      setIsAuth(false);
    }
    setChecking(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogin = () => {
    setIsAuth(true);
  };

  const handleLogout = async () => {
    await apiLogout();
    setIsAuth(false);
  };

  if (checking) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: GREEN_DARK }}
      >
        <div className="text-center">
          <div className="relative w-28 h-20 mx-auto mb-4">
            <Image
              src="/images/logo_new.png"
              alt="Si Fang Yuan"
              fill
              className="object-contain"
            />
          </div>
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-white" />
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: CREAM }}>
      {/* Top bar */}
      <header
        className="sticky top-0 z-50 shadow-lg"
        style={{ backgroundColor: GREEN_DARK }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-10">
                <Image
                  src="/images/logo_new.png"
                  alt="Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-white font-bold text-sm">
                  Si Fang Yuan 四方缘
                </h1>
                <p className="text-xs" style={{ color: GOLD }}>
                  Admin Dashboard
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              <LogOut className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
            {onClose && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white/70 hover:text-white hover:bg-white/10"
              >
                <ChevronRight className="w-4 h-4 mr-1 rotate-180" />
                <span className="hidden sm:inline">Back to Site</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 w-full sm:w-auto grid grid-cols-5 sm:inline-flex h-auto gap-1 bg-white p-1 rounded-lg shadow-sm border">
            <TabsTrigger
              value="menu"
              className="data-[state=active]:text-white data-[state=active]:shadow-sm text-xs sm:text-sm px-3 py-2.5"
              style={
                activeTab === "menu"
                  ? { backgroundColor: GREEN }
                  : undefined
              }
            >
              <UtensilsCrossed className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">Menu</span>
            </TabsTrigger>
            <TabsTrigger
              value="branches"
              className="data-[state=active]:text-white data-[state=active]:shadow-sm text-xs sm:text-sm px-3 py-2.5"
              style={
                activeTab === "branches"
                  ? { backgroundColor: GREEN }
                  : undefined
              }
            >
              <MapPin className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">Branches</span>
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:text-white data-[state=active]:shadow-sm text-xs sm:text-sm px-3 py-2.5"
              style={
                activeTab === "settings"
                  ? { backgroundColor: GREEN }
                  : undefined
              }
            >
              <Settings className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
            <TabsTrigger
              value="translations"
              className="data-[state=active]:text-white data-[state=active]:shadow-sm text-xs sm:text-sm px-3 py-2.5"
              style={
                activeTab === "translations"
                  ? { backgroundColor: GREEN }
                  : undefined
              }
            >
              <Languages className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">Content</span>
            </TabsTrigger>
            <TabsTrigger
              value="gallery"
              className="data-[state=active]:text-white data-[state=active]:shadow-sm text-xs sm:text-sm px-3 py-2.5"
              style={activeTab === "gallery" ? { backgroundColor: GREEN } : undefined}
            >
              <Images className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">Gallery</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="menu">
            <MenuManager />
          </TabsContent>
          <TabsContent value="branches">
            <BranchManager />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsManager />
          </TabsContent>
          <TabsContent value="translations">
            <TranslationsManager />
          </TabsContent>
          <TabsContent value="gallery">
            <GalleryManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ─── Gallery Manager ─── */
/* ─── Sortable Menu Item (DnD) ─── */
function SortableMenuItem({ id, item, idx, imageVersion, onEdit, onDelete }: {
  id: string;
  item: MenuItem;
  idx: number;
  imageVersion: number;
  onEdit: (idx: number) => void;
  onDelete: (idx: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.15)" : "none",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 items-center p-3 bg-gray-50/80 rounded-lg hover:bg-gray-100/80 transition-colors group cursor-grab active:cursor-grabbing touch-none">
      {/* Drag handle icon (visual only, entire row is draggable) */}
      <div className="hidden md:flex md:col-span-1 text-gray-400 hover:text-gray-700 items-center justify-center">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
      </div>
      {/* Image */}
      <div className="md:col-span-1 hidden md:flex">
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
          {item.img ? (
            <img key={`${item.img}-${imageVersion}`} src={`/images/menu/${item.img}?v=${imageVersion}`} alt={item.name} className="object-cover w-full h-full" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
          ) : (
            <ImageIcon className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </div>
      {/* Name */}
      <div className="md:col-span-2">
        <p className="font-semibold text-sm truncate" style={{ color: BROWN }}>{item.name}</p>
        <p className="text-xs text-gray-400 md:hidden">{item.nameCn} · {item.nameEn}</p>
      </div>
      {/* Chinese */}
      <div className="md:col-span-2 hidden md:block"><p className="text-sm text-gray-600 truncate">{item.nameCn}</p></div>
      {/* English */}
      <div className="md:col-span-2 hidden md:block"><p className="text-sm text-gray-600 truncate">{item.nameEn}</p></div>
      {/* Price */}
      <div className="md:col-span-2"><p className="font-bold text-sm" style={{ color: RED }}>{item.price}</p></div>
      {/* Actions */}
      <div className="md:col-span-1 flex justify-end gap-1">
        <button onClick={() => onEdit(idx)} className="p-1.5 hover:bg-blue-100 rounded transition-colors text-blue-600" title="Edit"><Pencil className="w-4 h-4" /></button>
        <button onClick={() => onDelete(idx)} className="p-1.5 hover:bg-red-100 rounded transition-colors text-red-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

interface GalleryItemData { id: string; src: string; alt: string; span: boolean; visible: boolean; order: number; }

function GalleryManager() {
  const [items, setItems] = useState<GalleryItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [newAlt, setNewAlt] = useState("");
  const [newSpan, setNewSpan] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const data = await apiGetData("gallery"); if (Array.isArray(data)) setItems(data as GalleryItemData[]); }
    catch { setToast({ message: "Failed to load gallery", type: "error" }); }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try { const r = await apiSaveData("gallery", items); r.success ? (setHasChanges(false), setToast({ message: "Gallery saved!", type: "success" })) : setToast({ message: r.error || "Save failed", type: "error" }); }
    catch { setToast({ message: "Connection error", type: "error" }); }
    setSaving(false);
  };

  const toggleVisible = (id: string) => { setItems(p => p.map(i => i.id === id ? { ...i, visible: !i.visible } : i)); setHasChanges(true); };
  const toggleSpan = (id: string) => { setItems(p => p.map(i => i.id === id ? { ...i, span: !i.span } : i)); setHasChanges(true); };
  const deleteItem = (id: string) => { if (!confirm("Remove from gallery? (file stays)")) return; setItems(p => p.filter(i => i.id !== id)); setHasChanges(true); };
  const updateAlt = (id: string, alt: string) => { setItems(p => p.map(i => i.id === id ? { ...i, alt } : i)); setHasChanges(true); };

  const moveItem = (id: string, dir: "up" | "down") => {
    setItems(prev => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex(i => i.id === id); if (idx === -1) return prev;
      const swap = dir === "up" ? idx - 1 : idx + 1; if (swap < 0 || swap >= sorted.length) return prev;
      [sorted[idx], sorted[swap]] = [sorted[swap], sorted[idx]];
      return sorted.map((item, i) => ({ ...item, order: i + 1 }));
    });
    setHasChanges(true);
  };

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setItems(prev => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const oldIdx = sorted.findIndex(i => i.id === active.id);
      const newIdx = sorted.findIndex(i => i.id === over.id);
      if (oldIdx === -1 || newIdx === -1) return prev;
      const moved = arrayMove(sorted, oldIdx, newIdx);
      return moved.map((item, i) => ({ ...item, order: i + 1 }));
    });
    setHasChanges(true);
  };

  const handleAddNew = async (file: File) => {
    setUploadingNew(true);
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("dishName", newAlt || "gallery");
      const res = await fetch("/api/sfy-panel/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success) {
        setItems(p => [...p, { id: `gallery_${Date.now()}`, src: `/images/menu/${data.imgKey}`, alt: newAlt || "Gallery Image", span: newSpan, visible: true, order: p.length + 1 }]);
        setHasChanges(true); setNewAlt(""); setNewSpan(false);
        setToast({ message: "Uploaded! Click Save.", type: "success" });
      } else { alert("Upload failed: " + data.error); }
    } catch (e) { alert("Upload error: " + (e as Error).message); }
    setUploadingNew(false);
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" style={{ color: GREEN }} /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: GREEN }}>Gallery Management</h2>
          <p className="text-sm text-gray-500">{items.length} images · {items.filter(i => i.visible).length} visible · {items.filter(i => !i.visible).length} hidden</p>
        </div>
        <Button onClick={handleSave} disabled={saving || !hasChanges} className="text-white shadow-sm" style={{ backgroundColor: hasChanges ? GREEN : "#999" }}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}Save Changes
        </Button>
      </div>
      {hasChanges && <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm"><AlertTriangle className="w-4 h-4 shrink-0" />You have unsaved changes.</div>}

      <Card className="shadow-md border-0 mb-6">
        <CardHeader className="bg-gray-50/80 rounded-t-lg"><CardTitle className="text-base" style={{ color: BROWN }}>Add New Image</CardTitle></CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
            <div className="flex-1 w-full"><Label>Alt Text</Label><Input value={newAlt} onChange={e => setNewAlt(e.target.value)} placeholder="e.g. Fresh Hakau" className="mt-1" /></div>
            <div className="flex items-center gap-2"><Label className="text-xs whitespace-nowrap">Large (span)</Label><Switch checked={newSpan} onCheckedChange={setNewSpan} /></div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-white text-sm font-semibold shrink-0" style={{ backgroundColor: GREEN }}>
              {uploadingNew ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}{uploadingNew ? "Uploading..." : "Upload & Add"}
              <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleAddNew(f); }} />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-md border-0">
        <CardHeader className="bg-gray-50/80 rounded-t-lg"><CardTitle className="text-base" style={{ color: BROWN }}>Gallery Images ({items.length}) — Drag to Reorder</CardTitle></CardHeader>
        <CardContent className="p-4">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={[...items].sort((a, b) => a.order - b.order).map(i => i.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {[...items].sort((a, b) => a.order - b.order).map((item) => (
                  <SortableGalleryItem key={item.id} item={item} onToggleVisible={toggleVisible} onToggleSpan={toggleSpan} onDelete={deleteItem} onUpdateAlt={updateAlt} />
                ))}
                {items.length === 0 && <div className="text-center py-8 text-gray-400">No gallery images. Upload one above.</div>}
              </div>
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  );
}

/* ─── Sortable Gallery Item (DnD) ─── */
function SortableGalleryItem({ item, onToggleVisible, onToggleSpan, onDelete, onUpdateAlt }: {
  item: GalleryItemData;
  onToggleVisible: (id: string) => void;
  onToggleSpan: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateAlt: (id: string, alt: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: item.visible ? 1 : 0.5,
    zIndex: isDragging ? 50 : "auto",
    boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.15)" : "none",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors bg-white cursor-grab active:cursor-grabbing touch-none">
      {/* Drag handle icon (visual only, entire box is draggable) */}
      <div className="text-gray-400 hover:text-gray-700 shrink-0">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
      </div>
      {/* Order number */}
      <span className="text-xs text-gray-400 shrink-0 w-6 text-center">{item.order}</span>
      {/* Thumbnail */}
      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-200 shrink-0 border border-gray-300">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.src} alt={item.alt} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
      </div>
      {/* Alt text + toggles */}
      <div className="flex-1 min-w-0">
        <Input value={item.alt} onChange={e => onUpdateAlt(item.id, e.target.value)} className="text-sm h-8" placeholder="Image description" />
        <div className="flex items-center gap-4 mt-2">
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer"><Switch checked={item.visible} onCheckedChange={() => onToggleVisible(item.id)} />{item.visible ? "Visible" : "Hidden"}</label>
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer"><Switch checked={item.span} onCheckedChange={() => onToggleSpan(item.id)} />Large</label>
        </div>
      </div>
      {/* Delete */}
      <button onClick={() => onDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors shrink-0" title="Remove"><Trash2 className="w-4 h-4" /></button>
    </div>
  );
}

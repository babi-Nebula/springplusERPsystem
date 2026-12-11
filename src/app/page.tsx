"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getRoomMaterialAllowance } from "@/lib/material-allowances";
import {
  LayoutDashboard, FolderKanban, Package, ClipboardCheck, Users,
  ReceiptText, Landmark, BarChart3, Search, Bell,
  ChevronDown, Plus, ArrowUpRight, Menu, X, MoreHorizontal,
  Boxes, WalletCards, CircleAlert, Clock3, Download, Trash2, Check,
} from "lucide-react";

type ApiItem = { id: string; code: string; name: string; category: string; quantity: number; unit: string; minimum: number };
type ApiHouse = { id: string; code: string; floor: string; status: string; projectName: string };
type ApiRoomWork = {
  id: string;
  houseId: string;
  section: string;
  workName: string;
  workDone: boolean;
  workDoneAt: string | null;
  inspectorStatus: string;
  inspectorName: string | null;
  inspectorSignedAt: string | null;
  founderStatus: string;
  founderName: string | null;
  founderVerifiedAt: string | null;
  beforeAmount: number;
  afterAmount: number;
  beforePaid: boolean;
  afterPaid: boolean;
};
type ApiRequest = { number: string; itemName: string; quantity: number; unit: string; destination: string; status: string; createdAt: string; requester?: { name: string } };
type ApiMaterialUsage = { code: string; name: string; unit: string; quantity: number };
type Dashboard = { project: { name: string; progress: number; houses: Pick<ApiHouse, "id" | "code" | "floor" | "status">[] } | null; inventoryValue: number; expenses: number; income: number; items: ApiItem[]; requests: ApiRequest[]; materialUsage: ApiMaterialUsage[] };
type Language = "en" | "am";

const amharicText: Record<string, string> = {
  "Dashboard": "ዳሽቦርድ",
  "Projects": "ፕሮጀክቶች",
  "Room Progress": "የክፍል ሥራ ክትትል",
  "Project progress": "የፕሮጀክት እድገት",
  "Select a floor to track its rooms": "ክፍሎቹን ለመከታተል ወለል ይምረጡ",
  "Inventory": "የእቃ ክምችት",
  "Materials in Stock": "በክምችት ያሉ ቁሳቁሶች",
  "Work & Labour": "ሥራ እና ሠራተኞች",
  "Expenses": "ወጪዎች",
  "Income": "ገቢ",
  "Reports": "ሪፖርቶች",
  "Founder": "መስራች",
  "Engineer": "መሐንዲስ",
  "Foreman": "ቀያሽ",
  "Storekeeper": "የመጋዘን ኃላፊ",
  "Inspector": "ኢንስፔክተር",
  "Storekeeper & Inspector": "የመጋዘን ኃላፊ እና ኢንስፔክተር",
  "Admin": "አስተዳዳሪ",
  "Owner / Founder": "ባለቤት / መስራች",
  "Management ERP": "የአስተዳደር ERP",
  "Construction, inventory and financial control": "የግንባታ፣ የእቃ ክምችት እና የፋይናንስ ቁጥጥር",
  "SECURE ACCESS": "ደህንነቱ የተጠበቀ መግቢያ",
  "Welcome back": "እንኳን ደህና መጡ",
  "Sign in to your Spring Plus workspace.": "ወደ Spring Plus የሥራ ቦታዎ ይግቡ።",
  "Username": "የተጠቃሚ ስም",
  "Password": "የይለፍ ቃል",
  "Enter username": "የተጠቃሚ ስም ያስገቡ",
  "Enter password": "የይለፍ ቃል ያስገቡ",
  "Sign in": "ግባ",
  "MENU": "ምናሌ",
  "Search projects, items, requests...": "ፕሮጀክቶችን፣ ዕቃዎችን፣ ጥያቄዎችን ይፈልጉ...",
  "Notifications": "ማሳወቂያዎች",
  "Signed in": "ገብተዋል",
  "ERP OVERVIEW": "የERP አጠቃላይ እይታ",
  "New transaction": "አዲስ ግብይት",
  "Inventory value": "የእቃ ክምችት ዋጋ",
  "Across all stores": "በሁሉም መጋዘኖች",
  "Materials in stock": "በክምችት ያሉ ቁሳቁሶች",
  "items": "ዕቃዎች",
  "Registered inventory items": "የተመዘገቡ የክምችት ዕቃዎች",
  "materials with available stock": "ክምችት ያላቸው የቁሳቁስ ዓይነቶች",
  "Stock quantities by material": "የክምችት መጠን በቁሳቁስ",
  "Material usage history": "የቁሳቁስ አጠቃቀም ታሪክ",
  "Total used": "ጠቅላላ የተጠቀሙት",
  "No material usage has been recorded yet.": "እስካሁን የቁሳቁስ አጠቃቀም አልተመዘገበም።",
  "Active project": "ንቁ ፕሮጀክት",
  "No project created yet": "እስካሁን ፕሮጀክት አልተፈጠረም",
  "Today": "ዛሬ",
  "Complete": "ተጠናቋል",
  "Houses": "ቤቶች",
  "Rooms": "ክፍሎች",
  "rooms": "ክፍሎች",
  "Floors": "ወለሎች",
  "Finished floors": "የተጠናቀቁ ወለሎች",
  "Finished": "ተጠናቋል",
  "In progress": "በሂደት ላይ",
  "Not started": "አልተጀመረም",
  "Needs work": "ሥራ ይቀራል",
  "Mark room complete": "ክፍሉን እንደተጠናቀቀ ምልክት ያድርጉ",
  "Mark room unfinished": "ክፍሉን ያልተጠናቀቀ ብለው ምልክት ያድርጉ",
  "No rooms are registered for this project.": "ለዚህ ፕሮጀክት ክፍሎች አልተመዘገቡም።",
  "Completed rooms": "የተጠናቀቁ ክፍሎች",
  "Workers": "ሠራተኞች",
  "Low stock items": "ዝቅተኛ ክምችት ያላቸው ዕቃዎች",
  "Alert": "ማስጠንቀቂያ",
  "Need purchase review": "የግዢ ግምገማ ያስፈልጋል",
  "Monthly expenses": "ወርሃዊ ወጪዎች",
  "Paid": "ተከፍሏል",
  "and recorded costs": "እና የተመዘገቡ ወጪዎች",
  "Cash snapshot": "የገንዘብ ማጠቃለያ",
  "Income and expenses": "ገቢ እና ወጪዎች",
  "This month": "በዚህ ወር",
  "Inventory overview": "የክምችት አጠቃላይ እይታ",
  "Main store": "ዋና መጋዘን",
  "View all": "ሁሉንም ይመልከቱ",
  "Low": "ዝቅተኛ",
  "Healthy": "በቂ",
  "Available inventory": "ያለው ክምችት",
  "In stock": "በክምችት አለ",
  "No inventory items have been added.": "ምንም የክምችት ዕቃ አልተጨመረም።",
  "Attention needed": "ትኩረት ያስፈልጋል",
  "Low stock warning": "የክምችት ዝቅተኛ ማስጠንቀቂያ",
  "items below minimum level": "ዕቃዎች ከዝቅተኛው መጠን በታች ናቸው",
  "Pending approvals": "በመጠባበቅ ላይ ያሉ ማጽደቆች",
  "requests need review": "ጥያቄዎች ግምገማ ይፈልጋሉ",
  "SPRING PLUS MANAGEMENT": "የSPRING PLUS አስተዳደር",
  "Export PDF": "PDF ያውጡ",
  "Add": "ጨምር",
  "record": "መዝገብ",
  "labour": "የሥራ መዝገብ",
  "records": "መዝገቦች",
  "Manage, review and export data": "ውሂብን ያስተዳድሩ፣ ይገምግሙ እና ያውጡ",
  "Loading...": "በመጫን ላይ...",
  "Loading records...": "መዝገቦችን በመጫን ላይ...",
  "Please wait while the latest data is retrieved.": "እባክዎ አዲሱ ውሂብ እስኪመጣ ይጠብቁ።",
  "No records yet": "እስካሁን መዝገብ የለም",
  "Add your first record to get started.": "ለመጀመር የመጀመሪያ መዝገብዎን ያክሉ።",
  "Actions": "ድርጊቶች",
  "Delete": "ሰርዝ",
  "NEW RECORD": "አዲስ መዝገብ",
  "Save record": "መዝገቡን አስቀምጥ",
  "Project name": "የፕሮጀክት ስም",
  "Client": "ደንበኛ",
  "Work type": "የሥራ ዓይነት",
  "Floor": "ወለል",
  "Item code": "የዕቃ ኮድ",
  "Item name": "የዕቃ ስም",
  "Category": "ምድብ",
  "Unit": "መለኪያ",
  "Opening quantity": "የመነሻ መጠን",
  "Project": "ፕሮጀክት",
  "Date": "ቀን",
  "Location": "ቦታ",
  "Work activity": "የሥራ እንቅስቃሴ",
  "Labour name": "የሠራተኛ ስም",
  "Daily rate (ETB)": "የቀን ክፍያ (ETB)",
  "Description": "መግለጫ",
  "Amount (ETB)": "መጠን (ETB)",
  "Payer": "ከፋይ",
  "Income type": "የገቢ ዓይነት",
  "Could not load records": "መዝገቦችን መጫን አልተቻለም",
  "Received invalid records data": "ትክክል ያልሆነ የመዝገብ ውሂብ ተቀብሏል",
  "Could not save this record": "ይህን መዝገብ ማስቀመጥ አልተቻለም",
  "Delete failed. The record may still be linked to other records.": "መሰረዝ አልተሳካም። መዝገቡ ከሌሎች መዝገቦች ጋር የተያያዘ ሊሆን ይችላል።",
  "Unable to sign in": "መግባት አልተቻለም",
  "Language": "ቋንቋ",
  "English": "English",
  "Amharic": "አማርኛ",
  "Close menu": "ምናሌውን ዝጋ",
  "Open menu": "ምናሌውን ክፈት",
  "Close": "ዝጋ",
  "View inventory records": "የክምችት መዝገቦችን ይመልከቱ",
  "View project records": "የፕሮጀክት መዝገቦችን ይመልከቱ",
  "View expense records": "የወጪ መዝገቦችን ይመልከቱ",
  "View": "ይመልከቱ",
  "Sign out": "ውጣ",
  "Delete this record?": "ይህን መዝገብ ይሰረዝ?",
  "name": "ስም",
  "code": "ኮድ",
  "category": "ምድብ",
  "unit": "መለኪያ",
  "quantity": "መጠን",
  "minimum": "ዝቅተኛ መጠን",
  "unit Cost": "የአንድ ክፍያ",
  "client": "ደንበኛ",
  "work Type": "የሥራ ዓይነት",
  "floor": "ወለል",
  "status": "ሁኔታ",
  "date": "ቀን",
  "project": "ፕሮጀክት",
  "location": "ቦታ",
  "activity": "እንቅስቃሴ",
  "workers": "ሠራተኞች",
  "rate": "ክፍያ",
  "amount": "መጠን",
  "description": "መግለጫ",
  "payer": "ከፋይ",
  "income Type": "የገቢ ዓይነት",
  "Record": "መዝገብ",
  "Submitted": "ቀርቧል",
  "Pending": "በመጠባበቅ ላይ",
  "Approved": "ጸድቋል",
  "paid": "ተከፍሏል",
  "active": "ንቁ",
  "not_started": "አልተጀመረም",
  "Invalid username or password": "የተጠቃሚ ስም ወይም የይለፍ ቃል ትክክል አይደለም",
  "Project name is required": "የፕሮጀክት ስም ያስፈልጋል",
  "Code, name and unit are required": "ኮድ፣ ስም እና መለኪያ ያስፈልጋሉ",
  "Category and amount are required": "ምድብ እና መጠን ያስፈልጋሉ",
  "Payer and amount are required": "ከፋይ እና መጠን ያስፈልጋሉ",
  "Activity and worker count are required": "የሥራ እንቅስቃሴ እና የሠራተኞች ብዛት ያስፈልጋሉ",
  "Labour name, activity and worker count are required": "የሠራተኛ ስም፣ የሥራ እንቅስቃሴ እና የሠራተኞች ብዛት ያስፈልጋሉ",
  "Item, quantity and destination are required": "ዕቃ፣ መጠን እና መድረሻ ያስፈልጋሉ",
};

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban },
  { label: "Room Progress", icon: ClipboardCheck },
  { label: "Inventory", icon: Package },
  { label: "Materials in Stock", icon: ClipboardCheck },
  { label: "House Materials", icon: Boxes },
  { label: "Work & Labour", icon: Users },
  { label: "Expenses", icon: ReceiptText },
  { label: "Income", icon: Landmark },
  { label: "Reports", icon: BarChart3 },
];

const usageChartColors = ["#4358e8", "#13a88a", "#eb9a48", "#9b6ee8", "#e26676", "#2f9fd0", "#8ba33e", "#d06daf"];

const rolePages: Record<string, string[]> = {
  Founder: ["Dashboard", "Projects", "Room Progress", "Inventory", "Materials in Stock", "House Materials", "Work & Labour", "Expenses", "Income", "Reports"],
  Inspector: ["Dashboard", "Projects", "Room Progress", "Materials in Stock", "House Materials", "Work & Labour", "Reports"],
  "Storekeeper & Inspector": ["Dashboard", "Projects", "Room Progress", "Inventory", "Materials in Stock", "House Materials", "Work & Labour", "Reports"],
  Admin: ["Dashboard", "Projects", "Room Progress", "Inventory", "Materials in Stock", "House Materials", "Work & Labour", "Expenses", "Income", "Reports"],
};

const languageStorageKey = "spring-plus-language";
const languageChangeEvent = "spring-plus-language-change";
const getLanguageSnapshot = (): Language =>
  typeof window !== "undefined" && window.localStorage.getItem(languageStorageKey) === "am" ? "am" : "en";
const getServerLanguageSnapshot = (): Language => "en";
const subscribeToLanguageChanges = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(languageChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(languageChangeEvent, callback);
  };
};

const moduleEndpoints: Record<string, string> = {
  Projects: "/api/projects",
  Inventory: "/api/items",
  "Materials in Stock": "/api/items",
  "House Materials": "/api/house-materials",
  "Work & Labour": "/api/labour",
  Expenses: "/api/expenses",
  Income: "/api/income",
};

const formatMoney = (value: number, language: Language) =>
  new Intl.NumberFormat(language === "am" ? "am-ET" : "en-US", { maximumFractionDigits: 0 }).format(value);

export default function Home() {
  const language = useSyncExternalStore(subscribeToLanguageChanges, getLanguageSnapshot, getServerLanguageSnapshot);
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProgressFloor, setSelectedProgressFloor] = useState("Floor 1");
  const [updatingRoomId, setUpdatingRoomId] = useState<string | null>(null);
  const [roomProgressError, setRoomProgressError] = useState("");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [form, setForm] = useState({
    itemName: "", quantity: "", destination: "", purpose: "",
    name: "", client: "", workType: "", floor: "", code: "", unit: "", project: "",
    category: "", payer: "", activity: "", labourName: "", workers: "", rate: "", date: "",
    floorCount: "1", roomsPerFloor: "1", status: "active",
  });
  const [houseIssueForm, setHouseIssueForm] = useState({ houseId: "", itemId: "", quantity: "", issuedBy: "", reason: "" });
  const [houseRooms, setHouseRooms] = useState<ApiHouse[]>([]);
  const [houseMaterialItems, setHouseMaterialItems] = useState<ApiItem[]>([]);
  const [role, setRole] = useState("Founder");
  const [accountName, setAccountName] = useState("Wondwosen");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [moduleRows, setModuleRows] = useState<Record<string, unknown>[]>([]);
  const [moduleLoadedFor, setModuleLoadedFor] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [selectedWorkRoomId, setSelectedWorkRoomId] = useState("");
  const [roomWorkItems, setRoomWorkItems] = useState<ApiRoomWork[]>([]);
  const [loadingRoomWork, setLoadingRoomWork] = useState(false);
  const t = (text: string) => language === "am" ? amharicText[text] ?? text : text;
  const changeLanguage = (value: string) => {
    if (value === "en" || value === "am") {
      window.localStorage.setItem(languageStorageKey, value);
      window.dispatchEvent(new Event(languageChangeEvent));
    }
  };
  const languagePicker = (className = "") => (
    <label className={`language-picker ${className}`}>
      <span className="sr-only">{t("Language")}</span>
      <select aria-label={t("Language")} value={language} onChange={(event) => changeLanguage(event.target.value)}>
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
      </select>
    </label>
  );

  const loadDashboard = async () => {
    const response = await fetch("/api/dashboard", { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
    if (!response.ok) return;
    setDashboard(await response.json());
  };

  const loadRoomWorkItems = async (roomId: string) => {
    setLoadingRoomWork(true);
    setRoomProgressError("");
    try {
      const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/work`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load room work items");
      setRoomWorkItems(Array.isArray(result) ? result : []);
    } catch (error) {
      setRoomProgressError(error instanceof Error ? error.message : "Could not load room work items");
      setRoomWorkItems([]);
    } finally {
      setLoadingRoomWork(false);
    }
  };

  const updateRoomStatus = async (room: Pick<ApiHouse, "id" | "status">) => {
    const nextStatus = room.status === "completed" ? "not_started" : "completed";
    setRoomProgressError("");
    setUpdatingRoomId(room.id);
    try {
      const response = await fetch(`/api/rooms/${encodeURIComponent(room.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) {
        const result: unknown = await response.json().catch(() => null);
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "Could not update room status";
        throw new Error(message);
      }
      setDashboard((current) => {
        if (!current?.project) return current;
        const houses = current.project.houses.map((house) =>
          house.id === room.id ? { ...house, status: nextStatus } : house,
        );
        const completedRooms = houses.filter((house) => house.status === "completed").length;
        const progress = houses.length > 0 ? Math.round((completedRooms / houses.length) * 100) : 0;
        return { ...current, project: { ...current.project, houses, progress } };
      });
    } catch (error) {
      setRoomProgressError(error instanceof Error ? error.message : "Could not update room status");
    } finally {
      setUpdatingRoomId(null);
    }
  };

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      setDashboard(await response.json());
    })();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const endpoint = moduleEndpoints[active];
    if (!endpoint) return;

    let cancelled = false;
    void fetch(endpoint, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load records");
        return response.json();
      })
      .then((rows) => {
        if (cancelled) return;
        setActionError("");
        if (!Array.isArray(rows)) throw new Error("Received invalid records data");
        setModuleRows(rows);
        setModuleLoadedFor(active);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setModuleRows([]);
        setActionError(error instanceof Error ? error.message : "Could not load records");
        setModuleLoadedFor(active);
      });

    return () => {
      cancelled = true;
    };
  }, [active, modalOpen]);

  useEffect(() => {
    if (active !== "House Materials" || !modalOpen) return;

    let cancelled = false;
    void Promise.all([
      fetch("/api/projects", { cache: "no-store" }),
      fetch("/api/items", { cache: "no-store" }),
    ])
      .then(async ([projectsResponse, itemsResponse]) => {
        if (!projectsResponse.ok || !itemsResponse.ok) throw new Error("Could not load rooms and materials");
        const [projects, inventory] = await Promise.all([projectsResponse.json(), itemsResponse.json()]);
        if (!Array.isArray(projects) || !Array.isArray(inventory)) throw new Error("Received invalid rooms or materials data");
        if (cancelled) return;
        setHouseRooms(projects.flatMap((project: { name: string; houses: Omit<ApiHouse, "projectName">[] }) =>
          project.houses.map((house) => ({ ...house, projectName: project.name })),
        ));
        setHouseMaterialItems(inventory);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setActionError(error instanceof Error ? error.message : "Could not load rooms and materials");
      });

    return () => {
      cancelled = true;
    };
  }, [active, modalOpen]);

  const submitRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (editingProjectId) {
      await saveProjectEdit();
      return;
    }
    if (editingItemId) {
      await saveItemEdit();
      return;
    }
    if (isSaving) return;
    setIsSaving(true);
    setActionError("");

    try {
      if (active === "House Materials") {
        const response = await fetch("/api/house-materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(houseIssueForm),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          setActionError(result.error ?? "Could not save this material issue");
          return;
        }
        setHouseMaterialItems((current) => current.map((item) =>
          item.id === houseIssueForm.itemId
            ? { ...item, quantity: Math.max(0, item.quantity - Number(houseIssueForm.quantity)) }
            : item,
        ));
        setHouseIssueForm({ houseId: "", itemId: "", quantity: "", issuedBy: "", reason: "" });
        setModuleRows((current) => [result as Record<string, unknown>, ...current]);
        setModalOpen(false);
        await loadDashboard();
        return;
      }

      let endpoint = "/api/requests";
      let payload: Record<string, string> = { ...form, unit: form.unit || "Piece" };
      if (active === "Projects") {
        endpoint = "/api/projects";
        payload = {
          name: form.name,
          client: form.client,
          workType: form.workType,
          floor: form.floor,
          floorCount: form.floorCount,
          roomsPerFloor: form.roomsPerFloor,
        };
      }
      if (active === "Inventory" || active === "Materials in Stock") { endpoint = "/api/items"; payload = { code: form.code, name: form.itemName, category: form.category, unit: form.unit, quantity: form.quantity, minimum: "0" }; }
      if (active === "Work & Labour") { endpoint = "/api/labour"; payload = { date: form.date, project: form.project, location: form.floor, labourName: form.labourName, activity: form.activity, category: form.category, workers: form.workers, rate: form.rate }; }
      if (active === "Expenses") { endpoint = "/api/expenses"; payload = { category: form.category, description: form.purpose, amount: form.quantity }; }
      if (active === "Income") { endpoint = "/api/income"; payload = { payer: form.payer, incomeType: form.category, amount: form.quantity }; }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setActionError(result.error ?? "Could not save this record");
        return;
      }

      setModuleRows((current) => [result as Record<string, unknown>, ...current]);
      setForm({ itemName: "", quantity: "", destination: "", purpose: "", name: "", client: "", workType: "", floor: "", code: "", unit: "", project: "", category: "", payer: "", activity: "", labourName: "", workers: "", rate: "", date: "", floorCount: "1", roomsPerFloor: "1", status: "active" });
      setModalOpen(false);
      await loadDashboard();
    } catch {
      setActionError("Could not save this record");
    } finally {
      setIsSaving(false);
    }
  };

  const items = dashboard?.items ?? [];
  const chartItems = [...items].sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name));
  const maxStockQuantity = Math.max(0, ...items.map((item) => item.quantity));
  const stockedItemCount = items.filter((item) => item.quantity > 0).length;
  const materialUsage = dashboard?.materialUsage ?? [];
  const totalUsage = materialUsage.reduce((total, entry) => total + entry.quantity, 0);
  const usageSlices = materialUsage.reduce<Array<ApiMaterialUsage & { color: string; start: number; end: number; share: number }>>((slices, entry, index) => {
    const share = totalUsage > 0 ? (entry.quantity / totalUsage) * 100 : 0;
    const start = slices.length > 0 ? slices[slices.length - 1].end : 0;
    return [...slices, { ...entry, color: usageChartColors[index % usageChartColors.length], start, end: start + share, share }];
  }, []);
  const usageDonutBackground = totalUsage > 0
    ? `conic-gradient(${usageSlices.map((slice) => `${slice.color} ${slice.start}% ${slice.end}%`).join(", ")})`
    : undefined;
  const requests = dashboard?.requests ?? [];
  const lowStockItems = items.filter((item) => item.quantity <= item.minimum);
  const pendingRequests = requests.filter((request) => request.status === "Pending");
  const notificationCount = lowStockItems.length + pendingRequests.length;
  const moduleHasEndpoint = Object.prototype.hasOwnProperty.call(moduleEndpoints, active);
  const moduleIsLoading = moduleHasEndpoint && moduleLoadedFor !== active;
  const displayedRows = moduleHasEndpoint ? moduleRows : [];
  const displayedActionError = moduleLoadedFor === active ? actionError : "";
  const projectRooms = dashboard?.project?.houses ?? [];
  const progressFloors = [...new Set(projectRooms.map((room) => room.floor))]
    .sort((a, b) => Number(a.match(/\d+/)?.[0] ?? 0) - Number(b.match(/\d+/)?.[0] ?? 0))
    .map((name) => {
      const rooms = projectRooms.filter((room) => room.floor === name).sort((a, b) => a.code.localeCompare(b.code));
      const completed = rooms.filter((room) => room.status === "completed").length;
      return { name, rooms, completed, isFinished: rooms.length > 0 && completed === rooms.length };
    });
  const selectedFloor = progressFloors.find((floor) => floor.name === selectedProgressFloor) ?? progressFloors[0] ?? null;
  const finishedFloorCount = progressFloors.filter((floor) => floor.isFinished).length;
  const completedRoomCount = projectRooms.filter((room) => room.status === "completed").length;
  const selectedHouse = houseRooms.find((house) => house.id === houseIssueForm.houseId);
  const selectedHouseItem = houseMaterialItems.find((item) => item.id === houseIssueForm.itemId);
  const previouslyIssued = displayedRows.reduce((total, row) =>
    row.houseId === houseIssueForm.houseId && row.itemId === houseIssueForm.itemId
      ? total + Number(row.quantity)
      : total, 0,
  );
  const roomAllowance = selectedHouse && selectedHouseItem
    ? getRoomMaterialAllowance(selectedHouse.floor, selectedHouseItem.code)
    : 0;
  const requestedQuantity = Number(houseIssueForm.quantity) || 0;
  const projectedUsage = previouslyIssued + requestedQuantity;
  const issueExceedsAllowance = Boolean(selectedHouse && selectedHouseItem && requestedQuantity > 0 && projectedUsage > roomAllowance);

  const deleteRow = async (row: Record<string, unknown>) => {
    if (!window.confirm(t("Delete this record?"))) return;
    const endpoints: Record<string, string> = {
      Projects: "/api/projects", Inventory: "/api/items", "Materials in Stock": "/api/items",
      "Work & Labour": "/api/labour", Expenses: "/api/expenses", Income: "/api/income",
    };
    const response = await fetch(`${endpoints[active]}/${String(row.id)}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      setActionError(result.error ?? "Delete failed. The record may still be linked to other records.");
      return;
    }
    setModuleRows((current) => current.filter((entry) => entry.id !== row.id));
    setActionError("");
    await loadDashboard();
  };

  const editProject = async (row: Record<string, unknown>) => {
    setEditingProjectId(String(row.id));
    setForm((current) => ({
      ...current,
      name: String(row.name ?? ""),
      client: String(row.client ?? ""),
      workType: String(row.workType ?? ""),
      floor: String(row.floor ?? ""),
      status: String(row.status ?? "active"),
    }));
    setModalOpen(true);
  };

  const saveProjectEdit = async () => {
    if (!editingProjectId) return;
    setIsSaving(true);
    setActionError("");
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(editingProjectId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, client: form.client, workType: form.workType, floor: form.floor }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setActionError(result.error ?? "Could not update project");
        return;
      }
      setModuleRows((current) => current.map((row) => row.id === editingProjectId ? result as Record<string, unknown> : row));
      setEditingProjectId(null);
      setModalOpen(false);
      await loadDashboard();
    } catch {
      setActionError("Could not update project");
    } finally {
      setIsSaving(false);
    }
  };

  const editItem = (row: Record<string, unknown>) => {
    setEditingItemId(String(row.id));
    setForm((current) => ({
      ...current,
      code: String(row.code ?? ""),
      itemName: String(row.name ?? ""),
      category: String(row.category ?? ""),
      unit: String(row.unit ?? ""),
      quantity: String(row.quantity ?? "0"),
    }));
    setModalOpen(true);
  };

  const saveItemEdit = async () => {
    if (!editingItemId) return;
    setIsSaving(true);
    setActionError("");
    try {
      const response = await fetch(`/api/items/${encodeURIComponent(editingItemId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
        body: JSON.stringify({
          code: form.code,
          name: form.itemName,
          category: form.category,
          unit: form.unit,
          quantity: form.quantity,
          minimum: "0",
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setActionError(result.error ?? "Could not update material stock");
        return;
      }
      setModuleRows((current) => current.map((row) => row.id === editingItemId ? result as Record<string, unknown> : row));
      setEditingItemId(null);
      setModalOpen(false);
      await loadDashboard();
    } catch {
      setActionError("Could not update material stock");
    } finally {
      setIsSaving(false);
    }
  };

  const updateRoomWork = async (
    work: ApiRoomWork,
    patch: Partial<{
      beforeAmount: number;
      afterAmount: number;
      beforePaid: boolean;
      afterPaid: boolean;
      workDone: boolean;
      inspectorStatus: string;
      inspectorName: string;
      founderStatus: string;
      founderName: string;
    }>,
  ) => {
    setLoadingRoomWork(true);
    setRoomProgressError("");
    try {
      const response = await fetch(`/api/rooms/${encodeURIComponent(work.houseId)}/work`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workId: work.id, ...patch }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update room work");
      setRoomWorkItems((current) => current.map((item) => item.id === work.id ? result as ApiRoomWork : item));
    } catch (error) {
      setRoomProgressError(error instanceof Error ? error.message : "Could not update room work");
    } finally {
      setLoadingRoomWork(false);
    }
  };

  const exportPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    pdf.setFillColor(67, 88, 232);
    pdf.rect(0, 0, 210, 28, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.text("Spring Plus ERP", 14, 17);
    pdf.setTextColor(35, 45, 65);
    pdf.setFontSize(12);
    pdf.text(`${active} Report`, 14, 40);
    pdf.setFontSize(9);
    pdf.text(`Prepared by: ${accountName} | Role: ${role} | Date: ${new Date().toLocaleDateString()}`, 14, 48);
    let y = 58;
    const rowsToExport: Record<string, unknown>[] = active === "Room Progress"
      ? [
          { project: dashboard?.project?.name ?? "No project", progress: `${dashboard?.project?.progress ?? 0}%`, completedRooms: `${completedRoomCount}/${projectRooms.length}` },
          ...roomWorkItems.map((work) => ({
            section: work.section,
            work: work.workName,
            workDone: work.workDone ? "Done" : "Not done",
            inspector: work.inspectorStatus === "signed" ? `Signed${work.inspectorName ? ` - ${work.inspectorName}` : ""}` : "Pending",
            founder: work.founderStatus === "verified" ? `Verified${work.founderName ? ` - ${work.founderName}` : ""}` : "Pending",
            before: work.beforeAmount,
            after: work.afterAmount,
            beforePaid: work.beforePaid ? "Paid" : "Unpaid",
            afterPaid: work.afterPaid ? "Paid" : "Unpaid",
          })),
        ]
      : active === "Dashboard"
        ? [{
            project: dashboard?.project?.name ?? "No project",
            inventoryValue: dashboard?.inventoryValue ?? 0,
            expenses: dashboard?.expenses ?? 0,
            income: dashboard?.income ?? 0,
            projectProgress: `${dashboard?.project?.progress ?? 0}%`,
          }, ...items.map((item) => ({ item: item.name, code: item.code, quantity: item.quantity, unit: item.unit }))]
        : moduleRows;
    for (const row of rowsToExport) {
      const text = Object.entries(row)
        .filter(([key]) => !["id", "createdAt", "recorderId", "requesterId", "projectId", "password"].includes(key))
        .map(([key, value]) => `${key}: ${typeof value === "object" ? "" : String(value)}`)
        .join(" | ");
      pdf.text(pdf.splitTextToSize(text, 180), 14, y);
      y += 12;
      if (y > 275) { pdf.addPage(); y = 20; }
    }
    pdf.save(`Spring-Plus-${active.replaceAll(" ", "-")}-Report.pdf`);
  };

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError("");
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: loginName.trim().toLowerCase(), password: loginPassword }),
    });
    const account = await response.json();
    if (!response.ok) {
      setLoginError(account.error ?? "Unable to sign in");
      return;
    }
    const accountRole = account.role === "Owner / Founder" ? "Founder" : account.role;
    setAccountName(account.name);
    setRole(accountRole);
    setLoggedIn(true);
    setActive(accountRole === "Storekeeper & Inspector" ? "Inventory" : "Dashboard");
  };

  if (!loggedIn) {
    return (
      <main className="login-page">
        <section className="login-brand">
          <Image src="/spring-plus-logo.jpg" alt="Spring Plus" width={68} height={68} />
          <p>SPRING PLUS</p>
          <h1>{t("Management ERP")}</h1>
          <span>{t("Construction, inventory and financial control")}</span>
        </section>
        <section className="login-card">
          {languagePicker("login-language")}
          <p className="eyebrow">{t("SECURE ACCESS")}</p>
          <h2>{t("Welcome back")}</h2>
          <p className="login-subtitle">{t("Sign in to your Spring Plus workspace.")}</p>
          <form onSubmit={login}>
            <label>{t("Username")}<input required value={loginName} onChange={(event) => setLoginName(event.target.value)} placeholder={t("Enter username")} /></label>
            <label>{t("Password")}<input required type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder={t("Enter password")} /></label>
            {loginError && <p className="login-error">{t(loginError)}</p>}
            <button className="primary-button login-button" type="submit">{t("Sign in")}</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label={t("Close menu")} onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <Image src="/spring-plus-logo.jpg" alt="Spring Plus" width={44} height={44} className="brand-logo" />
          <div><strong>SPRING PLUS</strong><span>ERP System</span></div>
          <button className="close-menu" aria-label={t("Close menu")} onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <nav className="nav-list">
          <p className="nav-label">{t("MENU")}</p>
          {navItems.filter((item) => rolePages[role]?.includes(item.label)).map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.label} className={`nav-item ${active === item.label ? "active" : ""}`} onClick={() => { setActive(item.label); setSidebarOpen(false); }}>
                <Icon size={17} strokeWidth={1.9} /><span>{t(item.label)}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar">{accountName.charAt(0).toUpperCase()}</div>
            <div><strong>{accountName}</strong><span>{t(role)}</span></div>
            <MoreHorizontal size={17} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" aria-label={t("Open menu")} onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
          <div className="search-box"><Search size={17} /><input aria-label={t("Search projects, items, requests...")} placeholder={t("Search projects, items, requests...")} /></div>
          <div className="topbar-actions">
            {languagePicker("topbar-language")}
            <div className="notification-wrapper">
              <button
                className="icon-button"
                aria-label={`${t("Notifications")}${notificationCount ? ` (${notificationCount})` : ""}`}
                aria-expanded={notificationsOpen}
                aria-controls="notifications-panel"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={17} />
                {notificationCount > 0 && <span className="notification-dot" />}
              </button>
              {notificationsOpen && <div className="notification-panel" id="notifications-panel" role="region" aria-label={t("Notifications")}>
                <div className="notification-heading">
                  <strong>{t("Notifications")}</strong>
                  <button className="icon-plain" aria-label={t("Close")} onClick={() => setNotificationsOpen(false)}><X size={16} /></button>
                </div>
                {lowStockItems.length > 0 && <section className="notification-section">
                  <h3>{t("Low stock items")} ({lowStockItems.length})</h3>
                  {lowStockItems.slice(0, 5).map((item) => (
                    <div className="notification-entry" key={item.code}>
                      <strong>{item.name}</strong>
                      <span>{item.quantity} {item.unit} available</span>
                    </div>
                  ))}
                  {lowStockItems.length > 5 && <p className="notification-more">{lowStockItems.length - 5} more low-stock items</p>}
                  <button className="notification-link" onClick={() => { setActive("Inventory"); setNotificationsOpen(false); }}>{t("View inventory")}</button>
                </section>}
                {pendingRequests.length > 0 && <section className="notification-section">
                  <h3>{t("Pending approvals")} ({pendingRequests.length})</h3>
                  {pendingRequests.map((request) => (
                    <div className="notification-entry" key={request.number}>
                      <strong>{request.itemName} · {request.quantity} {request.unit}</strong>
                      <span>{request.number} · {request.destination}</span>
                    </div>
                  ))}
                </section>}
                {notificationCount === 0 && <p className="notification-empty">{t("You're all caught up.")}</p>}
              </div>}
            </div>
            <div className="role-switcher" title={role}>
              <div className="avatar small">{accountName.charAt(0).toUpperCase()}</div>
              <div className="role-label"><strong>{t(role)}</strong><span>{t("Signed in")}</span></div>
              <button className="logout-button" aria-label={t("Sign out")} onClick={() => { setLoggedIn(false); setLoginName(""); setLoginPassword(""); setLoginError(""); }}><X size={14} /></button>
            </div>
          </div>
        </header>

        <div className="content">
          {active === "Dashboard" ? (
            <>
              <div className="page-heading">
                <div><p className="eyebrow">{t("ERP OVERVIEW")}</p><h1>{t("Dashboard")}</h1></div>
                <div className="heading-actions">
                  <button className="secondary-button" onClick={exportPdf}><Download size={15} /> {t("Export PDF")}</button>
                  <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={16} /> {t("New transaction")}</button>
                </div>
              </div>

              <section className="dashboard-grid">
                <article className="panel hero-card inventory-hero">
                  <div className="card-heading"><span>{t("Inventory value")}</span><button type="button" className="trend positive trend-button" aria-label={t("View inventory records")} onClick={() => setActive("Inventory")}><ArrowUpRight size={12} /> 8.2%</button></div>
                  <div className="hero-icon blue"><Boxes size={20} /></div>
                  <strong className="hero-value">ETB {formatMoney(dashboard?.inventoryValue ?? 0, language)}</strong>
                  <p>{t("Across all stores")}</p>
                </article>

                <article className="panel stat-card">
                  <div className="card-heading"><span>{t("Materials in stock")}</span><button type="button" className="trend orange trend-button" aria-label={`${t("View")} ${items.length} ${t("Materials in Stock")}`} onClick={() => setActive("Materials in Stock")}><ArrowUpRight size={12} /> {t("View all")}</button></div>
                  <div className="hero-icon peach"><ClipboardCheck size={20} /></div>
                  <strong className="stat-value">{stockedItemCount}</strong>
                  <p>{t("materials with available stock")}</p>
                </article>

                <article className="panel project-card">
                  <div className="card-heading"><div><span>{t("Active project")}</span><small>{dashboard?.project?.name ?? t("No project created yet")}</small></div><button type="button" aria-label={t("View project records")} onClick={() => setActive("Projects")}>{t("Today")} <ChevronDown size={13} /></button></div>
                  <div className="progress-layout">
                  <div className="progress-ring" style={{ "--progress": `${dashboard?.project?.progress ?? 0}%` } as React.CSSProperties}>
                    <div><strong>{dashboard?.project?.progress ?? 0}%</strong><span>{t("Complete")}</span></div>
                    </div>
                    <div className="project-numbers">
                    <div><b>{dashboard?.project?.houses.length ?? 0}</b><span>{t("Houses")}</span></div>
                    <div><b>{completedRoomCount}</b><span>{t("Completed rooms")}</span></div>
                    <div><b>0</b><span>{t("Workers")}</span></div>
                    </div>
                  </div>
                </article>

                <article className="panel stat-card">
                  <div className="card-heading"><span>{t("Low stock items")}</span><b className="trend red">{t("Alert")}</b></div>
                  <div className="hero-icon red-bg"><CircleAlert size={20} /></div>
                  <strong className="stat-value">{items.filter((item) => item.quantity <= item.minimum).length}</strong>
                  <p>{t("Need purchase review")}</p>
                </article>

                <article className="panel stat-card">
                  <div className="card-heading"><span>{t("Monthly expenses")}</span><button type="button" className="trend green trend-button" aria-label={t("View expense records")} onClick={() => setActive("Expenses")}><ArrowUpRight size={12} /> 2.1%</button></div>
                  <div className="hero-icon green-bg"><WalletCards size={20} /></div>
                  <strong className="stat-value">ETB {formatMoney(dashboard?.expenses ?? 0, language)}</strong>
                  <p><b>{t("Paid")}</b> {t("and recorded costs")}</p>
                </article>

                <article className="panel finance-card">
                  <div className="card-heading"><div><span>{t("Cash snapshot")}</span><small>{t("Income and expenses")}</small></div><button type="button">{t("This month")} <ChevronDown size={13} /></button></div>
                  <div className="finance-bars">
                    <div><div className="finance-label"><span>{t("Income")}</span><strong>ETB {formatMoney(dashboard?.income ?? 0, language)}</strong></div><div className="bar-track"><div style={{ width: "0%" }} /></div></div>
                    <div><div className="finance-label"><span>{t("Expenses")}</span><strong>ETB {formatMoney(dashboard?.expenses ?? 0, language)}</strong></div><div className="bar-track expense"><div style={{ width: "0%" }} /></div></div>
                  </div>
                </article>

                <article className="panel stock-chart-card">
                  <div className="card-heading">
                    <div><span>{t("Stock quantities by material")}</span><small>{stockedItemCount} / {items.length} {t("materials with available stock")}</small></div>
                    <button type="button" onClick={() => setActive("Materials in Stock")}>{t("View all")} <ArrowUpRight size={13} /></button>
                  </div>
                  {chartItems.length > 0 ? (
                    <div className="stock-chart">
                      <div className="stock-chart-scale" aria-hidden="true">
                        <span />
                        <div><span>0</span><span>{maxStockQuantity}</span></div>
                        <span />
                      </div>
                      <div className="stock-chart-list" role="list">
                        {chartItems.map((item) => (
                          <div className="stock-chart-row" key={item.code} role="listitem">
                            <span className="stock-chart-name" title={item.name}>{item.name}</span>
                            <div
                              className="stock-chart-track"
                              role="progressbar"
                              aria-label={`${item.name}: ${item.quantity} ${item.unit}`}
                              aria-valuemin={0}
                              aria-valuemax={maxStockQuantity || 1}
                              aria-valuenow={item.quantity}
                            >
                              <div className="stock-chart-bar" style={{ width: `${maxStockQuantity ? (item.quantity / maxStockQuantity) * 100 : 0}%` }} />
                            </div>
                            <span className="stock-chart-value"><strong>{item.quantity}</strong><small>{item.unit}</small></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : <p className="empty-message">{t("No inventory items have been added.")}</p>}
                </article>

                <article className="panel material-usage-card">
                  <div className="card-heading">
                    <div><span>{t("Material usage history")}</span><small>{totalUsage.toLocaleString()} {t("Total used")}</small></div>
                  </div>
                  <div className="usage-chart-layout">
                    <div className="usage-donut" role="img" aria-label={`${totalUsage} ${t("Total used")}`} style={{ background: usageDonutBackground }}>
                      <div className="usage-donut-center"><strong>{totalUsage.toLocaleString()}</strong><span>{t("Total used")}</span></div>
                    </div>
                    {usageSlices.length > 0 ? (
                      <div className="usage-legend" role="list">
                        {usageSlices.map((slice) => (
                          <div className="usage-legend-row" key={slice.code} role="listitem">
                            <span className="usage-legend-swatch" style={{ backgroundColor: slice.color }} />
                            <div className="usage-legend-copy">
                              <strong>{slice.name}</strong>
                              <span>{slice.quantity} {slice.unit} · {slice.share.toFixed(1)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p className="usage-empty-message">{t("No material usage has been recorded yet.")}</p>}
                  </div>
                </article>

                <article className="panel inventory-card">
                  <div className="card-heading"><div><span>{t("Inventory overview")}</span><small>{t("Main store")}</small></div><button onClick={() => setActive("Inventory")}>{t("View all")} <ArrowUpRight size={13} /></button></div>
                  <div className="mini-list">
                    {items.slice(0, 4).map((item) => (
                      <div className="mini-row" key={item.code}>
                        <div className="item-icon"><Package size={16} /></div>
                        <div className="item-name"><strong>{item.name}</strong><span>{item.code}</span></div>
                        <div className="item-stock"><strong>{item.quantity}</strong><span>{item.unit}</span></div>
                        <span className={`stock-status ${item.quantity <= item.minimum ? "low" : "healthy"}`}>{item.quantity <= item.minimum ? t("Low") : t("Healthy")}</span>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel requests-card">
                  <div className="card-heading"><div><span>{t("Materials in stock")}</span><small>{t("Available inventory")}</small></div><button onClick={() => setActive("Materials in Stock")}>{t("View all")} <ArrowUpRight size={13} /></button></div>
                  <div className="request-list">
                    {items.slice(0, 4).map((item) => (
                      <div className="request-row" key={item.code}>
                        <div className="request-icon"><Package size={16} /></div>
                        <div><strong>{item.name}</strong><span>{item.code} · {item.category}</span></div>
                        <div className="request-qty"><strong>{item.quantity}</strong><span>{item.unit}</span></div>
                        <span className={`status ${item.quantity <= item.minimum ? "pending" : "issued"}`}>{item.quantity <= item.minimum ? t("Low") : t("In stock")}</span>
                      </div>
                    ))}
                    {items.length === 0 && <p className="empty-message">{t("No inventory items have been added.")}</p>}
                  </div>
                </article>

                <article className="panel attention-card">
                  <div className="card-heading"><span>{t("Attention needed")}</span><MoreHorizontal size={17} /></div>
                  <button className="attention-row" onClick={() => setActive("Inventory")}><div className="hero-icon red-bg"><CircleAlert size={17} /></div><div><strong>{t("Low stock warning")}</strong><span>{items.filter((item) => item.quantity <= item.minimum).length} {t("items below minimum level")}</span></div><ArrowUpRight size={14} /></button>
                  <button className="attention-row" onClick={() => setActive("Materials in Stock")}><div className="hero-icon blue"><Clock3 size={17} /></div><div><strong>{t("Pending approvals")}</strong><span>{requests.filter((request) => request.status === "Pending").length} {t("requests need review")}</span></div><ArrowUpRight size={14} /></button>
                </article>
              </section>
            </>
          ) : active === "Room Progress" ? (
            <section className="module-page room-progress-page">
              <div className="page-heading">
                <div><p className="eyebrow">{t("SPRING PLUS MANAGEMENT")}</p><h1>{t("Room Progress")}</h1></div>
                <div className="heading-actions">
                  <button className="secondary-button" onClick={exportPdf}><Download size={15} /> {t("Export PDF")}</button>
                  <span className="record-count">{finishedFloorCount} / {progressFloors.length} {t("Finished floors")}</span>
                </div>
              </div>
              <div className="room-progress-summary">
                <article className="panel"><span>{t("Completed rooms")}</span><strong>{completedRoomCount}<small> / {projectRooms.length}</small></strong></article>
                <article className="panel"><span>{t("Finished floors")}</span><strong>{finishedFloorCount}<small> / {progressFloors.length}</small></strong></article>
                <article className="panel"><span>{t("Project progress")}</span><strong>{dashboard?.project?.progress ?? 0}<small>%</small></strong></article>
              </div>
              {roomProgressError && <p className="action-error" role="alert">{t(roomProgressError)}</p>}
              {progressFloors.length === 0 ? (
                <div className="panel empty-state"><strong>{t("No rooms are registered for this project.")}</strong></div>
              ) : (
                <div className="room-progress-layout">
                  <article className="panel floor-progress-card">
                    <div className="card-heading"><div><span>{t("Floors")}</span><small>{t("Select a floor to track its rooms")}</small></div></div>
                    <div className="floor-progress-list">
                      {progressFloors.map((floor) => {
                        const status = floor.isFinished ? "Finished" : floor.completed > 0 ? "In progress" : "Not started";
                        const percentage = floor.rooms.length > 0 ? Math.round((floor.completed / floor.rooms.length) * 100) : 0;
                        return (
                          <button
                            key={floor.name}
                            type="button"
                            className={`floor-progress-row ${selectedFloor?.name === floor.name ? "selected" : ""} ${floor.isFinished ? "finished" : ""}`}
                            aria-pressed={selectedFloor?.name === floor.name}
                            onClick={() => setSelectedProgressFloor(floor.name)}
                          >
                            <span className="floor-progress-heading"><strong>{floor.name}</strong><span>{t(status)}</span></span>
                            <span className="floor-progress-track"><span style={{ width: `${percentage}%` }} /></span>
                            <span className="floor-progress-count">{floor.completed} / {floor.rooms.length} {t("rooms")}</span>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                  {selectedFloor && (
                    <article className="panel room-tracker-card">
                      <div className="card-heading">
                        <div><span>{selectedFloor.name}</span><small>{selectedFloor.completed} / {selectedFloor.rooms.length} {t("rooms")}</small></div>
                        <span className={`floor-status-pill ${selectedFloor.isFinished ? "finished" : ""}`}>
                          {t(selectedFloor.isFinished ? "Finished" : selectedFloor.completed > 0 ? "In progress" : "Not started")}
                        </span>
                      </div>
                      <div className="room-tracker-grid">
                        {selectedFloor.rooms.map((room) => {
                          const isComplete = room.status === "completed";
                          return (
                            <div key={room.id} className={`room-tracker-button ${isComplete ? "completed" : ""}`}>
                              <button
                                type="button"
                                className="room-tracker-status"
                                aria-label={`${t(isComplete ? "Mark room unfinished" : "Mark room complete")} ${room.code}`}
                                aria-pressed={isComplete}
                                disabled={updatingRoomId !== null}
                                onClick={() => void updateRoomStatus(room)}
                              >
                                <span className="room-tracker-check">{isComplete && <Check size={14} />}</span>
                                <strong>{room.code}</strong>
                                <small>{t(isComplete ? "Finished" : "Needs work")}</small>
                              </button>
                              <button type="button" className="room-work-open" onClick={() => { setSelectedWorkRoomId(room.id); void loadRoomWorkItems(room.id); }}>Work & payments</button>
                            </div>
                          );
                        })}
                      </div>
                      {selectedWorkRoomId && (
                        <div className="room-work-panel">
                          <div className="card-heading">
                            <div><span>Room work verification</span><small>{projectRooms.find((room) => room.id === selectedWorkRoomId)?.code ?? ""}</small></div>
                            {loadingRoomWork && <span className="record-count">Saving/loading...</span>}
                          </div>
                          {["A", "B", "C", "D", "E", "F", "G", "H"].map((section) => {
                            const sectionItems = roomWorkItems.filter((item) => item.section === section);
                            if (sectionItems.length === 0) return null;
                            return (
                              <section className="room-work-section" key={section}>
                                <h3>Section {section}</h3>
                                {sectionItems.map((work) => (
                                  <div className="room-work-row" key={work.id}>
                                    <div className="room-work-name">
                                      <strong>{work.workName}</strong>
                                      <span className={`verification-status ${work.workDone ? "done" : ""} ${work.inspectorStatus === "signed" && work.founderStatus === "verified" ? "verified" : ""}`}>
                                        {work.inspectorStatus === "signed" && work.founderStatus === "verified"
                                          ? "Verified"
                                          : work.inspectorStatus === "signed"
                                            ? "Inspector signed"
                                            : work.workDone
                                              ? "Work done - needs verification"
                                              : "Needs verification"}
                                      </span>
                                    </div>
                                    <div className="form-grid">
                                      <label>Before ETB<input type="number" min="0" value={work.beforeAmount} onChange={(event) => setRoomWorkItems((current) => current.map((item) => item.id === work.id ? { ...item, beforeAmount: Number(event.target.value) } : item))} /></label>
                                      <label>After ETB<input type="number" min="0" value={work.afterAmount} onChange={(event) => setRoomWorkItems((current) => current.map((item) => item.id === work.id ? { ...item, afterAmount: Number(event.target.value) } : item))} /></label>
                                    </div>
                                    <div className="work-markers">
                                      <label><input type="checkbox" checked={work.workDone} onChange={(event) => void updateRoomWork(work, { workDone: event.target.checked })} /> Work is done</label>
                                      <label><input type="checkbox" checked={work.beforePaid} onChange={(event) => void updateRoomWork(work, { beforePaid: event.target.checked })} /> Before paid</label>
                                      <label><input type="checkbox" checked={work.afterPaid} onChange={(event) => void updateRoomWork(work, { afterPaid: event.target.checked })} /> After paid</label>
                                      <label>
                                        <input
                                          type="checkbox"
                                          checked={work.inspectorStatus === "signed"}
                                          disabled={!["Inspector", "Storekeeper & Inspector", "Admin"].includes(role)}
                                          onChange={(event) => void updateRoomWork(work, { inspectorStatus: event.target.checked ? "signed" : "pending", inspectorName: accountName })}
                                        />
                                        Inspector sign{work.inspectorName ? ` - ${work.inspectorName}` : ""}
                                      </label>
                                      <label>
                                        <input
                                          type="checkbox"
                                          checked={work.founderStatus === "verified"}
                                          disabled={role !== "Founder"}
                                          onChange={(event) => void updateRoomWork(work, { founderStatus: event.target.checked ? "verified" : "pending", founderName: accountName })}
                                        />
                                        Founder verify{work.founderName ? ` - ${work.founderName}` : ""}
                                      </label>
                                    </div>
                                    <button type="button" className="secondary-button" onClick={() => void updateRoomWork(work, { beforeAmount: work.beforeAmount, afterAmount: work.afterAmount })}>Save work & payment</button>
                                  </div>
                                ))}
                              </section>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  )}
                </div>
              )}
            </section>
          ) : (
            <section className="module-page">
              <div className="page-heading">
                <div><p className="eyebrow">{t("SPRING PLUS MANAGEMENT")}</p><h1>{t(active)}</h1></div>
                <div className="heading-actions">
                  <button className="secondary-button" onClick={exportPdf}><Download size={15} /> {t("Export PDF")}</button>
                  <button className="primary-button" onClick={() => { setEditingProjectId(null); setEditingItemId(null); setModalOpen(true); }}><Plus size={16} /> {t("Add")} {t(active === "Work & Labour" ? "labour" : "record")}</button>
                </div>
              </div>
              <article className="panel management-table">
                {displayedActionError && <p className="action-error" role="alert">{t(displayedActionError)}</p>}
                <div className="card-heading table-heading">
                  <div><span>{t(active)} {t("records")}</span><small>{t("Manage, review and export data")}</small></div>
                  <span className="record-count">{moduleIsLoading ? t("Loading...") : `${displayedRows.length} ${t("records")}`}</span>
                </div>
                <div className="table-wrap">
                  {moduleIsLoading ? (
                    <div className="empty-state" role="status"><strong>{t("Loading records...")}</strong><span>{t("Please wait while the latest data is retrieved.")}</span></div>
                  ) : displayedRows.length > 0 ? (
                    <table>
                      <thead><tr>
                        {Object.keys(displayedRows[0]).filter((key) => !["id", "createdAt", "password", "recorderId", "requesterId", "projectId"].includes(key)).slice(0, 7).map((key) => <th key={key}>{t(key === "houses" ? "Rooms" : key.replace(/([A-Z])/g, " $1"))}</th>)}
                        {active !== "House Materials" && <th>{t("Actions")}</th>}
                      </tr></thead>
                      <tbody>
                        {displayedRows.map((row) => (
                          <tr key={String(row.id)}>
                            {Object.entries(row).filter(([key]) => !["id", "createdAt", "password", "recorderId", "requesterId", "projectId"].includes(key)).slice(0, 7).map(([key, value]) => (
                              <td key={key}>
                                {Array.isArray(value) ? `${value.length} ${t("Rooms")}` : value && typeof value === "object" ? String((value as { name?: unknown }).name ?? "-") : t(String(value ?? "-"))}
                              </td>
                            ))}
                            {active !== "House Materials" && (
                              <td>
                                {active === "Projects" && (
                                  <button className="edit-button" type="button" aria-label="Edit project" title="Edit project" onClick={() => editProject(row)}>Edit</button>
                                )}
                                {(active === "Inventory" || active === "Materials in Stock") && (
                                  <button className="edit-button" type="button" aria-label="Edit material stock" title="Edit material stock" onClick={() => editItem(row)}>Edit</button>
                                )}
                                <button className="delete-button" aria-label={t("Delete")} title={t("Delete")} onClick={() => deleteRow(row)}><Trash2 size={15} /></button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : <div className="empty-state"><strong>{t("No records yet")}</strong><span>{t("Add your first record to get started.")}</span></div>}
                </div>
              </article>
            </section>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={() => { setModalOpen(false); setEditingProjectId(null); setEditingItemId(null); }}>
          <form className="modal" onSubmit={submitRequest} onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-heading"><div><p className="eyebrow">{editingProjectId ? "EDIT PROJECT" : editingItemId ? "EDIT MATERIAL STOCK" : t("NEW RECORD")}</p><h2>{t(active)}</h2></div><button type="button" className="icon-plain" aria-label={t("Close")} onClick={() => { setModalOpen(false); setEditingProjectId(null); setEditingItemId(null); }}><X size={19} /></button></div>
            {active === "Projects" && <>
              <label>{t("Project name")}<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <div className="form-grid"><label>{t("Client")}<input value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} /></label><label>{t("Work type")}<input value={form.workType} onChange={(e) => setForm({ ...form, workType: e.target.value })} /></label></div>
              <label>{t("Floor")}<input value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} /></label>
              {!editingProjectId && (
                <div className="form-grid">
                  <label>Number of floors<input required type="number" min="1" max="100" value={form.floorCount} onChange={(e) => setForm({ ...form, floorCount: e.target.value })} /></label>
                  <label>Rooms per floor<input required type="number" min="1" max="500" value={form.roomsPerFloor} onChange={(e) => setForm({ ...form, roomsPerFloor: e.target.value })} /></label>
                </div>
              )}
            </>}
            {(active === "Inventory" || active === "Materials in Stock") && <>
              <div className="form-grid"><label>{t("Item code")}<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label><label>{t("Item name")}<input required value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} /></label></div>
              <div className="form-grid"><label>{t("Category")}<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label><label>{t("Unit")}<input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></label></div>
              <label>{t("Opening quantity")}<input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
            </>}
            {active === "House Materials" && <>
              {moduleIsLoading && <p className="allowance-summary" role="status">Loading previous room issues...</p>}
              <label>Room
                <select required value={houseIssueForm.houseId} onChange={(event) => setHouseIssueForm({ ...houseIssueForm, houseId: event.target.value })}>
                  <option value="">Select a room</option>
                  {houseRooms.map((house) => <option key={house.id} value={house.id}>{house.projectName} · {house.floor} · {house.code}</option>)}
                </select>
              </label>
              <div className="form-grid">
                <label>Material
                  <select required value={houseIssueForm.itemId} onChange={(event) => setHouseIssueForm({ ...houseIssueForm, itemId: event.target.value })}>
                    <option value="">Select material</option>
                    {houseMaterialItems.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.quantity} {item.unit} available)</option>)}
                  </select>
                </label>
                <label>Quantity to issue
                  <input required type="number" min="1" step="1" value={houseIssueForm.quantity} onChange={(event) => setHouseIssueForm({ ...houseIssueForm, quantity: event.target.value })} />
                </label>
              </div>
              <label>Person taking the material
                <input required value={houseIssueForm.issuedBy} onChange={(event) => setHouseIssueForm({ ...houseIssueForm, issuedBy: event.target.value })} />
              </label>
              {selectedHouse && selectedHouseItem && <p className="allowance-summary">
                Per-room allowance: {roomAllowance} {selectedHouseItem.unit}; already issued: {previouslyIssued} {selectedHouseItem.unit}.
              </p>}
              {issueExceedsAllowance && <p className="action-error" role="alert">
                This issue exceeds the room allowance by {projectedUsage - roomAllowance} {selectedHouseItem?.unit}. A reason is required.
              </p>}
              <label>Reason {issueExceedsAllowance ? "(required for excess)" : "(optional)"}
                <textarea required={issueExceedsAllowance} value={houseIssueForm.reason} onChange={(event) => setHouseIssueForm({ ...houseIssueForm, reason: event.target.value })} />
              </label>
            </>}
            {active === "Work & Labour" && <>
              <label>{t("Project")}<input required value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} /></label>
              <div className="form-grid"><label>{t("Date")}<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label>{t("Location")}<input required value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} /></label></div>
              <label>{t("Labour name")}<input required value={form.labourName} onChange={(e) => setForm({ ...form, labourName: e.target.value })} /></label>
              <label>{t("Work activity")}<input required value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} /></label>
              <div className="form-grid"><label>{t("Category")}<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label><label>{t("Workers")}<input required type="number" min="1" value={form.workers} onChange={(e) => setForm({ ...form, workers: e.target.value })} /></label></div>
              <label>{t("Daily rate (ETB)")}<input type="number" min="0" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} /></label>
            </>}
            {active === "Expenses" && <>
              <label>{t("Category")}<input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
              <label>{t("Description")}<textarea value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></label>
              <label>{t("Amount (ETB)")}<input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
            </>}
            {active === "Income" && <>
              <label>{t("Payer")}<input required value={form.payer} onChange={(e) => setForm({ ...form, payer: e.target.value })} /></label>
              <div className="form-grid"><label>{t("Income type")}<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label><label>{t("Amount (ETB)")}<input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label></div>
            </>}
            {active === "Dashboard" && <label>{t("Record")}<input /></label>}
            {actionError && <p className="action-error" role="alert">{t(actionError)}</p>}
            <button className="primary-button modal-submit" type="submit" disabled={isSaving || (active === "House Materials" && moduleIsLoading)}>{isSaving ? t("Loading...") : t("Save record")}</button>
          </form>
        </div>
      )}
    </div>
  );
}

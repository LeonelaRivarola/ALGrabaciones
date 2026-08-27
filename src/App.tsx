import { useState, useMemo } from "react";
import logoCircular from "@/imports/ChatGPT_Image_14_jul_2026__09_24_42-removebg-preview__1_.png";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  imageUrl: string;
  supplier: string;
  supplierCode: string;
  purchaseDate: string;
  location: string;
  notes: string;
}

type TipoTx = "ingreso" | "gasto";
type CategoriaTx =
  | "venta"
  | "transferencia_recibida"
  | "compra_stock"
  | "cuota"
  | "servicio"
  | "retiro"
  | "otro_gasto"
  | "otro_ingreso";

interface Cuota {
  numero: number;
  monto: number;
  pagada: boolean;
  fechaPago?: string;
}

interface Transaccion {
  id: number;
  fecha: string;
  tipo: TipoTx;
  categoria: CategoriaTx;
  descripcion: string;
  monto: number;
  esCuotas: boolean;
  cuotas?: Cuota[];
  cuotasTotal?: number;
  montoPorCuota?: number;
  notas: string;
}

const CAT_LABEL: Record<CategoriaTx, string> = {
  venta: "Venta",
  transferencia_recibida: "Transferencia recibida",
  compra_stock: "Compra de stock",
  cuota: "Pago en cuotas",
  servicio: "Servicio / Suscripción",
  retiro: "Retiro de socios",
  otro_gasto: "Otro gasto",
  otro_ingreso: "Otro ingreso",
};

const CATS_INGRESO: CategoriaTx[] = ["venta", "transferencia_recibida", "otro_ingreso"];
const CATS_GASTO: CategoriaTx[] = ["compra_stock", "cuota", "servicio", "retiro", "otro_gasto"];

const hoy = new Date().toISOString().slice(0, 10);
const mes = (offset: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + offset);
  return d.toISOString().slice(0, 10);
};

const INITIAL_TX: Transaccion[] = [
  {
    id: 1, fecha: mes(-2), tipo: "ingreso", categoria: "transferencia_recibida",
    descripcion: "Transferencia socio Marcos", monto: 150000,
    esCuotas: false, notas: "Aporte inicial",
  },
  {
    id: 2, fecha: mes(-2), tipo: "gasto", categoria: "cuota",
    descripcion: "Compra grabadora láser CO2", monto: 480000,
    esCuotas: true, cuotasTotal: 6, montoPorCuota: 80000,
    cuotas: [
      { numero: 1, monto: 80000, pagada: true, fechaPago: mes(-2) },
      { numero: 2, monto: 80000, pagada: true, fechaPago: mes(-1) },
      { numero: 3, monto: 80000, pagada: true, fechaPago: hoy },
      { numero: 4, monto: 80000, pagada: false },
      { numero: 5, monto: 80000, pagada: false },
      { numero: 6, monto: 80000, pagada: false },
    ],
    notas: "Cuotas sin interés",
  },
  {
    id: 3, fecha: mes(-1), tipo: "ingreso", categoria: "venta",
    descripcion: "Venta placas grabadas — pedido #001", monto: 45000,
    esCuotas: false, notas: "",
  },
  {
    id: 4, fecha: mes(-1), tipo: "gasto", categoria: "compra_stock",
    descripcion: "Materiales MDF y acrílico", monto: 38000,
    esCuotas: false, notas: "Proveedor: Maderas del Sur",
  },
  {
    id: 5, fecha: mes(-1), tipo: "ingreso", categoria: "transferencia_recibida",
    descripcion: "Transferencia socia Laura", monto: 80000,
    esCuotas: false, notas: "",
  },
  {
    id: 6, fecha: hoy, tipo: "ingreso", categoria: "venta",
    descripcion: "Venta llaveros personalizados x50", monto: 62500,
    esCuotas: false, notas: "Cliente: Empresa Vidal S.A.",
  },
  {
    id: 7, fecha: hoy, tipo: "gasto", categoria: "servicio",
    descripcion: "Internet + hosting web", monto: 12000,
    esCuotas: false, notas: "",
  },
];

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: "Monitor LG 27\" 4K", sku: "MON-LG27-4K", category: "Monitores", price: 485000, cost: 310000, stock: 12, minStock: 5, imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a573d81b3b?w=400&h=300&fit=crop&auto=format", supplier: "TechDist S.A.", supplierCode: "TD-MON-001", purchaseDate: "2025-11-15", location: "Estante A3", notes: "Incluye base ajustable y cable HDMI" },
  { id: 2, name: "Teclado Mecánico Keychron K8", sku: "TEC-KEY-K8", category: "Periféricos", price: 89000, cost: 54000, stock: 28, minStock: 10, imageUrl: "https://images.unsplash.com/photo-1601445638532-988c3d90dcba?w=400&h=300&fit=crop&auto=format", supplier: "GlobalParts Ltd.", supplierCode: "GP-KBD-443", purchaseDate: "2025-12-02", location: "Estante B1", notes: "Switches Red, sin retroiluminación" },
  { id: 3, name: "SSD Samsung 1TB NVMe", sku: "SSD-SAM-1T", category: "Almacenamiento", price: 112000, cost: 72000, stock: 3, minStock: 8, imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop&auto=format", supplier: "TechDist S.A.", supplierCode: "TD-SSD-778", purchaseDate: "2026-01-10", location: "Caja S2", notes: "970 EVO Plus, 3500MB/s" },
  { id: 4, name: "Auriculares Sony WH-1000XM5", sku: "AUR-SON-XM5", category: "Audio", price: 245000, cost: 158000, stock: 7, minStock: 5, imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=300&fit=crop&auto=format", supplier: "ElectroPro CR", supplierCode: "EP-AUD-091", purchaseDate: "2026-02-20", location: "Vitrina 2", notes: "ANC, Bluetooth 5.2" },
  { id: 5, name: "Mouse Logitech MX Master 3S", sku: "MOU-LOG-MX3", category: "Periféricos", price: 76000, cost: 46000, stock: 19, minStock: 8, imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop&auto=format", supplier: "GlobalParts Ltd.", supplierCode: "GP-MOU-210", purchaseDate: "2026-01-25", location: "Estante B2", notes: "8000 DPI, recarga USB-C" },
  { id: 6, name: "Laptop Dell XPS 15", sku: "LAP-DEL-XPS", category: "Laptops", price: 1850000, cost: 1230000, stock: 4, minStock: 3, imageUrl: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=300&fit=crop&auto=format", supplier: "ImportMax MX", supplierCode: "IM-LAP-556", purchaseDate: "2026-03-05", location: "Vitrina 1", notes: "i7-13700H, 32GB RAM, RTX 4060" },
  { id: 7, name: "Webcam Logitech C920", sku: "CAM-LOG-C92", category: "Periféricos", price: 58000, cost: 35000, stock: 0, minStock: 5, imageUrl: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop&auto=format", supplier: "GlobalParts Ltd.", supplierCode: "GP-CAM-072", purchaseDate: "2025-10-18", location: "Estante C1", notes: "Full HD 1080p, micrófono estéreo" },
  { id: 8, name: "Hub USB-C 8 en 1", sku: "HUB-USC-8P1", category: "Accesorios", price: 32000, cost: 18000, stock: 45, minStock: 15, imageUrl: "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=300&fit=crop&auto=format", supplier: "TechDist S.A.", supplierCode: "TD-HUB-334", purchaseDate: "2026-02-01", location: "Caja H1", notes: "4K HDMI, 100W PD, lector SD" },
];

const CATEGORIES = ["Todos", "Laptops", "Monitores", "Periféricos", "Audio", "Almacenamiento", "Accesorios"];

const SUPPLIERS = ["TechDist S.A.", "GlobalParts Ltd.", "ElectroPro CR", "ImportMax MX"];

function formatPrice(n: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
}
function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function StockBadge({ stock, min }: { stock: number; min: number }) {
  if (stock === 0) return <span style={{ background: "#3f0f0f", color: "#fca5a5", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }} className="px-2 py-0.5 rounded font-medium tracking-wider">SIN STOCK</span>;
  if (stock <= min) return <span style={{ background: "#3d2200", color: "#fcd34d", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }} className="px-2 py-0.5 rounded font-medium tracking-wider">BAJO</span>;
  return <span style={{ background: "#052e1c", color: "#6ee7b7", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }} className="px-2 py-0.5 rounded font-medium tracking-wider">OK</span>;
}

function Margin({ price, cost }: { price: number; cost: number }) {
  const m = ((price - cost) / price * 100).toFixed(1);
  return <span style={{ color: "#22d3ee", fontFamily: "JetBrains Mono, monospace" }} className="text-xs font-semibold">{m}%</span>;
}

const EMPTY: Product = { id: 0, name: "", sku: "", category: "Periféricos", price: 0, cost: 0, stock: 0, minStock: 5, imageUrl: "", supplier: "TechDist S.A.", supplierCode: "", purchaseDate: new Date().toISOString().slice(0, 10), location: "", notes: "" };

type View = "dashboard" | "productos" | "finanzas";

// Icons
const IconGrid = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
  </svg>
);
const IconBox = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
    <polyline points="3.27,6.96 12,12.01 20.73,6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const IconUsers = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);
const IconSearch = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconPlus = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconEdit = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconTrash = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <polyline points="3,6 5,6 21,6" /><path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);
const IconX = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconList = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
const IconAlertTriangle = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [transacciones, setTransacciones] = useState<Transaccion[]>(INITIAL_TX);
  const [view, setView] = useState<View>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [txModal, setTxModal] = useState(false);
  const [txForm, setTxForm] = useState<Partial<Transaccion>>({
    fecha: hoy, tipo: "gasto", categoria: "compra_stock",
    descripcion: "", monto: 0, esCuotas: false, cuotasTotal: 3, montoPorCuota: 0, notas: "",
  });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [stockFilter, setStockFilter] = useState<"todos" | "bajo" | "sin">("todos");
  const [modal, setModal] = useState<{ open: boolean; product: Product | null }>({ open: false, product: null });
  const [form, setForm] = useState<Product>(EMPTY);
  const [viewMode, setViewMode] = useState<"tabla" | "grilla">("tabla");
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.supplier.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "Todos" || p.category === category;
    const matchStock = stockFilter === "todos" ? true : stockFilter === "sin" ? p.stock === 0 : p.stock > 0 && p.stock <= p.minStock;
    return matchSearch && matchCat && matchStock;
  }), [products, search, category, stockFilter]);

  const stats = useMemo(() => ({
    total: products.length,
    sinStock: products.filter(p => p.stock === 0).length,
    bajo: products.filter(p => p.stock > 0 && p.stock <= p.minStock).length,
    valorInventario: products.reduce((a, p) => a + p.cost * p.stock, 0),
    valorVenta: products.reduce((a, p) => a + p.price * p.stock, 0),
    margenTotal: (() => {
      const venta = products.reduce((a, p) => a + p.price * p.stock, 0);
      const costo = products.reduce((a, p) => a + p.cost * p.stock, 0);
      return venta > 0 ? ((venta - costo) / venta * 100).toFixed(1) : "0";
    })(),
  }), [products]);

  const finStats = useMemo(() => {
    const totalIngresado = transacciones
      .filter(t => t.tipo === "ingreso")
      .reduce((a, t) => a + t.monto, 0);

    const totalGastado = transacciones
      .filter(t => t.tipo === "gasto")
      .reduce((a, t) => {
        if (t.esCuotas && t.cuotas) return a + t.cuotas.filter(c => c.pagada).reduce((s, c) => s + c.monto, 0);
        return a + t.monto;
      }, 0);

    const deudaPendiente = transacciones
      .filter(t => t.esCuotas && t.cuotas)
      .reduce((a, t) => a + (t.cuotas?.filter(c => !c.pagada).reduce((s, c) => s + c.monto, 0) ?? 0), 0);

    return {
      totalIngresado,
      totalGastado,
      balance: totalIngresado - totalGastado,
      deudaPendiente,
      gananciaVentas: transacciones.filter(t => t.categoria === "venta").reduce((a, t) => a + t.monto, 0),
    };
  }, [transacciones]);

  // Chart data
  const chartData = useMemo(() => {
    // Last 6 months area chart
    const months: { mes: string; ingresos: number; gastos: number; balance: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString("es-AR", { month: "short" });
      const ingresos = transacciones
        .filter(t => t.fecha.startsWith(key) && t.tipo === "ingreso")
        .reduce((a, t) => a + t.monto, 0);
      const gastos = transacciones
        .filter(t => t.fecha.startsWith(key) && t.tipo === "gasto")
        .reduce((a, t) => {
          if (t.esCuotas && t.cuotas) return a + t.cuotas.filter(c => c.pagada && c.fechaPago?.startsWith(key)).reduce((s, c) => s + c.monto, 0);
          return a + t.monto;
        }, 0);
      months.push({ mes: label, ingresos, gastos, balance: ingresos - gastos });
    }
    return months;
  }, [transacciones]);

  const categoryPie = useMemo(() => {
    const map: Record<string, number> = {};
    transacciones.filter(t => t.tipo === "gasto").forEach(t => {
      const label = t.categoria === "cuota" ? "Cuotas" : t.categoria === "compra_stock" ? "Stock" : t.categoria === "servicio" ? "Servicios" : t.categoria === "retiro" ? "Retiros" : "Otros";
      const monto = t.esCuotas && t.cuotas ? t.cuotas.filter(c => c.pagada).reduce((a, c) => a + c.monto, 0) : t.monto;
      map[label] = (map[label] ?? 0) + monto;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transacciones]);

  const stockCat = useMemo(() =>
    CATEGORIES.filter(c => c !== "Todos").map(cat => ({
      cat,
      items: products.filter(p => p.category === cat).length,
      valor: products.filter(p => p.category === cat).reduce((a, p) => a + p.price * p.stock, 0),
    })).filter(d => d.items > 0),
  [products]);

  const PIE_COLORS = ["#22d3ee", "#a78bfa", "#34d399", "#fcd34d", "#f87171", "#fb923c"];

  function saveTx() {
    if (!txForm.descripcion || !txForm.monto) return;
    const cuotas: Cuota[] | undefined = txForm.esCuotas && txForm.cuotasTotal
      ? Array.from({ length: txForm.cuotasTotal }, (_, i) => ({
          numero: i + 1, monto: txForm.montoPorCuota ?? Math.round((txForm.monto ?? 0) / txForm.cuotasTotal!),
          pagada: false,
        }))
      : undefined;
    const nueva: Transaccion = {
      id: Date.now(),
      fecha: txForm.fecha ?? hoy,
      tipo: txForm.tipo as TipoTx,
      categoria: txForm.categoria as CategoriaTx,
      descripcion: txForm.descripcion ?? "",
      monto: txForm.monto ?? 0,
      esCuotas: txForm.esCuotas ?? false,
      cuotas,
      cuotasTotal: txForm.cuotasTotal,
      montoPorCuota: txForm.montoPorCuota,
      notas: txForm.notas ?? "",
    };
    setTransacciones(ts => [nueva, ...ts]);
    setTxModal(false);
    setTxForm({ fecha: hoy, tipo: "gasto", categoria: "compra_stock", descripcion: "", monto: 0, esCuotas: false, cuotasTotal: 3, montoPorCuota: 0, notas: "" });
  }

  function pagarCuota(txId: number, cuotaNum: number) {
    setTransacciones(ts => ts.map(t => {
      if (t.id !== txId || !t.cuotas) return t;
      return {
        ...t,
        cuotas: t.cuotas.map(c => c.numero === cuotaNum ? { ...c, pagada: true, fechaPago: hoy } : c),
      };
    }));
  }

  function deleteTx(id: number) { setTransacciones(ts => ts.filter(t => t.id !== id)); }

  function openNew() { setForm({ ...EMPTY, id: Date.now() }); setModal({ open: true, product: null }); }
  function openEdit(p: Product) { setForm({ ...p }); setModal({ open: true, product: p }); }
  function saveProduct() {
    if (!form.name || !form.sku) return;
    if (modal.product) setProducts(ps => ps.map(p => p.id === form.id ? form : p));
    else setProducts(ps => [...ps, form]);
    setModal({ open: false, product: null });
  }
  function deleteProduct(id: number) { setProducts(ps => ps.filter(p => p.id !== id)); if (detailProduct?.id === id) setDetailProduct(null); }

  const inp = "w-full bg-[#0d1117] border border-[#1e2a38] rounded-md px-3 py-2 text-sm text-[#e2e8f0] placeholder-[#475569] focus:outline-none focus:border-[#22d3ee] transition-colors";
  const lbl = "block text-[11px] font-semibold text-[#64748b] uppercase tracking-wider mb-1.5";

  const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <IconGrid /> },
    { id: "productos", label: "Productos", icon: <IconBox /> },
    { id: "finanzas", label: "Finanzas", icon: <IconUsers /> },
  ];

  return (
    <div className="flex h-full overflow-hidden" style={{ background: "#0a0e16", fontFamily: "Inter, system-ui, sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside
        className="flex flex-col shrink-0 border-r transition-all duration-300 overflow-hidden"
        style={{ background: "#070b10", borderColor: "#0f1623", width: sidebarOpen ? 220 : 56 }}>

        {/* Logo + toggle */}
        <div className={`flex items-center border-b ${sidebarOpen ? "flex-col gap-3 px-5 py-5" : "flex-col gap-2 px-2 py-4"}`} style={{ borderColor: "#0f1623" }}>
          <img src={logoCircular} alt="A&L" className="object-contain transition-all duration-300" style={{ width: sidebarOpen ? 52 : 32, height: sidebarOpen ? 52 : 32 }} />
          {sidebarOpen && (
            <div className="text-center">
              <p className="text-xs font-bold tracking-widest" style={{ color: "#e2e8f0" }}>A &amp; L</p>
              <p className="text-[10px] tracking-widest font-medium" style={{ color: "#22d3ee" }}>GRABADOS LÁSER</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="mt-1 p-1.5 rounded-lg transition-colors hover:bg-[#0f1623]"
            style={{ color: "#475569" }}
            title={sidebarOpen ? "Colapsar" : "Expandir"}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {sidebarOpen
                ? <><polyline points="15,18 9,12 15,6" /></>
                : <><polyline points="9,18 15,12 9,6" /></>}
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 px-2 py-3 flex-1">
          {navItems.map(item => {
            const active = view === item.id;
            return (
              <button key={item.id} onClick={() => setView(item.id)}
                className="flex items-center rounded-lg font-medium text-left transition-all w-full"
                style={{
                  gap: sidebarOpen ? 10 : 0,
                  padding: sidebarOpen ? "8px 10px" : "8px 0",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  background: active ? "rgba(34,211,238,0.1)" : "transparent",
                  color: active ? "#22d3ee" : "#94a3b8",
                  borderLeft: sidebarOpen && active ? "2px solid #22d3ee" : "2px solid transparent",
                  fontSize: 13,
                }}>
                <span style={{ opacity: active ? 1 : 0.65, flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Alerts */}
        {(stats.sinStock > 0 || stats.bajo > 0) && (
          <div className="mx-2 mb-3 p-2.5 rounded-lg" style={{ background: "#1a0e06", border: "1px solid #3d2200" }}>
            {sidebarOpen ? (
              <>
                <div className="flex items-center gap-1.5 mb-1.5" style={{ color: "#fcd34d" }}>
                  <IconAlertTriangle size={11} />
                  <span className="text-[10px] font-semibold tracking-wider">ALERTAS</span>
                </div>
                {stats.sinStock > 0 && <p className="text-[11px]" style={{ color: "#fca5a5" }}>{stats.sinStock} sin stock</p>}
                {stats.bajo > 0 && <p className="text-[11px]" style={{ color: "#fcd34d" }}>{stats.bajo} stock bajo</p>}
              </>
            ) : (
              <div className="flex justify-center" style={{ color: "#fcd34d" }}><IconAlertTriangle size={14} /></div>
            )}
          </div>
        )}

        {sidebarOpen && (
          <div className="px-4 pb-3 border-t pt-2.5" style={{ borderColor: "#0f1623" }}>
            <p className="text-[10px]" style={{ color: "#334155" }}>v1.0 · {new Date().toLocaleDateString("es-AR", { month: "short", year: "numeric" })}</p>
          </div>
        )}
      </aside>

      {/* ── Main area ── */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Top header */}
        <header className="flex items-center justify-between px-6 py-3.5 border-b shrink-0" style={{ background: "#070b10", borderColor: "#0f1623" }}>
          <div>
            <h1 className="text-base font-semibold" style={{ color: "#e2e8f0" }}>
              {view === "dashboard" ? "Dashboard" : view === "productos" ? "Productos" : "Finanzas"}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "#475569" }}>
              {view === "dashboard" ? "Resumen general del negocio"
                : view === "productos" ? `${filtered.length} productos encontrados`
                : "Ingresos, gastos y balance de la cuenta compartida"}
            </p>
          </div>
          <div className="flex gap-2">
            {view === "productos" && (
              <button onClick={openNew}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #0891b2, #22d3ee)", color: "#070b10" }}>
                <IconPlus />
                Nuevo producto
              </button>
            )}
            {view === "finanzas" && (
              <button onClick={() => setTxModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #0891b2, #22d3ee)", color: "#070b10" }}>
                <IconPlus />
                Nuevo movimiento
              </button>
            )}
          </div>
        </header>

        {/* ── Dashboard ── */}
        {view === "dashboard" && (
          <div className="flex-1 overflow-auto p-6 space-y-5">

            {/* KPI row */}
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
              {[
                { label: "Balance", value: formatPrice(finStats.balance), color: finStats.balance >= 0 ? "#34d399" : "#fca5a5", bg: finStats.balance >= 0 ? "#052e1c" : "#1f0808" },
                { label: "Ingresos", value: formatPrice(finStats.totalIngresado), color: "#22d3ee", bg: "#031921" },
                { label: "Gastos pagados", value: formatPrice(finStats.totalGastado), color: "#a78bfa", bg: "#130d21" },
                { label: "Deuda pendiente", value: formatPrice(finStats.deudaPendiente), color: "#fcd34d", bg: "#1a0e06" },
                { label: "Valor inventario", value: formatPrice(stats.valorVenta), color: "#34d399", bg: "#052e1c" },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-4 border" style={{ background: s.bg, borderColor: s.color + "25" }}>
                  <p className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: "#64748b" }}>{s.label.toUpperCase()}</p>
                  <p className="text-base font-bold leading-tight" style={{ color: s.color, fontFamily: "JetBrains Mono, monospace" }}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Charts row */}
            <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 320px" }}>
              {/* Area chart — ingresos vs gastos */}
              <div className="rounded-xl border p-5" style={{ background: "#0a0e16", borderColor: "#0f1623" }}>
                <p className="text-xs font-semibold mb-4" style={{ color: "#94a3b8" }}>Ingresos vs Gastos — últimos 6 meses</p>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gIngresos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gGastos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0f1623" vertical={false} />
                    <XAxis dataKey="mes" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v === 0 ? "0" : `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{ background: "#141b24", border: "1px solid #1e2a38", borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: "#94a3b8" }}
                      formatter={(v: number, name: string) => [formatPrice(v), name === "ingresos" ? "Ingresos" : "Gastos"]}
                    />
                    <Area type="monotone" dataKey="ingresos" stroke="#22d3ee" strokeWidth={2} fill="url(#gIngresos)" dot={{ fill: "#22d3ee", r: 3 }} />
                    <Area type="monotone" dataKey="gastos" stroke="#a78bfa" strokeWidth={2} fill="url(#gGastos)" dot={{ fill: "#a78bfa", r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Pie — gastos por categoría */}
              <div className="rounded-xl border p-5" style={{ background: "#0a0e16", borderColor: "#0f1623" }}>
                <p className="text-xs font-semibold mb-3" style={{ color: "#94a3b8" }}>Gastos por categoría</p>
                {categoryPie.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={150}>
                      <PieChart>
                        <Pie data={categoryPie} cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3} dataKey="value">
                          {categoryPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#141b24", border: "1px solid #1e2a38", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => formatPrice(v)} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                      {categoryPie.map((d, i) => (
                        <div key={d.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                            <span className="text-[11px]" style={{ color: "#64748b" }}>{d.name}</span>
                          </div>
                          <span className="text-[11px] font-mono" style={{ color: "#94a3b8" }}>{formatPrice(d.value)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-32" style={{ color: "#334155" }}>
                    <p className="text-xs">Sin gastos registrados</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bar chart — stock por categoría */}
            <div className="rounded-xl border p-5" style={{ background: "#0a0e16", borderColor: "#0f1623" }}>
              <p className="text-xs font-semibold mb-4" style={{ color: "#94a3b8" }}>Valor de inventario por categoría</p>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={stockCat} margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0f1623" horizontal={true} vertical={false} />
                  <XAxis dataKey="cat" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v === 0 ? "0" : `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "#141b24", border: "1px solid #1e2a38", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [formatPrice(v), "Valor venta"]} />
                  <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                    {stockCat.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Alerts table */}
            {products.filter(p => p.stock === 0 || p.stock <= p.minStock).length > 0 && (
              <div className="rounded-xl border overflow-hidden" style={{ background: "#0a0e16", borderColor: "#0f1623" }}>
                <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "#0f1623" }}>
                  <h2 className="text-xs font-semibold" style={{ color: "#e2e8f0" }}>Productos con alertas de stock</h2>
                  <button onClick={() => { setView("productos"); setStockFilter("bajo"); }} className="text-xs font-medium hover:opacity-80" style={{ color: "#22d3ee" }}>Ver todos →</button>
                </div>
                {products.filter(p => p.stock === 0 || p.stock <= p.minStock).map(p => (
                  <div key={p.id} className="flex items-center gap-4 px-5 py-2.5 border-b last:border-0" style={{ borderColor: "#0f1623" }}>
                    <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0" style={{ background: "#141b24" }}>
                      {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />}
                    </div>
                    <p className="text-xs font-medium flex-1 truncate" style={{ color: "#cbd5e1" }}>{p.name}</p>
                    <span className="font-bold text-sm font-mono" style={{ color: p.stock === 0 ? "#fca5a5" : "#fcd34d" }}>{p.stock} u.</span>
                    <StockBadge stock={p.stock} min={p.minStock} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Productos ── */}
        {view === "productos" && (
          <div className="flex flex-1 overflow-hidden">
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center gap-3 px-5 py-3 border-b shrink-0" style={{ background: "#070b10", borderColor: "#0f1623" }}>
                <div className="relative flex-1 max-w-sm">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2"><IconSearch /></span>
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar nombre, SKU o proveedor..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg text-xs border focus:outline-none transition-colors"
                    style={{ background: "#0a0e16", borderColor: "#1e2a38", color: "#e2e8f0", }} />
                </div>

                <select value={category} onChange={e => setCategory(e.target.value)}
                  className="px-3 py-2 rounded-lg text-xs border focus:outline-none cursor-pointer transition-colors"
                  style={{ background: "#0a0e16", borderColor: "#1e2a38", color: "#94a3b8" }}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>

                <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "#1e2a38" }}>
                  {([["todos", "Todos"], ["bajo", "Bajo"], ["sin", "Sin stock"]] as const).map(([v, l]) => (
                    <button key={v} onClick={() => setStockFilter(v)}
                      className="px-3 py-2 text-xs transition-colors"
                      style={{ background: stockFilter === v ? "#1e2a38" : "transparent", color: stockFilter === v ? "#e2e8f0" : "#64748b" }}>
                      {l}
                    </button>
                  ))}
                </div>

                <div className="ml-auto flex rounded-lg overflow-hidden border" style={{ borderColor: "#1e2a38" }}>
                  <button onClick={() => setViewMode("tabla")} className="p-2 transition-colors" style={{ background: viewMode === "tabla" ? "#1e2a38" : "transparent" }} title="Tabla">
                    <IconList />
                  </button>
                  <button onClick={() => setViewMode("grilla")} className="p-2 transition-colors" style={{ background: viewMode === "grilla" ? "#1e2a38" : "transparent" }} title="Grilla">
                    <IconGrid size={14} />
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="flex-1 overflow-auto">
                {viewMode === "tabla" ? (
                  <table className="w-full border-collapse text-xs">
                    <thead style={{ background: "#070b10", position: "sticky", top: 0 }}>
                      <tr>
                        {["Producto", "Categoría", "Costo", "Precio venta", "Margen", "Stock", "Estado", ""].map(h => (
                          <th key={h} className="text-left px-4 py-3 border-b font-semibold whitespace-nowrap"
                            style={{ borderColor: "#0f1623", color: "#475569", fontSize: 10, letterSpacing: "0.08em" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(p => (
                        <tr key={p.id}
                          onClick={() => setDetailProduct(detailProduct?.id === p.id ? null : p)}
                          className="border-b cursor-pointer transition-colors"
                          style={{ borderColor: "#0f1623", background: detailProduct?.id === p.id ? "#0d1420" : "transparent" }}
                          onMouseEnter={e => { if (detailProduct?.id !== p.id) (e.currentTarget as HTMLElement).style.background = "#080c12"; }}
                          onMouseLeave={e => { if (detailProduct?.id !== p.id) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0" style={{ background: "#141b24" }}>
                                {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />}
                              </div>
                              <span className="font-medium whitespace-nowrap" style={{ color: "#e2e8f0" }}>{p.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3" style={{ color: "#94a3b8" }}>{p.category}</td>
                          <td className="px-4 py-3" style={{ color: "#64748b", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(p.cost)}</td>
                          <td className="px-4 py-3 font-semibold" style={{ color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(p.price)}</td>
                          <td className="px-4 py-3"><Margin price={p.price} cost={p.cost} /></td>
                          <td className="px-4 py-3 font-bold" style={{ color: p.stock === 0 ? "#fca5a5" : p.stock <= p.minStock ? "#fcd34d" : "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{p.stock}</td>
                          <td className="px-4 py-3"><StockBadge stock={p.stock} min={p.minStock} /></td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                              <button onClick={() => openEdit(p)} className="p-1.5 rounded-md hover:bg-[#141b24] transition-colors" style={{ color: "#64748b" }}><IconEdit /></button>
                              <button onClick={() => deleteProduct(p.id)} className="p-1.5 rounded-md hover:bg-[#1f0808] transition-colors" style={{ color: "#64748b" }}><IconTrash /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-5 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
                    {filtered.map(p => (
                      <div key={p.id} onClick={() => setDetailProduct(detailProduct?.id === p.id ? null : p)}
                        className="rounded-xl border overflow-hidden cursor-pointer transition-all hover:border-[#1e2a38]"
                        style={{ background: "#0a0e16", borderColor: detailProduct?.id === p.id ? "#22d3ee" : "#0f1623" }}>
                        <div className="h-36 overflow-hidden" style={{ background: "#141b24" }}>
                          {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="p-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-1">
                            <p className="text-xs font-semibold leading-tight" style={{ color: "#e2e8f0" }}>{p.name}</p>
                            <StockBadge stock={p.stock} min={p.minStock} />
                          </div>
                          <p style={{ color: "#475569", fontFamily: "JetBrains Mono, monospace", fontSize: 10 }}>{p.sku}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold" style={{ color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(p.price)}</span>
                            <Margin price={p.price} cost={p.cost} />
                          </div>
                          <p className="text-[11px]" style={{ color: "#64748b" }}>{p.supplier}</p>
                          <div className="flex gap-2 pt-1" onClick={e => e.stopPropagation()}>
                            <button onClick={() => openEdit(p)} className="flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors hover:border-[#22d3ee] hover:text-[#22d3ee]" style={{ borderColor: "#1e2a38", color: "#64748b" }}>Editar</button>
                            <button onClick={() => deleteProduct(p.id)} className="px-2.5 py-1.5 rounded-lg border transition-colors hover:border-[#ef4444] hover:text-[#fca5a5]" style={{ borderColor: "#1e2a38", color: "#64748b" }}><IconTrash size={11} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {filtered.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-52" style={{ color: "#334155" }}>
                    <p className="text-sm">Sin resultados</p>
                  </div>
                )}
              </div>
            </div>

            {/* Detail panel */}
            {detailProduct && (
              <div className="w-72 shrink-0 border-l overflow-y-auto" style={{ background: "#070b10", borderColor: "#0f1623" }}>
                <div className="p-5 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-widest" style={{ color: "#475569" }}>DETALLE DEL PRODUCTO</span>
                    <button onClick={() => setDetailProduct(null)} className="transition-colors hover:opacity-70" style={{ color: "#475569" }}><IconX size={14} /></button>
                  </div>

                  <div className="rounded-xl overflow-hidden" style={{ background: "#141b24", height: 170 }}>
                    {detailProduct.imageUrl
                      ? <img src={detailProduct.imageUrl} alt={detailProduct.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: "#334155" }}>Sin imagen</div>}
                  </div>

                  <div>
                    <h3 className="font-semibold text-sm" style={{ color: "#e2e8f0" }}>{detailProduct.name}</h3>
                    <p className="text-[11px] mt-0.5" style={{ color: "#475569", fontFamily: "JetBrains Mono, monospace" }}>{detailProduct.sku}</p>
                  </div>

                  {/* Info rows */}
                  <div className="space-y-2">
                    {[
                      { l: "Categoría", v: detailProduct.category },
                      { l: "Proveedor", v: detailProduct.supplier },
                      { l: "Cód. proveedor", v: detailProduct.supplierCode, mono: true },
                      { l: "Ubicación", v: detailProduct.location },
                      { l: "Fecha compra", v: formatDate(detailProduct.purchaseDate) },
                    ].filter(r => r.v).map(({ l, v, mono }) => (
                      <div key={l} className="flex items-start justify-between gap-3 py-1.5 border-b" style={{ borderColor: "#0f1623" }}>
                        <span className="text-[11px]" style={{ color: "#475569" }}>{l}</span>
                        <span className="text-[11px] text-right" style={{ color: "#94a3b8", fontFamily: mono ? "JetBrains Mono, monospace" : undefined }}>{v}</span>
                      </div>
                    ))}
                  </div>

                  {/* Prices */}
                  <div className="rounded-xl p-4 space-y-2.5" style={{ background: "#0a0e16", border: "1px solid #0f1623" }}>
                    <p className="text-[10px] font-semibold tracking-wider" style={{ color: "#475569" }}>PRECIOS</p>
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: "#64748b" }}>Costo unitario</span>
                      <span className="text-xs" style={{ color: "#94a3b8", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(detailProduct.cost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: "#64748b" }}>Precio de venta</span>
                      <span className="text-xs font-bold" style={{ color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(detailProduct.price)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t" style={{ borderColor: "#0f1623" }}>
                      <span className="text-xs" style={{ color: "#64748b" }}>Margen</span>
                      <Margin price={detailProduct.price} cost={detailProduct.cost} />
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="rounded-xl p-4 space-y-2.5" style={{ background: "#0a0e16", border: "1px solid #0f1623" }}>
                    <p className="text-[10px] font-semibold tracking-wider" style={{ color: "#475569" }}>INVENTARIO</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs" style={{ color: "#64748b" }}>Unidades</span>
                      <span className="text-2xl font-bold" style={{ color: detailProduct.stock === 0 ? "#fca5a5" : detailProduct.stock <= detailProduct.minStock ? "#fcd34d" : "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}>{detailProduct.stock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: "#64748b" }}>Mínimo</span>
                      <span className="text-xs" style={{ color: "#475569", fontFamily: "JetBrains Mono, monospace" }}>{detailProduct.minStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: "#64748b" }}>Valor total costo</span>
                      <span className="text-xs font-semibold" style={{ color: "#22d3ee", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(detailProduct.cost * detailProduct.stock)}</span>
                    </div>
                    <StockBadge stock={detailProduct.stock} min={detailProduct.minStock} />
                  </div>

                  {detailProduct.notes && (
                    <div className="rounded-xl p-4" style={{ background: "#0a0e16", border: "1px solid #0f1623" }}>
                      <p className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: "#475569" }}>NOTAS</p>
                      <p className="text-xs leading-relaxed" style={{ color: "#94a3b8" }}>{detailProduct.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button onClick={() => openEdit(detailProduct)} className="flex-1 py-2 rounded-lg text-xs font-semibold border transition-all hover:border-[#22d3ee] hover:text-[#22d3ee]" style={{ borderColor: "#1e2a38", color: "#94a3b8" }}>Editar</button>
                    <button onClick={() => deleteProduct(detailProduct.id)} className="flex-1 py-2 rounded-lg text-xs font-semibold border transition-all hover:border-[#ef4444] hover:text-[#fca5a5]" style={{ borderColor: "#1e2a38", color: "#94a3b8" }}>Eliminar</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Finanzas ── */}
        {view === "finanzas" && (
          <div className="flex flex-1 overflow-hidden">
            {/* Transaction list */}
            <div className="flex-1 overflow-auto p-5 space-y-3">
              {/* Summary bar */}
              <div className="grid grid-cols-4 gap-3 mb-2">
                {[
                  { l: "BALANCE", v: formatPrice(finStats.balance), c: finStats.balance >= 0 ? "#34d399" : "#fca5a5" },
                  { l: "INGRESOS", v: formatPrice(finStats.totalIngresado), c: "#22d3ee" },
                  { l: "GASTOS PAGADOS", v: formatPrice(finStats.totalGastado), c: "#a78bfa" },
                  { l: "DEUDA PENDIENTE", v: formatPrice(finStats.deudaPendiente), c: "#fcd34d" },
                ].map(s => (
                  <div key={s.l} className="rounded-xl p-3.5 border" style={{ background: "#070b10", borderColor: "#0f1623" }}>
                    <p className="text-[10px] font-semibold tracking-wider mb-1" style={{ color: "#475569" }}>{s.l}</p>
                    <p className="text-base font-bold" style={{ color: s.c, fontFamily: "JetBrains Mono, monospace" }}>{s.v}</p>
                  </div>
                ))}
              </div>

              {/* Transactions */}
              {transacciones.map(tx => {
                const cuotasPagadas = tx.cuotas?.filter(c => c.pagada).length ?? 0;
                const cuotasPendientes = tx.cuotas?.filter(c => !c.pagada) ?? [];
                const montoPagado = tx.esCuotas && tx.cuotas
                  ? tx.cuotas.filter(c => c.pagada).reduce((a, c) => a + c.monto, 0)
                  : tx.monto;

                return (
                  <div key={tx.id} className="rounded-xl border overflow-hidden" style={{ background: "#0a0e16", borderColor: "#0f1623" }}>
                    {/* Header row */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: tx.tipo === "ingreso" ? "#052e1c" : "#1f0808" }}>
                          <span className="text-base">{tx.tipo === "ingreso" ? "↑" : "↓"}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>{tx.descripcion}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "#141b24", color: "#64748b" }}>{CAT_LABEL[tx.categoria]}</span>
                            <span className="text-[10px]" style={{ color: "#475569" }}>{formatDate(tx.fecha)}</span>
                            {tx.esCuotas && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: cuotasPendientes.length === 0 ? "#052e1c" : "#1a0e06", color: cuotasPendientes.length === 0 ? "#6ee7b7" : "#fcd34d" }}>
                                {cuotasPagadas}/{tx.cuotasTotal} cuotas
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-bold" style={{ color: tx.tipo === "ingreso" ? "#34d399" : "#fca5a5", fontFamily: "JetBrains Mono, monospace" }}>
                            {tx.tipo === "ingreso" ? "+" : "-"}{formatPrice(tx.esCuotas ? montoPagado : tx.monto)}
                          </p>
                          {tx.esCuotas && (
                            <p className="text-[10px]" style={{ color: "#475569", fontFamily: "JetBrains Mono, monospace" }}>
                              de {formatPrice(tx.monto)} total
                            </p>
                          )}
                        </div>
                        <button onClick={() => deleteTx(tx.id)} className="p-1.5 rounded-lg hover:bg-[#1f0808] transition-colors" style={{ color: "#475569" }}>
                          <IconTrash size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Cuotas detail */}
                    {tx.esCuotas && tx.cuotas && (
                      <div className="border-t px-4 py-3" style={{ borderColor: "#0f1623" }}>
                        <p className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: "#475569" }}>CUOTAS — {formatPrice(tx.montoPorCuota ?? 0)} c/u</p>
                        <div className="flex flex-wrap gap-2">
                          {tx.cuotas.map(c => (
                            <button key={c.numero}
                              onClick={() => !c.pagada && pagarCuota(tx.id, c.numero)}
                              className="flex flex-col items-center px-3 py-2 rounded-lg border text-xs font-mono transition-all"
                              style={{
                                background: c.pagada ? "#052e1c" : "#1a0e06",
                                borderColor: c.pagada ? "#064e3b" : "#3d2200",
                                color: c.pagada ? "#6ee7b7" : "#fcd34d",
                                cursor: c.pagada ? "default" : "pointer",
                              }}
                              title={c.pagada ? `Pagada ${c.fechaPago ? formatDate(c.fechaPago) : ""}` : "Marcar como pagada"}>
                              <span className="text-[10px] font-semibold">#{c.numero}</span>
                              <span className="text-[10px]">{c.pagada ? "✓ paga" : "pendiente"}</span>
                              {c.fechaPago && <span className="text-[9px] opacity-60">{formatDate(c.fechaPago)}</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {tx.notas && (
                      <div className="border-t px-4 py-2" style={{ borderColor: "#0f1623" }}>
                        <p className="text-[11px]" style={{ color: "#475569" }}>{tx.notas}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {transacciones.length === 0 && (
                <div className="flex items-center justify-center h-40" style={{ color: "#334155" }}>
                  <p className="text-sm">Sin movimientos registrados</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Modal Transaccion ── */}
      {txModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(7,11,16,0.85)" }}
          onClick={e => { if (e.target === e.currentTarget) setTxModal(false); }}>
          <div className="w-full max-w-lg rounded-2xl border overflow-hidden" style={{ background: "#0a0e16", borderColor: "#1e2a38" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#0f1623", background: "#070b10" }}>
              <h2 className="text-sm font-bold" style={{ color: "#e2e8f0" }}>Nuevo movimiento</h2>
              <button onClick={() => setTxModal(false)} style={{ color: "#475569" }}><IconX /></button>
            </div>

            <div className="p-6 space-y-4">
              {/* Tipo toggle */}
              <div>
                <label className={lbl}>Tipo</label>
                <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "#1e2a38" }}>
                  {(["ingreso", "gasto"] as TipoTx[]).map(t => (
                    <button key={t} onClick={() => {
                      const cat = t === "ingreso" ? "transferencia_recibida" : "compra_stock";
                      setTxForm(f => ({ ...f, tipo: t, categoria: cat }));
                    }}
                      className="flex-1 py-2 text-xs font-semibold transition-colors capitalize"
                      style={{
                        background: txForm.tipo === t ? (t === "ingreso" ? "#052e1c" : "#1f0808") : "transparent",
                        color: txForm.tipo === t ? (t === "ingreso" ? "#34d399" : "#fca5a5") : "#64748b",
                      }}>
                      {t === "ingreso" ? "↑ Ingreso" : "↓ Gasto"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lbl}>Categoría</label>
                  <select value={txForm.categoria} onChange={e => setTxForm(f => ({ ...f, categoria: e.target.value as CategoriaTx }))}
                    className={inp + " cursor-pointer"}>
                    {(txForm.tipo === "ingreso" ? CATS_INGRESO : CATS_GASTO).map(c => (
                      <option key={c} value={c}>{CAT_LABEL[c]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={lbl}>Fecha</label>
                  <input type="date" value={txForm.fecha} onChange={e => setTxForm(f => ({ ...f, fecha: e.target.value }))} className={inp} />
                </div>
              </div>

              <div>
                <label className={lbl}>Descripción</label>
                <input value={txForm.descripcion} onChange={e => setTxForm(f => ({ ...f, descripcion: e.target.value }))}
                  className={inp} placeholder="Ej: Compra MDF y acrílico..." />
              </div>

              <div>
                <label className={lbl}>Monto total</label>
                <input type="number" value={txForm.monto || ""} onChange={e => setTxForm(f => ({ ...f, monto: +e.target.value }))}
                  className={inp} placeholder="0" style={{ fontFamily: "JetBrains Mono, monospace" }} />
              </div>

              {txForm.tipo === "gasto" && (
                <div className="space-y-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={txForm.esCuotas} onChange={e => setTxForm(f => ({ ...f, esCuotas: e.target.checked }))}
                      className="w-4 h-4 rounded accent-cyan-400" />
                    <span className="text-xs font-medium" style={{ color: "#94a3b8" }}>Pago en cuotas</span>
                  </label>

                  {txForm.esCuotas && (
                    <div className="grid grid-cols-2 gap-4 pl-6">
                      <div>
                        <label className={lbl}>Cantidad de cuotas</label>
                        <input type="number" value={txForm.cuotasTotal || ""} min={2}
                          onChange={e => setTxForm(f => ({ ...f, cuotasTotal: +e.target.value, montoPorCuota: txForm.monto ? Math.round((txForm.monto) / +e.target.value) : 0 }))}
                          className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                      </div>
                      <div>
                        <label className={lbl}>Monto por cuota</label>
                        <input type="number"
                          value={txForm.montoPorCuota || (txForm.monto && txForm.cuotasTotal ? Math.round(txForm.monto / txForm.cuotasTotal) : "") }
                          onChange={e => setTxForm(f => ({ ...f, montoPorCuota: +e.target.value }))}
                          className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className={lbl}>Notas (opcional)</label>
                <input value={txForm.notas} onChange={e => setTxForm(f => ({ ...f, notas: e.target.value }))}
                  className={inp} placeholder="Proveedor, referencia, etc." />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t" style={{ borderColor: "#0f1623", background: "#070b10" }}>
              <button onClick={() => setTxModal(false)} className="px-5 py-2 rounded-lg text-xs font-semibold border transition-colors" style={{ borderColor: "#0f1623", color: "#64748b" }}>Cancelar</button>
              <button onClick={saveTx} className="px-5 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #0891b2, #22d3ee)", color: "#070b10" }}>
                Registrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Producto ── */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(7,11,16,0.85)" }}
          onClick={e => { if (e.target === e.currentTarget) setModal({ open: false, product: null }); }}>
          <div className="w-full max-w-2xl rounded-2xl border overflow-hidden" style={{ background: "#0a0e16", borderColor: "#1e2a38" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#0f1623", background: "#070b10" }}>
              <h2 className="text-sm font-bold" style={{ color: "#e2e8f0" }}>{modal.product ? "Editar producto" : "Nuevo producto"}</h2>
              <button onClick={() => setModal({ open: false, product: null })} className="transition-colors hover:opacity-70" style={{ color: "#475569" }}><IconX /></button>
            </div>

            <div className="p-6 overflow-y-auto" style={{ maxHeight: "72vh" }}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={lbl}>Nombre del producto *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} placeholder="Ej: Monitor LG 27&quot; 4K" />
                </div>
                <div>
                  <label className={lbl}>SKU *</label>
                  <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} className={inp} placeholder="MON-LG27-4K" style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Categoría</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={inp + " cursor-pointer"}>
                    {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className={lbl}>Precio de venta</label>
                  <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Precio de costo</label>
                  <input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: +e.target.value }))} className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Stock actual</label>
                  <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: +e.target.value }))} className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Stock mínimo</label>
                  <input type="number" value={form.minStock} onChange={e => setForm(f => ({ ...f, minStock: +e.target.value }))} className={inp} style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Proveedor</label>
                  <select value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} className={inp + " cursor-pointer"}>
                    {SUPPLIERS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={lbl}>Código proveedor</label>
                  <input value={form.supplierCode} onChange={e => setForm(f => ({ ...f, supplierCode: e.target.value }))} className={inp} placeholder="TD-MON-001" style={{ fontFamily: "JetBrains Mono, monospace" }} />
                </div>
                <div>
                  <label className={lbl}>Fecha de compra</label>
                  <input type="date" value={form.purchaseDate} onChange={e => setForm(f => ({ ...f, purchaseDate: e.target.value }))} className={inp} />
                </div>
                <div>
                  <label className={lbl}>Ubicación</label>
                  <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className={inp} placeholder="Estante A1" />
                </div>
                <div className="col-span-2">
                  <label className={lbl}>URL de imagen</label>
                  <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className={inp} placeholder="https://..." />
                  {form.imageUrl && (
                    <div className="mt-2.5 h-28 rounded-xl overflow-hidden" style={{ background: "#141b24" }}>
                      <img src={form.imageUrl} alt="preview" className="h-full object-cover" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                    </div>
                  )}
                </div>
                <div className="col-span-2">
                  <label className={lbl}>Notas</label>
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} className={inp + " resize-none"} placeholder="Observaciones..." />
                </div>
              </div>

              {form.price > 0 && form.cost > 0 && (
                <div className="mt-4 flex items-center gap-4 px-4 py-3 rounded-xl" style={{ background: "#031921", border: "1px solid #0e3a4a" }}>
                  <span className="text-xs" style={{ color: "#64748b" }}>Margen estimado:</span>
                  <Margin price={form.price} cost={form.cost} />
                  <span className="text-xs" style={{ color: "#22d3ee", fontFamily: "JetBrains Mono, monospace" }}>{formatPrice(form.price - form.cost)} por unidad</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t" style={{ borderColor: "#0f1623", background: "#070b10" }}>
              <button onClick={() => setModal({ open: false, product: null })}
                className="px-5 py-2 rounded-lg text-xs font-semibold border transition-colors hover:border-[#1e2a38]"
                style={{ borderColor: "#0f1623", color: "#64748b" }}>
                Cancelar
              </button>
              <button onClick={saveProduct}
                className="px-5 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #0891b2, #22d3ee)", color: "#070b10" }}>
                {modal.product ? "Guardar cambios" : "Crear producto"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

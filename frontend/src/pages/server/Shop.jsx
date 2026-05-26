import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import { getSocket } from "../../lib/socket";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, SectionTitle, Empty } from "../../components/layout/Common";
import { Plus, Trash2, Coins, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function ServerShop() {
  const { id } = useParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [showCat, setShowCat] = useState(false);
  const [showProd, setShowProd] = useState(false);
  const [analytics, setAnalytics] = useState({ total_revenue: 0, transactions_count: 0 });

  const load = async () => {
    const [c, p, a] = await Promise.all([
      api.get(`/servers/${id}/shop/categories`),
      api.get(`/servers/${id}/shop/products`),
      api.get(`/servers/${id}/shop/analytics`),
    ]);
    setCategories(c.data.categories); setProducts(p.data.products); setAnalytics(a.data);
    if (!activeCat && c.data.categories[0]) setActiveCat(c.data.categories[0].id);
  };
  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit("join_server", { server_id: id });
    const onUpdate = (e) => { if (e.server_id === id) load(); };
    socket.on("shop_update", onUpdate);
    return () => socket.off("shop_update", onUpdate);
  }, [id]);

  const filteredProducts = activeCat ? products.filter((p) => p.category_id === activeCat) : products;

  const deleteProduct = async (pid) => {
    if (!confirm("Supprimer ce produit ?")) return;
    try { await api.delete(`/shop/products/${pid}`); toast.success("Supprimé"); load(); } catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Boutique"
        subtitle="Gérez catégories, produits et synchronisation live"
        actions={
          <>
            <Badge variant="gold" testid="shop-revenue"><DollarSign size={10} /> {analytics.total_revenue.toFixed(2)}€</Badge>
            <Badge variant="silver">{analytics.transactions_count} ventes</Badge>
            <button onClick={() => setShowCat(true)} className="btn-ghost" data-testid="add-category-btn"><Plus size={14} /> Catégorie</button>
            <button onClick={() => setShowProd(true)} className="btn-gold" data-testid="add-product-btn"><Plus size={14} /> Produit</button>
          </>
        }
      />

      <Card className="!p-0 mb-6">
        <div className="p-3 flex flex-wrap gap-2 items-center border-b border-white/5">
          <button onClick={() => setActiveCat(null)} className={`px-3 py-1.5 rounded-lg text-sm ${!activeCat ? "gold-gradient" : "btn-ghost"}`} data-testid="cat-all">Toutes</button>
          {categories.map((c) => (
            <button key={c.id} onClick={() => setActiveCat(c.id)} className={`px-3 py-1.5 rounded-lg text-sm ${activeCat === c.id ? "gold-gradient" : "btn-ghost"}`} data-testid={`cat-${c.id}`}>
              {c.name}
            </button>
          ))}
        </div>
      </Card>

      {filteredProducts.length === 0 ? <Empty>Aucun produit dans cette catégorie</Empty> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="products-grid">
          {filteredProducts.map((p) => (
            <Card key={p.id} className="relative group" testid={`product-${p.id}`}>
              {p.badge && <span className="absolute top-3 right-3"><Badge variant={p.badge === "VIP" ? "gold" : p.badge === "NEW" ? "success" : "danger"}>{p.badge}</Badge></span>}
              <div className="aspect-video rounded-lg mb-3 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1a1a1a, #0a0a0a)", border: "1px solid rgba(255,215,0,0.15)" }}>
                {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover rounded-lg" /> : <Coins className="text-yellow-400/50" size={40} />}
              </div>
              <div className="font-bold text-white">{p.name}</div>
              <div className="text-xs text-neutral-500 line-clamp-2 mt-1">{p.description}</div>
              <div className="flex items-center justify-between mt-3">
                <div className="gold-text font-bold text-lg" style={{ fontFamily: "Outfit" }}>{p.price.toFixed(2)}€</div>
                <button onClick={() => deleteProduct(p.id)} className="btn-ghost !py-1.5 !px-2 opacity-0 group-hover:opacity-100" data-testid={`delete-product-${p.id}`}><Trash2 size={12} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCat && <CatModal serverId={id} onClose={() => setShowCat(false)} onCreated={() => { setShowCat(false); load(); }} />}
      {showProd && <ProdModal serverId={id} categories={categories} onClose={() => setShowProd(false)} onCreated={() => { setShowProd(false); load(); }} />}
    </AppLayout>
  );
}

function CatModal({ serverId, onClose, onCreated }) {
  const [name, setName] = useState("");
  const submit = async () => { try { await api.post("/shop/categories", { server_id: serverId, name, order: 0, icon: "package" }); toast.success("Catégorie créée"); onCreated(); } catch (e) { toast.error("Erreur"); } };
  return (
    <Modal onClose={onClose} title="Nouvelle catégorie">
      <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} data-testid="cat-name-input" />
      <ModalActions onClose={onClose} onSubmit={submit} submitTestid="cat-confirm" />
    </Modal>
  );
}

function ProdModal({ serverId, categories, onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", description: "", price: 0, category_id: categories[0]?.id || "", badge: "", image_url: "", active: true });
  const submit = async () => {
    if (!form.name || !form.category_id) { toast.error("Nom + catégorie requis"); return; }
    try { await api.post("/shop/products", { ...form, server_id: serverId, price: parseFloat(form.price), discount_percent: 0 }); toast.success("Produit créé"); onCreated(); }
    catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };
  return (
    <Modal onClose={onClose} title="Nouveau produit">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><label className="text-xs text-neutral-400">Nom</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="prod-name" /></div>
        <div className="col-span-2"><label className="text-xs text-neutral-400">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="prod-desc" /></div>
        <div><label className="text-xs text-neutral-400">Prix €</label><input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} data-testid="prod-price" /></div>
        <div><label className="text-xs text-neutral-400">Catégorie</label><select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} data-testid="prod-cat">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="text-xs text-neutral-400">Badge</label><select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} data-testid="prod-badge"><option value="">—</option><option>NEW</option><option>VIP</option><option>OFF</option></select></div>
        <div><label className="text-xs text-neutral-400">Image URL</label><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} data-testid="prod-img" /></div>
      </div>
      <ModalActions onClose={onClose} onSubmit={submit} submitTestid="prod-confirm" />
    </Modal>
  );
}

function Modal({ onClose, title, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div className="glass-strong rounded-2xl p-8 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "Outfit" }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
function ModalActions({ onClose, onSubmit, submitTestid }) {
  return (
    <div className="flex justify-end gap-2 mt-6">
      <button onClick={onClose} className="btn-ghost">Annuler</button>
      <button onClick={onSubmit} className="btn-gold" data-testid={submitTestid}>Créer</button>
    </div>
  );
}

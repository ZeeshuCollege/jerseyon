import { useEffect, useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabaseClient';

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    slug: '',
    category: 'Football / Futsal',
    fabric_weight: '',
    base_price: '0',
    model_glb_url: '',
  });

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setProducts(data || []);
        setLoading(false);
      });
  }, []);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!supabase || !newProduct.name.trim() || !newProduct.slug.trim()) return;
    setMessage('');

    const { data, error } = await supabase
      .from('products')
      .insert({
        name: newProduct.name.trim(),
        slug: newProduct.slug.trim().toLowerCase(),
        category: newProduct.category.trim(),
        fabric_weight: newProduct.fabric_weight.trim(),
        base_price: Number(newProduct.base_price || 0),
        model_glb_url: newProduct.model_glb_url.trim() || null,
        active: true,
      })
      .select('*')
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    setProducts((prev) => [...prev, data]);
    setNewProduct({
      name: '',
      slug: '',
      category: 'Football / Futsal',
      fabric_weight: '',
      base_price: '0',
      model_glb_url: '',
    });
    setMessage(`Added ${data.name}`);
  };

  const handleUpdateProduct = async (product) => {
    if (!supabase) return;
    setMessage('');
    const { error } = await supabase
      .from('products')
      .update({
        base_price: Number(product.base_price || 0),
        model_glb_url: product.model_glb_url || null,
        active: Boolean(product.active),
      })
      .eq('id', product.id);

    setMessage(error ? error.message : `Saved ${product.name}`);
  };

  const updateLocal = (id, field, value) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl font-bold uppercase text-[#0A0C10]">
          Products & 3D Models
        </h1>
        {message && <span className="text-xs font-medium text-[#0F5246]">{message}</span>}
      </div>

      {/* Add Product Form */}
      <form
        onSubmit={handleCreateProduct}
        className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Name
          </label>
          <input
            type="text"
            required
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            placeholder="Pro Match Cut"
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Slug
          </label>
          <input
            type="text"
            required
            value={newProduct.slug}
            onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
            placeholder="pro-match-v2"
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Category
          </label>
          <input
            type="text"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Base Price
          </label>
          <input
            type="number"
            min="0"
            value={newProduct.base_price}
            onChange={(e) => setNewProduct({ ...newProduct, base_price: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            GLB URL (Optional)
          </label>
          <input
            type="url"
            value={newProduct.model_glb_url}
            onChange={(e) => setNewProduct({ ...newProduct, model_glb_url: e.target.value })}
            placeholder="https://.../model.glb"
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase rounded-[4px] cursor-pointer"
        >
          <Plus size={14} weight="bold" />
          Add Model
        </button>
      </form>

      {loading ? (
        <p className="font-mono text-xs text-[#555B66]">Loading products...</p>
      ) : (
        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              <div className="md:col-span-3">
                <span className="font-mono text-[10px] uppercase text-[#555B66]">
                  {product.slug}
                </span>
                <h2 className="font-display text-2xl font-bold uppercase">{product.name}</h2>
              </div>

              <div className="md:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
                  Base Price
                </label>
                <input
                  type="number"
                  min="0"
                  value={product.base_price}
                  onChange={(e) => updateLocal(product.id, 'base_price', e.target.value)}
                  className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] font-mono text-xs"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
                  Blender Model GLB URL
                </label>
                <input
                  type="url"
                  placeholder="https://.../jersey.glb"
                  value={product.model_glb_url || ''}
                  onChange={(e) => updateLocal(product.id, 'model_glb_url', e.target.value)}
                  className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] font-mono text-xs"
                />
              </div>

              <div className="md:col-span-1 flex items-center gap-2 pb-2">
                <input
                  type="checkbox"
                  checked={Boolean(product.active)}
                  onChange={(e) => updateLocal(product.id, 'active', e.target.checked)}
                  className="w-4 h-4 accent-[#0F5246]"
                />
                <span className="font-mono text-xs">Active</span>
              </div>

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => handleUpdateProduct(product)}
                  className="w-full px-4 py-2 bg-[#111827] hover:bg-[#0F5246] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

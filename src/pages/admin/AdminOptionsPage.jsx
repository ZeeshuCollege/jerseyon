import { useEffect, useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabaseClient';

export function AdminOptionsPage() {
  const [patterns, setPatterns] = useState([]);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newOption, setNewOption] = useState({
    category: 'color',
    option_key: '',
    label: '',
    hex: '#0F5246',
  });

  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from('patterns').select('*').order('sort_order', { ascending: true }),
      supabase.from('customization_options').select('*').order('sort_order', { ascending: true }),
    ]).then(([patRes, optRes]) => {
      setPatterns(patRes.data || []);
      setOptions(optRes.data || []);
      setLoading(false);
    });
  }, []);

  const togglePattern = async (pat) => {
    if (!supabase) return;
    const nextActive = !pat.active;
    await supabase.from('patterns').update({ active: nextActive }).eq('id', pat.id);
    setPatterns((prev) =>
      prev.map((p) => (p.id === pat.id ? { ...p, active: nextActive } : p))
    );
  };

  const toggleOption = async (opt) => {
    if (!supabase) return;
    const nextActive = !opt.active;
    await supabase
      .from('customization_options')
      .update({ active: nextActive })
      .eq('id', opt.id);
    setOptions((prev) =>
      prev.map((o) => (o.id === opt.id ? { ...o, active: nextActive } : o))
    );
  };

  const handleAddOption = async (e) => {
    e.preventDefault();
    if (!supabase || !newOption.option_key.trim() || !newOption.label.trim()) return;

    const { data, error } = await supabase
      .from('customization_options')
      .insert({
        category: newOption.category,
        option_key: newOption.option_key.trim().toLowerCase(),
        label: newOption.label.trim(),
        config_json: newOption.category === 'color' ? { hex: newOption.hex } : {},
        active: true,
        sort_order: options.length + 1,
      })
      .select('*')
      .single();

    if (!error && data) {
      setOptions((prev) => [...prev, data]);
      setNewOption({ category: 'color', option_key: '', label: '', hex: '#0F5246' });
    }
  };

  if (loading) {
    return <p className="font-mono text-xs text-[#555B66]">Loading options...</p>;
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAddOption}
        className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Category
          </label>
          <select
            value={newOption.category}
            onChange={(e) => setNewOption({ ...newOption, category: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs"
          >
            <option value="color">color</option>
            <option value="collar">collar</option>
            <option value="sleeve">sleeve</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Option Key
          </label>
          <input
            type="text"
            required
            value={newOption.option_key}
            onChange={(e) => setNewOption({ ...newOption, option_key: e.target.value })}
            placeholder="volt-lime"
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Display Label
          </label>
          <input
            type="text"
            required
            value={newOption.label}
            onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
            placeholder="Volt Lime"
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-[#555B66] mb-1">
            Hex (Color Only)
          </label>
          <input
            type="text"
            value={newOption.hex}
            onChange={(e) => setNewOption({ ...newOption, hex: e.target.value })}
            disabled={newOption.category !== 'color'}
            className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono disabled:opacity-40"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase rounded-[4px] cursor-pointer"
        >
          <Plus size={14} weight="bold" />
          Add Option
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4">
          <h1 className="font-display text-3xl font-bold uppercase text-[#0A0C10]">
            Pattern Library
          </h1>
          <div className="divide-y divide-[#EAEAE4]">
            {patterns.map((pat) => (
              <div key={pat.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{pat.name}</p>
                  <span className="font-mono text-[11px] text-[#555B66]">
                    {pat.option_key}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => togglePattern(pat)}
                  className={`px-3 py-1 text-[11px] font-semibold uppercase rounded-[4px] cursor-pointer ${
                    pat.active ? 'bg-[#0F5246] text-white' : 'bg-[#F3F4F6] text-[#6B7280]'
                  }`}
                >
                  {pat.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4">
          <h2 className="font-display text-3xl font-bold uppercase text-[#0A0C10]">
            Colors, Collars & Sleeves
          </h2>
          <div className="divide-y divide-[#EAEAE4]">
            {options.map((opt) => (
              <div key={opt.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{opt.label}</p>
                  <span className="font-mono text-[11px] text-[#555B66]">
                    {opt.category} / {opt.option_key}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleOption(opt)}
                  className={`px-3 py-1 text-[11px] font-semibold uppercase rounded-[4px] cursor-pointer ${
                    opt.active ? 'bg-[#0F5246] text-white' : 'bg-[#F3F4F6] text-[#6B7280]'
                  }`}
                >
                  {opt.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

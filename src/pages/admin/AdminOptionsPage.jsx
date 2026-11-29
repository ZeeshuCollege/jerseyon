import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export function AdminOptionsPage() {
  const [patterns, setPatterns] = useState([]);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <p className="font-mono text-xs text-[#555B66]">Loading options...</p>;
  }

  return (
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
                className={`px-3 py-1 font-mono text-[11px] uppercase rounded-[4px] cursor-pointer ${
                  pat.active ? 'bg-[#0047FF] text-white' : 'bg-[#F6F6F3] text-[#555B66]'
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
                className={`px-3 py-1 font-mono text-[11px] uppercase rounded-[4px] cursor-pointer ${
                  opt.active ? 'bg-[#0047FF] text-white' : 'bg-[#F6F6F3] text-[#555B66]'
                }`}
              >
                {opt.active ? 'Active' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

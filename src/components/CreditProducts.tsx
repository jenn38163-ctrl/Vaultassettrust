import React, { useState } from 'react';
import { liveCreditProducts } from '../liveData';
import { CreditProduct } from '../types';
import { Plus, X, CreditCard, ShieldCheck, MoreVertical, BarChart, Settings, SlidersHorizontal, Info } from 'lucide-react';

const CreditProducts: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<CreditProduct | null>(null);
  const products = liveCreditProducts;

  const getStatusColor = (status: 'ACTIVE' | 'ARCHIVED' | 'REJECTED') => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'ARCHIVED': return 'bg-slate-100 text-slate-500 border-slate-200';
      case 'REJECTED': return 'bg-rose-100 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Credit Product Control</h2>
          <p className="text-slate-500">Manage Marqeta credit product lifecycle and configurations.</p>
        </div>
        <button className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 active:scale-95">
          <Plus size={20} />
          <span>New Credit Product</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Products" value={products.length} />
        <StatCard title="Active" value={products.filter(p => p.status === 'ACTIVE').length} color="text-emerald-500" />
        <StatCard title="Archived" value={products.filter(p => p.status === 'ARCHIVED').length} color="text-slate-500" />
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Product Registry</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/30">
                <th className="py-5 px-8">Product Name</th>
                <th className="py-5 px-8">Status</th>
                <th className="py-5 px-8">Type</th>
                <th className="py-5 px-8">Credit Line</th>
                <th className="py-5 px-8">Last Updated</th>
                <th className="py-5 px-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(product => (
                <tr key={product.token} className="hover:bg-slate-50 transition-colors group">
                  <td className="py-6 px-8">
                    <p className="font-black text-slate-900 uppercase tracking-tight">{product.name}</p>
                    <p className="text-[10px] font-mono text-slate-400 font-bold">{product.token}</p>
                  </td>
                  <td className="py-6 px-8">
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusColor(product.status)}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="py-6 px-8">
                    <p className="text-xs font-bold text-slate-600 uppercase">{product.product_type} / {product.product_sub_type.replace('_', ' ')}</p>
                  </td>
                  <td className="py-6 px-8">
                    <p className="text-sm font-mono font-bold text-slate-700">${product.credit_line.min.toLocaleString()} - ${product.credit_line.max.toLocaleString()}</p>
                  </td>
                  <td className="py-6 px-8">
                    <p className="text-xs font-bold text-slate-400">{new Date(product.updated_time).toLocaleDateString()}</p>
                  </td>
                  <td className="py-6 px-8 text-right">
                    <button onClick={() => setSelectedProduct(product)} className="px-5 py-2 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-indigo-600 transition-all">
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  );
};

const StatCard: React.FC<{title: string, value: number, color?: string}> = ({ title, value, color = 'text-slate-900' }) => (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className={`text-3xl font-black tracking-tighter italic ${color}`}>{value}</p>
    </div>
)

const ProductDetailModal: React.FC<{ product: CreditProduct, onClose: () => void }> = ({ product, onClose }) => {
    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
            <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in duration-300 flex flex-col">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl">
                            <CreditCard size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">{product.name}</h3>
                            <p className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-widest">{product.token}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-full text-slate-400"><X size={24} /></button>
                </div>

                <div className="p-10 overflow-y-auto space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <DetailCard icon={<Settings size={20} />} title="Core Config">
                            <DetailItem label="Billing Cycle Day" value={product.config.billing_cycle_day} />
                            <DetailItem label="Payment Due Day" value={product.config.payment_due_day} />
                            <DetailItem label="Currency" value={product.currency_code} />
                        </DetailCard>
                        <DetailCard icon={<SlidersHorizontal size={20} />} title="Minimum Payment">
                           <DetailItem label="Include Past Due" value={product.min_payment_calculation.include_past_due_amount ? 'Yes' : 'No'} />
                           <DetailItem label="Flat Amount" value={`$${product.min_payment_calculation.min_payment_flat_amount}`} />
                           <DetailItem label="% of Balance" value={`${product.min_payment_calculation.min_payment_percentage.percentage_of_balance}%`} />
                        </DetailCard>
                         <DetailCard icon={<BarChart size={20} />} title="Interest Calculation">
                           <DetailItem label="Method" value={product.interest_calculation.method.replace(/_/g, ' ')} />
                           <DetailItem label="Day Count" value={product.interest_calculation.day_count} />
                           <DetailItem label="Min Interest" value={`$${product.interest_calculation.minimum_interest}`} />
                        </DetailCard>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8">
                        <h4 className="flex items-center gap-3 text-sm font-black text-slate-500 uppercase tracking-widest mb-6">
                            <Info size={16} /> Additional Parameters
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment Allocation</p>
                                <p className="text-xs font-mono text-slate-600 mt-1">{product.payment_allocation_order.join(' → ')}</p>
                            </div>
                             <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grace Reactivation</p>
                                <p className="text-xs font-mono text-slate-600 mt-1">{product.interest_calculation.interest_on_grace_reactivation.replace(/_/g, ' ')}</p>
                            </div>
                             <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grace Application</p>
                                <p className="text-xs font-mono text-slate-600 mt-1">{product.interest_calculation.grace_days_application.replace(/_/g, ' ')}</p>
                            </div>
                             <div className="col-span-full">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Excluded Tran Types</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {product.interest_calculation.exclude_tran_types.map(t => (
                                        <span key={t} className="px-2 py-1 bg-slate-200 text-slate-600 text-[9px] font-black uppercase rounded">{t.replace(/_/g, ' ')}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DetailCard: React.FC<{icon: React.ReactNode, title: string, children: React.ReactNode}> = ({ icon, title, children }) => (
    <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-indigo-500">
                {icon}
            </div>
            <h4 className="font-black text-slate-900 uppercase tracking-tighter">{title}</h4>
        </div>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const DetailItem: React.FC<{ label: string; value: string | number | boolean }> = ({ label, value }) => (
    <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-500">{label}</span>
        <span className="font-mono font-bold text-slate-700 text-right">{value.toString()}</span>
    </div>
);


export default CreditProducts;
import React from 'react';
import { motion } from 'motion/react';
import { 
    ShoppingBag, 
    ShieldAlert, 
    ClipboardCheck, 
    BarChart3, 
    FileSpreadsheet, 
    Wallet, 
    ArrowRight, 
    ExternalLink,
    Zap,
    Scale,
    Search,
    Cpu
} from 'lucide-react';

interface ServiceCard {
    title: string;
    description: string;
    icon: React.ReactNode;
    category: 'FRAUD' | 'REPORTING' | 'OPERATIONS';
    link: string;
    impact: string;
}

const services: ServiceCard[] = [
    {
        title: 'Do Not Pay',
        description: 'Centralized access to data sources to verify recipient identity and eligibility during pre-award phases.',
        icon: <ShieldAlert className="text-rose-500" />,
        category: 'FRAUD',
        link: 'https://www.donotpay.gov',
        impact: 'REDUCE_IMPROPER_PAYMENTS'
    },
    {
        title: 'Payment Verification',
        description: 'Automatically screen disbursements before certification against authoritative data sources.',
        icon: <ClipboardCheck className="text-emerald-500" />,
        category: 'FRAUD',
        link: 'https://fiscal.treasury.gov/payment-verification',
        impact: 'ELECTRONIC_COMPLIANCE'
    },
    {
        title: 'Data Transparency',
        description: 'Strengthen data-driven decision making and accountability on USAspending.gov.',
        icon: <BarChart3 className="text-indigo-500" />,
        category: 'REPORTING',
        link: 'https://usaspending.gov',
        impact: 'STRENGTHEN_STEWARDSHIP'
    },
    {
        title: 'Invoice Processing (IPP)',
        description: 'Adopt e-invoicing for managing government invoicing from purchase order to payment notification.',
        icon: <FileSpreadsheet className="text-amber-500" />,
        category: 'OPERATIONS',
        link: 'https://www.ipp.gov',
        impact: 'PROCESS_EFFICIENCY'
    },
    {
        title: 'Centralized Receivable (CRS)',
        description: 'Manage accounts receivable, track collection activity, and refer delinquent amounts.',
        icon: <Scale className="text-slate-500" />,
        category: 'OPERATIONS',
        link: 'https://fiscal.treasury.gov/crs',
        impact: 'MAXIMIZE_COLLECTIONS'
    },
    {
        title: 'Revenue Management (RCM)',
        description: 'Analyze collection data to reduce paper deposits and move towards electronic eCommerce solutions.',
        icon: <Wallet className="text-sky-500" />,
        category: 'OPERATIONS',
        link: 'https://fiscal.treasury.gov/rcm',
        impact: 'DIGITAL_TRANSFORMATION'
    }
];

const FiscalServicesMarketplace: React.FC = () => {
    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* EO Alert Banner */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border-l-4 border-amber-500 p-8 rounded-tr-[3rem] rounded-br-[3rem] shadow-2xl relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 p-6 opacity-10">
                    <Zap size={60} className="text-amber-500" />
                </div>
                <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[9px] font-black text-amber-500 uppercase tracking-widest">Executive Order 14247/14249</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Compliance Notice 2026-02</span>
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter max-w-2xl">
                        Modernizing Infrastructure & Enhancing Fraud Prevention
                    </h3>
                    <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-3xl">
                        Directing Treasury to enhance the ability to prevent waste, fraud, and abuse. Agencies are required to implement electronic disbursements and payment verification protocols.
                    </p>
                    <button className="flex items-center gap-2 text-amber-500 text-[10px] font-black uppercase tracking-widest hover:text-amber-400 transition-colors">
                        Visit TFX EO Resources Hub <ArrowRight size={12} />
                    </button>
                </div>
            </motion.div>

            {/* Marketplace Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">FM Marketplace Catalog</h3>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Authorized Fiscal Service Products & Solutions</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text"
                                placeholder="Search Marketplace..."
                                className="pl-12 pr-6 py-3 bg-slate-100 border-none rounded-2xl text-xs font-black uppercase tracking-widest focus:ring-2 focus:ring-indigo-500 transition-all w-64"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service, index) => (
                        <motion.div 
                            key={service.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ y: -5 }}
                            className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-xl hover:shadow-2xl hover:border-indigo-500/20 transition-all flex flex-col justify-between group"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                                        {service.icon}
                                    </div>
                                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em]">{service.category}</span>
                                </div>
                                <h4 className="text-lg font-black text-slate-800 uppercase italic tracking-tighter">{service.title}</h4>
                                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                                    {service.description}
                                </p>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-50 space-y-4">
                                <div className="flex items-center gap-2">
                                    <Cpu size={12} className="text-indigo-400" />
                                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest italic">{service.impact}</span>
                                </div>
                                <a 
                                    href={service.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full py-3 bg-slate-900 group-hover:bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all"
                                >
                                    Access Resource <ExternalLink size={10} />
                                </a>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* QSMO Resources */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
                <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10 flex gap-8 items-center">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg shrink-0 border border-slate-100">
                        <ShoppingBag className="text-indigo-600" size={32} />
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter leading-tight">FM Marketplace Hub</h4>
                        <p className="text-xs text-slate-500 mt-2 font-medium">Coordinate delivery, improved processes, and access to standards-based commercial solutions.</p>
                        <button className="text-indigo-600 text-[10px] font-black uppercase tracking-widest mt-4 flex items-center gap-1 hover:gap-2 transition-all font-sans">
                            Why use the FM Marketplace? <ArrowRight size={12} />
                        </button>
                    </div>
                </div>

                <div className="bg-indigo-600 rounded-[3rem] p-10 text-white relative overflow-hidden group">
                    <div className="absolute bottom-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Search size={100} />
                    </div>
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-2">Service Discovery</p>
                    <h4 className="text-xl font-black italic uppercase leading-tight">Can't find a <br/> solution?</h4>
                    <p className="text-indigo-100 text-xs mt-3 font-medium max-w-xs">Our FM QSMO specialists can help find standard services for your agency's core mission.</p>
                    <button className="mt-6 px-6 py-3 bg-white text-indigo-600 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-xl">
                        Contact FM QSMO Specialist
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FiscalServicesMarketplace;

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Database,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useVaultIndex } from '../contexts/VaultIndexContext';
import {
  searchVaultIndex,
  VAULT_CATEGORY_META,
  VaultAssetCategory,
} from '../utils/vaultSearchIndex';

const CATEGORY_ORDER: VaultAssetCategory[] = [
  'ALL',
  'DEBT_NOTES',
  'COLLATERAL_LOANS',
  'CARDS_RESERVES',
  'TOKENS_POSITIONS',
  'TRUST_HOLDINGS',
  'PHYSICAL_VAULT',
  'AUDIT_LEDGER',
];

type SortOption = 'relevance' | 'value_desc' | 'value_asc' | 'title_asc';

function highlightMatches(text: string, tokens: string[]): React.ReactNode {
  if (!text || tokens.length === 0) return text;
  const escaped = tokens
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark key={idx} className="bg-amber-100 text-slate-900 rounded-xs px-0.5 font-semibold">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function getStatusTextClass(status: string): string {
  const s = status.toUpperCase();
  if (['ACTIVE', 'VERIFIED', 'RECONCILED', 'CONFIRMED', 'PERFECTED', 'SETTLEMENT', 'SETTLED'].some((k) => s.includes(k))) {
    return 'text-emerald-700';
  }
  if (['PENDING', 'IN TRANSIT', 'RESTRICTED'].some((k) => s.includes(k))) {
    return 'text-amber-700';
  }
  if (['DEFAULT', 'COMPROMISED', 'REJECTED', 'FAILED'].some((k) => s.includes(k))) {
    return 'text-rose-700';
  }
  return 'text-slate-600';
}

export const VaultSearchIndex: React.FC = () => {
  const navigate = useNavigate();
  const { searchIndex, isSyncing, refreshIndex } = useVaultIndex();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<VaultAssetCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const searchResult = useMemo(() => {
    return searchVaultIndex(searchIndex, {
      query,
      category: selectedCategory,
      statusFilter,
      sortBy,
    });
  }, [searchIndex, query, selectedCategory, statusFilter, sortBy]);

  const activeCategoryCount = useMemo(() => {
    return CATEGORY_ORDER.filter(
      (cat) => cat !== 'ALL' && (searchIndex.categoryCounts[cat] || 0) > 0
    ).length;
  }, [searchIndex]);

  const visibleCategories = useMemo(() => {
    return CATEGORY_ORDER.filter(
      (cat) =>
        cat === 'ALL' ||
        cat === selectedCategory ||
        (searchIndex.categoryCounts[cat] || 0) > 0
    );
  }, [searchIndex, selectedCategory]);

  const hasActiveFilters =
    query.trim().length > 0 || selectedCategory !== 'ALL' || statusFilter !== 'ALL';

  const handleReset = () => {
    setQuery('');
    setSelectedCategory('ALL');
    setStatusFilter('ALL');
    setSortBy('relevance');
  };

  return (
    <section
      aria-label="CenturionApp Vault Searchable Index"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Database size={18} />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">
              Vault Asset Search Index
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5 tabular-nums">
              {searchResult.totalIndexedCount} indexed records · {activeCategoryCount} active categories · Indexed value ${Math.round(searchIndex.categoryTotalsUsd.ALL).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto">
          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {searchResult.hits.length} matches · {searchResult.durationMs} ms
          </span>
          <button
            type="button"
            onClick={refreshIndex}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Rebuild vault search index"
          >
            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
            Refresh Index
          </button>
        </div>
      </div>

      {/* Search & Controls */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search across all vault assets by name, ID, GIAI, CUSIP, facility, card, custodian, or txHash..."
              aria-label="Search all vault asset categories"
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear vault search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600">
              <SlidersHorizontal size={13} className="text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE_VERIFIED">Active & Verified</option>
                <option value="PERFECTED">Perfected</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort search results"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="value_desc">Value: High to Low</option>
              <option value="value_asc">Value: Low to High</option>
              <option value="title_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5"
          role="tablist"
          aria-label="Filter vault index by asset category"
        >
          {visibleCategories.map((cat) => {
            const count = searchResult.categoryCounts[cat] ?? 0;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{VAULT_CATEGORY_META[cat].shortLabel}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="ml-auto px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Table */}
      {searchResult.hits.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-bold text-slate-800">
            No vault records match {query ? `"${query}"` : 'the active filters'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try searching by asset name, ID, GIAI URN, CUSIP, facility code, or clear active category filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              Reset search & filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Asset & Category</th>
                <th className="py-3 px-4">Identifier</th>
                <th className="py-3 px-4">Custodian / Entity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Valuation / Units</th>
                <th className="py-3 px-6 text-right">Module</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {searchResult.hits.map(({ item }) => {
                const isExpanded = expandedId === item.id;
                return (
                  <React.Fragment key={item.id}>
                    <tr
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-6 align-top">
                        <div className="font-semibold text-slate-900 leading-snug">
                          {highlightMatches(item.title, searchResult.queryTokens)}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.categoryLabel} · {highlightMatches(item.subCategory, searchResult.queryTokens)} · {item.source}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top font-mono text-xs text-slate-700 tabular-nums max-w-[240px] truncate" title={item.identifier}>
                        {highlightMatches(item.identifier, searchResult.queryTokens)}
                      </td>
                      <td className="py-3 px-4 align-top text-xs font-medium text-slate-600 max-w-[200px] truncate" title={item.custodianOrEntity}>
                        {highlightMatches(item.custodianOrEntity, searchResult.queryTokens)}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <span className={`text-xs font-bold uppercase tracking-wide whitespace-nowrap ${getStatusTextClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top text-right font-mono text-xs font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {item.displayValue}
                      </td>
                      <td className="py-3 px-6 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(item.route);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:text-white hover:bg-indigo-600 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                        >
                          Open
                          <ArrowUpRight size={13} />
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={6} className="px-6 py-3 text-xs text-slate-600 border-t border-slate-100">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-x-3">
                              <span className="font-mono text-slate-500">ID: {item.id}</span>
                              <span className="text-slate-300">|</span>
                              <span>Route: <span className="font-mono text-slate-700">{item.route}</span></span>
                              {item.metadata && (
                                <>
                                  <span className="text-slate-300">|</span>
                                  <span>{highlightMatches(item.metadata, searchResult.queryTokens)}</span>
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => navigate(item.route)}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Navigate to {VAULT_CATEGORY_META[item.category].shortLabel} →
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default VaultSearchIndex;

export type VaultAssetCategory =
  | 'ALL'
  | 'COLLATERAL_LOANS'
  | 'DEBT_NOTES'
  | 'CARDS_RESERVES'
  | 'TRUST_HOLDINGS'
  | 'PHYSICAL_VAULT'
  | 'TOKENS_POSITIONS'
  | 'AUDIT_LEDGER';

export interface IndexedVaultItem {
  id: string;
  title: string;
  category: Exclude<VaultAssetCategory, 'ALL'>;
  categoryLabel: string;
  subCategory: string;
  identifier: string;
  custodianOrEntity: string;
  numericValue: number | null;
  displayValue: string;
  status: string;
  route: string;
  source: 'Core Ledger' | 'CAF Engine' | 'Trust Registry' | 'Firestore' | 'Vault Node' | 'Live Feed';
  tags: string[];
  metadata?: string;
}

export interface VaultSearchIndex {
  items: IndexedVaultItem[];
  invertedIndex: Map<string, Set<number>>;
  prefixIndex: Map<string, Set<number>>;
  exactIdentifierMap: Map<string, Set<number>>;
  categoryCounts: Record<VaultAssetCategory, number>;
  categoryTotalsUsd: Record<VaultAssetCategory, number>;
}

export interface VaultSearchHit {
  item: IndexedVaultItem;
  score: number;
  matchedFields: string[];
}

export interface VaultSearchOptions {
  query?: string;
  category?: VaultAssetCategory;
  statusFilter?: string;
  sortBy?: 'relevance' | 'value_desc' | 'value_asc' | 'title_asc';
  limit?: number;
}

export interface VaultSearchResult {
  hits: VaultSearchHit[];
  categoryCounts: Record<VaultAssetCategory, number>;
  totalIndexedCount: number;
  durationMs: number;
  queryTokens: string[];
}

export const VAULT_CATEGORY_META: Record<
  VaultAssetCategory,
  { label: string; shortLabel: string; route: string }
> = {
  ALL: { label: 'All Categories', shortLabel: 'All', route: '/' },
  COLLATERAL_LOANS: { label: 'Collateral & Loans', shortLabel: 'Loans & Collateral', route: '/loans' },
  DEBT_NOTES: { label: 'Debt Notes', shortLabel: 'Debt Notes', route: '/depot/ledger' },
  CARDS_RESERVES: { label: 'Cards & Reserves', shortLabel: 'Cards & Reserves', route: '/payouts' },
  TRUST_HOLDINGS: { label: 'Trust Holdings', shortLabel: 'Trust Holdings', route: '/trust' },
  PHYSICAL_VAULT: { label: 'Physical Vault', shortLabel: 'Physical Vault', route: '/vault' },
  TOKENS_POSITIONS: { label: 'Positions & Tokens', shortLabel: 'Positions & Tokens', route: '/depot/tokens' },
  AUDIT_LEDGER: { label: 'Forensic Audit', shortLabel: 'Audit Hashes', route: '/audit' },
};

const ALL_CATEGORIES: VaultAssetCategory[] = [
  'ALL',
  'COLLATERAL_LOANS',
  'DEBT_NOTES',
  'CARDS_RESERVES',
  'TRUST_HOLDINGS',
  'PHYSICAL_VAULT',
  'TOKENS_POSITIONS',
  'AUDIT_LEDGER',
];

export function tokenizeText(input: string): string[] {
  if (!input) return [];
  const normalized = input.toLowerCase().trim();
  if (!normalized) return [];
  const parts = normalized.split(/[^a-z0-9]+/g).filter(Boolean);
  const unique = new Set<string>();
  for (const part of parts) {
    unique.add(part);
  }
  return Array.from(unique);
}

function addTokenToIndex(map: Map<string, Set<number>>, key: string, itemIdx: number) {
  let set = map.get(key);
  if (!set) {
    set = new Set<number>();
    map.set(key, set);
  }
  set.add(itemIdx);
}

export function createVaultSearchIndex(items: IndexedVaultItem[]): VaultSearchIndex {
  const invertedIndex = new Map<string, Set<number>>();
  const prefixIndex = new Map<string, Set<number>>();
  const exactIdentifierMap = new Map<string, Set<number>>();

  const categoryCounts = {} as Record<VaultAssetCategory, number>;
  const categoryTotalsUsd = {} as Record<VaultAssetCategory, number>;

  for (const cat of ALL_CATEGORIES) {
    categoryCounts[cat] = 0;
    categoryTotalsUsd[cat] = 0;
  }

  items.forEach((item, idx) => {
    categoryCounts.ALL += 1;
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;

    if (typeof item.numericValue === 'number' && Number.isFinite(item.numericValue) && item.category !== 'PHYSICAL_VAULT') {
      categoryTotalsUsd.ALL += item.numericValue;
      categoryTotalsUsd[item.category] = (categoryTotalsUsd[item.category] || 0) + item.numericValue;
    }

    const exactKeys = [item.id, item.identifier].filter(Boolean);
    for (const k of exactKeys) {
      addTokenToIndex(exactIdentifierMap, k.toLowerCase().trim(), idx);
    }

    const searchableText = [
      item.id,
      item.title,
      item.categoryLabel,
      item.subCategory,
      item.identifier,
      item.custodianOrEntity,
      item.status,
      item.source,
      item.metadata || '',
      ...item.tags,
    ].join(' ');

    const tokens = tokenizeText(searchableText);
    for (const token of tokens) {
      addTokenToIndex(invertedIndex, token, idx);

      // Edge n-gram prefixes (length >= 2 up to 12) for fast incremental lookup
      const maxLen = Math.min(token.length, 12);
      for (let len = 2; len <= maxLen; len++) {
        addTokenToIndex(prefixIndex, token.slice(0, len), idx);
      }
    }
  });

  return {
    items,
    invertedIndex,
    prefixIndex,
    exactIdentifierMap,
    categoryCounts,
    categoryTotalsUsd,
  };
}

function getCandidateIndices(index: VaultSearchIndex, queryTokens: string[]): Set<number> {
  if (queryTokens.length === 0) {
    const all = new Set<number>();
    for (let i = 0; i < index.items.length; i++) all.add(i);
    return all;
  }

  // Intersect candidate sets per token; each token matches exact or prefix hits
  let intersected: Set<number> | null = null;

  for (const token of queryTokens) {
    const tokenHits = new Set<number>();

    const exactMatches = index.invertedIndex.get(token);
    if (exactMatches) {
      exactMatches.forEach((idx) => tokenHits.add(idx));
    }

    if (token.length >= 2) {
      const prefixMatches = index.prefixIndex.get(token.slice(0, Math.min(token.length, 12)));
      if (prefixMatches) {
        prefixMatches.forEach((idx) => tokenHits.add(idx));
      }
    } else {
      // Single-char query: check prefix match on items directly
      index.items.forEach((item, idx) => {
        const hay = `${item.id} ${item.title} ${item.identifier}`.toLowerCase();
        if (hay.includes(token)) tokenHits.add(idx);
      });
    }

    // Fallback substring scan for infix hashes/URNs like "a45e77" or "AU001"
    if (token.length >= 3) {
      index.items.forEach((item, idx) => {
        const hay = `${item.id} ${item.identifier} ${item.title} ${item.metadata || ''}`.toLowerCase();
        if (hay.includes(token)) tokenHits.add(idx);
      });
    }

    if (intersected === null) {
      intersected = tokenHits;
    } else {
      const next = new Set<number>();
      intersected.forEach((idx) => {
        if (tokenHits.has(idx)) next.add(idx);
      });
      intersected = next;
    }
  }

  return intersected ?? new Set<number>();
}

export function searchVaultIndex(
  index: VaultSearchIndex,
  options: VaultSearchOptions = {}
): VaultSearchResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const rawQuery = (options.query || '').trim();
  const normalizedQuery = rawQuery.toLowerCase();
  const queryTokens = tokenizeText(rawQuery);
  const activeCategory = options.category || 'ALL';
  const statusFilter = (options.statusFilter || 'ALL').toUpperCase();
  const sortBy = options.sortBy || 'relevance';

  const candidates = getCandidateIndices(index, queryTokens);

  const matchingCounts = {} as Record<VaultAssetCategory, number>;
  for (const cat of ALL_CATEGORIES) {
    matchingCounts[cat] = 0;
  }

  const hits: VaultSearchHit[] = [];

  candidates.forEach((idx) => {
    const item = index.items[idx];

    if (statusFilter !== 'ALL') {
      const st = item.status.toUpperCase();
      if (statusFilter === 'ACTIVE_VERIFIED') {
        if (!['ACTIVE', 'VERIFIED', 'RECONCILED', 'CONFIRMED', 'PERFECTED', 'SETTLEMENT'].includes(st)) {
          return;
        }
      } else if (!st.includes(statusFilter)) {
        return;
      }
    }

    let score = 0;
    const matchedFields = new Set<string>();

    if (!normalizedQuery) {
      score = 1;
    } else {
      const idLow = item.id.toLowerCase();
      const identLow = item.identifier.toLowerCase();
      const titleLow = item.title.toLowerCase();
      const entityLow = item.custodianOrEntity.toLowerCase();
      const subLow = item.subCategory.toLowerCase();
      const metaLow = (item.metadata || '').toLowerCase();
      const tagsLow = item.tags.join(' ').toLowerCase();

      if (idLow === normalizedQuery || identLow === normalizedQuery) {
        score += 140;
        matchedFields.add(idLow === normalizedQuery ? 'id' : 'identifier');
      }

      for (const token of queryTokens) {
        if (idLow.includes(token)) {
          score += idLow.startsWith(token) ? 75 : 45;
          matchedFields.add('id');
        }
        if (identLow.includes(token)) {
          score += identLow.startsWith(token) ? 70 : 45;
          matchedFields.add('identifier');
        }
        if (titleLow.includes(token)) {
          score += titleLow.startsWith(token) ? 60 : 35;
          matchedFields.add('title');
        }
        if (entityLow.includes(token)) {
          score += 24;
          matchedFields.add('custodian');
        }
        if (subLow.includes(token) || item.categoryLabel.toLowerCase().includes(token)) {
          score += 18;
          matchedFields.add('category');
        }
        if (metaLow.includes(token) || tagsLow.includes(token)) {
          score += 14;
          matchedFields.add('metadata');
        }
      }
    }

    if (score <= 0) return;

    matchingCounts.ALL += 1;
    matchingCounts[item.category] = (matchingCounts[item.category] || 0) + 1;

    if (activeCategory !== 'ALL' && item.category !== activeCategory) {
      return;
    }

    hits.push({
      item,
      score,
      matchedFields: Array.from(matchedFields),
    });
  });

  hits.sort((a, b) => {
    if (sortBy === 'value_desc') {
      const valA = a.item.numericValue ?? -1;
      const valB = b.item.numericValue ?? -1;
      if (valB !== valA) return valB - valA;
    } else if (sortBy === 'value_asc') {
      const valA = a.item.numericValue ?? Number.MAX_SAFE_INTEGER;
      const valB = b.item.numericValue ?? Number.MAX_SAFE_INTEGER;
      if (valA !== valB) return valA - valB;
    } else if (sortBy === 'title_asc') {
      return a.item.title.localeCompare(b.item.title);
    }

    if (b.score !== a.score) return b.score - a.score;
    const valA = a.item.numericValue ?? 0;
    const valB = b.item.numericValue ?? 0;
    if (valB !== valA) return valB - valA;
    return a.item.title.localeCompare(b.item.title);
  });

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    hits: options.limit ? hits.slice(0, options.limit) : hits,
    categoryCounts: matchingCounts,
    totalIndexedCount: index.items.length,
    durationMs: Math.max(0.1, Math.round((endTime - startTime) * 10) / 10),
    queryTokens,
  };
}

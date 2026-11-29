import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { backendCore } from '../services/backendCore';
import {
  INITIAL_FACILITY_LOANS,
  INITIAL_SYSTEMACCOUNTING_POSITIONS,
  scaledToDecimal,
} from '../lib/systemaccounting';
import {
  liveAssets,
  liveCreditProducts,
  liveDebtInstruments,
  liveTokens,
} from '../liveData';
import {
  createVaultSearchIndex,
  IndexedVaultItem,
  VaultSearchIndex,
} from '../utils/vaultSearchIndex';

export interface PhysicalVaultAssetInput {
  assetType: string;
  quantity: number;
  unit: string;
  complianceStandard: string;
  notes?: string;
  status?: string;
}

interface TrustStoredAsset {
  id: string;
  name: string;
  type: string;
  identifier: string;
  institution: string;
  valueUsd: number;
  status: string;
}

interface TrustStoredDocument {
  id: string;
  name: string;
  category: string;
  version: string;
  uploadedBy: string;
  sha256Hash: string;
  status: string;
}

interface VaultIndexContextValue {
  searchIndex: VaultSearchIndex;
  items: IndexedVaultItem[];
  isSyncing: boolean;
  lastSyncedAt: string;
  refreshIndex: () => void;
  registerVaultAssets: (assets: PhysicalVaultAssetInput[]) => void;
}

const VaultIndexContext = createContext<VaultIndexContextValue | null>(null);

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function safeReadLocalStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw || raw === 'null' || raw === 'undefined') return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export const VaultIndexProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [physicalVaultAssets, setPhysicalVaultAssets] = useState<PhysicalVaultAssetInput[]>([]);
  const [firestoreItems, setFirestoreItems] = useState<IndexedVaultItem[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date().toISOString());

  const refreshIndex = useCallback(() => {
    setRefreshTick((t) => t + 1);
    setLastSyncedAt(new Date().toISOString());
  }, []);

  const registerVaultAssets = useCallback((assets: PhysicalVaultAssetInput[]) => {
    setPhysicalVaultAssets(assets);
    setLastSyncedAt(new Date().toISOString());
  }, []);

  // Listen for cross-tab localStorage updates or explicit app events
  useEffect(() => {
    const onStorageOrUpdate = () => refreshIndex();
    window.addEventListener('storage', onStorageOrUpdate);
    window.addEventListener('vault-index-updated', onStorageOrUpdate);
    return () => {
      window.removeEventListener('storage', onStorageOrUpdate);
      window.removeEventListener('vault-index-updated', onStorageOrUpdate);
    };
  }, [refreshIndex]);

  // Read-only enrichment from tenant-operational Firestore collections only for verified authenticated users
  useEffect(() => {
    let cancelled = false;

    const loadFirestoreAssets = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        return;
      }

      setIsSyncing(true);
      const collected: IndexedVaultItem[] = [];

      const safeFetchCollection = async (
        colName: string,
        mapper: (id: string, data: Record<string, any>) => IndexedVaultItem | null
      ) => {
        try {
          const snap = await getDocs(query(collection(db, colName), limit(50)));
          snap.forEach((docSnap) => {
            const mapped = mapper(docSnap.id, docSnap.data() as Record<string, any>);
            if (mapped) collected.push(mapped);
          });
        } catch {
          // Permission-scoped or offline — safely skipped without disrupting local index
        }
      };

      await Promise.all([
        safeFetchCollection('assets', (id, d) => {
          const val = Number(d.valueUsd ?? d.value ?? d.appraisedValue ?? 0);
          return {
            id: `fs-asset-${id}`,
            title: String(d.name || d.title || d.assetType || id),
            category: 'PHYSICAL_VAULT',
            categoryLabel: 'Physical Vault',
            subCategory: String(d.type || d.assetType || 'Vault Asset'),
            identifier: String(d.giai || d.identifier || id),
            custodianOrEntity: String(d.custodian || d.institution || 'Firestore Custody'),
            numericValue: Number.isFinite(val) && val > 0 ? val : null,
            displayValue:
              Number.isFinite(val) && val > 0
                ? formatUsd(val)
                : d.quantity
                  ? `${Number(d.quantity).toLocaleString()} ${d.unit || 'units'}`
                  : 'Recorded',
            status: String(d.status || 'VERIFIED').toUpperCase(),
            route: '/vault',
            source: 'Firestore',
            tags: ['firestore', 'vault', String(d.complianceStandard || ''), String(d.giai || '')].filter(Boolean),
            metadata: d.notes ? String(d.notes) : undefined,
          };
        }),
        safeFetchCollection('ip_assets', (id, d) => {
          const val = Number(d.valuation ?? d.valueUsd ?? 0);
          return {
            id: `fs-ip-${id}`,
            title: String(d.title || d.name || id),
            category: 'TRUST_HOLDINGS',
            categoryLabel: 'Trust Holdings',
            subCategory: 'Intellectual Property',
            identifier: String(d.patentNumber || d.registrationId || id),
            custodianOrEntity: String(d.owner || d.jurisdiction || 'IP Registry'),
            numericValue: Number.isFinite(val) && val > 0 ? val : null,
            displayValue: Number.isFinite(val) && val > 0 ? formatUsd(val) : 'Registered',
            status: String(d.status || 'ACTIVE').toUpperCase(),
            route: '/trust',
            source: 'Firestore',
            tags: ['ip', 'patent', 'trust'],
          };
        }),
        safeFetchCollection('mdes_tokens', (id, d) => ({
          id: `fs-mdes-${id}`,
          title: String(d.cardName || d.tokenType || `Network Token ${d.lastFour || id}`),
          category: 'TOKENS_POSITIONS',
          categoryLabel: 'Positions & Tokens',
          subCategory: 'Network Token',
          identifier: String(d.tokenUniqueReference || d.vtsTraceId || id),
          custodianOrEntity: String(d.walletProvider || d.network || 'Token Vault'),
          numericValue: null,
          displayValue: d.lastFour ? `•••• ${d.lastFour}` : 'Tokenized',
          status: String(d.status || 'ACTIVE').toUpperCase(),
          route: '/depot/tokens',
          source: 'Firestore',
          tags: ['mdes', 'token', String(d.lastFour || '')].filter(Boolean),
        })),
        safeFetchCollection('treasury_accounts', (id, d) => {
          const bal = Number(d.balance ?? d.balanceUsd ?? 0);
          return {
            id: `fs-treasury-${id}`,
            title: String(d.accountName || d.name || id),
            category: 'TRUST_HOLDINGS',
            categoryLabel: 'Trust Holdings',
            subCategory: 'Treasury Account',
            identifier: String(d.accountNumber || d.routingNumber || id),
            custodianOrEntity: String(d.institution || 'Treasury Custody'),
            numericValue: Number.isFinite(bal) ? bal : null,
            displayValue: Number.isFinite(bal) ? formatUsd(bal) : 'Active',
            status: String(d.status || 'ACTIVE').toUpperCase(),
            route: '/trust',
            source: 'Firestore',
            tags: ['treasury', 'account'],
          };
        }),
      ]);

      if (!cancelled) {
        setFirestoreItems(collected);
        setIsSyncing(false);
        setLastSyncedAt(new Date().toISOString());
      }
    };

    loadFirestoreAssets();
    const unsub = auth.onAuthStateChanged(() => {
      loadFirestoreAssets();
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [refreshTick]);

  const items = useMemo<IndexedVaultItem[]>(() => {
    const state = backendCore.getState();
    const collected: IndexedVaultItem[] = [];
    const seenIds = new Set<string>();

    const pushUnique = (item: IndexedVaultItem) => {
      if (seenIds.has(item.id)) return;
      seenIds.add(item.id);
      collected.push(item);
    };

    // 1. Debt Instruments (Core Ledger + Live Feed)
    for (const note of state.debtInstruments) {
      pushUnique({
        id: `debt-${note.id}`,
        title: note.name,
        category: 'DEBT_NOTES',
        categoryLabel: 'Debt Notes',
        subCategory: 'Canonical Debt Note',
        identifier: note.id.toUpperCase(),
        custodianOrEntity: 'JMG REMIC Secured Depot',
        numericValue: note.value,
        displayValue: formatUsd(note.value),
        status: 'ACTIVE',
        route: `/depot/note/${note.id}`,
        source: 'Core Ledger',
        tags: ['debt', 'promissory', 'remic', 'series'],
        metadata: 'Secured canonical promissory debt instrument',
      });
    }

    for (const d of liveDebtInstruments as any[]) {
      const val = Number(d.principal ?? d.value ?? 0);
      pushUnique({
        id: `live-debt-${d.id}`,
        title: String(d.name || d.id),
        category: 'DEBT_NOTES',
        categoryLabel: 'Debt Notes',
        subCategory: String(d.tranche || 'Promissory Note'),
        identifier: [d.cusip, d.isin, d.id].filter(Boolean).join(' · '),
        custodianOrEntity: 'Secured Depot Registry',
        numericValue: Number.isFinite(val) ? val : null,
        displayValue: Number.isFinite(val) ? formatUsd(val) : 'Registered',
        status: 'ACTIVE',
        route: `/depot/note/${d.id}`,
        source: 'Live Feed',
        tags: ['cusip', 'isin', 'tranche', String(d.tranche || '')].filter(Boolean),
        metadata: d.maturityDate ? `Maturity ${d.maturityDate}` : undefined,
      });
    }

    // 2. CAF Loan Facilities & Perfected Collateral
    for (const fac of INITIAL_FACILITY_LOANS) {
      pushUnique({
        id: `fac-${fac.facilityId}`,
        title: `${fac.borrower} Credit Facility`,
        category: 'COLLATERAL_LOANS',
        categoryLabel: 'Collateral & Loans',
        subCategory: 'Syndicated Facility',
        identifier: fac.facilityId,
        custodianOrEntity: fac.agent,
        numericValue: fac.commitment,
        displayValue: `${formatUsd(fac.commitment)} (${formatUsd(fac.drawn)} drawn)`,
        status: fac.status,
        route: '/loans',
        source: 'CAF Engine',
        tags: ['facility', 'loan', 'caf', fac.borrower, fac.agent],
        metadata: `Undrawn ${formatUsd(fac.undrawn)} · LTV ${(fac.metrics.currentLtv * 100).toFixed(1)}% · Maturity ${fac.maturity}`,
      });

      for (const col of fac.collateral) {
        pushUnique({
          id: `col-${col.collateralId}`,
          title: col.asset,
          category: 'COLLATERAL_LOANS',
          categoryLabel: 'Collateral & Loans',
          subCategory: `Priority ${col.priority} Collateral`,
          identifier: `${col.collateralId} · ${col.facilityId}`,
          custodianOrEntity: fac.borrower,
          numericValue: col.eligibleValue,
          displayValue: `${formatUsd(col.eligibleValue)} eligible`,
          status: col.status,
          route: '/loans',
          source: 'CAF Engine',
          tags: ['collateral', 'perfected', fac.facilityId, col.collateralId],
          metadata: `Appraised ${formatUsd(col.appraisedValue)} · Haircut ${(col.haircut * 100).toFixed(0)}%`,
        });
      }
    }

    // 3. Payout Cards & Reserve Pockets
    for (const card of state.payoutCards) {
      pushUnique({
        id: `card-${card.id}`,
        title: card.holder,
        category: 'CARDS_RESERVES',
        categoryLabel: 'Cards & Reserves',
        subCategory: 'Fiduciary Card Node',
        identifier: `CARD •••• ${card.lastFour} (${card.id})`,
        custodianOrEntity: 'Payout Engine',
        numericValue: card.balance,
        displayValue: formatUsd(card.balance),
        status: card.status.toUpperCase(),
        route: '/payouts',
        source: 'Core Ledger',
        tags: ['card', 'payout', card.lastFour, `${card.pockets.length} pockets`],
        metadata: `${card.pockets.length} reserve pockets linked`,
      });

      for (const pocket of card.pockets) {
        pushUnique({
          id: `pocket-${card.id}-${pocket.id}`,
          title: pocket.name,
          category: 'CARDS_RESERVES',
          categoryLabel: 'Cards & Reserves',
          subCategory: 'Card Reserve Pocket',
          identifier: `${pocket.id.toUpperCase()} · •••• ${card.lastFour}`,
          custodianOrEntity: card.holder,
          numericValue: pocket.balance,
          displayValue: formatUsd(pocket.balance),
          status: card.status.toUpperCase(),
          route: '/payouts',
          source: 'Core Ledger',
          tags: ['pocket', 'reserve', card.lastFour, pocket.name],
          metadata: `Sub-ledger of ${card.holder}`,
        });
      }
    }

    for (const ptx of state.payoutTransactions) {
      pushUnique({
        id: `ptx-${ptx.id}`,
        title: `${ptx.type.replace(/_/g, ' ')}`,
        category: 'CARDS_RESERVES',
        categoryLabel: 'Cards & Reserves',
        subCategory: 'Settlement Activity',
        identifier: ptx.id.toUpperCase(),
        custodianOrEntity: ptx.details?.merchant || ptx.details?.source || ptx.cardId || 'Payout Mesh',
        numericValue: typeof ptx.amount === 'number' ? ptx.amount : null,
        displayValue: typeof ptx.amount === 'number' && ptx.amount > 0 ? formatUsd(ptx.amount) : 'Provisioned',
        status: String(ptx.details?.status || 'SETTLED').toUpperCase(),
        route: '/payouts',
        source: 'Core Ledger',
        tags: ['payout', 'settlement', ptx.type, String(ptx.details?.tokenRef || '')].filter(Boolean),
        metadata: ptx.details?.channel || ptx.details?.authCode || ptx.details?.tokenRef,
      });
    }

    // 4. Fiduciary Beneficiaries & Systemaccounting Settlement Positions
    for (const holder of state.tokenHolders) {
      pushUnique({
        id: `holder-${holder.id}`,
        title: `${holder.name} Fiduciary Wallet`,
        category: 'TOKENS_POSITIONS',
        categoryLabel: 'Positions & Tokens',
        subCategory: holder.role,
        identifier: `FID-WALLET-${holder.id.padStart(3, '0')}`,
        custodianOrEntity: 'JMG REMIC Trust',
        numericValue: null,
        displayValue: 'Verified Holder',
        status: 'VERIFIED',
        route: '/depot/tokens',
        source: 'Core Ledger',
        tags: ['beneficiary', 'fiduciary', 'wallet', holder.name],
      });
    }

    for (const pos of INITIAL_SYSTEMACCOUNTING_POSITIONS) {
      const dec = scaledToDecimal(pos.quantity, pos.scale);
      pushUnique({
        id: `pos-${pos.owner}`,
        title: pos.owner,
        category: 'TOKENS_POSITIONS',
        categoryLabel: 'Positions & Tokens',
        subCategory: pos.claimType,
        identifier: pos.instrument,
        custodianOrEntity: 'Systemaccounting Kernel',
        numericValue: dec,
        displayValue: formatUsd(dec),
        status: 'SETTLEMENT',
        route: '/loans',
        source: 'CAF Engine',
        tags: ['settlement', 'position', pos.instrument, pos.instrumentType],
        metadata: `Fixed-scale precision (${pos.scale})`,
      });
    }

    for (const token of liveTokens as any[]) {
      const supply = Number(token.supply ?? 0);
      pushUnique({
        id: `token-${token.id}`,
        title: String(token.name || token.symbol || token.id),
        category: 'TOKENS_POSITIONS',
        categoryLabel: 'Positions & Tokens',
        subCategory: `${token.type || 'Asset'} Token`,
        identifier: [token.symbol, token.cusip, token.isin].filter(Boolean).join(' · '),
        custodianOrEntity: 'Asset Token Ledger',
        numericValue: Number.isFinite(supply) && supply > 0 ? supply : null,
        displayValue: Number.isFinite(supply) ? `${supply.toLocaleString()} units` : 'Active',
        status: 'ACTIVE',
        route: '/depot/tokens',
        source: 'Live Feed',
        tags: ['token', String(token.symbol || ''), String(token.cusip || ''), String(token.isin || '')].filter(Boolean),
      });
    }

    for (const asset of liveAssets as any[]) {
      const val = Number(asset.value ?? 0);
      pushUnique({
        id: `live-asset-${asset.id}`,
        title: String(asset.name || asset.id),
        category: 'PHYSICAL_VAULT',
        categoryLabel: 'Physical Vault',
        subCategory: String(asset.type || 'Vault Asset'),
        identifier: String(asset.id),
        custodianOrEntity: String(asset.jurisdiction || 'REMIC Custody'),
        numericValue: Number.isFinite(val) ? val : null,
        displayValue: Number.isFinite(val) ? formatUsd(val) : 'Custodied',
        status: 'VERIFIED',
        route: '/vault',
        source: 'Live Feed',
        tags: ['asset', String(asset.type || ''), String(asset.jurisdiction || '')].filter(Boolean),
      });
    }

    for (const prod of liveCreditProducts as any[]) {
      pushUnique({
        id: `prod-${prod.token || prod.id}`,
        title: String(prod.name || prod.id),
        category: 'COLLATERAL_LOANS',
        categoryLabel: 'Collateral & Loans',
        subCategory: 'Credit Product',
        identifier: String(prod.token || prod.id),
        custodianOrEntity: 'Credit Control',
        numericValue: prod.credit_line?.max ? Number(prod.credit_line.max) : null,
        displayValue: prod.credit_line?.max ? `Up to ${formatUsd(Number(prod.credit_line.max))}` : 'Configured',
        status: String(prod.status || 'ACTIVE').toUpperCase(),
        route: '/products',
        source: 'Live Feed',
        tags: ['credit', 'marqeta', String(prod.product_type || '')].filter(Boolean),
      });
    }

    // 5. Trust Management localStorage Holdings & Documents
    const trustAssets = safeReadLocalStorage<TrustStoredAsset[]>('trust_management_assets_v1', []);
    if (Array.isArray(trustAssets)) {
      for (const ta of trustAssets) {
        if (!ta || !ta.name) continue;
        pushUnique({
          id: `trust-asset-${ta.id}`,
          title: ta.name,
          category: 'TRUST_HOLDINGS',
          categoryLabel: 'Trust Holdings',
          subCategory: ta.type || 'Trust Asset',
          identifier: ta.identifier || ta.id,
          custodianOrEntity: ta.institution || 'Trust Custody',
          numericValue: typeof ta.valueUsd === 'number' ? ta.valueUsd : null,
          displayValue: typeof ta.valueUsd === 'number' ? formatUsd(ta.valueUsd) : 'Recorded',
          status: String(ta.status || 'ACTIVE').toUpperCase(),
          route: '/trust',
          source: 'Trust Registry',
          tags: ['trust', ta.type || '', ta.identifier || '', ta.institution || ''].filter(Boolean),
        });
      }
    }

    const trustDocs = safeReadLocalStorage<TrustStoredDocument[]>('trust_management_documents_v1', []);
    if (Array.isArray(trustDocs)) {
      for (const td of trustDocs) {
        if (!td || !td.name) continue;
        pushUnique({
          id: `trust-doc-${td.id}`,
          title: td.name,
          category: 'TRUST_HOLDINGS',
          categoryLabel: 'Trust Holdings',
          subCategory: td.category || 'Trust Document',
          identifier: `${td.id} · ${td.sha256Hash?.slice(0, 12) || td.version}`,
          custodianOrEntity: td.uploadedBy || 'Trust Registry',
          numericValue: null,
          displayValue: td.version || 'Recorded',
          status: String(td.status || 'VERIFIED').toUpperCase(),
          route: '/trust',
          source: 'Trust Registry',
          tags: ['document', 'deed', td.category || '', td.sha256Hash || ''].filter(Boolean),
        });
      }
    }

    // 6. Live Physical Vault Assets synced from VaultManager (ledger_105)
    for (let i = 0; i < physicalVaultAssets.length; i++) {
      const pa = physicalVaultAssets[i];
      pushUnique({
        id: `vault-105-${i}-${pa.assetType}`,
        title: pa.assetType,
        category: 'PHYSICAL_VAULT',
        categoryLabel: 'Physical Vault',
        subCategory: pa.complianceStandard || 'Physical Bullion',
        identifier: `LEDGER-105 · ${pa.quantity.toLocaleString()} ${pa.unit}`,
        custodianOrEntity: 'Zero-Trust Vault Node 105',
        numericValue: null,
        displayValue: `${pa.quantity.toLocaleString()} ${pa.unit}`,
        status: String(pa.status || 'VERIFIED').toUpperCase(),
        route: '/vault',
        source: 'Vault Node',
        tags: ['bullion', 'ledger_105', pa.unit, pa.complianceStandard].filter(Boolean),
        metadata: pa.notes,
      });
    }

    // 7. Authenticated Firestore Enrichment
    for (const fsItem of firestoreItems) {
      pushUnique(fsItem);
    }

    // 8. Forensic Audit Trail Hashes
    for (const log of state.auditLogs) {
      pushUnique({
        id: `audit-${log.id}`,
        title: `${String(log.type).replace(/_/g, ' ')} Event`,
        category: 'AUDIT_LEDGER',
        categoryLabel: 'Forensic Audit',
        subCategory: log.network || 'MONAD MAINNET',
        identifier: log.txHash || log.id,
        custodianOrEntity: `${log.origin || 'System'} → ${log.destination || 'Vault'}`,
        numericValue: null,
        displayValue: log.amount || `Block #${log.blockNumber || 0}`,
        status: String(log.status || 'CONFIRMED').toUpperCase(),
        route: '/audit',
        source: 'Core Ledger',
        tags: ['audit', 'hash', log.network || '', String(log.blockNumber || '')].filter(Boolean),
        metadata: log.blockNumber ? `Block ${log.blockNumber} · ${log.gasUsed || ''}` : undefined,
      });
    }

    return collected;
  }, [physicalVaultAssets, firestoreItems, refreshTick]);

  const searchIndex = useMemo(() => createVaultSearchIndex(items), [items]);

  const value = useMemo<VaultIndexContextValue>(
    () => ({
      searchIndex,
      items,
      isSyncing,
      lastSyncedAt,
      refreshIndex,
      registerVaultAssets,
    }),
    [searchIndex, items, isSyncing, lastSyncedAt, refreshIndex, registerVaultAssets]
  );

  return <VaultIndexContext.Provider value={value}>{children}</VaultIndexContext.Provider>;
};

export function useVaultIndex(): VaultIndexContextValue {
  const ctx = useContext(VaultIndexContext);
  if (!ctx) {
    throw new Error('useVaultIndex must be used inside VaultIndexProvider');
  }
  return ctx;
}

export function useOptionalVaultIndex(): VaultIndexContextValue | null {
  return useContext(VaultIndexContext);
}

import type {
  DictionaryEntry,
  DictionarySearchItem,
  ExternalCacheMetadataRecord,
  ExternalCacheStatus,
} from '../../src/types/kamus';

export interface ExternalCacheMetadataStore {
  getMetadata(providerName: string, wordSlug: string): Promise<ExternalCacheMetadataRecord | null>;
  upsertMetadata(
    record: Omit<ExternalCacheMetadataRecord, 'id'>
  ): Promise<ExternalCacheMetadataRecord>;
  listMetadata(limit?: number): Promise<ExternalCacheMetadataRecord[]>;
  clearMetadata(providerName?: string): Promise<void>;
}

export class InMemoryExternalCacheMetadataStore implements ExternalCacheMetadataStore {
  private readonly records = new Map<string, ExternalCacheMetadataRecord>();

  private key(providerName: string, wordSlug: string): string {
    return `${providerName}::${wordSlug}`;
  }

  async getMetadata(
    providerName: string,
    wordSlug: string
  ): Promise<ExternalCacheMetadataRecord | null> {
    return this.records.get(this.key(providerName, wordSlug)) || null;
  }

  async upsertMetadata(
    record: Omit<ExternalCacheMetadataRecord, 'id'>
  ): Promise<ExternalCacheMetadataRecord> {
    const k = this.key(record.providerName, record.wordSlug);
    const existing = this.records.get(k);
    const saved: ExternalCacheMetadataRecord = {
      id: existing?.id || `ext-cache-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...record,
    };
    this.records.set(k, saved);
    return saved;
  }

  async listMetadata(limit = 50): Promise<ExternalCacheMetadataRecord[]> {
    return [...this.records.values()]
      .sort((a, b) => b.retrievedAt.localeCompare(a.retrievedAt))
      .slice(0, limit);
  }

  async clearMetadata(providerName?: string): Promise<void> {
    if (!providerName) {
      this.records.clear();
      return;
    }
    for (const [k, v] of this.records.entries()) {
      if (v.providerName === providerName) {
        this.records.delete(k);
      }
    }
  }
}

interface EntryCacheRecord {
  status: 'found' | 'not_found';
  entry: DictionaryEntry | null;
  suggestions: DictionarySearchItem[];
  etag?: string;
  expiresAtMs: number;
}

interface SearchCacheRecord {
  items: DictionarySearchItem[];
  expiresAtMs: number;
}

const MAX_ENTRY_CACHE_SIZE = 300;
const MAX_SEARCH_CACHE_SIZE = 300;

export class DictionaryCache {
  private readonly entryCache = new Map<string, EntryCacheRecord>();
  private readonly searchCache = new Map<string, SearchCacheRecord>();
  private readonly nowFn: () => number;
  private readonly metadataStore: ExternalCacheMetadataStore;

  constructor(opts?: {
    nowFn?: () => number;
    metadataStore?: ExternalCacheMetadataStore;
  }) {
    this.nowFn = opts?.nowFn || Date.now;
    this.metadataStore = opts?.metadataStore || new InMemoryExternalCacheMetadataStore();
  }

  private entryKey(providerName: string, slug: string): string {
    return `${providerName}::entry::${slug}`;
  }

  private searchKey(providerName: string, normalizedQuery: string, limit: number): string {
    return `${providerName}::search::${normalizedQuery.toLowerCase()}::${limit}`;
  }

  getEntry(providerName: string, slug: string): EntryCacheRecord | null {
    const key = this.entryKey(providerName, slug);
    const rec = this.entryCache.get(key);
    if (!rec) return null;
    if (rec.expiresAtMs <= this.nowFn()) {
      return null;
    }
    return rec;
  }

  getStaleEntryForEtag(providerName: string, slug: string): EntryCacheRecord | null {
    return this.entryCache.get(this.entryKey(providerName, slug)) || null;
  }

  setEntry(providerName: string, slug: string, record: EntryCacheRecord): void {
    const key = this.entryKey(providerName, slug);
    if (this.entryCache.size >= MAX_ENTRY_CACHE_SIZE && !this.entryCache.has(key)) {
      const oldest = this.entryCache.keys().next().value;
      if (oldest) this.entryCache.delete(oldest);
    }
    this.entryCache.set(key, record);
  }

  getSearch(providerName: string, normalizedQuery: string, limit: number): DictionarySearchItem[] | null {
    const key = this.searchKey(providerName, normalizedQuery, limit);
    const rec = this.searchCache.get(key);
    if (!rec) return null;
    if (rec.expiresAtMs <= this.nowFn()) {
      this.searchCache.delete(key);
      return null;
    }
    return rec.items;
  }

  setSearch(
    providerName: string,
    normalizedQuery: string,
    limit: number,
    items: DictionarySearchItem[],
    ttlMs: number
  ): void {
    const key = this.searchKey(providerName, normalizedQuery, limit);
    if (this.searchCache.size >= MAX_SEARCH_CACHE_SIZE && !this.searchCache.has(key)) {
      const oldest = this.searchCache.keys().next().value;
      if (oldest) this.searchCache.delete(oldest);
    }
    this.searchCache.set(key, {
      items,
      expiresAtMs: this.nowFn() + ttlMs,
    });
  }

  async getPersistedMetadata(
    providerName: string,
    slug: string
  ): Promise<ExternalCacheMetadataRecord | null> {
    return this.metadataStore.getMetadata(providerName, slug).catch(() => null);
  }

  async recordMetadata(
    providerName: string,
    slug: string,
    sourceUrl: string,
    cacheStatus: ExternalCacheStatus,
    expiresAtIso: string
  ): Promise<void> {
    await this.metadataStore
      .upsertMetadata({
        providerName,
        wordSlug: slug,
        sourceUrl,
        retrievedAt: new Date(this.nowFn()).toISOString(),
        expiresAt: expiresAtIso,
        cacheStatus,
        licensePermission: 'lookup_only',
      })
      .catch(() => {});
  }

  async listMetadata(limit = 50): Promise<ExternalCacheMetadataRecord[]> {
    return this.metadataStore.listMetadata(limit).catch(() => []);
  }

  async clear(providerName?: string): Promise<void> {
    if (!providerName) {
      this.entryCache.clear();
      this.searchCache.clear();
      await this.metadataStore.clearMetadata();
      return;
    }
    for (const k of this.entryCache.keys()) {
      if (k.startsWith(`${providerName}::`)) this.entryCache.delete(k);
    }
    for (const k of this.searchCache.keys()) {
      if (k.startsWith(`${providerName}::`)) this.searchCache.delete(k);
    }
    await this.metadataStore.clearMetadata(providerName);
  }
}

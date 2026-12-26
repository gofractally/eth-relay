// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export type StatusVariables = Record<string, never>;

/** The data of the answer: what `read` gives as `data`. */
export interface StatusData {
  /**
   * The Ethereum relay: whether it is set up on this network, which
   * Ethereum network it follows, the beacon block it holds as final
   * (its slot, its root, the slot's time), its sync-committee period,
   * how many execution headers it holds of how many at most, when it
   * goes stale and when it can no longer be moved on, and whether it
   * is stopped. Anybody's to see. Answered again each time finality
   * moves on, and when the relay is set up, takes a header or stops
   * (the service says its state to everybody; no read).
   */
  relay: {
    /** False until the relay is set up on this network: the rest is empty. */
    ready: boolean;
    /**
     * Which Ethereum network: its genesis validators root (64 hex
     * digits).
     */
    network: string;
    /** The slot of the finalized beacon block. */
    slot: bigint;
    /** That block's root (64 hex digits). */
    root: string;
    /** That slot's time (seconds since 1970). */
    time: bigint;
    /** The sync-committee period the relay is in. */
    period: bigint;
    /** How many execution headers the relay holds. */
    kept: number;
    /**
     * The most it holds: with that many held, each header taken puts
     * the oldest taken out.
     */
    capacity: number;
    /**
     * From this time of the chain's clock on (seconds since 1970) the
     * relay is stale, until finality moves on: no proof counts.
     */
    staleAt: bigint;
    /**
     * From this time on no finality update is taken: the finalized
     * block is too old to trust what follows it.
     */
    expiresAt: bigint;
    /** The relay is stopped: nothing is taken and no proof counts. */
    paused: boolean;
    /** Why it stopped, in the service's words; empty while it runs. */
    reason: string;
  } | null;
  /**
   * The execution headers the relay took last, the newest taken
   * first: at most 100, and no more than the relay holds. Each with
   * its block's number and hash. A header proven final is taken with
   * the finality that proves it; the parent of a held header is taken
   * when somebody brings it. Anybody's to see. Answered again as the
   * relay takes each header (the service says each to everybody; no
   * read).
   */
  headers: {
    /** The block's number. */
    number: bigint;
    /** The block's hash (64 hex digits). */
    hash: string;
  }[] | null;
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(statusArtifact, { scalars })`). */
export const statusArtifact =
  "cHFsYQEsAAAAcAEAABIAAAAAEAwAAAABAAIAAwAEAAUABgAHAAgACQAKAAsAARACAAAAAQA8T0M69MgQHCoDAAB7ImsiOlsicmVsYXkiLCJyZWFkeSIsIm5ldHdvcmsiLCJzbG90Iiwicm9vdCIsInRpbWUiLCJwZXJpb2QiLCJrZXB0IiwiY2FwYWNpdHkiLCJzdGFsZUF0IiwiZXhwaXJlc0F0IiwicGF1c2VkIiwicmVhc29uIiwiaGVhZGVycyIsIm51bWJlciIsImhhc2giXSwidSI6WzAsMiwzLDQsNSw2LDcsOCw5LDEwLDExLDEyLDEzLDE0LDE2LDE3XSwicCI6WzIsNSwyLDEzLDIsMTksMiwyNywyLDMyLDIsMzcsMiw0MiwyLDQ5LDIsNTQsMiw2MywyLDcxLDIsODEsMiw4OCwzLDUsMywxNSwzLDIyXSwidiI6W10sIm4iOlt7ImsiOiJyIiwidyI6NCwibSI6W1sicmVsYXkiLDEsLTEsMV0sWyJoZWFkZXJzIiw4LC0xLDFdXSwiaCI6MX0seyJrIjoibyIsInQiOjIsInoiOjF9LHsiayI6Im8iLCJ0IjozfSx7ImsiOiJyIiwidyI6NCwibSI6W1sicmVhZHkiLDQsMSwwXSxbIm5ldHdvcmsiLDUsLTEsMF0sWyJzbG90Iiw2LDgsMF0sWyJyb290Iiw1LC0xLDBdLFsidGltZSIsNiw4LDBdLFsicGVyaW9kIiw2LDgsMF0sWyJrZXB0Iiw3LDQsMF0sWyJjYXBhY2l0eSIsNyw0LDBdLFsic3RhbGVBdCIsNiw4LDBdLFsiZXhwaXJlc0F0Iiw2LDgsMF0sWyJwYXVzZWQiLDQsMSwwXSxbInJlYXNvbiIsNSwtMSwwXV0sImgiOjF9LHsiayI6ImIifSx7ImsiOiJzIn0seyJrIjoiaSIsInMiOjh9LHsiayI6ImkiLCJzIjo0fSx7ImsiOiJvIiwidCI6OSwieiI6MX0seyJrIjoibCIsInQiOjEwLCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjQsIm0iOltbIm51bWJlciIsNiw4LDBdLFsiaGFzaCIsNSwtMSwwXV0sImgiOjF9XSwiZCI6MCwiaCI6MTU2NzIyNTg1N30=";

/**
 * The query, prepared:
 *
 *     {
 *         relay { ready network slot root time period kept capacity staleAt expiresAt paused reason }
 *         headers { number hash }
 *     }
 */
export const statusQuery: PqlTypedQuery<StatusVariables, StatusData> = /* @__PURE__ */ pqlQuery(statusArtifact);

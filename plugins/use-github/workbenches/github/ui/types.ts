export type ItemKind = "issue" | "pr";
export type KindFilter = "all" | ItemKind;
export type ScopeFilter =
  "involves" | "author" | "assignee" | "review-requested";
export type StateFilter = "open" | "closed" | "all";
export type ItemState = "open" | "closed" | "merged";

export interface GhLabel {
  name: string;
  color?: string;
  description?: string;
}

export interface GhUserRef {
  login?: string;
  name?: string;
}

export interface GhItem {
  id: string;
  kind: ItemKind;
  number: number;
  title: string;
  state: ItemState;
  isDraft: boolean;
  repo: string;
  url: string;
  updatedAt: string;
  author: string;
  labels: GhLabel[];
  commentsCount: number;
}

export interface GhComment {
  id?: string;
  author?: GhUserRef;
  authorAssociation?: string;
  body: string;
  createdAt: string;
  url?: string;
}

export interface GhReview {
  id?: string;
  author?: GhUserRef;
  state: string;
  body?: string;
  submittedAt?: string;
}

export interface GhCheckRun {
  __typename?: string;
  name?: string;
  context?: string;
  status?: string;
  state?: string;
  conclusion?: string;
  detailsUrl?: string;
  targetUrl?: string;
  workflowName?: string;
}

export interface GhPrFile {
  path: string;
  additions: number;
  deletions: number;
  changeType?: string;
}

export interface GhPrCommit {
  oid: string;
  messageHeadline: string;
  committedDate?: string;
}

export interface IssueDetail {
  number: number;
  title: string;
  state: string;
  stateReason?: string | null;
  body: string;
  author?: GhUserRef;
  createdAt: string;
  updatedAt: string;
  closedAt?: string | null;
  labels: GhLabel[];
  assignees: GhUserRef[];
  comments: GhComment[];
  url: string;
}

export interface PrDetail {
  number: number;
  title: string;
  state: string;
  isDraft: boolean;
  body: string;
  author?: GhUserRef;
  createdAt: string;
  updatedAt: string;
  mergedAt?: string | null;
  closedAt?: string | null;
  baseRefName: string;
  headRefName: string;
  mergeable?: string;
  reviewDecision?: string | null;
  additions: number;
  deletions: number;
  changedFiles: number;
  labels: GhLabel[];
  assignees: GhUserRef[];
  reviewRequests?: Array<{ login?: string; name?: string; slug?: string }>;
  reviews: GhReview[];
  comments: GhComment[];
  commits?: GhPrCommit[];
  files?: GhPrFile[];
  statusCheckRollup?: GhCheckRun[];
  url: string;
}

export interface AuthStatus {
  authenticated: boolean;
  user?: {
    login: string;
    name: string;
    avatarUrl: string;
    htmlUrl: string;
  };
  error?: string;
}

export interface UserPrefs {
  kind: KindFilter;
  scope: ScopeFilter;
  state: StateFilter;
  repo: string;
}

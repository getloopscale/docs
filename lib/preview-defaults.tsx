// Default props injected by the MDX wrapper layer (components/loopscaleui-mdx.tsx).
//
// Pass through MDX overrides — `<Component foo="bar" />` always wins over the
// default — so authors only specify what's interesting for the doc page.
//
// Categories:
//   1. Primitives that look invisible with no children (Badge, Label, …) get
//      visible default content so the preview is never blank.
//   2. List components (AgentTimeline, MetricsPanel, LaneBoard, …) get a small
//      demo dataset rather than an empty array, so the doc page shows the
//      component's actual look-and-feel.
//   3. Overlay components (CommandPalette, MentionMenu, PermissionModal) open
//      by default so their UI is visible without an extra trigger button.
//   4. Container/compound components (Select, Sheet, RadioGroup, ScrollArea,
//      FormField, LoginSplit, TopNav, ChatThread) need real JSX children, so
//      we don't fight them here — author writes the example in MDX.

import * as React from 'react';
// lucide-react 1.x doesn't export `Github` (verified via `npm ls`) — use
// `GitBranch` or `Star` as a stand-in where a GitHub mark would normally go.
import {
  Eye,
  FileText,
  GitBranch,
  Globe,
  Hammer,
  Mail,
  PencilLine,
  Rocket,
  Settings,
  Terminal,
} from 'lucide-react';

const noop = () => undefined;

// ─── Singular object stubs ───────────────────────────────────────────

const messageStub = {
  id: 'msg-1',
  role: 'assistant' as const,
  // RFC 0009 (0.6.0+) — UIMessage parts API (Vercel-compat). `content` is gone.
  parts: [
    {
      type: 'text' as const,
      text: 'This is a sample assistant reply with **markdown** and `inline code`.',
    },
  ],
};

const cronJobStub = {
  id: 'job-1',
  name: 'Nightly digest',
  schedule: '0 4 * * *',
  prompt: 'Summarize yesterday’s commits',
  status: 'idle' as const,
};

const deploymentStub = {
  id: 'dep-1',
  status: 'live' as const,
  environment: 'production',
  branch: 'main',
  commitSha: 'a1b2c3d',
  commitMessage: 'Ship search index',
  timeAgo: '2 min ago',
};

const projectStub = {
  id: 'proj-1',
  name: 'loopscale-opendocs',
  branch: 'main',
  commitSha: 'a1b2c3d',
  status: 'live' as const,
  lastDeployedAt: '2026-05-17T12:00:00Z',
};

const modelInfoStub = {
  id: 'opus-4-7',
  name: 'Opus 4.7',
  vendor: 'Anthropic',
  contextWindow: 200000,
  maxOutput: 8192,
};

const mcpServerStub = {
  id: 'mcp-1',
  name: 'filesystem',
  endpoint: 'stdio://npx -y @modelcontextprotocol/server-filesystem .',
  status: 'connected' as const,
  tools: ['read_file', 'write_file', 'list_dir'],
};

const channelStub = {
  id: 'telegram-support',
  name: 'support-bot',
  platform: 'telegram' as const,
  status: 'connected' as const,
  description: 'Routes inbound DMs to the Support agent.',
  lastSeen: '2m ago',
  messageCount: 8421,
};

const skillStub = {
  id: 'skill-1',
  name: 'review',
  source: 'project' as const,
};

const ruleStub = {
  id: 'rule-1',
  title: 'No console.log',
  body: 'Remove debug statements before commit.',
  scope: 'project' as const,
  state: 'active' as const,
};

const attachmentStub = { id: 'att-1', name: 'spec.md' };

const auditEntryStub = {
  id: 'audit-1',
  actor: { kind: 'user' as const, name: 'paulo' },
  action: 'opened pull request',
  timestamp: '2026-05-17T12:00:00Z',
  severity: 'info' as const,
};

const domainStub = {
  id: 'dom-1',
  hostname: 'docs.getloopscale.com',
  status: 'active' as const,
  primary: true,
  tls: true,
};

const envVarStub = { id: 'env-1', key: 'NODE_ENV', value: 'production' };

const previewEnvStub = {
  id: 'preview-1',
  prNumber: 42,
  prTitle: 'Add search index',
  branch: 'feature/search',
  services: [
    { name: 'api', url: 'https://api-pr-42.preview.getloopscale.com', status: 'live' as const },
    { name: 'web', url: 'https://web-pr-42.preview.getloopscale.com', status: 'live' as const },
  ],
  createdAt: '2026-05-17T12:00:00Z',
};

// ─── Demo datasets for list components ───────────────────────────────

// AgentEventType is the closed union below — using a value outside it
// (e.g. 'thought', 'read') crashes the component.
//   "command" | "file_read" | "file_write" | "edit" | "lint" | "typecheck" | "build" | "tool"
const demoEvents = [
  { id: 'e1', type: 'file_read' as const, label: 'Read 4 files', status: 'success' as const, path: 'src/' },
  { id: 'e2', type: 'edit' as const, label: 'Updated router', status: 'success' as const, path: 'src/router.ts' },
  { id: 'e3', type: 'build' as const, label: 'Building bundle', status: 'success' as const },
  { id: 'e4', type: 'tool' as const, label: 'Running tests', status: 'running' as const },
];

const demoCapabilities = [
  { id: 'read', label: 'Read files', icon: Eye, state: 'enabled' as const },
  { id: 'write', label: 'Write files', icon: PencilLine, state: 'enabled' as const },
  { id: 'run', label: 'Run commands', icon: Terminal, state: 'active' as const },
  { id: 'web', label: 'Web fetch', icon: Globe, state: 'disabled' as const },
];

const demoFolderEntries = [
  { id: 'f1', kind: 'folder' as const, name: 'src', open: true, children: [
    { id: 'f1a', kind: 'file' as const, name: 'index.ts' },
    { id: 'f1b', kind: 'file' as const, name: 'router.ts' },
  ] },
  { id: 'f2', kind: 'folder' as const, name: 'content' },
  { id: 'f3', kind: 'file' as const, name: 'README.md' },
];

const demoLaneCards = (state: string) => [
  { id: `${state}-1`, title: `Task in ${state}`, description: 'Sample task description.' },
];

const demoLanes = [
  { state: 'started' as const, cards: demoLaneCards('started') },
  { state: 'blocked' as const, cards: [] },
  { state: 'failed' as const, cards: [] },
  { state: 'finished' as const, cards: demoLaneCards('finished') },
];

const demoMetrics = [
  { label: 'Requests/s', value: '1.2k' },
  { label: 'p95 latency', value: '182ms' },
  { label: 'Error rate', value: '0.03%' },
  { label: 'Active users', value: '847' },
];

const demoSteps = [
  { id: 's1', label: 'Plan', state: 'complete' as const },
  { id: 's2', label: 'Code', state: 'current' as const },
  { id: 's3', label: 'Test', state: 'pending' as const },
  { id: 's4', label: 'Deploy', state: 'pending' as const },
];

const demoChecklistSteps = [
  { id: 'c1', label: 'Generate scaffold', status: 'done' as const },
  { id: 'c2', label: 'Run tests', status: 'running' as const },
  { id: 'c3', label: 'Build image', status: 'pending' as const },
];

const demoQuickActions = [
  { id: 'qa1', label: 'Deploy to production', icon: Rocket, primary: true },
  { id: 'qa2', label: 'Run tests', icon: Hammer },
  { id: 'qa3', label: 'Open settings', icon: Settings },
];

const demoMentionItems = [
  { id: 'm1', label: '/clear', description: 'Clear the current conversation' },
  { id: 'm2', label: '/help', description: 'Show available commands' },
  { id: 'm3', label: '/plan', description: 'Switch to Plan mode' },
];

const demoCommandItems = [
  { id: 'cmd1', label: 'Open project', icon: FileText },
  { id: 'cmd2', label: 'Deploy current branch', icon: Rocket },
  { id: 'cmd3', label: 'Run tests', icon: Hammer },
];

const demoSocialProviders = [
  { id: 'github', label: 'GitHub', icon: GitBranch },
  { id: 'google', label: 'Google', icon: Mail },
];

// ─── previewDefaults map ─────────────────────────────────────────────

export const previewDefaults: Record<string, Record<string, unknown>> = {
  // ─── loopzero-ui-parity Phase 1 (0.13.0) ──
  ThinkingLevelSelector: { value: 'inherited', inheritedValue: 'medium', onChange: () => {} },
  RunStatusPill: { status: 'finished' },
  BranchIndicator: { branchCount: 3 },
  GatewayStatusIndicator: { status: 'online', latencyMs: 47 },
  // ─── loopzero-ui 0.14.0 (community-best-practices alignment) ──
  StatusIndicator: { status: 'online', label: 'Connected' },
  MetricCard: {
    title: 'Revenue',
    value: '$12,345',
    delta: { value: '+12%', trend: 'up' },
    hint: 'vs last month',
  },
  UpdateBanner: {
    currentVersion: '2026.5.17',
    latestVersion: '2026.5.27',
    onUpdate: () => {},
  },
  ExportChatDialog: {
    open: true,
    onOpenChange: () => {},
    onExport: () => {},
    sessionLabel: 'sess_demo',
  },
  StabilityBundleViewer: {
    bundle: {
      timestamp: '2026-05-29T14:00:00.000Z',
      severity: 'fatal' as const,
      summary: 'Gateway failed to start: Invalid config at /home/node/.openclaw/openclaw.json.',
      error: {
        name: 'ConfigValidationError',
        message: 'models.providers.openrouter.models.0.name: expected string',
      },
    },
  },
  // ─── Primitives with visible children ──
  Badge: { children: 'Beta' },
  Label: { children: 'Email' },
  Checkbox: { defaultChecked: true },
  // Skeleton with explicit dimensions so it has visual presence.
  Skeleton: { className: 'h-6 w-48 rounded-md' },
  Tooltip: {
    label: 'Tooltip content',
    children: React.createElement(
      'span',
      { className: 'inline-flex items-center gap-1 rounded-md border border-fd-border px-3 py-1.5 text-sm' },
      'Hover me',
    ),
  },
  Avatar: {
    children: React.createElement(
      React.Fragment,
      null,
      React.createElement('span', {
        className: 'flex h-full w-full items-center justify-center bg-fd-primary/10 text-fd-primary font-medium',
        children: 'TC',
      }),
    ),
  },

  // ─── Lists with demo data ──
  AgentTimeline: { events: demoEvents },
  CapabilityIndicator: { capabilities: demoCapabilities },
  ChannelCard: { channel: channelStub, onConfigure: noop, onToggle: noop },
  FolderContextCard: { entries: demoFolderEntries },
  LaneBoard: { lanes: demoLanes },
  MetricsPanel: { metrics: demoMetrics, title: 'Production' },
  ProgressChecklist: { steps: demoChecklistSteps },
  QuickActionChips: { actions: demoQuickActions },
  RunStats: { duration: '12.4s', tokens: '35.7k', filesChanged: 4 },
  SocialAuthRow: { providers: demoSocialProviders },
  StepsRail: { steps: demoSteps, label: 'STEPS' },

  // ─── Overlays open by default so the surface is visible ──
  // CommandPalette renders into a Radix portal that covers the viewport
  // when `open: true` — invasive on a docs page. Default to closed and let
  // the MDX author override with `<CommandPalette open={true} … />` to
  // demonstrate the open state in a dedicated preview block.
  CommandPalette: {
    open: false,
    onOpenChange: noop,
    items: demoCommandItems,
    onSelect: noop,
  },
  // MentionMenu renders inline (no portal) so opening it inside the preview
  // is fine and shows the dropdown anchored to its container.
  MentionMenu: {
    open: true,
    trigger: '/' as const,
    items: demoMentionItems,
    onSelect: noop,
    onClose: noop,
  },
  // Same portal-fullscreen story as CommandPalette — default closed.
  PermissionModal: {
    open: false,
    onOpenChange: noop,
    request: { path: '/workspace/README.md', operations: ['read'] },
    onDecide: noop,
  },

  // ─── Other singular / list defaults ──
  AgentStream: { items: [] },
  BuildLogStream: { lines: [
    { id: 'l1', kind: 'stdout' as const, content: '> next build' },
    { id: 'l2', kind: 'ok' as const, content: 'Compiled successfully' },
  ] },
  CreatedFilesCard: { files: [{ id: 'f1', path: 'app/page.tsx', status: 'created' }] },
  CronJobsList: { jobs: [cronJobStub] },
  DomainConfig: { domains: [domainStub] },
  EnvVarEditor: { vars: [envVarStub] },
  HookConfig: { hooks: [] },
  HookEventLog: { events: [] },
  MCPServerList: { servers: [mcpServerStub] },
  PermissionMatrix: { rules: [] },
  RecentFoldersList: { folders: [{ id: 'rf1', name: 'loopscale-opendocs', path: '/workspace/loopscale-opendocs' }] },
  RollbackUI: { history: [deploymentStub] },
  RunningTasksPanel: { tasks: [] },
  SessionTimeline: { sessions: [] },
  SkillsList: { skills: [skillStub] },
  TaskPlan: { nodes: [] },
  TerminalPanel: { lines: [
    { id: 't1', kind: 'command' as const, content: 'loopscale deploy' },
    { id: 't2', kind: 'ok' as const, content: 'Live at https://app-42.prod.getloopscale.com' },
  ] },
  TokenUsageChart: { points: [] },
  ToolsList: { tools: [] },

  // ─── Singular objects ──
  AgentErrorCard: { title: 'Tool call failed', message: 'Connection to MCP server timed out.' },
  AgentEvent: {
    event: { id: 'evt-1', type: 'tool' as const, label: 'Sample event', status: 'success' as const },
  },
  AgentHandoff: {
    from: { name: 'planner', tone: 'primary' as const },
    to: { name: 'coder', tone: 'accent' as const },
    reason: 'plan accepted',
  },
  AgentProfile: {
    agents: [
      { id: 'a1', name: 'Default Agent', initials: 'DA' },
      { id: 'a2', name: 'Reviewer', initials: 'RV' },
    ],
    activeId: 'a1',
  },
  ApprovalCard: { title: 'Run migration?', request: 'pnpm migrate up 0042_users.sql' },
  ArtifactPreview: { title: 'output.json', children: '{"status": "ok"}' },
  AttachmentChip: { attachment: attachmentStub },
  AuditLogEntry: { entry: auditEntryStub },
  BrowserControls: { url: 'https://docs.getloopscale.com' },
  ChatMessage: { message: messageStub },
  // PaaS-shape primitives + composites (0.7.0-next.0).
  Progress: { value: 42, 'aria-label': 'preview progress' },
  PlanBadge: { plan: 'hobby' },
  UsageMeter: {
    title: 'Last 30 days',
    metrics: [
      { label: 'Fast Data Transfer', value: 12, max: 100, unit: 'GB' },
      { label: 'Fast Origin Transfer', value: 1, max: 10, unit: 'GB' },
      {
        label: 'Edge Requests',
        value: 12_000,
        max: 1_000_000,
        unit: 'req',
      },
    ],
  },
  AccountMenu: { name: 'paulohenriquevn', plan: 'hobby' },
  // Brief #2 cross-cutting primitives.
  StatusDot: { status: 'live', label: 'Live' },
  CopyButton: { value: 'loopscale deploy', 'aria-label': 'Copy' },
  Timestamp: { value: new Date(Date.now() - 5 * 60_000) },
  StatTile: { value: '42', label: 'Projects' },
  CodeBlock: { code: 'loopscale deploy', terminal: true, copyable: true },
  // Brief #3 deferred primitives.
  Alert: { intent: 'info', title: 'Preview alert', description: 'Alert preview body.' },
  // Pagination needs currentPage + totalPages + onPageChange — provided inline
  // in each story; no useful single-prop default.
  // Brief #5 (0.11.0-next.0): ActionBar / PinInput need controlled state
  // wrappers in MDX. DataTable + PageShell + DropdownMenu need full args
  // inline. PinInput "aria-label" is required.
  PinInput: { length: 6, value: '', 'aria-label': 'Preview code' },
  ActionBar: { primaryAction: { label: 'Action', onClick: () => undefined } },
  PageShell: { title: 'Preview page' },
  // Table / ConfirmDialog / DangerZone / DataTable have no useful single-prop
  // defaults (Table needs sub-components; ConfirmDialog needs onConfirm + open;
  // DangerZone needs children; DataTable needs columns + data + rowKey).
  // MDX previews provide full args inline.
  ContextWindowBar: { used: 12000, total: 200000 },
  CostMeter: { cost: 0.42 },
  CronJobCard: { job: cronJobStub },
  DeploymentRow: { deployment: deploymentStub },
  DiffViewer: { path: 'src/example.ts', hunks: [] },
  EmptyState: {
    title: 'Nothing here yet',
    description: 'Create your first item to get started.',
  },
  FolderSelector: { path: '/workspace/loopscale-opendocs' },
  IntentSelector: {
    value: 'build',
    options: [
      { id: 'build', label: 'Build' },
      { id: 'review', label: 'Review' },
    ],
  },
  MCPServerCard: { server: mcpServerStub },
  MemoryEditor: {
    layers: [],
    activeScope: 'project',
    onScopeChange: noop,
    onContentChange: noop,
  },
  ModelCard: { model: modelInfoStub },
  ModelSelector: {
    value: 'opus-4-7',
    options: [
      { id: 'opus-4-7', label: 'Opus 4.7', vendor: 'Anthropic', tag: 'default' },
      { id: 'sonnet-4-6', label: 'Sonnet 4.6', vendor: 'Anthropic', tag: 'fast' },
    ],
  },
  PreviewEnvCard: { env: previewEnvStub },
  ProjectCard: { project: projectStub },
  ProjectSwitcher: { workspace: 'loopscale-opendocs', branch: 'main' },
  RuleCard: { rule: ruleStub },
  SessionListItem: { title: 'Session 42', status: 'idle' },
  SkillCard: { skill: skillStub },
  SubAgentDispatch: {
    run: { id: 'run-1', state: 'running', label: 'Background sub-agent' },
  },
  TaskHeader: { title: 'Sample task' },
  ToolCall: { summary: 'Read 1 file', name: 'read_file' },
  ToolCallCard: { tool: 'read_file', status: 'ok' as const, target: 'README.md' },
  ToolResult: { children: 'Sample tool output' },

  // ─── Inputs / forms ──
  AgentComposer: { value: '', onValueChange: noop },
  AgentEditor: { onSave: noop },
  ChatComposer: { value: '', onValueChange: noop },
  RuleEditor: { onSave: noop },
  SkillEditor: { onSave: noop },
  SystemPromptEditor: {
    defaultPrompt: 'You are LoopScale, an AI coding agent.',
    override: '',
    onOverrideChange: noop,
  },

  // ─── LoginSplit needs JSX children for left/right — supply placeholder text ──
  LoginSplit: {
    left: React.createElement(
      'div',
      { className: 'flex h-full items-center justify-center p-8 text-fd-muted-foreground' },
      'Brand / marketing copy',
    ),
    right: React.createElement(
      'div',
      { className: 'flex h-full items-center justify-center p-8 text-fd-muted-foreground' },
      'Auth form goes here',
    ),
  },

  // ─── Compounds that render null without children — provide a hint so
  // the preview pane isn't blank. Authors override with real composition. ──
  ChatThread: {
    children: React.createElement(
      'div',
      { className: 'flex flex-col gap-3 p-4 text-sm text-fd-muted-foreground' },
      React.createElement('p', null, 'Compose with <ChatMessage> children — see the docs page above for the full example.'),
    ),
  },
  ScrollArea: {
    className: 'h-32 w-full max-w-md rounded-md border border-fd-border p-4 text-sm',
    children: React.createElement(
      'p',
      null,
      Array.from({ length: 12 })
        .map((_, i) => `Scrollable line ${i + 1}.`)
        .join(' '),
    ),
  },
  FormField: {
    children: React.createElement(
      'div',
      { className: 'flex flex-col gap-1.5 text-sm text-fd-muted-foreground' },
      React.createElement('span', { className: 'font-mono text-xs uppercase tracking-wider text-fd-foreground' }, 'Compound'),
      React.createElement('span', null, 'Compose with <FormField.Label>, <FormField.Control>, <FormField.Hint>.'),
    ),
  },
  RadioGroup: {
    defaultValue: 'one',
    children: React.createElement(
      'div',
      { className: 'flex flex-col gap-2 text-sm text-fd-muted-foreground' },
      React.createElement('span', null, 'Compose with <RadioGroup.Item value="…" /> children — see the docs above.'),
    ),
  },
  Select: {
    children: React.createElement(
      'div',
      { className: 'text-sm text-fd-muted-foreground' },
      'Compose with <Select.Trigger> + <Select.Content> children.',
    ),
  },
  Sheet: {
    children: React.createElement(
      'div',
      { className: 'text-sm text-fd-muted-foreground' },
      'Compose with <Sheet.Trigger> + <Sheet.Content> children.',
    ),
  },
  TopNav: {
    children: React.createElement(
      'div',
      { className: 'flex items-center gap-4 px-4 py-2 text-sm' },
      React.createElement('span', { className: 'font-semibold' }, 'loopscale-opendocs'),
      React.createElement('span', { className: 'text-fd-muted-foreground' }, 'Docs'),
      React.createElement('span', { className: 'text-fd-muted-foreground' }, 'Components'),
    ),
  },
  // ─── Engines (isolated subpaths) ───
  // Demo scenes for the engines documented under /loopscaleui/engines/. The
  // MDX wrapper overrides any of these props when the page author passes
  // their own — we just need to guarantee the preview never renders blank.
  Whiteboard: {
    data: {
      version: 1,
      width: 600,
      height: 320,
      elements: [
        { type: 'rect', x: 60, y: 110, w: 140, h: 60, label: 'Client' },
        { type: 'ellipse', x: 400, y: 110, w: 140, h: 60, label: 'API' },
        { type: 'arrow', x: 200, y: 140, to: [400, 140], label: 'POST /deploy' },
      ],
    },
    fitOnLoad: true,
  },
  Slide: {
    markdown: `---
theme: violet-forge
---

# Hello, LoopScale

Slides rendered with sanitized Markdown.

- Pan, zoom, presenter mode — all from one primitive.
- This preview is the actual component, not a screenshot.`,
    aspectRatio: '16:9',
  },
  SlideDeck: {
    slides: `---
theme: violet-forge
---

# Welcome

A multi-slide deck.

<!-- notes: remember to mention the agenda -->

---

# Navigation

Use ← / → / Space, or click the thumbnails.

---

# Done`,
    transition: 'fade',
  },
  SlideShikiDemo: {
    markdown: `---
theme: violet-forge
---

# Shiki plugin

Fenced code blocks become dual-theme highlighted HTML.

\`\`\`ts
export async function login(email: string, password: string) {
  return fetch('/auth', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
\`\`\``,
    aspectRatio: '16:9',
  },
  SlideMathDemo: {
    markdown: `---
theme: violet-forge
---

# Math plugin

Inline math via $r = c / v$ and block math:

$$
\\mathrm{revenue} = \\sum_{i=1}^{n} p_i \\cdot q_i
$$`,
    aspectRatio: '16:9',
  },
  SlideMermaidDemo: {
    markdown: `---
theme: violet-forge
---

# Mermaid plugin

\`\`\`mermaid
flowchart LR
  A[git push] --> B[CI build]
  B --> C[Container registry]
  C --> D[loopscale deploy]
\`\`\``,
    aspectRatio: '16:9',
  },
  SlideEmojiDemo: {
    markdown: `---
theme: violet-forge
---

# Release notes :rocket:

- Faster builds :zap:
- Better error messages :sparkles:
- Fewer surprises :+1:

Code blocks stay literal: \`def fn(x: int) -> bool\``,
    aspectRatio: '16:9',
  },
};

'use client';

// AUTO-GENERATED registry of loopzero-ui components used in MDX.
// Wrappers inject sensible defaults from `lib/preview-defaults.tsx`.

import dynamic from 'next/dynamic';
import * as React from 'react';
import { previewDefaults } from '@/lib/preview-defaults';

function withDefaults<P extends Record<string, unknown>>(
  Inner: React.ComponentType<P>,
  defaults?: Record<string, unknown>,
) {
  if (!defaults) return Inner;
  return function Wrapper(props: P) {
    return <Inner {...(defaults as P)} {...props} />;
  };
}

// ─── top-level exports ───
const AgentComposerRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentComposer) as any,
  { ssr: false },
) as any;
export const AgentComposer = withDefaults(AgentComposerRaw, previewDefaults['AgentComposer']);

const AgentEditorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentEditor) as any,
  { ssr: false },
) as any;
export const AgentEditor = withDefaults(AgentEditorRaw, previewDefaults['AgentEditor']);

const AgentErrorCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentErrorCard) as any,
  { ssr: false },
) as any;
export const AgentErrorCard = withDefaults(AgentErrorCardRaw, previewDefaults['AgentErrorCard']);

const AgentEventRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentEvent) as any,
  { ssr: false },
) as any;
export const AgentEvent = withDefaults(AgentEventRaw, previewDefaults['AgentEvent']);

const AgentHandoffRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentHandoff) as any,
  { ssr: false },
) as any;
export const AgentHandoff = withDefaults(AgentHandoffRaw, previewDefaults['AgentHandoff']);

const AgentProfileRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentProfile) as any,
  { ssr: false },
) as any;
export const AgentProfile = withDefaults(AgentProfileRaw, previewDefaults['AgentProfile']);

const AgentStartingState = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentStartingState) as any,
  { ssr: false },
) as any;
export { AgentStartingState };

const AgentStreamRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentStream) as any,
  { ssr: false },
) as any;
export const AgentStream = withDefaults(AgentStreamRaw, previewDefaults['AgentStream']);

const AgentStreaming = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentStreaming) as any,
  { ssr: false },
) as any;
export { AgentStreaming };

const AgentTimelineRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentTimeline) as any,
  { ssr: false },
) as any;
export const AgentTimeline = withDefaults(AgentTimelineRaw, previewDefaults['AgentTimeline']);

const ApprovalCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ApprovalCard) as any,
  { ssr: false },
) as any;
export const ApprovalCard = withDefaults(ApprovalCardRaw, previewDefaults['ApprovalCard']);

const ArtifactPreviewRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ArtifactPreview) as any,
  { ssr: false },
) as any;
export const ArtifactPreview = withDefaults(ArtifactPreviewRaw, previewDefaults['ArtifactPreview']);

const AttachmentChipRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AttachmentChip) as any,
  { ssr: false },
) as any;
export const AttachmentChip = withDefaults(AttachmentChipRaw, previewDefaults['AttachmentChip']);

const AuditLogEntryRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AuditLogEntry) as any,
  { ssr: false },
) as any;
export const AuditLogEntry = withDefaults(AuditLogEntryRaw, previewDefaults['AuditLogEntry']);

const AutoCompactNotice = dynamic(
  () => import('loopzero-ui').then((m) => m.AutoCompactNotice) as any,
  { ssr: false },
) as any;
export { AutoCompactNotice };

const AvatarRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Avatar) as any,
  { ssr: false },
) as any;
export const Avatar = withDefaults(AvatarRaw, previewDefaults['Avatar']);

const BadgeRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Badge) as any,
  { ssr: false },
) as any;
export const Badge = withDefaults(BadgeRaw, previewDefaults['Badge']);

const BrowserControlsRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.BrowserControls) as any,
  { ssr: false },
) as any;
export const BrowserControls = withDefaults(BrowserControlsRaw, previewDefaults['BrowserControls']);

const BuildLogStreamRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.BuildLogStream) as any,
  { ssr: false },
) as any;
export const BuildLogStream = withDefaults(BuildLogStreamRaw, previewDefaults['BuildLogStream']);

const Button = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Button) as any,
  { ssr: false },
) as any;
export { Button };

const CapabilityIndicatorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.CapabilityIndicator) as any,
  { ssr: false },
) as any;
export const CapabilityIndicator = withDefaults(CapabilityIndicatorRaw, previewDefaults['CapabilityIndicator']);

const ChannelCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ChannelCard) as any,
  { ssr: false },
) as any;
export const ChannelCard = withDefaults(ChannelCardRaw, previewDefaults['ChannelCard']);

const ChatComposerRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ChatComposer) as any,
  { ssr: false },
) as any;
export const ChatComposer = withDefaults(ChatComposerRaw, previewDefaults['ChatComposer']);

const ChatMessageRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ChatMessage) as any,
  { ssr: false },
) as any;
export const ChatMessage = withDefaults(ChatMessageRaw, previewDefaults['ChatMessage']);

const ChatThreadRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ChatThread) as any,
  { ssr: false },
) as any;
export const ChatThread = withDefaults(ChatThreadRaw, previewDefaults['ChatThread']);

const CheckboxRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Checkbox) as any,
  { ssr: false },
) as any;
export const Checkbox = withDefaults(CheckboxRaw, previewDefaults['Checkbox']);

const CommandPaletteRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.CommandPalette) as any,
  { ssr: false },
) as any;
export const CommandPalette = withDefaults(CommandPaletteRaw, previewDefaults['CommandPalette']);

const ContextCard = dynamic(
  () => import('loopzero-ui').then((m) => m.ContextCard) as any,
  { ssr: false },
) as any;
export { ContextCard };

const ContextWindowBarRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ContextWindowBar) as any,
  { ssr: false },
) as any;
export const ContextWindowBar = withDefaults(ContextWindowBarRaw, previewDefaults['ContextWindowBar']);

const CostMeterRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.CostMeter) as any,
  { ssr: false },
) as any;
export const CostMeter = withDefaults(CostMeterRaw, previewDefaults['CostMeter']);

const CreatedFilesCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.CreatedFilesCard) as any,
  { ssr: false },
) as any;
export const CreatedFilesCard = withDefaults(CreatedFilesCardRaw, previewDefaults['CreatedFilesCard']);

const CronJobCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.CronJobCard) as any,
  { ssr: false },
) as any;
export const CronJobCard = withDefaults(CronJobCardRaw, previewDefaults['CronJobCard']);

const CronJobsListRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.CronJobsList) as any,
  { ssr: false },
) as any;
export const CronJobsList = withDefaults(CronJobsListRaw, previewDefaults['CronJobsList']);

const DeploymentRowRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DeploymentRow) as any,
  { ssr: false },
) as any;
export const DeploymentRow = withDefaults(DeploymentRowRaw, previewDefaults['DeploymentRow']);

const Dialog = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog) as any,
  { ssr: false },
) as any;
export { Dialog };

const DiffViewerRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.DiffViewer) as any,
  { ssr: false },
) as any;
export const DiffViewer = withDefaults(DiffViewerRaw, previewDefaults['DiffViewer']);

const DomainConfigRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DomainConfig) as any,
  { ssr: false },
) as any;
export const DomainConfig = withDefaults(DomainConfigRaw, previewDefaults['DomainConfig']);

const EmptyStateRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.EmptyState) as any,
  { ssr: false },
) as any;
export const EmptyState = withDefaults(EmptyStateRaw, previewDefaults['EmptyState']);

const EnvVarEditorRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.EnvVarEditor) as any,
  { ssr: false },
) as any;
export const EnvVarEditor = withDefaults(EnvVarEditorRaw, previewDefaults['EnvVarEditor']);

const FolderContextCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.FolderContextCard) as any,
  { ssr: false },
) as any;
export const FolderContextCard = withDefaults(FolderContextCardRaw, previewDefaults['FolderContextCard']);

const FolderSelectorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.FolderSelector) as any,
  { ssr: false },
) as any;
export const FolderSelector = withDefaults(FolderSelectorRaw, previewDefaults['FolderSelector']);

const FormFieldRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.FormField) as any,
  { ssr: false },
) as any;
export const FormField = withDefaults(FormFieldRaw, previewDefaults['FormField']);

const HookConfigRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.HookConfig) as any,
  { ssr: false },
) as any;
export const HookConfig = withDefaults(HookConfigRaw, previewDefaults['HookConfig']);

const HookEventLogRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.HookEventLog) as any,
  { ssr: false },
) as any;
export const HookEventLog = withDefaults(HookEventLogRaw, previewDefaults['HookEventLog']);

const Input = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Input) as any,
  { ssr: false },
) as any;
export { Input };

const IntentSelectorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.IntentSelector) as any,
  { ssr: false },
) as any;
export const IntentSelector = withDefaults(IntentSelectorRaw, previewDefaults['IntentSelector']);

const LabelRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Label) as any,
  { ssr: false },
) as any;
export const Label = withDefaults(LabelRaw, previewDefaults['Label']);

const LaneBoardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.LaneBoard) as any,
  { ssr: false },
) as any;
export const LaneBoard = withDefaults(LaneBoardRaw, previewDefaults['LaneBoard']);

const LoginSplitRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.LoginSplit) as any,
  { ssr: false },
) as any;
export const LoginSplit = withDefaults(LoginSplitRaw, previewDefaults['LoginSplit']);

const MCPServerCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.MCPServerCard) as any,
  { ssr: false },
) as any;
export const MCPServerCard = withDefaults(MCPServerCardRaw, previewDefaults['MCPServerCard']);

const MCPServerListRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.MCPServerList) as any,
  { ssr: false },
) as any;
export const MCPServerList = withDefaults(MCPServerListRaw, previewDefaults['MCPServerList']);

const MemoryEditorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.MemoryEditor) as any,
  { ssr: false },
) as any;
export const MemoryEditor = withDefaults(MemoryEditorRaw, previewDefaults['MemoryEditor']);

const MentionMenuRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.MentionMenu) as any,
  { ssr: false },
) as any;
export const MentionMenu = withDefaults(MentionMenuRaw, previewDefaults['MentionMenu']);

const MetricsPanelRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.MetricsPanel) as any,
  { ssr: false },
) as any;
export const MetricsPanel = withDefaults(MetricsPanelRaw, previewDefaults['MetricsPanel']);

const ModelCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ModelCard) as any,
  { ssr: false },
) as any;
export const ModelCard = withDefaults(ModelCardRaw, previewDefaults['ModelCard']);

const ModelSelectorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ModelSelector) as any,
  { ssr: false },
) as any;
export const ModelSelector = withDefaults(ModelSelectorRaw, previewDefaults['ModelSelector']);

const PermissionMatrixRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.PermissionMatrix) as any,
  { ssr: false },
) as any;
export const PermissionMatrix = withDefaults(PermissionMatrixRaw, previewDefaults['PermissionMatrix']);

const PermissionModalRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.PermissionModal) as any,
  { ssr: false },
) as any;
export const PermissionModal = withDefaults(PermissionModalRaw, previewDefaults['PermissionModal']);

const PreviewEnvCardRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.PreviewEnvCard) as any,
  { ssr: false },
) as any;
export const PreviewEnvCard = withDefaults(PreviewEnvCardRaw, previewDefaults['PreviewEnvCard']);

const PreviewPanel = dynamic(
  () => import('loopzero-ui').then((m) => m.PreviewPanel) as any,
  { ssr: false },
) as any;
export { PreviewPanel };

const ProgressChecklistRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ProgressChecklist) as any,
  { ssr: false },
) as any;
export const ProgressChecklist = withDefaults(ProgressChecklistRaw, previewDefaults['ProgressChecklist']);

const ProjectCardRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.ProjectCard) as any,
  { ssr: false },
) as any;
export const ProjectCard = withDefaults(ProjectCardRaw, previewDefaults['ProjectCard']);

const ProjectSwitcherRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ProjectSwitcher) as any,
  { ssr: false },
) as any;
export const ProjectSwitcher = withDefaults(ProjectSwitcherRaw, previewDefaults['ProjectSwitcher']);

const QuickActionChipsRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.QuickActionChips) as any,
  { ssr: false },
) as any;
export const QuickActionChips = withDefaults(QuickActionChipsRaw, previewDefaults['QuickActionChips']);

const RadioGroupRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.RadioGroup) as any,
  { ssr: false },
) as any;
export const RadioGroup = withDefaults(RadioGroupRaw, previewDefaults['RadioGroup']);

const RecentFoldersListRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RecentFoldersList) as any,
  { ssr: false },
) as any;
export const RecentFoldersList = withDefaults(RecentFoldersListRaw, previewDefaults['RecentFoldersList']);

const RollbackUIRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.RollbackUI) as any,
  { ssr: false },
) as any;
export const RollbackUI = withDefaults(RollbackUIRaw, previewDefaults['RollbackUI']);

const RuleCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RuleCard) as any,
  { ssr: false },
) as any;
export const RuleCard = withDefaults(RuleCardRaw, previewDefaults['RuleCard']);

const RuleEditorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RuleEditor) as any,
  { ssr: false },
) as any;
export const RuleEditor = withDefaults(RuleEditorRaw, previewDefaults['RuleEditor']);

const RunStatsRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RunStats) as any,
  { ssr: false },
) as any;
export const RunStats = withDefaults(RunStatsRaw, previewDefaults['RunStats']);

const RunningTasksPanelRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RunningTasksPanel) as any,
  { ssr: false },
) as any;
export const RunningTasksPanel = withDefaults(RunningTasksPanelRaw, previewDefaults['RunningTasksPanel']);

const ScrollAreaRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.ScrollArea) as any,
  { ssr: false },
) as any;
export const ScrollArea = withDefaults(ScrollAreaRaw, previewDefaults['ScrollArea']);

const SelectRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Select) as any,
  { ssr: false },
) as any;
export const Select = withDefaults(SelectRaw, previewDefaults['Select']);

const SessionListItemRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SessionListItem) as any,
  { ssr: false },
) as any;
export const SessionListItem = withDefaults(SessionListItemRaw, previewDefaults['SessionListItem']);

const SessionTimelineRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SessionTimeline) as any,
  { ssr: false },
) as any;
export const SessionTimeline = withDefaults(SessionTimelineRaw, previewDefaults['SessionTimeline']);

const SheetRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sheet) as any,
  { ssr: false },
) as any;
export const Sheet = withDefaults(SheetRaw, previewDefaults['Sheet']);

const Sidebar = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sidebar) as any,
  { ssr: false },
) as any;
export { Sidebar };

const SkeletonRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Skeleton) as any,
  { ssr: false },
) as any;
export const Skeleton = withDefaults(SkeletonRaw, previewDefaults['Skeleton']);

const SkillCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SkillCard) as any,
  { ssr: false },
) as any;
export const SkillCard = withDefaults(SkillCardRaw, previewDefaults['SkillCard']);

const SkillEditorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SkillEditor) as any,
  { ssr: false },
) as any;
export const SkillEditor = withDefaults(SkillEditorRaw, previewDefaults['SkillEditor']);

const SkillsListRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SkillsList) as any,
  { ssr: false },
) as any;
export const SkillsList = withDefaults(SkillsListRaw, previewDefaults['SkillsList']);

const SocialAuthRowRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.SocialAuthRow) as any,
  { ssr: false },
) as any;
export const SocialAuthRow = withDefaults(SocialAuthRowRaw, previewDefaults['SocialAuthRow']);

const StepsRailRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.StepsRail) as any,
  { ssr: false },
) as any;
export const StepsRail = withDefaults(StepsRailRaw, previewDefaults['StepsRail']);

const SubAgentDispatchRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SubAgentDispatch) as any,
  { ssr: false },
) as any;
export const SubAgentDispatch = withDefaults(SubAgentDispatchRaw, previewDefaults['SubAgentDispatch']);

const Switch = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Switch) as any,
  { ssr: false },
) as any;
export { Switch };

const SystemPromptEditorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.SystemPromptEditor) as any,
  { ssr: false },
) as any;
export const SystemPromptEditor = withDefaults(SystemPromptEditorRaw, previewDefaults['SystemPromptEditor']);

const TaskHeaderRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.TaskHeader) as any,
  { ssr: false },
) as any;
export const TaskHeader = withDefaults(TaskHeaderRaw, previewDefaults['TaskHeader']);

const TaskPlanRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.TaskPlan) as any,
  { ssr: false },
) as any;
export const TaskPlan = withDefaults(TaskPlanRaw, previewDefaults['TaskPlan']);

const TerminalPanelRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.TerminalPanel) as any,
  { ssr: false },
) as any;
export const TerminalPanel = withDefaults(TerminalPanelRaw, previewDefaults['TerminalPanel']);

const Textarea = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Textarea) as any,
  { ssr: false },
) as any;
export { Textarea };

const TokenUsageChartRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.TokenUsageChart) as any,
  { ssr: false },
) as any;
export const TokenUsageChart = withDefaults(TokenUsageChartRaw, previewDefaults['TokenUsageChart']);

const ToolCallRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ToolCall) as any,
  { ssr: false },
) as any;
export const ToolCall = withDefaults(ToolCallRaw, previewDefaults['ToolCall']);

const ToolCallCardRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ToolCallCard) as any,
  { ssr: false },
) as any;
export const ToolCallCard = withDefaults(ToolCallCardRaw, previewDefaults['ToolCallCard']);

const ToolResultRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ToolResult) as any,
  { ssr: false },
) as any;
export const ToolResult = withDefaults(ToolResultRaw, previewDefaults['ToolResult']);

const ToolsListRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ToolsList) as any,
  { ssr: false },
) as any;
export const ToolsList = withDefaults(ToolsListRaw, previewDefaults['ToolsList']);

const TooltipRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Tooltip) as any,
  { ssr: false },
) as any;
export const Tooltip = withDefaults(TooltipRaw, previewDefaults['Tooltip']);

const TopNavRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.TopNav) as any,
  { ssr: false },
) as any;
export const TopNav = withDefaults(TopNavRaw, previewDefaults['TopNav']);

// ─── compound subcomponents ───
const AvatarFallback = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Avatar.Fallback) as any,
  { ssr: false },
) as any;
export { AvatarFallback };

const AvatarImage = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Avatar.Image) as any,
  { ssr: false },
) as any;
export { AvatarImage };

const CardBody = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card.Body) as any,
  { ssr: false },
) as any;
export { CardBody };

const CardDescription = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card.Description) as any,
  { ssr: false },
) as any;
export { CardDescription };

const CardFooter = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card.Footer) as any,
  { ssr: false },
) as any;
export { CardFooter };

const CardHeader = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card.Header) as any,
  { ssr: false },
) as any;
export { CardHeader };

const CardTitle = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card.Title) as any,
  { ssr: false },
) as any;
export { CardTitle };

const DialogClose = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Close) as any,
  { ssr: false },
) as any;
export { DialogClose };

const DialogContent = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Content) as any,
  { ssr: false },
) as any;
export { DialogContent };

const DialogDescription = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Description) as any,
  { ssr: false },
) as any;
export { DialogDescription };

const DialogFooter = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Footer) as any,
  { ssr: false },
) as any;
export { DialogFooter };

const DialogHeader = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Header) as any,
  { ssr: false },
) as any;
export { DialogHeader };

const DialogTitle = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Title) as any,
  { ssr: false },
) as any;
export { DialogTitle };

const DialogTrigger = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Dialog.Trigger) as any,
  { ssr: false },
) as any;
export { DialogTrigger };

const SidebarFooter = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sidebar.Footer) as any,
  { ssr: false },
) as any;
export { SidebarFooter };

const SidebarHeader = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sidebar.Header) as any,
  { ssr: false },
) as any;
export { SidebarHeader };

const SidebarItem = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sidebar.Item) as any,
  { ssr: false },
) as any;
export { SidebarItem };

const SidebarSection = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Sidebar.Section) as any,
  { ssr: false },
) as any;
export { SidebarSection };

const TabsContent = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Tabs.Content) as any,
  { ssr: false },
) as any;
export { TabsContent };

const TabsList = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Tabs.List) as any,
  { ssr: false },
) as any;
export { TabsList };

const TabsTrigger = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Tabs.Trigger) as any,
  { ssr: false },
) as any;
export { TabsTrigger };

// ─── Tabs (no collide with Fumadocs default) ───
const TabsRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Tabs) as any,
  { ssr: false },
) as any;
export const Tabs = TabsRaw;

// ─── UICard alias for loopzero-ui Card (Fumadocs Card stays default <Card>) ───
const UICardRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Card) as any,
  { ssr: false },
) as any;
export const UICard = UICardRaw;

// ─── Engines (isolated subpaths — see CLAUDE.md > Roadmap) ───
// These live outside the barrel; each engine has its own peer-dep set
// installed in this docs-site. Dynamic + ssr:false because every engine
// calls React.createContext or registers ResizeObserver / Pointer
// listeners at module top.
const WhiteboardRaw = dynamic(
  () => import('loopzero-ui/whiteboard').then((m) => m.Whiteboard) as any,
  { ssr: false },
) as any;
export const Whiteboard = withDefaults(WhiteboardRaw, previewDefaults['Whiteboard']);

const SlideRaw = dynamic(
  () => import('loopzero-ui/slide').then((m) => m.Slide) as any,
  { ssr: false },
) as any;
export const Slide = withDefaults(SlideRaw, previewDefaults['Slide']);

const SlideDeckRaw = dynamic(
  () => import('loopzero-ui/slide-deck').then((m) => m.SlideDeck) as any,
  { ssr: false },
) as any;
export const SlideDeck = withDefaults(SlideDeckRaw, previewDefaults['SlideDeck']);

// ─── Slide Tier-2 plugin demos ───
// Each plugin factory returns a plain SlidePlugin object (sync). We wrap
// `<Slide>` with the plugin already injected so the MDX page can render
// `<SlideShikiDemo />` instead of importing the factory inline (Fumadocs
// MDX has no runtime imports).
function makeSlideDemo(
  loader: () => Promise<{
    Slide: any;
    plugin: any;
  }>,
  key: keyof typeof previewDefaults,
): any {
  const Raw = dynamic(
    async () => {
      const { Slide: SlideComp, plugin } = await loader();
      function SlideWithPlugin(props: any) {
        const merged = [...(props.plugins ?? []), plugin];
        return React.createElement(SlideComp, { ...props, plugins: merged });
      }
      SlideWithPlugin.displayName = `SlideWith_${plugin?.name ?? 'plugin'}`;
      return SlideWithPlugin;
    },
    { ssr: false },
  ) as any;
  return withDefaults(Raw, previewDefaults[key]);
}

export const SlideShikiDemo = makeSlideDemo(async () => {
  const [{ Slide: SlideComp }, { shikiPlugin }] = await Promise.all([
    import('loopzero-ui/slide'),
    import('loopzero-ui/slide/plugins/shiki'),
  ]);
  return { Slide: SlideComp, plugin: shikiPlugin() };
}, 'SlideShikiDemo');

export const SlideMathDemo = makeSlideDemo(async () => {
  const [{ Slide: SlideComp }, { mathPlugin }] = await Promise.all([
    import('loopzero-ui/slide'),
    import('loopzero-ui/slide/plugins/math'),
  ]);
  return { Slide: SlideComp, plugin: mathPlugin() };
}, 'SlideMathDemo');

export const SlideMermaidDemo = makeSlideDemo(async () => {
  const [{ Slide: SlideComp }, { mermaidPlugin }] = await Promise.all([
    import('loopzero-ui/slide'),
    import('loopzero-ui/slide/plugins/mermaid'),
  ]);
  return { Slide: SlideComp, plugin: mermaidPlugin() };
}, 'SlideMermaidDemo');

export const SlideEmojiDemo = makeSlideDemo(async () => {
  const [{ Slide: SlideComp }, { emojiPlugin }] = await Promise.all([
    import('loopzero-ui/slide'),
    import('loopzero-ui/slide/plugins/emoji'),
  ]);
  return { Slide: SlideComp, plugin: emojiPlugin() };
}, 'SlideEmojiDemo');

// PaaS-shape primitives + composites (0.7.0-next.0).
const ProgressRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Progress) as any,
  { ssr: false },
) as any;
export const Progress = withDefaults(ProgressRaw, previewDefaults['Progress']);

const PlanBadgeRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.PlanBadge) as any,
  { ssr: false },
) as any;
export const PlanBadge = withDefaults(PlanBadgeRaw, previewDefaults['PlanBadge']);

const UsageMeterRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.UsageMeter) as any,
  { ssr: false },
) as any;
export const UsageMeter = withDefaults(UsageMeterRaw, previewDefaults['UsageMeter']);

const AccountMenuRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.AccountMenu) as any,
  { ssr: false },
) as any;
export const AccountMenu = withDefaults(AccountMenuRaw, previewDefaults['AccountMenu']);

// Brief #2 cross-cutting primitives + composites (0.8.0-next.0).
// Table + DangerZone have attached sub-components (Table.Body, DangerZone.Action).
// MDX resolves <Table.Body> as a member access on the Table object — that
// requires the JS object to actually have a `.Body` property at MDX render
// time. `dynamic()` returns a LoadableComponent that lacks those properties,
// so we attach them manually via Object.assign at module scope. We still
// keep each piece as a dynamic ssr:false to avoid pulling the bundle into
// the SSR pass.
const TableRoot = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table) as any,
  { ssr: false },
) as any;
const TableHeader = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table.Header) as any,
  { ssr: false },
) as any;
const TableBody = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table.Body) as any,
  { ssr: false },
) as any;
const TableRow = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table.Row) as any,
  { ssr: false },
) as any;
const TableCell = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table.Cell) as any,
  { ssr: false },
) as any;
const TableHeaderCell = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Table.HeaderCell) as any,
  { ssr: false },
) as any;
export const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Cell: TableCell,
  HeaderCell: TableHeaderCell,
});
// Flat aliases — MDX previews render with the flat names to avoid the
// "sub-component on a dynamic LoadableComponent is undefined during
// prerender" issue (same pattern Sidebar.mdx uses: <SidebarHeader>).
export {
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHeaderCell,
};

const StatusDotRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.StatusDot) as any,
  { ssr: false },
) as any;
export const StatusDot = withDefaults(StatusDotRaw, previewDefaults['StatusDot']);

const CopyButtonRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.CopyButton) as any,
  { ssr: false },
) as any;
export const CopyButton = withDefaults(CopyButtonRaw, previewDefaults['CopyButton']);

const TimestampRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Timestamp) as any,
  { ssr: false },
) as any;
export const Timestamp = withDefaults(TimestampRaw, previewDefaults['Timestamp']);

const StatTileRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.StatTile) as any,
  { ssr: false },
) as any;
export const StatTile = withDefaults(StatTileRaw, previewDefaults['StatTile']);

const DangerZoneRoot = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DangerZone) as any,
  { ssr: false },
) as any;
const DangerZoneAction = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DangerZone.Action) as any,
  { ssr: false },
) as any;
export const DangerZone = Object.assign(DangerZoneRoot, { Action: DangerZoneAction });
// Flat alias for MDX preview consumption (see Table note above).
export { DangerZoneAction };

const ConfirmDialogRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.ConfirmDialog) as any,
  { ssr: false },
) as any;
export const ConfirmDialog = withDefaults(ConfirmDialogRaw, previewDefaults['ConfirmDialog']);

const CodeBlockRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.CodeBlock) as any,
  { ssr: false },
) as any;
export const CodeBlock = withDefaults(CodeBlockRaw, previewDefaults['CodeBlock']);

// Brief #3 deferred primitives (0.9.0-next.0).
const AlertRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Alert) as any,
  { ssr: false },
) as any;
export const Alert = withDefaults(AlertRaw, previewDefaults['Alert']);

const PaginationRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.Pagination) as any,
  { ssr: false },
) as any;
export const Pagination = withDefaults(PaginationRaw, previewDefaults['Pagination']);

// Brief #5 (0.11.0-next.0): DropdownMenu + ActionBar + PinInput + DataTable + PageShell
// DropdownMenu sub-components need flat-alias treatment (Brief #2 lesson —
// `<DropdownMenu.Trigger>` on a dynamic LoadableComponent loses property
// access during prerender). Mirror the Table/DangerZone pattern.
const DropdownMenuRoot = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu) as any,
  { ssr: false },
) as any;
const DropdownMenuTrigger = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu.Trigger) as any,
  { ssr: false },
) as any;
const DropdownMenuContent = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu.Content) as any,
  { ssr: false },
) as any;
const DropdownMenuItem = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu.Item) as any,
  { ssr: false },
) as any;
const DropdownMenuSeparator = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu.Separator) as any,
  { ssr: false },
) as any;
const DropdownMenuLabel = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DropdownMenu.Label) as any,
  { ssr: false },
) as any;
export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  Separator: DropdownMenuSeparator,
  Label: DropdownMenuLabel,
});
export { DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel };

const ActionBarRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.ActionBar) as any,
  { ssr: false },
) as any;
export const ActionBar = withDefaults(ActionBarRaw, previewDefaults['ActionBar']);

const PinInputRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.PinInput) as any,
  { ssr: false },
) as any;
export const PinInput = withDefaults(PinInputRaw, previewDefaults['PinInput']);

const DataTableRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.DataTable) as any,
  { ssr: false },
) as any;
export const DataTable = withDefaults(DataTableRaw, previewDefaults['DataTable']);

const PageShellRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.PageShell) as any,
  { ssr: false },
) as any;
export const PageShell = withDefaults(PageShellRaw, previewDefaults['PageShell']);

// loopzero-ui-parity Phase 1 — 7 new components
const ThinkingLevelSelectorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ThinkingLevelSelector) as any,
  { ssr: false },
) as any;
export const ThinkingLevelSelector = withDefaults(
  ThinkingLevelSelectorRaw,
  previewDefaults['ThinkingLevelSelector'],
);

const RunStatusPillRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.RunStatusPill) as any,
  { ssr: false },
) as any;
export const RunStatusPill = withDefaults(
  RunStatusPillRaw,
  previewDefaults['RunStatusPill'],
);

const BranchIndicatorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.BranchIndicator) as any,
  { ssr: false },
) as any;
export const BranchIndicator = withDefaults(
  BranchIndicatorRaw,
  previewDefaults['BranchIndicator'],
);

const GatewayStatusIndicatorRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.GatewayStatusIndicator) as any,
  { ssr: false },
) as any;
export const GatewayStatusIndicator = withDefaults(
  GatewayStatusIndicatorRaw,
  previewDefaults['GatewayStatusIndicator'],
);

// ─── loopzero-ui 0.14.0 (community-best-practices alignment) ──
const StatusIndicatorRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.StatusIndicator) as any,
  { ssr: false },
) as any;
export const StatusIndicator = withDefaults(
  StatusIndicatorRaw,
  previewDefaults['StatusIndicator'],
);

const MetricCardRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.MetricCard) as any,
  { ssr: false },
) as any;
export const MetricCard = withDefaults(MetricCardRaw, previewDefaults['MetricCard']);

const UpdateBannerRaw = dynamic(
  () => import('@getloopscale/ui').then((m) => m.UpdateBanner) as any,
  { ssr: false },
) as any;
export const UpdateBanner = withDefaults(
  UpdateBannerRaw,
  previewDefaults['UpdateBanner'],
);

const ExportChatDialogRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ExportChatDialog) as any,
  { ssr: false },
) as any;
export const ExportChatDialog = withDefaults(
  ExportChatDialogRaw,
  previewDefaults['ExportChatDialog'],
);

const StabilityBundleViewerRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.StabilityBundleViewer) as any,
  { ssr: false },
) as any;
export const StabilityBundleViewer = withDefaults(
  StabilityBundleViewerRaw,
  previewDefaults['StabilityBundleViewer'],
);

// Theme builder for /loopscaleui/theming
export { ThemeBuilder } from './theme-builder';

// ─── /loopzero/ui additions (theme switcher + tool renderer) ───
const ThemeSwitcherRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.ThemeSwitcher) as any,
  { ssr: false },
) as any;
export const ThemeSwitcher = withDefaults(ThemeSwitcherRaw, previewDefaults['ThemeSwitcher']);

const AgentToolRendererRaw = dynamic(
  () => import('loopzero-ui').then((m) => m.AgentToolRenderer) as any,
  { ssr: false },
) as any;
export const AgentToolRenderer = withDefaults(
  AgentToolRendererRaw,
  previewDefaults['AgentToolRenderer'],
);

// Brief #5 preview wrappers (Client Components with internal state).
// Next 16+ RSC cannot serialize function props to Client Components during
// prerender. These wrappers internalize state + callbacks so MDX previews
// render without "Event handlers cannot be passed" errors.
export {
  PreviewActionBar,
  PreviewAlertDismissible,
  PreviewDataTable,
  PreviewPageShell,
  PreviewPagination,
  PreviewPinInput,
  PreviewStatTileInteractive,
  PreviewTableSortable,
  PreviewToastTrigger,
} from './previews/brief-5';

// Prompt-family preview wrappers (Client Components — internalize the
// onConfirm/onCancel/onValueChange callbacks so the MDX previews render
// without "Event handlers cannot be passed" RSC errors).
export {
  PreviewChoicePrompt,
  PreviewConfirmPrompt,
  PreviewMultiSelectPrompt,
  PreviewTextPrompt,
} from './previews/prompts';


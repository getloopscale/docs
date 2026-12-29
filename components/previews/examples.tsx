'use client';

// The live examples of the component pages. Each file in `examples/` is a whole component, type checked
// against the installed `loopzero-ui`, and the Code tab of its page shows the same text.
import dynamic from 'next/dynamic';

export const ApprovalModeSelectorExample = dynamic(() => import('./examples/approval-mode-selector'), { ssr: false });
export const AutopilotSwitchExample = dynamic(() => import('./examples/autopilot-switch'), { ssr: false });
export const BotComputerPanelExample = dynamic(() => import('./examples/bot-computer-panel'), { ssr: false });
export const BotFaceExample = dynamic(() => import('./examples/bot-face'), { ssr: false });
export const BotFacePickerExample = dynamic(() => import('./examples/bot-face-picker'), { ssr: false });
export const BotGalleryExample = dynamic(() => import('./examples/bot-gallery'), { ssr: false });
export const BotMemoryListExample = dynamic(() => import('./examples/bot-memory-list'), { ssr: false });
export const BotMessageExample = dynamic(() => import('./examples/bot-message'), { ssr: false });
export const BotProfileFormExample = dynamic(() => import('./examples/bot-profile-form'), { ssr: false });
export const BotRosterExample = dynamic(() => import('./examples/bot-roster'), { ssr: false });
export const BotRoutineFormExample = dynamic(() => import('./examples/bot-routine-form'), { ssr: false });
export const BotRoutineListExample = dynamic(() => import('./examples/bot-routine-list'), { ssr: false });
export const BotStatusExample = dynamic(() => import('./examples/bot-status'), { ssr: false });
export const BotTeamExample = dynamic(() => import('./examples/bot-team'), { ssr: false });
export const BotWorkReceiptExample = dynamic(() => import('./examples/bot-work-receipt'), { ssr: false });
export const CodeBlockExample = dynamic(() => import('./examples/code-block'), { ssr: false });
export const CodeReviewPanelExample = dynamic(() => import('./examples/code-review-panel'), { ssr: false });
export const DeleteBotButtonExample = dynamic(() => import('./examples/delete-bot-button'), { ssr: false });
export const MarkdownExample = dynamic(() => import('./examples/markdown'), { ssr: false });
export const ModelEffortPickerExample = dynamic(() => import('./examples/model-effort-picker'), { ssr: false });
export const NewBotDialogExample = dynamic(() => import('./examples/new-bot-dialog'), { ssr: false });
export const TaskHeaderExample = dynamic(() => import('./examples/task-header'), { ssr: false });
export const TeamRulesDialogExample = dynamic(() => import('./examples/team-rules-dialog'), { ssr: false });
export const WorkLogExample = dynamic(() => import('./examples/work-log'), { ssr: false });

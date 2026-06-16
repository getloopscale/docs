"use client";

/**
 * Client Component preview wrappers for the loopzero-ui prompt family.
 *
 * Next 16+ in RSC mode cannot serialize function props to Client Components
 * during prerender. These wrappers internalize the callbacks so the MDX
 * `<ComponentPreview>` blocks can render the prompts without "Event handlers
 * cannot be passed to Client Component props" errors.
 *
 * Pattern: each wrapper accepts only the serializable (data) props of the
 * underlying component and supplies no-op handlers internally. Selection state
 * is owned by the component itself (uncontrolled).
 */

import {
  ChoicePrompt as RawChoicePrompt,
  type ChoicePromptProps,
  ConfirmPrompt as RawConfirmPrompt,
  type ConfirmPromptProps,
  MultiSelectPrompt as RawMultiSelectPrompt,
  type MultiSelectPromptProps,
  TextPrompt as RawTextPrompt,
  type TextPromptProps,
} from "loopzero-ui";

const noop = (): void => undefined;

type ChoiceData = Omit<
  ChoicePromptProps,
  "onConfirm" | "onCancel" | "onValueChange" | "onOtherTextChange"
>;

export function PreviewChoicePrompt(props: ChoiceData) {
  return <RawChoicePrompt {...props} onConfirm={noop} onCancel={noop} />;
}

type MultiData = Omit<
  MultiSelectPromptProps,
  "onConfirm" | "onCancel" | "onValueChange" | "onOtherTextChange"
>;

export function PreviewMultiSelectPrompt(props: MultiData) {
  return <RawMultiSelectPrompt {...props} onConfirm={noop} onCancel={noop} />;
}

type TextData = Omit<TextPromptProps, "onConfirm" | "onCancel" | "onValueChange">;

export function PreviewTextPrompt(props: TextData) {
  return <RawTextPrompt {...props} onConfirm={noop} onCancel={noop} />;
}

type ConfirmData = Omit<ConfirmPromptProps, "onConfirm" | "onCancel">;

export function PreviewConfirmPrompt(props: ConfirmData) {
  return <RawConfirmPrompt {...props} onConfirm={noop} onCancel={noop} />;
}

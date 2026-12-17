export const PREVIEW_MESSAGE = "sahl-builder-preview";

/** Where the builder keeps the current (maybe unsaved) draft so a preview tab can show it live. */
export const liveDraftKey = (templateId: string) => `sahl-builder-live:${templateId}`;

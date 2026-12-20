// Preview and production builds share the same in-memory demo.
export const isEditorDemo = process.env.NODE_ENV !== "development";

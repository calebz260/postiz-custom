// A stray leading/trailing quote left over from editing a .env value (e.g.
// `NEXT_PUBLIC_BACKEND_URL=http://localhost:3000"`) is a common copy-paste
// mistake, and dotenv only strips quotes when both ends match, so the
// leftover quote becomes part of the literal string. Left unhandled, that
// breaks `new URL(...)` wherever this value is used and crashes startup.
export const cleanEnvUrl = (value?: string) =>
  value?.trim().replace(/^['"]+|['"]+$/g, '');

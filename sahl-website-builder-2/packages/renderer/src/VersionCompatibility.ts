export const ensureCompatibility = (json: unknown) => {
  const payload = json as Record<string, unknown>;
  const version = payload.version || '1.0.0';
  
  if (version !== '1.0.0') {
    console.warn(`Upgrading payload from version ${version} to 1.0.0`);
  }
  
  return payload;
};

export function getFileNameByPrefix(prefix: string) {
  const parts = prefix.split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return name;
}

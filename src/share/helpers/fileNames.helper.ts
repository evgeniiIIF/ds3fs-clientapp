export function getFileNameByPrefix(prefix: string) {
  const parts = prefix.split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return name;
}

export function getFilePathNameByPrefix(prefix: string) {
  const parts = prefix.split("/");
  const folderParts = parts.length > 1 ? parts.splice(0, parts.length - 1) : [];
  return folderParts.join("/") + "/";
}

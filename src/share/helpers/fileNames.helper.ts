export function getFileNameByPrefix(prefix: string) {
  const parts = prefix.split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return name;
}

export function getPathNameByFilePrefix(filePrefix: string) {
  const parts = filePrefix.split("/");
  if (parts.length > 1) {
    const folderParts = parts.length > 1 ? parts.splice(0, parts.length - 1) : [];
    return `${folderParts.join("/")}/`;
  } else {
    return "";
  }
}

export function joinPaths(paths: string[], isRemoveLastSlah: boolean = false): string {
  return paths
    .map((path, i) => {
      if (i === paths.length - 1 && !isRemoveLastSlah) {
        return path.replace(/^\/+/g, "");
      }

      return path.replace(/^\/+|\/+$/g, "");
    })
    .filter(part => part !== "")
    .join("/");
}
export function getFileNameByPrefix(prefix: string) {
  const parts = prefix.split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return name;
}

export function getPathNameByFilePrefix(filePrefix: string) {
  const parts = filePrefix.split("/");
  if (parts.length > 1) {
    const folderParts = parts.length > 1 ? [...parts].splice(0, parts.length - 1) : [];
    return `${folderParts.join("/")}/`;
  } else {
    return "";
  }
}

export function joinPaths(paths: string[], isRemoveLastSlash: boolean = false): string {
  const fullpath = paths
    .map((path, i) => {
      if (i === paths.length - 1 && !isRemoveLastSlash) {
        return path.replace(/^(?:\.?\/)+/g, "");
      }

      return path.replace(/^(?:\.?\/)+|(?:\.?\/)+$/g, "");
    })
    .filter(part => part !== "" && part !== ".")
    .join("/");

  return !isRemoveLastSlash && !fullpath.endsWith("/") ? `${fullpath}/` : fullpath;
}

export function getFolderNameByPrefix(prefix: string, addSlashToEnd: boolean = false): string {
  const normalized = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;

  const parts = normalized.split("/");
  const name = parts.length ? parts[parts.length - 1] : "";

  if (addSlashToEnd && !name.endsWith("/")) {
    return `${name}/`;
  }

  return name;
}

export function getFolderPrefixWithoutLastSlash(prefix: string) {
  if (!prefix) {
    return "";
  }

  const parts = prefix.substring(0, prefix.length - 1).split("/");
  return parts.join("/");
}

export function isFolderPrefix(prefix: string): boolean {
  if (!prefix) return false;

  const name = getFileNameByPrefix(prefix);
  return !name.includes(".");
}

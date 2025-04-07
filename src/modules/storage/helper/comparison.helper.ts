export const compareValues  = (valueA: string | number | Date, valueB: string | number | Date, direction: "Asc" | "Desc") => {
  const valA = direction === "Asc" ? valueA : valueB;
  const valB = direction === "Asc" ? valueB : valueA;
  const getFirstNumber = (input: string) => {
    const match = input.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : input;
  }
  if (typeof valA === "string" && typeof valB === "string") {
    if (getFirstNumber(valA) < getFirstNumber(valB)) {
      return -1
    } else if (getFirstNumber(valA) > getFirstNumber(valB)) {
      return 1
    } else {
      if (valA < valB) {
        return -1
      } else if (valA > valB) {
        return 1
      }
      return 0
    }
  }
  if (valA < valB) {
    return -1
  } else if (valA > valB) {
    return 1
  }
  return 0
}

export const comparePrefixes  = (prefixA: string, prefixB: string, direction: string) => {
    // пустой символ ("") добавляется в начало массива, чтобы иммитировать prefixName корневой папки 
    // у "" (U+0000) наивысший приоритет среди символом, поэтому при сортировке он будет всегда вверху, или всегда внизу
    // так же удаляю префикс файла, чтобы он не влиял на сортировку
    const partsA = [""].concat(prefixA.split("/").slice(0, -1));
    const partsB = [""].concat(prefixB.split("/").slice(0, -1));

    for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
      const partA = partsA[i] || "";
      const partB = partsB[i] || "";

      const comparison = partA.localeCompare(partB, undefined, {
        numeric: true,
        sensitivity: "base",
      });

      if (comparison !== 0) {
        return direction === "Desc" ? comparison : -comparison;
      }
    }

    return 0;
}
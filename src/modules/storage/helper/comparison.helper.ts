export enum SortDirection {
  Asc,
  Desc
}

export const compareValues = (valueA: string | number | Date, valueB: string | number | Date, direction: SortDirection) => {
  const valA = direction === SortDirection.Asc ? valueA : valueB;
  const valB = direction === SortDirection.Asc ? valueB : valueA;

  // const getFirstNumber = (input: string) => {
  //   const match = input.match(/^(\d+)/);
  //   return match ? parseInt(match[1], 10) : input;
  // }

  // if (typeof valA === "string" && typeof valB === "string") {
  //   if (getFirstNumber(valA) < getFirstNumber(valB)) {
  //     return -1;
  //   } else if (getFirstNumber(valA) > getFirstNumber(valB)) {
  //     return 1;
  //   } else {
  //     if (valA < valB) {
  //       return -1;
  //     } else if (valA > valB) {
  //       return 1;
  //     }
  //     return 0;
  //   }
  // }

  if (valA < valB) {
    return -1;
  } else if (valA > valB) {
    return 1;
  }

  return 0;
}

const normalizePrefixParts = (prefix: string) => {
  // пустой символ ("") добавляется в начало массива, чтобы имитировать prefixName корневой папки.
  // у "" (U+0000) наивысший приоритет среди символов, поэтому при сортировке он будет всегда вверху, или всегда внизу
  // так же удаляю префикс файла, чтобы он не влиял на сортировку
  // Пример: "папка1/папка2/папка3/файл" => ["", "папка1", "папка2", "папка3"]
  return [""].concat(prefix.split("/").slice(0, -1));
}

export const comparePrefixes = (prefixA: string, prefixB: string, direction: SortDirection) => {
  const partsA = normalizePrefixParts(prefixA);
  const partsB = normalizePrefixParts(prefixB);

  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const partA = partsA[i] || "";
    const partB = partsB[i] || "";

    const comparison = partA.localeCompare(partB, undefined, {
      numeric: true,
      sensitivity: "base",
    });

    if (comparison !== 0) {
      return direction === SortDirection.Desc ? comparison : -comparison;
    }
  }

  return 0;
}
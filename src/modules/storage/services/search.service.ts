import { Observable } from "@share/hooks";

export enum FileSizeType {
  Bytes = 1,
  KiB = 1024,
  MiB = 1048576,
  GiB = 1073741824,
};

export const fileSizeTypeNames = {
  [FileSizeType.Bytes]: "B",
  [FileSizeType.KiB]: "KiB",
  [FileSizeType.MiB]: "MiB",
  [FileSizeType.GiB]: "GiB",
};

export interface SearchObjectModelProps {
  searchString?: string;
  extensionFiles?: string[];
  tagNames?: string[];
  fileSizeStart?: number | null;
  fileSizeEnd?: number | null;
  fileSizeType?: FileSizeType;
  createdDateStart?: Date | undefined;
  createdDateEnd?: Date | undefined;
};

export class SearchObjectModel {
  constructor(props: SearchObjectModelProps) {
    Object.assign(this, props);
  };
  public searchString: string = "";
  public extensionFiles: string[] = [];
  public tagNames: string[] = [];
  public fileSizeStart: number | null = null;
  public fileSizeEnd: number | null = null;
  public fileSizeType: FileSizeType = FileSizeType.KiB;
  public createdDateStart: Date | undefined = undefined;
  public createdDateEnd: Date  | undefined = undefined;

  public isSearchFilters() {
    return !!Object.keys(this).filter(key  => key !== "searchString" && key !== "fileSizeType").find(key => {
      const value = this[key as  keyof SearchObjectModel];
      if (Array.isArray(value)) {
        return !!value.length;
      } else {
        return value;
      }
    });
  };

  // метод который возвращает новый экземпляр класса с обновленнными данными. нужен чтобы избежать проблемы иммутабельности
  public update(updates: Partial<this>): this {
    const updatedProps = { ...this, ...updates };
    return new (this.constructor as new (props: SearchObjectModelProps) => this)(updatedProps);
  };
};

export interface SearchChipsItemView {
  label: string;
  id: string;
  propertyKey: keyof SearchObjectModel;
};

class SearchService {
  public searchObject = new Observable<SearchObjectModel>(new SearchObjectModel({}));

  public setSearchObject(value: SearchObjectModel) {
    this.searchObject.set(value);
  };
};

export const searchService: SearchService = new SearchService();
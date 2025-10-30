import { Observable } from "@share/hooks";
import { BucketContainer } from "@storage/models/bucketObject.model";
import { StateType } from "@storage/states/model";
import { storageService } from "./storage.service";
import { pageNumberDefault, pageSizeDefault } from "@storage/slices/bucketObjects/bucketObjects-types";

export enum FileSizeType {
  Bytes = 1,
  KB = 1024,
  MB = 1048576,
  GB = 1073741824,
};

export type transType = "measure.B" | "measure.KB" | "measure.MB" | "measure.GB" | "measure.TB"
export const fileSizeTypeNames: Record<string, transType> = {
  [FileSizeType.Bytes]: "measure.B",
  [FileSizeType.KB]: "measure.KB",
  [FileSizeType.MB]: "measure.MB",
  [FileSizeType.GB]: "measure.GB",
};

export class SearchObjectModel {
  constructor(props?: SearchObjectModel) {
    Object.assign(this, props);
  };
  public searchString: string = "";
  public extensionFiles: string[] = [];
  public tagNames: string[] = [];
  public fileSizeStart?: number;
  public fileSizeEnd?: number;
  public fileSizeType: FileSizeType = FileSizeType.KB;
  public createdDateStart: Date | undefined = undefined;
  public createdDateEnd: Date | undefined = undefined;
  public pageNumber: number = pageNumberDefault;
  public pageSize: number = pageSizeDefault;

  public hasFilter() {
    return !!Object.keys(this).filter(key => key !== "searchString" && key !== "fileSizeType").find(key => {
      const value = this[key as keyof SearchObjectModel];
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
    return new (this.constructor as new (props: SearchObjectModel) => this)(updatedProps);
  };
};

class SearchService {  
  public searchObject = new Observable<SearchObjectModel>(new SearchObjectModel());

  public setSearchObject(value: SearchObjectModel) {
    this.searchObject.set(value);
  };

  public clearSearchObject() {
    this.setSearchObject(new SearchObjectModel());
  };

  public needCleanSearchObject(value: StateType): boolean {
    return ![StateType.Search, StateType.FileView].includes(value);
  }

  public async runSearch(bucketName: string, searchObject: SearchObjectModel, searchString: string): Promise<BucketContainer> {
    searchService.setSearchObject(searchObject);
    
    if (searchString) {
      searchService.setSearchObject(this.searchObject.get().update({ searchString }));
    }

    const searchResults = await storageService.searchObjects(
      bucketName,
      this.searchObject.get()
    );

    return searchResults;
  }
};

export const searchService: SearchService = new SearchService();

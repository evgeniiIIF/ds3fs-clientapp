import { ProxyBase } from "../../../api/proxyBase";
import { Observable } from "../../../share/services/observable";

export class StorageService extends ProxyBase {
  public readonly uploads = new Observable<string[]>([]);

  addUpload(text: string) {
    this.uploads.set([...this.uploads.get(), text]);
  }
}

export const storageService: StorageService = new StorageService();
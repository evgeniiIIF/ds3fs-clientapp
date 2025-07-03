import { DialogsService } from "@common/dialogs/dialogs.service";
import { Observable } from "@share/hooks";
import { DeviceSize } from "@storage/states/model";

export interface WindowSize {
  width: number;
  height: number;
}

class GlobalService {
  public windowSize = new Observable<WindowSize>({ width: 1920, height: 1080 });
  public deviceSize = new Observable<DeviceSize>(DeviceSize.XL);

  public clear() {
    this.deviceSize.set(DeviceSize.XL);
  }

  private watchDeviceSize(size: number) {
    if (size <= 375) {
      this.deviceSize.set(DeviceSize.SM);
    } else if (size <= 560) {
      this.deviceSize.set(DeviceSize.MD);
    } else if (size <= 970) {
      this.deviceSize.set(DeviceSize.LG);
    } else {
      this.deviceSize.set(DeviceSize.XL);
    }
  }

  public updateWindowSize() {
    this.windowSize.set({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    this.watchDeviceSize(window.innerWidth);
  };

  public showGlobalLoader() {
    DialogsService.showGlobalLoader();
  }

  public hideGlobalLoader() {
    DialogsService.hideGlobalLoader();
  }
  
}

export const globalService = new GlobalService();
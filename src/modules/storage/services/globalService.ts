import { Observable } from "@share/hooks";

export interface WindowSize {
    width: number;
    height: number;
}

class GlobalService {
    public windowSize = new Observable<WindowSize>({ width: 1920, height: 1080 });

    public updateWindowSize() {
        this.windowSize.set({
            width: window.innerWidth,
            height: window.innerHeight,
        });
    };
}

export const globalService = new GlobalService();
import { Observable } from "@share/hooks";
import { uploadFileService } from "@storage/services";
import { ControlAction, DeviceSize, StateParams, StateType } from "./model";

class ExploreStateService {
  public currentState = new Observable<NavigationState>(new NavigationState(StateType.Explore, undefined, [], undefined));
  public bucketIsVersioning = new Observable<boolean | undefined>(undefined);
  public deviceSize = new Observable<DeviceSize>(DeviceSize.XL);

  public clear() {
    this.currentState.set(new NavigationState(StateType.Explore, undefined, [], undefined));
    this.bucketIsVersioning.set(undefined);
    this.deviceSize.set(DeviceSize.XL);
  }

  public setBucketVersioning(value: boolean | undefined) {    
    this.bucketIsVersioning.set(value);
    uploadFileService.setBucketVersioning(value);
  }  

  public async watchDeviceSize(size: number) {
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

  public changeStateWith(
    type: StateType,
    params: StateParams[] = [],
    isChild: boolean = false
  ) {
    const state = this.currentState.get();
    if (this.needToChangeState(type)) {
      const prevState =
        (isChild || state.parent?.stateType === type) && state.prevState
          ? {
              ...state.prevState,
            }
          : {
              ...state,
              prevState: undefined,
            };
      const navState = new NavigationState(
        type,
        prevState,
        params,
        isChild ? state : undefined
      );
      this.currentState.set(navState);
    } else {
      const navState = new NavigationState(
        state.stateType,
        state.prevState,
        [...params],
        state.parent
      );
      this.currentState.set(navState);
    }
  }

  public addChildState(type: StateType, params: StateParams[] = []) {
    this.changeStateWith(type, params, true);
  }

  private needToChangeState(nextStateType: StateType) {
    return this.currentState.get().stateType !== nextStateType;
  }
}

export class NavigationState implements INavigationState {
  constructor(
    type: StateType,
    prevState: INavigationState | undefined,
    params: StateParams[],
    parent: NavigationState | undefined
  ) {
    this.stateType = type;
    this.prevState = prevState;
    this.params = params;
    this.parent = parent;
  }
  public stateType: StateType = StateType.Explore;
  public prevState: INavigationState | undefined = undefined;
  public params: StateParams[] = [];
  public parent: NavigationState | undefined = undefined;

  public hasStateType(type: StateType) {
    return this.parent?.stateType === type || this.stateType === type;
  }

  public hasStateParam(param: StateParams) {
    return this.params.some((t) => t === param);
  }
}

export interface INavigationState {
  stateType: StateType;
  prevState: INavigationState | undefined;
}

export function runControlAction(action: ControlAction) {
  const service = exploreStateService;
  const state = service.currentState.get();
  // const prevState = state.prevState;

  switch (action) {
    case ControlAction.RunSearch: {
      service.changeStateWith(StateType.Search);
      break;
    }
    case ControlAction.CloseSearch: {
      service.changeStateWith(StateType.Explore);
      //service.changeStateWith(prevState?.stateType ?? StateType.Explore);
      break;
    }
    case ControlAction.SelectFile: {
      service.addChildState(StateType.FileView, ["Properties"]);
      break;
    }
    case ControlAction.ShowFileVersions: {
      service.addChildState(StateType.FileView, ["FileVerisons"]);
      break;
    }
    case ControlAction.CloseFileProperties: {
      if (state.stateType !== StateType.FileView) {
        return;
      }
      service.changeStateWith(state.parent?.stateType ?? StateType.Explore);
      break;
    }
    case ControlAction.FileDeleted: {
      service.changeStateWith(state.parent?.stateType ?? StateType.Explore);
      break;
    }
    default:
      service.changeStateWith(StateType.Explore);
      break;
  }
}

export const exploreStateService: ExploreStateService = new ExploreStateService();
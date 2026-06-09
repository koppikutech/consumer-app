import OutletType from "./OutletType";

type StateOutletType = {
  state: State;
  locations: OutletType[];
};
export type State = {
  code: string;
  name: string;
};
export default StateOutletType;

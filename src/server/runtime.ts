import { config } from "./config";
import { SessionStore } from "./sessions";
import { Simulator } from "./simulator";
import { OperationsStore } from "./store";

interface Runtime {
  store: OperationsStore;
  simulator: Simulator;
  sessions: SessionStore;
}

const holder = globalThis as typeof globalThis & { __opsRuntime?: Runtime };

export const getRuntime = (): Runtime => {
  if (!holder.__opsRuntime) {
    const store = new OperationsStore();
    holder.__opsRuntime = {
      store,
      simulator: new Simulator(store, config.simulatorIntervalMs),
      sessions: new SessionStore(),
    };
  }
  return holder.__opsRuntime;
};

export const resetRuntime = () => {
  delete holder.__opsRuntime;
};

import { freeze } from "@/lib/freeze";
import { create } from "zustand";
import { openDB } from "idb";
import { graphSchema, type Graph } from "@/simulation/graph";
import {
  experimentSchema,
  initialPreferences,
  migrate,
  preferencesSchema,
  selections,
  type Backup,
  type Experiment,
  type Preferences,
} from "./storage";

export type { Experiment } from "./storage";
type Data = Omit<Backup, "version">;
interface Lab extends Data {
  pendingSelections: number;
  ready: boolean;
  error: string;
  dismiss: () => void;
  putGraph: (g: Graph) => Promise<boolean>;
  deleteGraph: (id: string) => Promise<boolean>;
  save: (e: Experiment) => Promise<boolean>;
  deleteExperiment: (id: string) => Promise<boolean>;
  configure: (p: Preferences) => Promise<boolean>;
  select: (ids: string[]) => Promise<boolean>;
  restore: (data: Backup) => Promise<boolean>;
}
const fresh: Data = {
  experiments: [],
  graphs: [],
  selected: [],
  preferences: initialPreferences,
};
const db = Promise.resolve().then(() =>
  openDB("strategy-lab", 2, {
    upgrade(database) {
      for (const store of ["experiments", "graphs", "settings"])
        if (!database.objectStoreNames.contains(store))
          database.createObjectStore(store);
    },
  }),
);
function storageMessage(error: unknown) {
  if (error instanceof DOMException && error.name === "QuotaExceededError")
    return "Storage full. Export a backup and free space before saving.";
  return "Changes were not saved. Check browser storage and input limits.";
}
export const useLab = create<Lab>((set, get) => {
  // Serialize transactions so rapid selection and save events cannot overwrite one another.
  let pending = Promise.resolve();
  function write(work: () => Promise<Partial<Data>>) {
    const outcome = pending
      .then(work)
      .then((data) => {
        set({ ...data, error: "" });
        return true;
      })
      .catch((error) => {
        set({ error: storageMessage(error) });
        return false;
      });
    pending = outcome.then(() => {});
    return outcome;
  }
  return {
    ...fresh,
    pendingSelections: 0,
    ready: false,
    error: "",
    dismiss: () => set({ error: "" }),
    putGraph: (g) =>
      write(async () => {
        const copy = graphSchema.parse(g);
        const graphs = [copy, ...get().graphs.filter((x) => x.id !== g.id)];
        if (graphs.length > 200) throw Error("Strategy limit");
        await (await db).put("graphs", copy, g.id);
        return { graphs };
      }),
    deleteGraph: (id) =>
      write(async () => {
        await (await db).delete("graphs", id);
        return { graphs: get().graphs.filter((x) => x.id !== id) };
      }),
    save: (e) =>
      write(async () => {
        const item = experimentSchema.parse(e);
        freeze(item.result.config);
        if (get().experiments.length >= 100) throw Error("Experiment limit");
        await (await db).add("experiments", item, item.id);
        return { experiments: [item, ...get().experiments] };
      }),
    deleteExperiment: (id) =>
      write(async () => {
        const selected = get().selected.filter((x) => x !== id);
        const tx = (await db).transaction(
          ["experiments", "settings"],
          "readwrite",
        );
        await Promise.all([
          tx.objectStore("experiments").delete(id),
          tx.objectStore("settings").put(selected, "selected"),
          tx.done,
        ]);
        return {
          selected,
          experiments: get().experiments.filter((e) => e.id !== id),
        };
      }),
    configure: (p) =>
      write(async () => {
        const preferences = preferencesSchema.parse(p);
        await (await db).put("settings", preferences, "preferences");
        return { preferences };
      }),
    select: (ids) => {
      const selected = selections
        .parse(ids)
        .filter((id) => get().experiments.some((e) => e.id === id));
      set((s) => ({ selected, pendingSelections: s.pendingSelections + 1 }));
      return write(async () => {
        await (await db).put("settings", selected, "selected");
        return {};
      }).finally(() =>
        set((s) => ({ pendingSelections: s.pendingSelections - 1 })),
      );
    },
    restore: (raw) =>
      write(async () => {
        const { preferences, selected, experiments, graphs } = migrate(raw);
        experiments.forEach((item) => freeze(item.result.config));
        const tx = (await db).transaction(
          ["experiments", "graphs", "settings"],
          "readwrite",
        );
        const e = tx.objectStore("experiments"),
          g = tx.objectStore("graphs"),
          s = tx.objectStore("settings");
        await Promise.all([
          e.clear(),
          g.clear(),
          s.clear(),
          ...experiments.map((x) => e.add(x, x.id)),
          ...graphs.map((x) => g.add(x, x.id)),
          s.put(preferences, "preferences"),
          s.put(selected, "selected"),
          tx.done,
        ]);
        return { preferences, selected, experiments, graphs };
      }),
  };
});
async function hydrate() {
  try {
    const database = await db;
    const [runs, definitions, p, s] = await Promise.all([
      database.getAll("experiments"),
      database.getAll("graphs"),
      database.get("settings", "preferences"),
      database.get("settings", "selected"),
    ]);
    const experiments = runs
      .flatMap((r) => experimentSchema.safeParse(r).data ?? [])
      .sort((a, b) => b.created - a.created);
    const graphs = definitions.flatMap(
      (g) => graphSchema.safeParse(g).data ?? [],
    );
    experiments.forEach((e) => freeze(e.result.config));
    const preferences = preferencesSchema.safeParse(
      p ?? initialPreferences,
    ).data;
    const selected = selections.safeParse(s ?? []).data;
    const damaged =
      !preferences ||
      !selected ||
      runs.length !== experiments.length ||
      definitions.length !== graphs.length;
    useLab.setState({
      ready: true,
      experiments,
      graphs,
      preferences: preferences ?? initialPreferences,
      selected: (selected ?? []).filter((id) =>
        experiments.some((e) => e.id === id),
      ),
      error: damaged
        ? "Invalid local records skipped. Restore a verified backup in Settings."
        : "",
    });
  } catch {
    useLab.setState({
      ready: true,
      error:
        "Local storage unavailable. Simulations and file exports still work. Enable IndexedDB to save.",
    });
  }
}
void hydrate();

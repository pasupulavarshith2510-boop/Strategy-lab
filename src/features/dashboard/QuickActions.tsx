import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Settings,
  Workflow,
} from "lucide-react";
import { Link } from "react-router-dom";
import { APP_ROUTES as routes } from "@/config/routes";
import type { SimulationConfig } from "@/features/simulator/types";
import { modelName } from "./summary";
const shortcuts = [
  {
    href: routes.library,
    title: "Strategy library",
    detail: "Browse available strategies",
    Icon: BookOpen,
  },
  {
    href: routes.strategyBuilder,
    title: "Build a strategy",
    detail: "Define rules for each round",
    Icon: Workflow,
  },
  {
    href: routes.settings,
    title: "Settings",
    detail: "Edit defaults or restore a backup",
    Icon: Settings,
  },
];

export function QuickActions({ config }: { config: SimulationConfig }) {
  const fields = [
    ["Strategy", modelName(config)],
    [
      "Starting bankroll",
      config.bankroll.toLocaleString(undefined, { maximumFractionDigits: 4 }) +
        " units",
    ],
    ["Trials", config.trials.toLocaleString()],
    ["Rounds per trial", config.rounds.toLocaleString()],
  ];
  return (
    <div className="dash-start">
      <section>
        <h2>Run your first experiment</h2>
        <p>You can adjust these defaults in the simulator.</p>
        <dl className="dash-defaults">
          {fields.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="actions">
          <Link className="primary" to={routes.simulator}>
            Open simulator <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
      <section>
        <h2>Quick actions</h2>
        {shortcuts.map(({ href, title, detail, Icon }) => (
          <Link className="dash-link" key={href} to={href}>
            <Icon size={19} aria-hidden />
            <span>
              {title}
              <small>{detail}</small>
            </span>
            <ChevronRight size={16} aria-hidden />
          </Link>
        ))}
      </section>
    </div>
  );
}

import { SignInButton } from "@clerk/clerk-react";
import { useConvexAuth, usePaginatedQuery, useQuery } from "convex/react";
import {
  ChevronRight,
  History,
  House,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Header } from "./header";
import LoadingIndicator from "./loading-indicator";
import DashboardView from "./views/dashboard-view";
import MapView from "./views/map-view";
import LogsView from "./views/logs-view";
import { StepDial } from "./step-dial";

const tabs = [
  { label: "Home", icon: House },
  { label: "Location", icon: MapPin },
  { label: "History", icon: History },
] as const;
type Page = (typeof tabs)[number]["label"];
const pageSize = 20;

export function HomePage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const roles = useQuery(api.users.getRoles, isAuthenticated ? {} : "skip");
  if (isLoading || (isAuthenticated && !roles))
    return <LoadingIndicator className="min-h-dvh" />;
  if (roles?.includes("reader") && isAuthenticated) return <Tracker />;

  return (
    <div className="orbit">
      <Header />
      <main className="orbit-welcome">
        <StepDial welcome />
        {isAuthenticated ? (
          <>
            <h1>Reader access required</h1>
            <p>This account does not have permission to view activity.</p>
          </>
        ) : (
          <>
            <h1>Welcome back</h1>
            <p>Sign in to stay connected with the ones you care about.</p>
            <SignInButton mode="modal">
              <button className="orbit-action">Sign in to continue</button>
            </SignInButton>
          </>
        )}
      </main>
    </div>
  );
}

function Tracker() {
  const [page, setPage] = useState<Page>("Home");
  const [selected, setSelected] = useState<Id<"records">>();
  const [now, setNow] = useState(Date.now);
  const contact = useRef<HTMLDialogElement>(null);
  const { results, status, loadMore } = usePaginatedQuery(
    api.records.getRecordsPage,
    {},
    { initialNumItems: pageSize },
  );
  const locations = useQuery(api.knownLocations.getKnownLocations);
  // The interval calculation in getStats needs two timestamps.
  const stats = useQuery(
    api.records.getStats,
    results.length >= 2 ? {} : "skip",
  );
  const person = stats?.landlord;
  const showContact = person ? () => contact.current?.showModal() : undefined;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  function navigate(next: Page, id?: Id<"records">) {
    setSelected(id);
    setPage(next);
    window.scrollTo(0, 0);
  }
  const openMap = (id?: Id<"records">) => navigate("Location", id);
  const index = Math.max(
    0,
    results.findIndex((r) => r._id === selected),
  );
  const latest = results[0];
  return (
    <div className="orbit">
      <Header onContact={showContact} />
      <nav className="orbit-nav" aria-label="Tracker">
        {tabs.map(({ label, icon: Icon }) => (
          <button
            key={label}
            aria-current={page === label ? "page" : undefined}
            onClick={() => navigate(label)}
          >
            <Icon size={21} strokeWidth={page === label ? 2.5 : 1.9} />
            {label}
          </button>
        ))}
      </nav>
      <main className="orbit-main">
        {status === "LoadingFirstPage" ? (
          <LoadingIndicator />
        ) : !latest ? (
          <p className="orbit-empty">No activity recorded yet.</p>
        ) : page === "Home" ? (
          <DashboardView
            latest={latest}
            now={now}
            locations={locations}
            week={stats?.dailyStepsData}
            onLocation={() => openMap()}
          />
        ) : page === "History" ? (
          <LogsView
            records={results}
            locations={locations}
            onLocation={openMap}
            loading={status === "LoadingMore"}
            onMore={
              status === "CanLoadMore" ? () => loadMore(pageSize) : undefined
            }
          />
        ) : (
          <MapView
            records={results}
            index={index}
            locations={locations}
            onSelect={openMap}
            onHistory={() => navigate("History")}
          />
        )}
        {stats && (
          <footer className="orbit-footer">
            <span>
              Updates every{" "}
              {Math.max(1, Math.round(stats.updateIntervalInMinutes))} min
            </span>
            {person && (
              <button onClick={showContact}>
                Emergency contact <ChevronRight size={14} />
              </button>
            )}
          </footer>
        )}
      </main>
      {person && (
        <dialog
          ref={contact}
          aria-labelledby="contact-title"
          className="orbit-dialog"
        >
          <div className="orbit-row">
            <h2 id="contact-title">Emergency contact</h2>
            <button aria-label="Close" onClick={() => contact.current?.close()}>
              <X />
            </button>
          </div>
          <p>{person.name}</p>
          <a
            href={`https://wa.me/${person.phone.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} />
            {person.phone}
          </a>
        </dialog>
      )}
    </div>
  );
}

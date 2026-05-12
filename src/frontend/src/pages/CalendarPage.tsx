import AppLayout from "@/components/layout/AppLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type TeamAssignment, backendApi, useBackend } from "@/lib/backend";
import { getInitials } from "@/lib/utils";
import type { Invoice } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";

interface CalendarEvent {
  invoiceId: string;
  invoiceNumber: string;
  clientName: string;
  clientPhoto: string;
  eventType: string;
  programName?: string;
  time?: string;
  city: string;
  venueName?: string;
  venueAddress?: string;
  teamMemberIds: string[];
  date: string;
  status: string;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toDateKey(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(dateKey: string, n: number): string {
  const d = new Date(dateKey);
  d.setDate(d.getDate() + n);
  return toDateKey(d.toISOString());
}

function buildEventMap(invoices: Invoice[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();

  function push(dateKey: string, evt: CalendarEvent) {
    if (!dateKey) return;
    if (!map.has(dateKey)) map.set(dateKey, []);
    map.get(dateKey)!.push(evt);
  }

  for (const inv of invoices) {
    if (inv.status === "cancelled") continue;

    const base: Omit<CalendarEvent, "date" | "programName" | "time"> = {
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName,
      clientPhoto: inv.clientPhoto,
      eventType: inv.eventType,
      city: inv.city,
      venueName: inv.venueName,
      venueAddress: inv.venueAddress,
      teamMemberIds: inv.teamMemberIds,
      status: inv.status,
    };

    if (inv.eventType === "Wedding" && inv.weddingPrograms?.length) {
      for (const prog of inv.weddingPrograms) {
        if (!prog.enabled || !prog.date) continue;
        const key = toDateKey(prog.date);
        push(key, {
          ...base,
          date: key,
          programName: prog.programType,
          time: prog.time,
        });
      }
    } else {
      const startKey = toDateKey(inv.eventStartDate);
      const endKey = toDateKey(inv.eventEndDate);
      if (startKey) {
        push(startKey, { ...base, date: startKey });
        if (endKey && endKey !== startKey) {
          let cur = addDays(startKey, 1);
          let i = 0;
          while (cur <= endKey && i < 30) {
            push(cur, { ...base, date: cur });
            cur = addDays(cur, 1);
            i++;
          }
        }
      }
    }

    for (const cp of inv.customPrograms ?? []) {
      if (!cp.date) continue;
      const key = toDateKey(cp.date);
      push(key, { ...base, date: key, programName: cp.name, time: cp.time });
    }
  }

  return map;
}

function CalendarEventChip({ event }: { event: CalendarEvent }) {
  return (
    <div className="text-[10px] leading-tight px-1.5 py-0.5 rounded bg-primary/10 text-primary truncate border border-primary/20 font-medium">
      {event.programName
        ? `${event.clientName} · ${event.programName}`
        : `${event.clientName} · ${event.eventType}`}
    </div>
  );
}

function DayEventModal({
  dateKey,
  events,
  onClose,
  actor,
}: {
  dateKey: string;
  events: CalendarEvent[];
  onClose: () => void;
  actor: ReturnType<typeof import("@/lib/backend").useBackend>["actor"];
}) {
  const navigate = useNavigate();
  const d = new Date(dateKey);
  const title = d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const { data: teamAssignments = [] } = useQuery<TeamAssignment[]>({
    queryKey: ["teamAssignmentsByDate", dateKey],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await backendApi.teamAssignments.getByDate(actor, dateKey);
      } catch {
        return [];
      }
    },
    enabled: !!actor,
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg" data-ocid="calendar.day_modal">
        <DialogHeader>
          <DialogTitle className="font-display text-base">{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {events.map((evt, i) => (
            <div
              key={`${evt.invoiceId}-modal${i}`}
              className="p-3 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
              data-ocid={`calendar.modal.event.${i + 1}`}
            >
              {/* Client row */}
              <div className="flex gap-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  {evt.clientPhoto ? (
                    <img
                      src={evt.clientPhoto}
                      alt={evt.clientName}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {getInitials(evt.clientName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-foreground">
                      {evt.clientName}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] h-4 px-1.5 border-primary/30 text-primary"
                    >
                      {evt.programName ?? evt.eventType}
                    </Badge>
                    {evt.status && evt.status !== "active" && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] h-4 px-1.5"
                      >
                        {evt.status}
                      </Badge>
                    )}
                  </div>
                  {evt.programName && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {evt.eventType}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {evt.time && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {evt.time}
                      </span>
                    )}
                    {evt.venueName && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {evt.venueName}
                      </span>
                    )}
                    {!evt.venueName && evt.city && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {evt.city}
                      </span>
                    )}
                  </div>
                  {evt.venueAddress && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {evt.venueAddress}
                    </p>
                  )}
                </div>
              </div>

              {/* Team assignments for this event */}
              {(() => {
                const evtAssignments = teamAssignments.filter(
                  (a) => a.invoiceId === evt.invoiceId,
                );
                if (evtAssignments.length === 0) return null;
                return (
                  <div className="mt-2.5 pt-2.5 border-t border-border">
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      Assigned Team
                    </p>
                    <div className="space-y-1">
                      {evtAssignments.map((a, ai) => (
                        <div
                          key={a.id ?? ai}
                          className="flex items-center gap-2 text-xs"
                          data-ocid={`calendar.modal.team.${ai + 1}`}
                        >
                          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[9px] font-bold text-primary">
                              {getInitials(a.memberName)}
                            </span>
                          </div>
                          <span className="font-medium text-foreground">
                            {a.memberName}
                          </span>
                          {a.programName && (
                            <span className="text-muted-foreground">·</span>
                          )}
                          {a.programName && (
                            <span className="text-muted-foreground">
                              {a.programName}
                            </span>
                          )}
                          {(a.startTime || a.endTime) && (
                            <span className="ml-auto text-muted-foreground flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" />
                              {a.startTime}
                              {a.startTime && a.endTime && " – "}
                              {a.endTime}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Action buttons */}
              <div className="flex gap-2 mt-3 pt-2.5 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-7 text-xs gap-1"
                  onClick={() => {
                    navigate({ to: `/invoices/${evt.invoiceId}` });
                    onClose();
                  }}
                  data-ocid="calendar.view_invoice.button"
                >
                  <Eye className="w-3 h-3" />
                  View
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="flex-1 h-7 text-xs gap-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => {
                    navigate({ to: `/invoices/${evt.invoiceId}/edit` });
                    onClose();
                  }}
                  data-ocid="calendar.edit_invoice.button"
                >
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function CalendarPage() {
  const { actor, isFetching } = useBackend();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.invoices.getAll(actor);
    },
    enabled: !!actor && !isFetching,
  });

  const eventMap = useMemo(() => buildEventMap(invoices), [invoices]);

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startDow = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const todayKey = toDateKey(today.toISOString());

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  }
  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  }

  type CalendarCell =
    | { dateKey: string; day: number }
    | { dateKey: string; day: null };
  const cells: CalendarCell[] = [];
  for (let i = 0; i < startDow; i++)
    cells.push({ dateKey: `blank-${i}`, day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ dateKey, day: d });
  }
  while (cells.length % 7 !== 0)
    cells.push({ dateKey: `blank-tail-${cells.length}`, day: null });

  // biome-ignore lint/correctness/useExhaustiveDependencies: today is stable across renders
  const upcomingEvents = useMemo(() => {
    const result: CalendarEvent[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const key = toDateKey(d.toISOString());
      const evts = eventMap.get(key) ?? [];
      result.push(...evts);
    }
    return result.sort((a, b) => a.date.localeCompare(b.date));
  }, [eventMap]);

  const selectedEvents = selectedDay ? (eventMap.get(selectedDay) ?? []) : [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Calendar
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              View all booked events and programs
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary inline-block" />
              <span className="text-muted-foreground">Booked</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
              <span className="text-muted-foreground">Free</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Calendar */}
          <div className="xl:col-span-3">
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
              {/* Month nav */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={prevMonth}
                  data-ocid="calendar.prev_month.button"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <div className="flex items-center gap-3">
                  <span className="font-display font-semibold text-lg text-foreground">
                    {MONTH_NAMES[viewMonth]} {viewYear}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={goToday}
                    className="text-xs h-7 px-2.5"
                    data-ocid="calendar.today.button"
                  >
                    Today
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={nextMonth}
                  data-ocid="calendar.next_month.button"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 border-b border-border">
                {DAY_NAMES.map((d) => (
                  <div
                    key={d}
                    className="py-2.5 text-center text-xs font-semibold text-muted-foreground tracking-wide"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              {isLoading ? (
                <div className="grid grid-cols-7">
                  {[
                    "s0",
                    "s1",
                    "s2",
                    "s3",
                    "s4",
                    "s5",
                    "s6",
                    "s7",
                    "s8",
                    "s9",
                    "s10",
                    "s11",
                    "s12",
                    "s13",
                    "s14",
                    "s15",
                    "s16",
                    "s17",
                    "s18",
                    "s19",
                    "s20",
                    "s21",
                    "s22",
                    "s23",
                    "s24",
                    "s25",
                    "s26",
                    "s27",
                    "s28",
                    "s29",
                    "s30",
                    "s31",
                    "s32",
                    "s33",
                    "s34",
                  ].map((sk) => (
                    <div
                      key={sk}
                      className="h-24 border-b border-r border-border last:border-r-0 animate-pulse bg-muted/30"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7">
                  {cells.map((cell) => {
                    if (cell.day === null) {
                      return (
                        <div
                          key={cell.dateKey}
                          className="h-24 border-b border-r border-border last:border-r-0 bg-muted/20"
                        />
                      );
                    }
                    const { dateKey, day } = cell;
                    const evts = eventMap.get(dateKey) ?? [];
                    const hasEvents = evts.length > 0;
                    const isToday = dateKey === todayKey;
                    const visible = evts.slice(0, 2);
                    const extra = evts.length - visible.length;

                    return (
                      <button
                        key={dateKey}
                        type="button"
                        onClick={() => hasEvents && setSelectedDay(dateKey)}
                        className={`h-24 border-b border-r border-border last:border-r-0 p-1.5 text-left transition-colors flex flex-col gap-1 ${
                          hasEvents
                            ? "cursor-pointer hover:bg-primary/5"
                            : "cursor-default"
                        } ${isToday ? "ring-1 ring-inset ring-primary/40" : ""}`}
                        data-ocid={`calendar.day.${day}`}
                      >
                        <div className="flex items-center justify-start">
                          <span
                            className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full leading-none ${
                              hasEvents
                                ? "bg-primary text-white"
                                : isToday
                                  ? "bg-muted text-foreground"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {day}
                          </span>
                          {!hasEvents && (
                            <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-green-400" />
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5 overflow-hidden">
                          {visible.map((evt, i) => (
                            <CalendarEventChip
                              key={`${evt.invoiceId}-chip${i}`}
                              event={evt}
                            />
                          ))}
                          {extra > 0 && (
                            <span className="text-[10px] text-primary font-medium px-1">
                              +{extra} more
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming sidebar */}
          <div className="xl:col-span-1">
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="font-display font-semibold text-sm text-foreground">
                  Next 7 Days
                </span>
              </div>
              {upcomingEvents.length === 0 ? (
                <div
                  className="py-10 text-center"
                  data-ocid="calendar.upcoming.empty_state"
                >
                  <Calendar className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No upcoming events
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {upcomingEvents.map((evt, i) => (
                    <div
                      key={`${evt.invoiceId}-up${i}`}
                      className="px-4 py-3"
                      data-ocid={`calendar.upcoming.item.${i + 1}`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-shrink-0 w-10 text-center">
                          <div className="text-xs font-bold text-primary">
                            {new Date(evt.date).toLocaleDateString("en-IN", {
                              day: "numeric",
                            })}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {new Date(evt.date).toLocaleDateString("en-IN", {
                              month: "short",
                            })}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {evt.clientName}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {evt.programName ?? evt.eventType}
                          </p>
                          {evt.time && (
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Clock className="w-2.5 h-2.5" />
                              {evt.time}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Day detail modal */}
      {selectedDay && selectedEvents.length > 0 && (
        <DayEventModal
          dateKey={selectedDay}
          events={selectedEvents}
          onClose={() => setSelectedDay(null)}
          actor={actor}
        />
      )}
    </AppLayout>
  );
}

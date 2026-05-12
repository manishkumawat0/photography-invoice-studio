import AppLayout from "@/components/layout/AppLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { backendApi, useBackend } from "@/lib/backend";
import {
  formatCurrency,
  formatDate,
  getInitials,
  getPaymentStatus,
  getStatusColor,
} from "@/lib/utils";
import type { Invoice, TeamAssignment, TeamMember } from "@/types";
import type { Equipment } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  Aperture,
  ArrowLeft,
  BatteryCharging,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  Lightbulb,
  Mail,
  MapPin,
  Pencil,
  Phone,
  SlidersHorizontal,
  Wind,
} from "lucide-react";

// ---- Equipment Items ----

const EQUIPMENT_ITEMS: {
  key: keyof Equipment;
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: "camera", label: "Camera", icon: <Camera className="w-5 h-5" /> },
  { key: "lens", label: "Lens", icon: <Aperture className="w-5 h-5" /> },
  { key: "drone", label: "Drone", icon: <Wind className="w-5 h-5" /> },
  { key: "lights", label: "Lights", icon: <Lightbulb className="w-5 h-5" /> },
  {
    key: "gimbal",
    label: "Gimbal",
    icon: <SlidersHorizontal className="w-5 h-5" />,
  },
  {
    key: "battery",
    label: "Battery",
    icon: <BatteryCharging className="w-5 h-5" />,
  },
  {
    key: "tripod",
    label: "Tripod",
    icon: <SlidersHorizontal className="w-5 h-5" />,
  },
];

// ---- Availability Badge ----

function AvailabilityBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: "bg-green-100 text-green-700 border-green-200",
    Busy: "bg-orange-100 text-orange-700 border-orange-200",
    Off: "bg-muted text-muted-foreground border-border",
  };
  return (
    <Badge
      variant="outline"
      className={`${map[status] ?? map.Off} font-medium`}
    >
      {status}
    </Badge>
  );
}

// ---- Loading Skeleton ----

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="w-20 h-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
      <Skeleton className="h-56 rounded-xl" />
    </div>
  );
}

// ---- Rate Card ----

function RateCard({
  label,
  amount,
  sub,
}: { label: string; amount: number; sub?: string }) {
  return (
    <div className="flex flex-col gap-1 p-4 rounded-xl border border-border bg-card">
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
        {label}
      </p>
      <div className="flex items-center gap-1">
        <IndianRupee className="w-4 h-4 text-primary" />
        <span className="text-xl font-display font-bold text-foreground">
          {amount.toLocaleString("en-IN")}
        </span>
      </div>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ---- Work History Timeline ----

function WorkHistoryTable({ assignments }: { assignments: TeamAssignment[] }) {
  if (assignments.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-10 text-center"
        data-ocid="team_member.work_history.empty_state"
      >
        <CalendarDays className="w-10 h-10 text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground">
          No work history recorded yet
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Date
            </th>
            <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Program
            </th>
            <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">
              Client
            </th>
            <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">
              Event
            </th>
            <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden lg:table-cell">
              Timing
            </th>
            <th className="text-left py-2.5 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden xl:table-cell">
              Location
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {assignments.map((a, i) => (
            <tr
              key={a.id}
              className="hover:bg-muted/40 transition-colors"
              data-ocid={`team_member.work_history.item.${i + 1}`}
            >
              <td className="py-3 pr-3">
                <div className="text-foreground font-medium text-xs">
                  {a.date
                    ? new Date(a.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : a.date}
                </div>
              </td>
              <td className="py-3 pr-3">
                <Badge variant="secondary" className="text-[11px]">
                  {a.programName}
                </Badge>
              </td>
              <td className="py-3 pr-3 font-medium truncate max-w-[100px] hidden sm:table-cell">
                {a.clientName}
              </td>
              <td className="py-3 pr-3 text-muted-foreground text-xs hidden md:table-cell">
                {a.eventType || "—"}
              </td>
              <td className="py-3 pr-3 hidden lg:table-cell">
                {a.startTime || a.endTime ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {a.startTime}
                    {a.endTime ? ` – ${a.endTime}` : ""}
                  </span>
                ) : (
                  <span className="text-muted-foreground text-xs">—</span>
                )}
              </td>
              <td className="py-3 text-muted-foreground text-xs truncate max-w-[120px] hidden xl:table-cell">
                {a.location ? (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {a.location}
                  </span>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Main Page ----

export default function TeamMemberPage() {
  const navigate = useNavigate();

  const params = useParams({ strict: false }) as { memberId?: string };
  const memberId = params.memberId ?? "";
  const { actor, isFetching } = useBackend();

  const { data: member, isLoading: memberLoading } =
    useQuery<TeamMember | null>({
      queryKey: ["team", memberId],
      queryFn: async () => {
        if (!actor) return null;
        return backendApi.team.get(actor, memberId);
      },
      enabled: !!actor && !isFetching && !!memberId,
    });

  const { data: allInvoices = [], isLoading: invoicesLoading } = useQuery<
    Invoice[]
  >({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.invoices.getAll(actor);
    },
    enabled: !!actor && !isFetching,
  });

  // Work history from team assignments
  const { data: workHistory = [], isLoading: historyLoading } = useQuery<
    TeamAssignment[]
  >({
    queryKey: ["team-assignments", "member", memberId],
    queryFn: async () => {
      if (!actor || !memberId) return [];
      return backendApi.teamAssignments.getByMember(actor, memberId);
    },
    enabled: !!actor && !isFetching && !!memberId,
  });

  // Sort work history newest first
  const sortedHistory = [...workHistory].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  // Filter invoices assigned to this member
  const assignedInvoices = allInvoices.filter((inv) =>
    inv.teamMemberIds.includes(memberId),
  );

  const now = new Date();
  const thisMonthEvents = assignedInvoices.filter((inv) => {
    const d = new Date(inv.eventStartDate);
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  });

  const upcoming = assignedInvoices
    .filter(
      (inv) => inv.eventStartDate && new Date(inv.eventStartDate) >= new Date(),
    )
    .sort(
      (a, b) =>
        new Date(a.eventStartDate).getTime() -
        new Date(b.eventStartDate).getTime(),
    );

  if (memberLoading) {
    return (
      <AppLayout>
        <div
          className="max-w-4xl mx-auto space-y-6"
          data-ocid="team_member.loading_state"
        >
          <ProfileSkeleton />
        </div>
      </AppLayout>
    );
  }

  if (!member) {
    return (
      <AppLayout>
        <div
          className="flex flex-col items-center justify-center h-64 text-center space-y-4"
          data-ocid="team_member.error_state"
        >
          <AlertCircle className="w-12 h-12 text-destructive" />
          <p className="font-semibold text-foreground">Team member not found</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/team" })}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Team
          </Button>
        </div>
      </AppLayout>
    );
  }

  const initials = getInitials(member.name);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6" data-ocid="team_member.page">
        {/* Back + Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => navigate({ to: "/team" })}
              data-ocid="team_member.back_button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar className="w-20 h-20 border-2 border-border">
              {member.photoUrl && (
                <AvatarImage src={member.photoUrl} alt={member.name} />
              )}
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-display font-bold text-foreground">
                {member.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {member.role && (
                  <Badge variant="secondary">{member.role}</Badge>
                )}
                <AvailabilityBadge status={member.availability} />
              </div>
              {member.mobile && (
                <a
                  href={`tel:${member.mobile}`}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mt-1.5"
                  data-ocid="team_member.phone_link"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {member.mobile}
                </a>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
            onClick={() =>
              navigate({
                to: "/team",
                search: { edit: memberId } as Record<string, string>,
              })
            }
            data-ocid="team_member.edit_button"
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        </div>

        {/* Rate Cards */}
        <div
          className="grid grid-cols-2 gap-4"
          data-ocid="team_member.rates_section"
        >
          <RateCard
            label="Day Rate (with camera)"
            amount={member.dayRateWithCamera}
            sub="per day, camera included"
          />
          <RateCard
            label="Day Rate (without camera)"
            amount={member.dayRateWithoutCamera}
            sub="per day, no camera"
          />
        </div>

        {/* Summary Stats */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          data-ocid="team_member.monthly_summary"
        >
          <div className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground font-medium">
              Events This Month
            </p>
            <p className="text-2xl font-display font-bold text-foreground mt-1">
              {thisMonthEvents.length}
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground font-medium">
              Total Assignments
            </p>
            <p className="text-2xl font-display font-bold text-foreground mt-1">
              {workHistory.length}
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground font-medium">
              Upcoming
            </p>
            <p className="text-2xl font-display font-bold text-foreground mt-1">
              {upcoming.length}
            </p>
          </div>
          <div className="bg-card border border-primary/20 rounded-xl p-4">
            <p className="text-xs text-muted-foreground font-medium">
              Est. Monthly Earnings
            </p>
            <p className="text-xl font-display font-bold text-primary mt-1">
              {formatCurrency(
                thisMonthEvents.length * member.dayRateWithCamera,
              )}
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Info Card */}
          <Card className="border-border" data-ocid="team_member.info_card">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base">
                Member Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {member.mobile && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <a
                    href={`tel:${member.mobile}`}
                    className="hover:text-primary transition-colors"
                  >
                    {member.mobile}
                  </a>
                </div>
              )}
              {member.email && (
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <a
                    href={`mailto:${member.email}`}
                    className="hover:text-primary transition-colors truncate"
                  >
                    {member.email}
                  </a>
                </div>
              )}

              {member.skills.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {member.notes && (
                <div className="pt-2 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                    Notes
                  </p>
                  <p className="text-sm text-foreground leading-relaxed">
                    {member.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Equipment Card */}
          <Card
            className="border-border"
            data-ocid="team_member.equipment_card"
          >
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base">
                Equipment Assigned
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(member.cameraName || member.equipmentDetails) && (
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-1">
                  {member.cameraName && (
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        {member.cameraName}
                      </span>
                    </div>
                  )}
                  {member.equipmentDetails && (
                    <p className="text-xs text-muted-foreground pl-6">
                      {member.equipmentDetails}
                    </p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                {EQUIPMENT_ITEMS.map((eq) => {
                  const assigned = member.equipment[eq.key];
                  return (
                    <div
                      key={eq.key}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors ${
                        assigned
                          ? "bg-green-50 border-green-200 text-green-700"
                          : "bg-muted/40 border-border text-muted-foreground"
                      }`}
                    >
                      <span
                        className={
                          assigned ? "text-green-600" : "text-muted-foreground"
                        }
                      >
                        {eq.icon}
                      </span>
                      <span className="text-sm font-medium">{eq.label}</span>
                      {assigned && (
                        <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-green-600 flex-shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Work History */}
        <Card
          className="border-border"
          data-ocid="team_member.work_history_card"
        >
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Work History
              {!historyLoading && (
                <Badge variant="secondary" className="ml-1">
                  {workHistory.length} assignment
                  {workHistory.length !== 1 ? "s" : ""}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div
                className="space-y-3"
                data-ocid="team_member.work_history.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              <WorkHistoryTable assignments={sortedHistory} />
            )}
          </CardContent>
        </Card>

        {/* Assigned Events */}
        <Card className="border-border" data-ocid="team_member.events_card">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              Invoice Events
              {!invoicesLoading && (
                <Badge variant="secondary" className="ml-1">
                  {assignedInvoices.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div
                className="space-y-3"
                data-ocid="team_member.events.loading_state"
              >
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))}
              </div>
            ) : assignedInvoices.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-10 text-center"
                data-ocid="team_member.events.empty_state"
              >
                <ClipboardList className="w-10 h-10 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  No invoices assigned to this member
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">
                        Invoice
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">
                        Client
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">
                        Event
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">
                        Date
                      </th>
                      <th className="text-left py-2.5 font-medium text-muted-foreground text-xs uppercase tracking-wide">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {assignedInvoices.map((inv, i) => {
                      const status = getPaymentStatus(inv);
                      return (
                        <tr
                          key={inv.id}
                          className="hover:bg-muted/40 cursor-pointer transition-colors"
                          onClick={() =>
                            navigate({ to: `/invoices/${inv.id}` })
                          }
                          onKeyDown={(e) =>
                            e.key === "Enter" &&
                            navigate({ to: `/invoices/${inv.id}` })
                          }
                          data-ocid={`team_member.events.item.${i + 1}`}
                        >
                          <td className="py-3 pr-3 font-mono text-xs text-primary">
                            {inv.invoiceNumber}
                          </td>
                          <td className="py-3 pr-3 font-medium truncate max-w-[120px]">
                            {inv.clientName}
                          </td>
                          <td className="py-3 pr-3 text-muted-foreground hidden sm:table-cell">
                            {inv.eventType}
                          </td>
                          <td className="py-3 pr-3 text-muted-foreground hidden md:table-cell">
                            {formatDate(inv.eventStartDate)}
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStatusColor(status)}`}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Schedule */}
        <Card className="border-border" data-ocid="team_member.schedule_card">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Upcoming Schedule
              {!invoicesLoading && (
                <Badge variant="secondary" className="ml-1">
                  {upcoming.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : upcoming.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-10 text-center"
                data-ocid="team_member.schedule.empty_state"
              >
                <CalendarDays className="w-10 h-10 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  No upcoming events scheduled
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map((inv, i) => (
                  <div
                    key={inv.id}
                    className="flex items-start gap-4 p-3 rounded-xl border border-border hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => navigate({ to: `/invoices/${inv.id}` })}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      navigate({ to: `/invoices/${inv.id}` })
                    }
                    data-ocid={`team_member.schedule.item.${i + 1}`}
                  >
                    <div className="flex-shrink-0 w-12 text-center">
                      <div className="text-xs font-bold text-primary uppercase">
                        {new Date(inv.eventStartDate).toLocaleString("en-IN", {
                          month: "short",
                        })}
                      </div>
                      <div className="text-lg font-bold text-foreground leading-none">
                        {new Date(inv.eventStartDate).getDate()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(inv.eventStartDate).getFullYear()}
                      </div>
                    </div>
                    <div className="w-px bg-primary/30 self-stretch flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {inv.clientName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {inv.eventType}
                      </p>
                      {inv.city && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="w-3 h-3" />
                          {inv.city}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-mono text-primary flex-shrink-0">
                      {inv.invoiceNumber}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

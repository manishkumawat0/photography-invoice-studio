import type { CreateTeamAssignmentRequest } from "@/backend";
import AppLayout from "@/components/layout/AppLayout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { backendApi, useBackend } from "@/lib/backend";
import { formatCurrency, getInitials } from "@/lib/utils";
import type {
  CreateTeamMemberRequest,
  Equipment,
  TeamAssignment,
  TeamMember,
  UpdateTeamMemberRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Aperture,
  BatteryCharging,
  CalendarDays,
  Camera,
  Clock,
  Lightbulb,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
  Wind,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

// ---- Types ----

type AvailabilityFilter = "All" | "Available" | "Busy" | "Off";

interface MemberFormValues {
  name: string;
  mobile: string;
  email: string;
  role: string;
  dayRateWithCamera: number;
  dayRateWithoutCamera: number;
  cameraName: string;
  equipmentDetails: string;
  availability: string;
  notes: string;
  camera: boolean;
  lens: boolean;
  drone: boolean;
  lights: boolean;
  gimbal: boolean;
  battery: boolean;
  tripod: boolean;
}

interface AssignmentFormValues {
  memberId: string;
  memberName: string;
  date: string;
  programName: string;
  startTime: string;
  endTime: string;
  clientName: string;
  eventType: string;
  location: string;
  notes: string;
}

const PHOTOGRAPHY_PROGRAMS = [
  "Mehendi",
  "Haldi",
  "Barat",
  "Wedding Ceremony",
  "Reception",
  "Sagai / Engagement",
  "Ring Ceremony",
  "Pre-Wedding Shoot",
  "Candid Photography",
  "Traditional Video",
  "Drone Shoot",
  "Baby Shower",
  "Birthday Party",
  "Corporate Event",
  "Maternity Shoot",
  "Other / Custom",
];

// ---- Equipment Icon Map ----

const EQUIPMENT_ITEMS: {
  key: keyof Equipment;
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: "camera", label: "Camera", icon: <Camera className="w-3.5 h-3.5" /> },
  { key: "lens", label: "Lens", icon: <Aperture className="w-3.5 h-3.5" /> },
  { key: "drone", label: "Drone", icon: <Wind className="w-3.5 h-3.5" /> },
  {
    key: "lights",
    label: "Lights",
    icon: <Lightbulb className="w-3.5 h-3.5" />,
  },
  {
    key: "gimbal",
    label: "Gimbal",
    icon: <SlidersHorizontal className="w-3.5 h-3.5" />,
  },
  {
    key: "battery",
    label: "Battery",
    icon: <BatteryCharging className="w-3.5 h-3.5" />,
  },
  {
    key: "tripod",
    label: "Tripod",
    icon: <SlidersHorizontal className="w-3.5 h-3.5" />,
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
      className={`text-[11px] font-medium ${map[status] ?? map.Off}`}
    >
      {status}
    </Badge>
  );
}

// ---- Role Badge ----

function RoleBadge({ role }: { role: string }) {
  return (
    <Badge variant="secondary" className="text-[11px]">
      {role}
    </Badge>
  );
}

// ---- Skills Tag Input ----

function SkillsInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState("");

  function addSkill() {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput("");
  }

  function removeSkill(skill: string) {
    onChange(value.filter((s) => s !== skill));
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="Type skill and press Enter"
          className="h-9"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addSkill}
          className="h-9 px-3"
        >
          Add
        </Button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full font-medium"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="hover:text-primary/60 transition-colors"
                aria-label={`Remove ${skill}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Member Form Modal ----

interface MemberModalProps {
  open: boolean;
  onClose: () => void;
  member?: TeamMember | null;
}

function MemberModal({ open, onClose, member }: MemberModalProps) {
  const { actor } = useBackend();
  const queryClient = useQueryClient();
  const isEdit = !!member;
  const [skills, setSkills] = useState<string[]>(member?.skills ?? []);
  const [photoUrl, setPhotoUrl] = useState<string>(member?.photoUrl ?? "");
  const [photoLoading, setPhotoLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MemberFormValues>({
    defaultValues: {
      name: member?.name ?? "",
      mobile: member?.mobile ?? "",
      email: member?.email ?? "",
      role: member?.role ?? "",
      dayRateWithCamera: member?.dayRateWithCamera ?? 0,
      dayRateWithoutCamera: member?.dayRateWithoutCamera ?? 0,
      cameraName: member?.cameraName ?? "",
      equipmentDetails: member?.equipmentDetails ?? "",
      availability: member?.availability ?? "Available",
      notes: member?.notes ?? "",
      camera: member?.equipment?.camera ?? false,
      lens: member?.equipment?.lens ?? false,
      drone: member?.equipment?.drone ?? false,
      lights: member?.equipment?.lights ?? false,
      gimbal: member?.equipment?.gimbal ?? false,
      battery: member?.equipment?.battery ?? false,
      tripod: member?.equipment?.tripod ?? false,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: MemberFormValues) => {
      if (!actor) throw new Error("Not connected");
      const equipment: Equipment = {
        camera: data.camera,
        lens: data.lens,
        drone: data.drone,
        lights: data.lights,
        gimbal: data.gimbal,
        battery: data.battery,
        tripod: data.tripod,
      };
      if (isEdit && member) {
        const req: UpdateTeamMemberRequest = {
          id: member.id,
          name: data.name,
          mobile: data.mobile,
          email: data.email,
          role: data.role,
          dayRateWithCamera: Number(data.dayRateWithCamera),
          dayRateWithoutCamera: Number(data.dayRateWithoutCamera),
          cameraName: data.cameraName,
          equipmentDetails: data.equipmentDetails,
          availability: data.availability,
          notes: data.notes,
          skills,
          equipment,
          photoUrl,
        };
        return backendApi.team.update(actor, req);
      }
      const req: CreateTeamMemberRequest = {
        name: data.name,
        mobile: data.mobile,
        email: data.email,
        role: data.role,
        dayRateWithCamera: Number(data.dayRateWithCamera),
        dayRateWithoutCamera: Number(data.dayRateWithoutCamera),
        cameraName: data.cameraName,
        equipmentDetails: data.equipmentDetails,
        availability: data.availability,
        notes: data.notes,
        skills,
        equipment,
        photoUrl,
      };
      return backendApi.team.create(actor, req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      toast.success(isEdit ? "Member updated" : "Member added");
      reset();
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrl(reader.result as string);
        setPhotoLoading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error("Failed to load photo");
      setPhotoLoading(false);
    }
  }

  function handleClose() {
    reset();
    setSkills(member?.skills ?? []);
    setPhotoUrl(member?.photoUrl ?? "");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEdit ? "Edit Team Member" : "Add Team Member"}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="space-y-4 pt-2"
        >
          {/* Photo */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              className="relative w-20 h-20 rounded-full overflow-hidden bg-muted border-2 border-border cursor-pointer group"
              onClick={() => fileRef.current?.click()}
              aria-label="Upload photo"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={member?.name ?? "Photo"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  {photoLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Camera className="w-8 h-8" />
                  )}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
              data-ocid="team.photo_upload"
            />
            <p className="text-xs text-muted-foreground">
              Click to upload photo
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-name">Name *</Label>
            <Input
              id="tm-name"
              {...register("name", { required: "Name is required" })}
              placeholder="Full name"
              data-ocid="team.name_input"
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="team.name.field_error"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-mobile">Mobile *</Label>
            <Input
              id="tm-mobile"
              {...register("mobile", { required: "Mobile is required" })}
              placeholder="+91 98765 43210"
              data-ocid="team.mobile_input"
            />
            {errors.mobile && (
              <p
                className="text-xs text-destructive"
                data-ocid="team.mobile.field_error"
              >
                {errors.mobile.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-email">Email</Label>
            <Input
              id="tm-email"
              type="email"
              {...register("email")}
              placeholder="member@studio.com"
              data-ocid="team.email_input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-role">Role</Label>
            <Input
              id="tm-role"
              {...register("role")}
              placeholder="Photographer, Videographer, Editor…"
              data-ocid="team.role_input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="tm-rate-camera">Rate with Camera/day (₹)</Label>
              <Input
                id="tm-rate-camera"
                type="number"
                min={0}
                {...register("dayRateWithCamera", { valueAsNumber: true })}
                placeholder="2500"
                data-ocid="team.day_rate_camera_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tm-rate-no-camera">
                Rate without Camera/day (₹)
              </Label>
              <Input
                id="tm-rate-no-camera"
                type="number"
                min={0}
                {...register("dayRateWithoutCamera", { valueAsNumber: true })}
                placeholder="1500"
                data-ocid="team.day_rate_no_camera_input"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-camera-name">Camera Name</Label>
            <Input
              id="tm-camera-name"
              {...register("cameraName")}
              placeholder="e.g. Sony A7IV, Canon R6"
              data-ocid="team.camera_name_input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-equip-details">Equipment Details</Label>
            <Textarea
              id="tm-equip-details"
              {...register("equipmentDetails")}
              placeholder="Lenses, accessories, other gear…"
              rows={2}
              data-ocid="team.equipment_details_textarea"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Availability</Label>
            <Controller
              name="availability"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-ocid="team.availability_select">
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available">Available</SelectItem>
                    <SelectItem value="Busy">Busy</SelectItem>
                    <SelectItem value="Off">Off</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Skills</Label>
            <SkillsInput value={skills} onChange={setSkills} />
          </div>

          <div className="space-y-2">
            <Label>Equipment Assigned</Label>
            <div className="grid grid-cols-2 gap-2">
              {EQUIPMENT_ITEMS.map((eq) => (
                <Controller
                  key={eq.key}
                  name={eq.key as keyof MemberFormValues}
                  control={control}
                  render={({ field }) => (
                    <Label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border border-border hover:bg-muted/50 transition-colors font-normal">
                      <Checkbox
                        id={`equip-${eq.key}`}
                        checked={!!field.value}
                        onCheckedChange={field.onChange}
                        data-ocid={`team.equipment_${eq.key}`}
                      />
                      <span className="text-muted-foreground">{eq.icon}</span>
                      <span className="text-sm">{eq.label}</span>
                    </Label>
                  )}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tm-notes">Notes</Label>
            <Textarea
              id="tm-notes"
              {...register("notes")}
              placeholder="Additional notes about this team member…"
              rows={3}
              data-ocid="team.notes_textarea"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              data-ocid="team.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isSubmitting || mutation.isPending}
              data-ocid="team.submit_button"
            >
              {(isSubmitting || mutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {isEdit ? "Update Member" : "Add Member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---- Assignment Form Modal ----

interface AssignmentModalProps {
  open: boolean;
  onClose: () => void;
  members: TeamMember[];
}

function AssignmentModal({ open, onClose, members }: AssignmentModalProps) {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AssignmentFormValues>({
    defaultValues: {
      memberId: "",
      memberName: "",
      date: new Date().toISOString().split("T")[0],
      programName: "",
      startTime: "09:00",
      endTime: "17:00",
      clientName: "",
      eventType: "",
      location: "",
      notes: "",
    },
  });

  const selectedMemberId = watch("memberId");

  const mutation = useMutation({
    mutationFn: async (data: AssignmentFormValues) => {
      if (!actor) throw new Error("Not connected");
      const req: CreateTeamAssignmentRequest = {
        memberId: data.memberId,
        memberName: data.memberName,
        date: data.date,
        programName: data.programName,
        startTime: data.startTime,
        endTime: data.endTime,
        clientName: data.clientName,
        clientId: "",
        invoiceId: "",
        eventType: data.eventType,
        location: data.location,
        notes: data.notes,
      };
      return backendApi.teamAssignments.create(actor, req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-assignments"] });
      toast.success("Assignment created");
      reset();
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            New Team Assignment
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="space-y-4 pt-2"
        >
          {/* Member Select */}
          <div className="space-y-1.5">
            <Label>Team Member *</Label>
            <Controller
              name="memberId"
              control={control}
              rules={{ required: "Select a member" }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val);
                    const m = members.find((x) => x.id === val);
                    if (m) setValue("memberName", m.name);
                  }}
                >
                  <SelectTrigger data-ocid="team_assign.member_select">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                        {m.role ? ` — ${m.role}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.memberId && (
              <p
                className="text-xs text-destructive"
                data-ocid="team_assign.member.field_error"
              >
                {errors.memberId.message}
              </p>
            )}
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label htmlFor="assign-date">Date *</Label>
            <Input
              id="assign-date"
              type="date"
              {...register("date", { required: "Date is required" })}
              data-ocid="team_assign.date_input"
            />
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date.message}</p>
            )}
          </div>

          {/* Program */}
          <div className="space-y-1.5">
            <Label>Program *</Label>
            <Controller
              name="programName"
              control={control}
              rules={{ required: "Program is required" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-ocid="team_assign.program_select">
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    {PHOTOGRAPHY_PROGRAMS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.programName && (
              <p
                className="text-xs text-destructive"
                data-ocid="team_assign.program.field_error"
              >
                {errors.programName.message}
              </p>
            )}
          </div>

          {/* Start / End Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="assign-start">Start Time</Label>
              <Input
                id="assign-start"
                type="time"
                {...register("startTime")}
                data-ocid="team_assign.start_time_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assign-end">End Time</Label>
              <Input
                id="assign-end"
                type="time"
                {...register("endTime")}
                data-ocid="team_assign.end_time_input"
              />
            </div>
          </div>

          {/* Client Name */}
          <div className="space-y-1.5">
            <Label htmlFor="assign-client">Client Name *</Label>
            <Input
              id="assign-client"
              {...register("clientName", {
                required: "Client name is required",
              })}
              placeholder="e.g. Sharma Family"
              data-ocid="team_assign.client_input"
            />
            {errors.clientName && (
              <p className="text-xs text-destructive">
                {errors.clientName.message}
              </p>
            )}
          </div>

          {/* Event Type */}
          <div className="space-y-1.5">
            <Label htmlFor="assign-event">Event Type</Label>
            <Input
              id="assign-event"
              {...register("eventType")}
              placeholder="e.g. Wedding, Birthday Party"
              data-ocid="team_assign.event_type_input"
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <Label htmlFor="assign-location">Location</Label>
            <Input
              id="assign-location"
              {...register("location")}
              placeholder="Venue / City"
              data-ocid="team_assign.location_input"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="assign-notes">Notes</Label>
            <Textarea
              id="assign-notes"
              {...register("notes")}
              placeholder="Additional notes…"
              rows={2}
              data-ocid="team_assign.notes_textarea"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              data-ocid="team_assign.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isSubmitting || mutation.isPending || !selectedMemberId}
              data-ocid="team_assign.submit_button"
            >
              {(isSubmitting || mutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Save Assignment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---- Member Card ----

function MemberCard({
  member,
  onEdit,
  onDelete,
}: {
  member: TeamMember;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const navigate = useNavigate();
  const initials = getInitials(member.name);
  const visibleSkills = member.skills.slice(0, 3);
  const extraSkills = member.skills.length - 3;
  const assignedEquipment = EQUIPMENT_ITEMS.filter(
    (e) => member.equipment[e.key],
  );

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200 border-border">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-14 h-14 border-2 border-border">
              {member.photoUrl && (
                <AvatarImage src={member.photoUrl} alt={member.name} />
              )}
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">
                {member.name}
              </p>
              <div className="flex flex-wrap gap-1 mt-1">
                {member.role && <RoleBadge role={member.role} />}
                <AvailabilityBadge status={member.availability} />
              </div>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              data-ocid="team.edit_button"
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              data-ocid="team.delete_button"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {member.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 bg-primary/10 text-primary text-[11px] rounded-full font-medium"
              >
                {skill}
              </span>
            ))}
            {extraSkills > 0 && (
              <span className="px-2 py-0.5 bg-muted text-muted-foreground text-[11px] rounded-full">
                +{extraSkills} more
              </span>
            )}
          </div>
        )}

        {assignedEquipment.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {assignedEquipment.map((eq) => (
              <span
                key={eq.key}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-muted text-muted-foreground text-[11px] rounded"
                title={eq.label}
              >
                {eq.icon}
                <span>{eq.label}</span>
              </span>
            ))}
          </div>
        )}

        {member.cameraName && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
            <Camera className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{member.cameraName}</span>
          </div>
        )}

        {(member.dayRateWithCamera > 0 || member.dayRateWithoutCamera > 0) && (
          <div className="flex gap-3 text-xs mb-3 flex-wrap">
            {member.dayRateWithCamera > 0 && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                📷 {formatCurrency(member.dayRateWithCamera)}/day
              </span>
            )}
            {member.dayRateWithoutCamera > 0 && (
              <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium">
                {formatCurrency(member.dayRateWithoutCamera)}/day
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm border-t border-border pt-3 mt-3">
          <a
            href={`tel:${member.mobile}`}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
            data-ocid="team.phone_link"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="font-mono text-[12px]">{member.mobile}</span>
          </a>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full mt-3 h-8 text-xs hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
          onClick={() => navigate({ to: `/team/${member.id}` })}
          data-ocid="team.view_profile_button"
        >
          View Profile
        </Button>
      </CardContent>
    </Card>
  );
}

// ---- Assignment Row ----

function AssignmentRow({
  assignment,
  index,
  onDelete,
}: {
  assignment: TeamAssignment;
  index: number;
  onDelete: () => void;
}) {
  const _formattedDate = assignment.date
    ? new Date(assignment.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : assignment.date;

  return (
    <div
      className="group flex items-start gap-3 p-3 rounded-xl border border-border hover:bg-muted/30 transition-colors"
      data-ocid={`team.assignment.item.${index}`}
    >
      {/* Date badge */}
      <div className="flex-shrink-0 w-12 text-center">
        <div className="text-[10px] font-bold text-primary uppercase">
          {assignment.date
            ? new Date(assignment.date).toLocaleString("en-IN", {
                month: "short",
              })
            : ""}
        </div>
        <div className="text-base font-bold text-foreground leading-none">
          {assignment.date ? new Date(assignment.date).getDate() : ""}
        </div>
      </div>
      <div className="w-px bg-primary/20 self-stretch flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
          <span className="font-semibold text-sm text-foreground truncate">
            {assignment.memberName}
          </span>
          <Badge variant="secondary" className="text-[10px]">
            {assignment.programName}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {assignment.clientName}
          {assignment.eventType ? ` · ${assignment.eventType}` : ""}
        </p>
        <div className="flex flex-wrap gap-2 mt-1">
          {(assignment.startTime || assignment.endTime) && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="w-3 h-3" />
              {assignment.startTime}
              {assignment.endTime ? ` – ${assignment.endTime}` : ""}
            </span>
          )}
          {assignment.location && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="w-3 h-3" />
              {assignment.location}
            </span>
          )}
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 flex-shrink-0 text-destructive hover:text-destructive opacity-0 group-hover:opacity-100"
        onClick={onDelete}
        data-ocid={`team.assignment.delete_button.${index}`}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}

// ---- Assignments Section ----

function AssignmentsSection({ members }: { members: TeamMember[] }) {
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamAssignment | null>(null);
  const [dateFilter, setDateFilter] = useState("");

  const { data: assignments = [], isLoading } = useQuery<TeamAssignment[]>({
    queryKey: ["team-assignments"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.teamAssignments.getAll(actor);
    },
    enabled: !!actor && !isFetching,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return backendApi.teamAssignments.delete(actor, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-assignments"] });
      toast.success("Assignment removed");
      setDeleteTarget(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Sort newest first, then filter
  const sorted = [...assignments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const filtered = dateFilter
    ? sorted.filter((a) => a.date === dateFilter)
    : sorted;

  // Upcoming (today and future)
  const today = new Date().toISOString().split("T")[0];
  const upcoming = sorted.filter((a) => a.date >= today).slice(0, 8);

  return (
    <div className="space-y-5">
      {/* Today's Schedule / Upcoming */}
      {upcoming.length > 0 && (
        <Card className="border-border" data-ocid="team.upcoming_schedule">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-sm flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              Upcoming Schedule
              <Badge variant="secondary" className="ml-1">
                {upcoming.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upcoming.map((a, i) => (
                <div
                  key={a.id}
                  className="group flex items-center gap-3 py-2 border-b border-border last:border-0"
                  data-ocid={`team.upcoming.item.${i + 1}`}
                >
                  <div className="flex-shrink-0 text-center w-10">
                    <p className="text-[10px] font-bold text-primary uppercase">
                      {new Date(a.date).toLocaleString("en-IN", {
                        month: "short",
                      })}
                    </p>
                    <p className="text-base font-bold text-foreground leading-none">
                      {new Date(a.date).getDate()}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-sm text-foreground truncate">
                        {a.memberName}
                      </span>
                      <span className="text-muted-foreground text-xs">→</span>
                      <span className="text-xs text-primary font-medium truncate">
                        {a.programName}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {a.clientName}
                      {a.startTime ? ` · ${a.startTime}` : ""}
                      {a.endTime ? ` – ${a.endTime}` : ""}
                    </p>
                  </div>
                  {a.location && (
                    <span className="hidden sm:flex items-center gap-1 text-[11px] text-muted-foreground flex-shrink-0">
                      <MapPin className="w-3 h-3" />
                      {a.location}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Assignments */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground">All Assignments</h3>
          <Badge variant="secondary">{assignments.length}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-8 w-40 text-sm"
            data-ocid="team.assignment.date_filter"
          />
          {dateFilter && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setDateFilter("")}
              aria-label="Clear date filter"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
            onClick={() => setAssignModalOpen(true)}
            data-ocid="team.add_assignment_button"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Assignment
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div
          className="flex items-center justify-center h-32"
          data-ocid="team.assignments.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center h-40 text-center space-y-3 bg-card rounded-xl border border-border"
          data-ocid="team.assignments.empty_state"
        >
          <CalendarDays className="w-10 h-10 text-muted-foreground" />
          <div>
            <p className="font-semibold text-foreground">
              {dateFilter
                ? "No assignments on this date"
                : "No assignments yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {dateFilter
                ? "Try a different date or clear the filter"
                : "Create the first assignment to track team schedules"}
            </p>
          </div>
          {!dateFilter && (
            <Button
              type="button"
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setAssignModalOpen(true)}
              data-ocid="team.assignments.empty_add_button"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add First Assignment
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2 group">
          {filtered.map((a, i) => (
            <AssignmentRow
              key={a.id}
              assignment={a}
              index={i + 1}
              onDelete={() => setDeleteTarget(a)}
            />
          ))}
        </div>
      )}

      <AssignmentModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        members={members}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="team.assignment.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Remove Assignment?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Remove assignment for{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.memberName}
              </span>{" "}
              on{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.date}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="team.assignment.delete_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
              data-ocid="team.assignment.delete_confirm_button"
            >
              {deleteMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ---- Main Page ----

export default function TeamPage() {
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [availFilter, setAvailFilter] = useState<AvailabilityFilter>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const { data: members = [], isLoading } = useQuery<TeamMember[]>({
    queryKey: ["team"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.team.getAll(actor);
    },
    enabled: !!actor && !isFetching,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return backendApi.team.delete(actor, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      toast.success("Team member removed");
      setDeleteTarget(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = members.filter((m) => {
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.role.toLowerCase().includes(search.toLowerCase());
    const matchAvail = availFilter === "All" || m.availability === availFilter;
    return matchSearch && matchAvail;
  });

  const AVAIL_FILTERS: AvailabilityFilter[] = [
    "All",
    "Available",
    "Busy",
    "Off",
  ];

  return (
    <AppLayout>
      <div className="space-y-6" data-ocid="team.page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Team
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {members.length} member{members.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            type="button"
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            onClick={() => {
              setEditMember(null);
              setModalOpen(true);
            }}
            data-ocid="team.add_button"
          >
            <Plus className="w-4 h-4" />
            Add Member
          </Button>
        </div>

        {/* Tabs: Members / Assignments */}
        <Tabs defaultValue="members" data-ocid="team.main_tabs">
          <TabsList>
            <TabsTrigger value="members" data-ocid="team.members_tab">
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Members
            </TabsTrigger>
            <TabsTrigger value="assignments" data-ocid="team.assignments_tab">
              <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
              Assignments
            </TabsTrigger>
          </TabsList>

          {/* --- Members Tab --- */}
          <TabsContent value="members" className="mt-5 space-y-5">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or role…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                  data-ocid="team.search_input"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {AVAIL_FILTERS.map((f) => (
                  <Button
                    key={f}
                    type="button"
                    variant={availFilter === f ? "default" : "outline"}
                    size="sm"
                    className={
                      availFilter === f
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }
                    onClick={() => setAvailFilter(f)}
                    data-ocid={`team.filter.${f.toLowerCase()}`}
                  >
                    {f}
                  </Button>
                ))}
              </div>
            </div>

            {/* Grid / Loading / Empty */}
            {isLoading ? (
              <div
                className="flex items-center justify-center h-48"
                data-ocid="team.loading_state"
              >
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center h-64 text-center space-y-4 bg-card rounded-xl border border-border"
                data-ocid="team.empty_state"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {search || availFilter !== "All"
                      ? "No matching members"
                      : "No team members yet"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {search || availFilter !== "All"
                      ? "Try adjusting your search or filter"
                      : "Add your first team member to get started"}
                  </p>
                </div>
                {!search && availFilter === "All" && (
                  <Button
                    type="button"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => {
                      setEditMember(null);
                      setModalOpen(true);
                    }}
                    data-ocid="team.empty_add_button"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Member
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((m, i) => (
                  <div key={m.id} data-ocid={`team.item.${i + 1}`}>
                    <MemberCard
                      member={m}
                      onEdit={() => {
                        setEditMember(m);
                        setModalOpen(true);
                      }}
                      onDelete={() => setDeleteTarget(m)}
                    />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* --- Assignments Tab --- */}
          <TabsContent value="assignments" className="mt-5">
            <AssignmentsSection members={members} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Member Modal */}
      <MemberModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditMember(null);
        }}
        member={editMember}
      />

      {/* Delete Member Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="team.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Remove Team Member?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="team.delete_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
              data-ocid="team.delete_confirm_button"
            >
              {deleteMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}

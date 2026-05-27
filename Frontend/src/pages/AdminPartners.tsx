import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  Gift,
  Globe,
  Mail,
  Phone,
  RefreshCcw,
  Trash2,
  UserRound,
} from "lucide-react";

import { AdminHeader } from "@/components/AdminHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  deleteAdminPartner,
  getAdminPartnerManagement,
  type AdminPartner,
  type AdminPartnerManagementResponse,
  type AdminPartnershipRequest,
} from "@/api/adminPartnerApi";

import { resolveImageUrl } from "@/lib/imageUrl";

const samplePartners: AdminPartner[] = [
  {
    id: -1,
    name: "FitZone Gym",
    partner_type: "gym",
    email: "contact@fitzone.example",
    phone: "+65 6000 1001",
    website_url: "https://fitzone.example.com",
    logo_url: null,
    description: "Fitness partner offering gym-related rewards and discounts.",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: -2,
    name: "SkillUp Academy",
    partner_type: "course",
    email: "hello@skillup.example",
    phone: "+65 6000 1002",
    website_url: "https://skillup.example.com",
    logo_url: null,
    description: "Learning partner for online courses and skill rewards.",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: -3,
    name: "CreativeHub Studio",
    partner_type: "company",
    email: "partners@creativehub.example",
    phone: "+65 6000 1003",
    website_url: "https://creativehub.example.com",
    logo_url: null,
    description: "Creative partner supporting design and art-related rewards.",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: -4,
    name: "Wellness Market",
    partner_type: "company",
    email: "support@wellnessmarket.example",
    phone: "+65 6000 1004",
    website_url: "https://wellnessmarket.example.com",
    logo_url: null,
    description: "Lifestyle partner providing wellness coupons and offers.",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: -5,
    name: "Focus Cafe",
    partner_type: "other",
    email: "team@focuscafe.example",
    phone: "+65 6000 1005",
    website_url: "https://focuscafe.example.com",
    logo_url: null,
    description: "Study-friendly cafe partner for habit-building rewards.",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

function formatDateTime(value?: string | null) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status: string) {
  if (status === "active" || status === "approved") {
    return "bg-success text-white";
  }

  if (status === "pending") {
    return "bg-warning text-warning-foreground";
  }

  if (status === "contacted") {
    return "bg-primary text-primary-foreground";
  }

  if (status === "rejected" || status === "suspended") {
    return "bg-destructive text-white";
  }

  return "bg-secondary text-secondary-foreground";
}

function getPartnerTypeLabel(type: string) {
  if (type === "gym") return "Gym";
  if (type === "course") return "Course Provider";
  if (type === "company") return "Company";
  return "Other";
}

function PartnerRequestCard({ request }: { request: AdminPartnershipRequest }) {
  return (
    <Card className="border-2 border-border bg-card [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold">
              {request.company_name}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge className={getStatusBadgeClass(request.status)}>
                {request.status}
              </Badge>

              <Badge variant="outline">
                {getPartnerTypeLabel(request.partner_type)}
              </Badge>

              <Badge variant="outline">
                Applied: {formatDateTime(request.created_at)}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border-2 border-border bg-secondary px-3 py-2">
            <p className="text-xs font-black uppercase text-muted-foreground">
              Request ID
            </p>
            <p className="font-display text-xl font-bold">#{request.id}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          <InfoBox
            icon={UserRound}
            label="Contact Person"
            value={request.contact_name}
          />

          <InfoBox icon={Mail} label="Email" value={request.email} />

          <InfoBox icon={Phone} label="Phone" value={request.phone || "N/A"} />

          <InfoBox
            icon={Globe}
            label="Website"
            value={request.website_url || "N/A"}
          />
        </div>

        <div className="rounded-xl border-2 border-border bg-secondary p-3">
          <p className="text-xs font-black uppercase text-muted-foreground">
            Partnership Message
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed">
            {request.message}
          </p>
        </div>

        {request.admin_note && (
          <div className="rounded-xl border-2 border-primary bg-primary/10 p-3">
            <p className="text-xs font-black uppercase text-muted-foreground">
              Admin Note
            </p>
            <p className="mt-1 text-sm font-medium">{request.admin_note}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {request.website_url && (
            <Button asChild type="button" variant="outline" size="sm">
              <a
                href={request.website_url}
                target="_blank"
                rel="noreferrer"
                className="gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                Open Website
              </a>
            </Button>
          )}

          <Button asChild type="button" variant="outline" size="sm">
            <a href={`mailto:${request.email}`} className="gap-2">
              <Mail className="h-4 w-4" />
              Email Partner
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <p className="flex items-center gap-1.5 text-xs font-black uppercase text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold">{value}</p>
    </div>
  );
}

function PartnerCard({
  partner,
  onRemove,
}: {
  partner: AdminPartner;
  onRemove: (partner: AdminPartner) => void;
}) {
  const logoUrl = resolveImageUrl(partner.logo_url);
  const isSample = partner.id < 0;

  return (
    <Card className="border-2 border-border bg-secondary [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={partner.name}
              className="h-16 w-16 shrink-0 rounded-xl border-2 border-border bg-background object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-background">
              <Building2 className="h-7 w-7 text-primary" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold leading-tight">
              {partner.name}
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              <Badge className={getStatusBadgeClass(partner.status)}>
                {isSample ? "sample" : partner.status}
              </Badge>

              <Badge variant="outline">
                {getPartnerTypeLabel(partner.partner_type)}
              </Badge>
            </div>
          </div>
        </div>

        <p className="min-h-12 text-sm font-medium text-muted-foreground">
          {partner.description || "No description provided."}
        </p>

        <div className="space-y-1 text-xs font-bold text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            {partner.email}
          </p>

          {partner.phone && (
            <p className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              {partner.phone}
            </p>
          )}

          {partner.website_url && (
            <p className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              {partner.website_url}
            </p>
          )}
        </div>

        {partner.website_url && (
          <Button asChild type="button" variant="outline" size="sm" className="w-full">
            <a href={partner.website_url} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-1 h-4 w-4" />
              Visit Partner
            </a>
          </Button>
        )}
        {!isSample && (
  <Button
    type="button"
    variant="destructive"
    size="sm"
    className="w-full"
    onClick={() => onRemove(partner)}
  >
    <Trash2 className="mr-1 h-4 w-4" />
    Remove Partner
  </Button>
)}
      </CardContent>
    </Card>
  );
}

type RemovePartnerTarget = AdminPartner | null;
export default function AdminPartners() {

    const [removeTarget, setRemoveTarget] = useState<RemovePartnerTarget>(null);
const [isRemovingPartner, setIsRemovingPartner] = useState(false);
const [removeError, setRemoveError] = useState("");
  const [partnerData, setPartnerData] =
    useState<AdminPartnerManagementResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadPartnerManagement() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await getAdminPartnerManagement();
      setPartnerData(data);
    } catch (error: any) {
      console.error("Failed to load partner management:", error);

      setErrorMessage(
        error?.response?.data?.message ||
          "Failed to load partner management data."
      );
    } finally {
      setIsLoading(false);
    }
  }

useEffect(() => {
  loadPartnerManagement();

  const interval = window.setInterval(() => {
    loadPartnerManagement();
  }, 10000);

  return () => window.clearInterval(interval);
}, []);

const requests = partnerData?.requests || [];
const realPartners = partnerData?.partners || [];

const visiblePartners = useMemo(() => {
  return realPartners.length > 0 ? realPartners : samplePartners;
}, [realPartners]);

const pendingRequestCount = requests.filter(
  (request) => request.status === "pending"
).length;

const totalPartnerCount = visiblePartners.length;

function openRemovePartnerModal(partner: AdminPartner) {
  setRemoveTarget(partner);
  setRemoveError("");
}

function closeRemovePartnerModal() {
  if (isRemovingPartner) return;

  setRemoveTarget(null);
  setRemoveError("");
}

async function confirmRemovePartner() {
  if (!removeTarget) return;

  setIsRemovingPartner(true);
  setRemoveError("");

  try {
    await deleteAdminPartner(removeTarget.id);

    setRemoveTarget(null);
    await loadPartnerManagement();
  } catch (error: any) {
    console.error("Failed to remove partner:", error);

    setRemoveError(
      error?.response?.data?.message || "Failed to remove partner."
    );
  } finally {
    setIsRemovingPartner(false);
  }
}

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container px-4 py-8">
        <section className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <Gift className="h-8 w-8 text-primary" />
                Partner Management
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Read partnership requests and review current HabitQuest partner
                cards. No approve/reject action is required here.
              </p>

              {isLoading && (
                <p className="mt-2 text-sm font-bold text-muted-foreground">
                  Loading partner management...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadPartnerManagement}>
              <RefreshCcw className="mr-1 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </section>

        {errorMessage && (
          <Card className="mb-6 border-2 border-destructive bg-destructive/10">
            <CardContent className="p-4">
              <p className="font-bold text-destructive">{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        <section className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
  <StatCard label="Pending Requests" value={pendingRequestCount} />
  <StatCard label="Total Partners" value={totalPartnerCount} />
</section>

        <section className="mb-8">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HandshakeIcon />
                Partner Requests
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {!isLoading && requests.length === 0 && (
                <div className="rounded-xl border-2 border-border bg-secondary p-4">
                  <p className="font-bold text-muted-foreground">
                    No partnership requests yet.
                  </p>
                </div>
              )}

              {requests.map((request) => (
                <PartnerRequestCard key={request.id} request={request} />
              ))}
            </CardContent>
          </Card>
        </section>

        <section>
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                HabitQuest Partners
              </CardTitle>
            </CardHeader>

            <CardContent>
              {realPartners.length === 0 && (
                <div className="mb-4 rounded-xl border-2 border-warning bg-warning/10 p-4">
                  <p className="text-sm font-bold">
                    Showing sample partner cards. Real partner logos and records
                    can be added later.
                  </p>
                </div>
              )}

              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
{visiblePartners.map((partner) => (
  <PartnerCard
    key={partner.id}
    partner={partner}
    onRemove={openRemovePartnerModal}
  />
))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      {removeTarget && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <Card className="w-full max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Remove Partner
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm font-medium text-muted-foreground">
          Are you sure you want to remove{" "}
          <span className="font-bold text-foreground">
            {removeTarget.name}
          </span>
          ? This partner will be removed from the partner list.
        </p>

        {removeError && (
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-sm font-bold text-destructive">
              {removeError}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={closeRemovePartnerModal}
            disabled={isRemovingPartner}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={confirmRemovePartner}
            disabled={isRemovingPartner}
          >
            {isRemovingPartner ? "Removing..." : "Remove Partner"}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
)}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="border-2 border-border bg-card [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4">
        <p className="text-xs font-black uppercase text-muted-foreground">
          {label}
        </p>
        <p className="font-display text-3xl font-black mt-1">
          {value.toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}

function HandshakeIcon() {
  return <Building2 className="h-5 w-5" />;
}
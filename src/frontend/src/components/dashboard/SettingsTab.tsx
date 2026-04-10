import { updateProfile } from "@/api/bikeApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/store/appStore";
import { AlertTriangle, Bell, Lock, Save, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type ProfileForm = {
  fullName: string;
  phone: string;
};

type PasswordForm = {
  current: string;
  next: string;
  confirm: string;
};

type NotificationPrefs = {
  emailBookings: boolean;
  emailRides: boolean;
  promotions: boolean;
};

export function SettingsTab() {
  const { user, setUser } = useAppStore();

  const [profile, setProfile] = useState<ProfileForm>({
    fullName: user?.fullName ?? "",
    phone: user?.phone ?? "",
  });
  const [profileErrors, setProfileErrors] = useState<Partial<ProfileForm>>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState<PasswordForm>({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwErrors, setPwErrors] = useState<Partial<PasswordForm>>({});

  const [notifs, setNotifs] = useState<NotificationPrefs>({
    emailBookings: true,
    emailRides: true,
    promotions: false,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function validateProfile(): boolean {
    const errs: Partial<ProfileForm> = {};
    if (!profile.fullName.trim()) errs.fullName = "Full name is required";
    if (!/^\d{10}$/.test(profile.phone))
      errs.phone = "Enter a valid 10-digit phone number";
    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSaveProfile() {
    if (!validateProfile()) return;
    setSavingProfile(true);
    try {
      const updated = await updateProfile(
        profile.fullName,
        user?.email ?? "",
        profile.phone,
      );
      setUser(updated);
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  }

  function validatePasswords(): boolean {
    const errs: Partial<PasswordForm> = {};
    if (!passwords.current) errs.current = "Current password is required";
    if (passwords.next.length < 6)
      errs.next = "New password must be at least 6 characters";
    if (passwords.next !== passwords.confirm)
      errs.confirm = "Passwords do not match";
    setPwErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleChangePassword() {
    if (!validatePasswords()) return;
    // Password change is a placeholder — backend doesn't expose a dedicated endpoint in this IC-based setup
    toast.info(
      "Password management is handled through Internet Identity. Visit identity.ic0.app to change your passkey.",
    );
    setPasswords({ current: "", next: "", confirm: "" });
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      {/* Profile section */}
      <section className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-primary" />
          <h2 className="font-display font-bold text-foreground">
            Profile Information
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              data-ocid="profile-fullname"
              value={profile.fullName}
              onChange={(e) =>
                setProfile((p) => ({ ...p, fullName: e.target.value }))
              }
              onBlur={validateProfile}
              placeholder="Your full name"
              className={profileErrors.fullName ? "border-destructive" : ""}
            />
            {profileErrors.fullName && (
              <p className="text-xs text-destructive">
                {profileErrors.fullName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={user?.email ?? ""}
              disabled
              className="bg-muted/50 cursor-not-allowed"
            />
            <p className="text-[10px] text-muted-foreground">
              Email cannot be changed
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              data-ocid="profile-phone"
              value={profile.phone}
              onChange={(e) =>
                setProfile((p) => ({ ...p, phone: e.target.value }))
              }
              onBlur={validateProfile}
              placeholder="10-digit mobile number"
              maxLength={10}
              className={profileErrors.phone ? "border-destructive" : ""}
            />
            {profileErrors.phone && (
              <p className="text-xs text-destructive">{profileErrors.phone}</p>
            )}
          </div>
        </div>

        <Button
          data-ocid="save-profile-btn"
          onClick={handleSaveProfile}
          disabled={savingProfile}
          className="gap-2"
        >
          {savingProfile ? (
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin-slow" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Changes
        </Button>
      </section>

      {/* Password section */}
      <section className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-4 h-4 text-primary" />
          <h2 className="font-display font-bold text-foreground">
            Change Password
          </h2>
        </div>

        <div className="space-y-4">
          {(
            [
              { key: "current", label: "Current Password", id: "current-pwd" },
              { key: "next", label: "New Password", id: "new-pwd" },
              {
                key: "confirm",
                label: "Confirm New Password",
                id: "confirm-pwd",
              },
            ] as { key: keyof PasswordForm; label: string; id: string }[]
          ).map(({ key, label, id }) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={id}>{label}</Label>
              <Input
                id={id}
                type="password"
                data-ocid={`password-${key}`}
                value={passwords[key]}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, [key]: e.target.value }))
                }
                className={pwErrors[key] ? "border-destructive" : ""}
              />
              {pwErrors[key] && (
                <p className="text-xs text-destructive">{pwErrors[key]}</p>
              )}
            </div>
          ))}
        </div>

        <Button
          variant="secondary"
          data-ocid="change-password-btn"
          onClick={handleChangePassword}
          className="gap-2"
        >
          <Lock className="w-4 h-4" />
          Update Password
        </Button>
      </section>

      {/* Notification preferences */}
      <section className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Bell className="w-4 h-4 text-primary" />
          <h2 className="font-display font-bold text-foreground">
            Notification Preferences
          </h2>
        </div>

        {(
          [
            {
              key: "emailBookings",
              label: "Booking Confirmations",
              desc: "Receive email when a booking is confirmed or cancelled",
            },
            {
              key: "emailRides",
              label: "Ride Summaries",
              desc: "Get a receipt and stats after every ride",
            },
            {
              key: "promotions",
              label: "Promotions & Offers",
              desc: "Hear about discounts, new stations, and special events",
            },
          ] as {
            key: keyof NotificationPrefs;
            label: string;
            desc: string;
          }[]
        ).map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
            </div>
            <Switch
              data-ocid={`notif-${key}`}
              checked={notifs[key]}
              onCheckedChange={(val) =>
                setNotifs((n) => ({ ...n, [key]: val }))
              }
            />
          </div>
        ))}
      </section>

      {/* Danger zone */}
      <section className="border border-destructive/30 rounded-2xl p-6 space-y-4 bg-destructive/5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          <h2 className="font-display font-bold text-destructive">
            Danger Zone
          </h2>
        </div>

        {!showDeleteConfirm ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Delete Account
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Permanently delete your account and all associated data
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              data-ocid="delete-account-btn"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete Account
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-destructive font-medium">
              Are you sure? This action cannot be undone. All your ride history,
              bookings, and data will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <Button
                variant="destructive"
                size="sm"
                data-ocid="confirm-delete-btn"
                onClick={() => {
                  toast.error(
                    "Account deletion requires contacting support. Please email support@caffeine.ai",
                  );
                  setShowDeleteConfirm(false);
                }}
              >
                Yes, Delete My Account
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-ocid="cancel-delete-btn"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

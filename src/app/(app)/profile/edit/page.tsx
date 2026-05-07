"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import type { AuthUser } from "@/lib/auth/types";
import {
  getProfilePreferences,
  saveProfilePreferences,
} from "@/lib/mock/profile-settings";
import { SinglePhotoUploader } from "@/components/onboarding/single-photo-uploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

const LANG_OPTIONS = [
  { value: "en-CA", label: "English (Canada)" },
  { value: "fr-CA", label: "Français (Canada)" },
];

function ProfileEditForm({
  user,
  patchUser,
}: {
  user: AuthUser;
  patchUser: (patch: Partial<AuthUser>) => void;
}) {
  const prefsOnMount = React.useMemo(() => getProfilePreferences(), []);
  const [firstName, setFirstName] = React.useState(user.firstName);
  const [lastName, setLastName] = React.useState(user.lastName);
  const [pronouns, setPronouns] = React.useState(prefsOnMount.pronouns ?? "");
  const [headline, setHeadline] = React.useState(prefsOnMount.headline ?? "");
  const [language, setLanguage] = React.useState(
    prefsOnMount.preferredLanguage ?? "en-CA"
  );
  const [avatar, setAvatar] = React.useState<string | undefined>(
    user.avatarUrl ?? undefined
  );

  const onSave = () => {
    patchUser({
      firstName: firstName.trim() || user.firstName,
      lastName: lastName.trim() || user.lastName,
      avatarUrl: avatar ?? null,
    });
    saveProfilePreferences({
      pronouns: pronouns.trim() || undefined,
      headline: headline.trim() || undefined,
      preferredLanguage: language,
    });
    window.dispatchEvent(new Event("storage"));
    toast({ tone: "success", title: "Profile updated" });
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">Edit profile</CardTitle>
        <p className="text-[14px] text-stone">
          Your email is verified and cannot be changed here (FR-1.9).
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <SinglePhotoUploader
          value={avatar}
          onChange={setAvatar}
          label="Profile photo"
          hint="Shown to customers on bookings. Stored as a preview URL in this demo."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="fn">
            <Input
              id="fn"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
            />
          </Field>
          <Field label="Last name" htmlFor="ln">
            <Input
              id="ln"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
            />
          </Field>
        </div>

        <Field label="Email (read-only)" htmlFor="em">
          <Input id="em" value={user.email} readOnly disabled />
        </Field>

        <Field
          label="Pronouns"
          htmlFor="pro"
          hint="Optional — shown on your profile card."
        >
          <Input
            id="pro"
            value={pronouns}
            onChange={(e) => setPronouns(e.target.value)}
            placeholder="e.g. she/her"
          />
        </Field>

        <Field
          label="Headline"
          htmlFor="head"
          hint="Short line under your name."
        >
          <Input
            id="head"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Move-out specialist"
          />
        </Field>

        <Field label="Display language" htmlFor="lang">
          <Select
            id="lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {LANG_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="primary" onClick={onSave}>
            Save changes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProfileEditPage() {
  const { user, patchUser } = useAuth();

  if (!user) {
    return <p className="text-stone">Sign in to edit your profile.</p>;
  }

  return <ProfileEditForm key={user.id} user={user} patchUser={patchUser} />;
}

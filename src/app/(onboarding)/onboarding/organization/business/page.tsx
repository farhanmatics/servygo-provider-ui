"use client";

import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup } from "@/components/ui/radio-group";
import { SinglePhotoUploader } from "@/components/onboarding/single-photo-uploader";
import { StepNav } from "@/components/onboarding/step-nav";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";
import type { OrgBusinessDraft } from "@/lib/onboarding/types";

const BUSINESS_TYPES: { value: NonNullable<OrgBusinessDraft["businessType"]>; label: string }[] = [
  { value: "sole-prop", label: "Sole proprietorship" },
  { value: "partnership", label: "Partnership" },
  { value: "corporation", label: "Corporation" },
  { value: "non-profit", label: "Non-profit" },
];

export default function OrgBusinessStep() {
  const { draft, patch } = useOrganizationRegistration();
  const b = draft.business ?? {};
  const pc = b.primaryContact ?? {};

  const setB = (p: Partial<OrgBusinessDraft>) =>
    patch({ business: { ...b, ...p } });

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 1 · Business identity
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          We verify everything against your business registration. These
          fields feed your public profile and the tax docs we issue at
          year-end.
        </p>
      </header>

      <SinglePhotoUploader
        value={b.logoUrl}
        onChange={(url) => setB({ logoUrl: url })}
        label="Upload logo"
        shape="square"
        hint="Square image works best. Falls back to initials on customer screens."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Legal name" required className="sm:col-span-2">
          <Input
            value={b.legalName ?? ""}
            onChange={(e) => setB({ legalName: e.target.value })}
            placeholder="Cedar & Oak Services Ltd."
          />
        </Field>
        <Field label="Doing business as (DBA)" hint="Shown to customers">
          <Input
            value={b.displayName ?? ""}
            onChange={(e) => setB({ displayName: e.target.value })}
            placeholder="Cedar & Oak"
          />
        </Field>
        <Field label="Business number" required hint="9-digit CRA BN">
          <Input
            value={b.businessNumber ?? ""}
            onChange={(e) =>
              setB({
                businessNumber: e.target.value.replace(/\s/g, "").slice(0, 15),
              })
            }
            placeholder="123456789"
          />
        </Field>
        <Field label="HST / GST number" hint="If registered">
          <Input
            value={b.hstGst ?? ""}
            onChange={(e) => setB({ hstGst: e.target.value })}
            placeholder="123456789RT0001"
          />
        </Field>
        <Field
          label="Public description"
          hint="1–2 sentences shown on your profile"
          className="sm:col-span-2"
        >
          <Textarea
            rows={3}
            value={b.publicDescription ?? ""}
            onChange={(e) => setB({ publicDescription: e.target.value })}
            placeholder="Residential cleaning and light handyman across Regina. Family owned since 2016."
          />
        </Field>
      </div>

      <div>
        <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-stone">
          Business type
        </p>
        <RadioGroup
          name="business-type"
          value={b.businessType ?? ""}
          onChange={(value) =>
            setB({ businessType: value as OrgBusinessDraft["businessType"] })
          }
          options={BUSINESS_TYPES}
        />
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-sand bg-warm/40 p-5">
        <div>
          <p className="text-[13px] font-semibold text-forest">
            Primary contact
          </p>
          <p className="mt-0.5 text-[12px] text-stone">
            The one person our admin team reaches out to. Usually the
            account owner or the operations lead.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="First name" required>
            <Input
              value={pc.firstName ?? ""}
              onChange={(e) =>
                setB({
                  primaryContact: { ...pc, firstName: e.target.value },
                })
              }
              placeholder="Jordan"
            />
          </Field>
          <Field label="Last name" required>
            <Input
              value={pc.lastName ?? ""}
              onChange={(e) =>
                setB({
                  primaryContact: { ...pc, lastName: e.target.value },
                })
              }
              placeholder="Lee"
            />
          </Field>
          <Field label="Role / title">
            <Input
              value={pc.role ?? ""}
              onChange={(e) =>
                setB({
                  primaryContact: { ...pc, role: e.target.value },
                })
              }
              placeholder="Operations lead"
            />
          </Field>
          <Field label="Email" required>
            <Input
              type="email"
              value={pc.email ?? ""}
              onChange={(e) =>
                setB({
                  primaryContact: { ...pc, email: e.target.value },
                })
              }
              placeholder="ops@cedarandoak.ca"
            />
          </Field>
          <Field label="Phone" className="sm:col-span-2">
            <Input
              type="tel"
              value={pc.phone ?? ""}
              onChange={(e) =>
                setB({
                  primaryContact: { ...pc, phone: e.target.value },
                })
              }
              placeholder="(306) 555-0144"
            />
          </Field>
        </div>
      </div>

      <StepNav />
    </Card>
  );
}

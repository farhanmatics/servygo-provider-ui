import { Placeholder } from "../_placeholder";

export default function OrganizationPage() {
  return (
    <Placeholder
      eyebrow="Organization"
      title={
        <>
          Your <em className="text-gold italic">company</em> profile
        </>
      }
      description="Company admins: manage the business profile, branding, territories, service catalogue, and billing info. Workers: read-only view of their employer."
      phase="B"
      bullets={[
        "Company details + branding",
        "Territories & service categories",
        "Tax & banking",
        "Admin / owner roles",
      ]}
    />
  );
}

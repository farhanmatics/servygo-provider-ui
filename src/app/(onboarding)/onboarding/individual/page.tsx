import { redirect } from "next/navigation";

/**
 * `/onboarding/individual` itself just forwards to the first step so
 * refresh and /individual links always land on the profile form.
 */
export default function IndividualBranchIndex() {
  redirect("/onboarding/individual/profile");
}

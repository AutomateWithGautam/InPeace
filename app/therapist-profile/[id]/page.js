import { notFound } from "next/navigation";
import { cache } from "react";
import config from "@/config";
import { getSEOTags } from "@/libs/seo";
import { getPublicTherapist } from "@/libs/publicTherapists";
import { licenceType } from "@/lib/licenceTypes";
import JsonLd from "@/components/JsonLd";
import TherapistProfileView from "./TherapistProfileView";

// Refreshed at most hourly, so profile edits show up without a redeploy.
export const revalidate = 3600;

const load = cache((id) => getPublicTherapist(id));

const SITE = `https://${config.domainName}`;
const nameOf = (t) => `${t.firstName} ${t.lastName}`.trim();
const languagesOf = (t) => [t.language === "Other" ? t.languageOther : t.language].filter(Boolean);

function summary(t) {
  const bits = [];
  const type = licenceType(t.licenseType)?.label;
  if (type) bits.push(type);
  if (t.yearsOfExperience != null) bits.push(`${t.yearsOfExperience} years of experience`);
  if (t.specialties?.length) bits.push(`helps with ${t.specialties.filter((s) => s !== "Other").join(", ")}`);
  const langs = languagesOf(t);
  if (langs.length) bits.push(`sessions in ${langs.join(", ")}`);
  return bits.join(" · ");
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const t = await load(id);
  if (!t) return { title: "Therapist not found | Reliefy", robots: { index: false } };
  const name = nameOf(t);
  const description = `Book a private 40-minute online session with ${name} on Reliefy. ${summary(t)}.`.slice(0, 160);
  return getSEOTags({
    title: `${name}, Online Therapist | Reliefy`,
    description,
    canonicalUrlRelative: `/therapist-profile/${t.id}`,
    openGraph: { title: `${name} | Reliefy`, description, url: `${SITE}/therapist-profile/${t.id}` },
  });
}

export default async function TherapistProfilePage({ params }) {
  const { id } = await params;
  const t = await load(id);
  if (!t) notFound();

  const url = `${SITE}/therapist-profile/${t.id}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}#person`,
        name: nameOf(t),
        url,
        jobTitle: licenceType(t.licenseType)?.label || "Therapist",
        ...(t.photoUrl && { image: `${SITE}${t.photoUrl}` }),
        ...(t.bio && { description: t.bio.slice(0, 500) }),
        knowsAbout: [...(t.specialties || []), ...(t.therapyTypes || [])].filter((s) => s !== "Other"),
        knowsLanguage: languagesOf(t),
        worksFor: { "@id": `${SITE}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Reliefy", item: SITE },
          { "@type": "ListItem", position: 2, name: "Therapists", item: `${SITE}/online-therapy-india` },
          { "@type": "ListItem", position: 3, name: nameOf(t), item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={data} />
      <TherapistProfileView therapist={t} />
    </>
  );
}

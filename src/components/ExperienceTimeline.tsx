import React, { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  Users,
  ShieldCheck,
  Calendar,
  MapPin,
  CheckCircle2,
  ExternalLink,
  FileText
} from 'lucide-react';
import {
  WorkExperienceItem,
  EducationItem,
  VolunteerLeadershipItem,
  ExternalResourceLink
} from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SectionDynamicCanvas } from './SectionDynamicCanvas';

const MAX_TIMELINE_ENTRIES = 20;
const MAX_RESOURCE_LINKS = 6;

interface ResourceLinksRowProps {
  resources?: ExternalResourceLink[];
  contextLabel: string;
}

const ResourceLinksRow: React.FC<ResourceLinksRowProps> = ({ resources, contextLabel }) => {
  if (!Array.isArray(resources) || resources.length === 0) {
    return null;
  }

  const boundedResources = resources.slice(0, MAX_RESOURCE_LINKS);

  return (
    <div
      className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5"
      aria-label={`External links and documents for ${contextLabel}`}
    >
      {boundedResources.map((res) => {
        const isProfile = res.kind === 'profile';
        return (
          <a
            key={`${contextLabel}-${res.url}-${res.label}`}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackAnalyticsEvent('experience_resource_click', {
                context: contextLabel,
                label: res.label,
                kind: res.kind
              })
            }
            aria-label={`${res.label} for ${contextLabel} (opens in new tab)`}
            className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
              isProfile
                ? 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 hover:text-sky-200 border border-sky-500/30'
                : 'bg-[#07101f]/85 hover:bg-slate-800/90 text-slate-200 hover:text-white border border-slate-700/80'
            }`}
          >
            {isProfile ? (
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <FileText className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            )}
            <span>{res.label}</span>
          </a>
        );
      })}
    </div>
  );
};

interface ExperienceTimelineProps {
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  volunteerLeadership: VolunteerLeadershipItem[];
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  workExperience,
  education,
  volunteerLeadership
}) => {
  const [hoveredJobIdx, setHoveredJobIdx] = useState<number | null>(null);

  const boundedExperience = Array.isArray(workExperience)
    ? workExperience.slice(0, MAX_TIMELINE_ENTRIES)
    : [];
  const boundedEducation = Array.isArray(education)
    ? education.slice(0, MAX_TIMELINE_ENTRIES)
    : [];
  const boundedVolunteer = Array.isArray(volunteerLeadership)
    ? volunteerLeadership.slice(0, MAX_TIMELINE_ENTRIES)
    : [];

  return (
    <section
      id="experience-section"
      className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-b from-[#081423] via-[#0b1829] to-[#07111e] p-5 sm:p-7 shadow-xl"
    >
      <SectionDynamicCanvas variant="throughput-pulse" activeIndex={hoveredJobIdx} />

      <div className="relative z-10 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                Engineering Experience &amp; High-Availability Track Record
              </h2>
            </div>
            <p className="text-sm text-slate-300 mt-1">
              Equity derivatives pricing support, DevOps automation, and production backend delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-emerald-300/90">
            <span>APAC · EMEA · NAM</span>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span>99.98% SLA</span>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span>&lt;5s Failover</span>
          </div>
        </div>

        {/* Work Experience Timeline */}
        <div className="space-y-6" role="feed" aria-label="Professional work experience history">
          {boundedExperience.map((job, idx) => (
            <article
              key={`${job.company}-${idx}`}
              id={`job-card-${idx}`}
              aria-labelledby={`job-role-${idx}`}
              onMouseEnter={() => setHoveredJobIdx(idx)}
              onMouseLeave={() => setHoveredJobIdx(null)}
              className="bg-[#0b162a]/78 backdrop-blur-md border border-slate-700/70 hover:border-emerald-400/50 rounded-2xl p-6 relative overflow-hidden transition-colors duration-200 shadow-lg"
            >
              {/* Top row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 id={`job-role-${idx}`} className="text-lg font-bold text-slate-100">
                      {job.role}
                    </h3>
                    <span className="text-xs font-semibold text-emerald-400">
                      <span className="text-slate-600 mx-1" aria-hidden="true">·</span>
                      {job.company}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>{job.location}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>{job.period}</span>
                    </span>
                  </div>
                </div>

                {job.company.includes('Citi') && (
                  <div className="flex items-center gap-2 self-start sm:self-auto bg-[#07101e]/90 px-3 py-1.5 rounded-xl border border-emerald-500/35">
                    <ShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
                    <span className="text-xs font-mono font-bold text-sky-300 tabular-nums">99.98% UPTIME</span>
                  </div>
                )}
              </div>

              {/* Bullets */}
              <ul
                className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed"
                aria-label={`Accomplishments at ${job.company}`}
              >
                {job.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <ResourceLinksRow resources={job.resources} contextLabel={job.company} />
            </article>
          ))}
        </div>

        {/* Two-column layout for Education & Leadership */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {/* Education */}
          <section
            aria-labelledby="heading-education"
            className="bg-[#0b162a]/78 backdrop-blur-md border border-slate-700/70 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-100">
              <GraduationCap className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <h3 id="heading-education" className="text-lg font-bold">
                Education &amp; Applied Sciences
              </h3>
            </div>

            <div className="space-y-4">
              {boundedEducation.map((edu, idx) => (
                <div
                  key={`${edu.school}-${idx}`}
                  className="p-3.5 rounded-xl bg-[#07101f]/75 border border-slate-800/80"
                >
                  <div className="text-sm font-semibold text-slate-200">{edu.degree}</div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                    <span>{edu.school}</span>
                    <span className="font-mono tabular-nums">{edu.period}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Volunteer & Mentorship */}
          <section
            aria-labelledby="heading-community-leadership"
            className="bg-[#0b162a]/78 backdrop-blur-md border border-slate-700/70 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-100">
              <Users className="w-5 h-5 text-indigo-400" aria-hidden="true" />
              <h3 id="heading-community-leadership" className="text-lg font-bold">
                Community Leadership &amp; Mentorship
              </h3>
            </div>

            <div className="space-y-4">
              {boundedVolunteer.map((vol, idx) => (
                <div
                  key={`${vol.organization}-${idx}`}
                  id={`volunteer-card-${idx}`}
                  className="p-4 rounded-xl bg-[#07101f]/75 border border-slate-800/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-200">{vol.role}</div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">{vol.period}</span>
                  </div>
                  <div className="text-xs text-sky-400 font-medium mt-0.5">{vol.organization}</div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-normal">{vol.details}</p>

                  <ResourceLinksRow
                    resources={vol.resources}
                    contextLabel={`${vol.role} at ${vol.organization}`}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
};

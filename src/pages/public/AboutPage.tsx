import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Briefcase, GraduationCap } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getBodyScaleClass, getButtonClasses, getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { PortfolioImage } from '../../components/common/PortfolioImage';

export const AboutPage: React.FC = () => {
  const { data } = usePortfolio();
  const { profile, experiences, credentials, appearance } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const bodyScaleClass = getBodyScaleClass(appearance.bodyScale);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const workList = experiences.filter((e) => e.published && e.kind === 'work').sort((a, b) => a.order - b.order);
  const eduList = experiences.filter((e) => e.published && e.kind === 'education').sort((a, b) => a.order - b.order);
  const achievements = credentials.filter((c) => c.published).sort((a, b) => a.order - b.order);

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-16`}>
      {/* Header & Portrait Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[var(--accent)]">About {profile.name}</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1] text-balance">
              {profile.role}
            </h1>
            <p className={`text-sm ${theme.muted}`}>
              {profile.location} · {profile.availability}
            </p>
          </div>

          <div className={`space-y-4 ${bodyScaleClass} ${theme.muted}`}>
            {profile.fullBio.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {profile.philosophy && (
            <div
              className={`${theme.surface} border ${theme.border} ${shadowClass} p-6 space-y-2`}
              style={{ borderRadius: 'var(--radius-card)' }}
            >
              <div className="text-xs font-medium text-[var(--accent)]">Design &amp; Engineering Philosophy</div>
              <p className="text-sm sm:text-base leading-relaxed">{profile.philosophy}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/projects"
              className={getButtonClasses('primary', appearance.buttonStyle)}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              View Case Studies
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className={getButtonClasses('secondary', appearance.buttonStyle)}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              Get in Touch
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <PortfolioImage
            src={profile.portraitUrl}
            alt={profile.name}
            title={profile.name}
            priority
            aspectClass="aspect-square"
            className={`border ${theme.border}`}
          />

          {profile.interests.length > 0 && (
            <div
              className={`${theme.surface} border ${theme.border} p-5 space-y-3`}
              style={{ borderRadius: 'var(--radius-card)' }}
            >
              <h2 className="text-sm font-semibold">Selected Interests</h2>
              <p className={`text-sm ${theme.muted} leading-relaxed`}>
                {profile.interests.join(' · ')}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Experience & Education Snapshot */}
      <section className={`pt-12 border-t ${theme.border} grid grid-cols-1 lg:grid-cols-2 gap-10`}>
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold tracking-tight">Recent Experience</h2>
          </div>
          <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
            {workList.map((item) => (
              <div key={item.id} className="py-4 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-base">{item.title}</h3>
                  <span className={`text-xs tabular-nums ${theme.muted} shrink-0`}>{item.period}</span>
                </div>
                <div className={`text-sm ${theme.muted}`}>
                  {item.organization} · {item.location}
                </div>
                <p className={`text-sm ${theme.muted} pt-1`}>{item.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="text-xl font-semibold tracking-tight">Education</h2>
            </div>
            <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
              {eduList.map((item) => (
                <div key={item.id} className="py-4 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    <span className={`text-xs tabular-nums ${theme.muted} shrink-0`}>{item.period}</span>
                  </div>
                  <div className={`text-sm ${theme.muted}`}>
                    {item.organization} · {item.location}
                  </div>
                  <p className={`text-sm ${theme.muted} pt-1`}>{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {achievements.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--accent)]" />
                <h2 className="text-xl font-semibold tracking-tight">Recognition &amp; Credentials</h2>
              </div>
              <ul className={`divide-y ${theme.border} border-y ${theme.border}`}>
                {achievements.map((cred) => (
                  <li key={cred.id} className="py-3 flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">{cred.title}</div>
                      <div className={`text-xs ${theme.muted}`}>{cred.issuer}</div>
                    </div>
                    <span className={`text-xs tabular-nums ${theme.muted} shrink-0`}>{cred.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

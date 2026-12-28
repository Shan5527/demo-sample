import { useState } from 'react';
import { ArrowUpRight, Eye } from 'lucide-react';
import { SUITES, type SuiteCategory, type SuiteSpec } from '../data/hotelData';
import { formatCurrency } from '../lib/pricing';
import { SafeImage } from './SafeImage';

interface SuitesSectionProps {
  onSelectSuite: (suite: SuiteSpec) => void;
  onLaunchTour: (sceneId: string) => void;
}

const FILTERS: { value: SuiteCategory; label: string }[] = [
  { value: 'all', label: 'All Residences' },
  { value: 'penthouse', label: 'Penthouses' },
  { value: 'villa', label: 'Private Villas' },
  { value: 'terrace', label: 'Terrace Suites' },
];

export function SuitesSection({ onSelectSuite, onLaunchTour }: SuitesSectionProps) {
  const [filter, setFilter] = useState<SuiteCategory>('all');

  const visibleSuites =
    filter === 'all' ? SUITES : SUITES.filter((suite) => suite.category === filter);

  return (
    <section id="suites" className="py-24 md:py-28 bg-[#F8F7F4]">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10">
        {/* Section header + interactive segmented filter control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#DDD7CD]">
          <div className="max-w-xl">
            <p className="text-xs text-[#8C6F3D] tracking-[0.06em] mb-3">
              01. Suites &amp; Private Residences
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#181816] font-normal">
              Four distinct architectural ways to reside
            </h2>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] self-start lg:self-auto"
            role="tablist"
            aria-label="Filter residences by category"
          >
            {FILTERS.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.value)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#181816] text-[#F8F7F4]'
                      : 'text-[#5C5A55] hover:text-[#181816]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-16">
          {visibleSuites.map((suite, index) => {
            const isHeroSpan = filter === 'all' && index === 0;
            return (
              <article
                key={suite.id}
                className={`group flex flex-col ${
                  isHeroSpan ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-stretch' : ''
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-[#EFECE6] ${
                    isHeroSpan ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[460px]' : 'aspect-[16/10]'
                  }`}
                >
                  <SafeImage
                    src={suite.image}
                    alt={`${suite.name} at Omni Residency Beverly Hills`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div
                  className={`flex flex-col justify-between pt-6 ${
                    isHeroSpan
                      ? 'lg:col-span-5 lg:pt-2 lg:pb-2 lg:border-t lg:border-b lg:border-[#DDD7CD]'
                      : 'border-b border-[#DDD7CD] pb-8 flex-1'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5A55] mb-3">
                      <span>{suite.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{suite.wing}</span>
                    </div>

                    <h3 className="font-serif text-3xl text-[#181816] font-normal mb-3">
                      {suite.name}
                    </h3>

                    <p className="text-sm text-[#5C5A55] leading-relaxed mb-6 max-w-prose">
                      {suite.summary}
                    </p>

                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 py-5 border-t border-b border-[#DDD7CD]/80 text-xs mb-6">
                      <div>
                        <dt className="text-[#5C5A55]">Interior Area</dt>
                        <dd className="text-[#181816] font-medium mt-0.5 tabular-nums">
                          {suite.areaSqFt.toLocaleString()} sq ft
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#5C5A55]">Accommodation</dt>
                        <dd className="text-[#181816] font-medium mt-0.5 tabular-nums">
                          Up to {suite.maxGuests} Guests
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#5C5A55]">Sleeping</dt>
                        <dd className="text-[#181816] font-medium mt-0.5">{suite.beds}</dd>
                      </div>
                      <div>
                        <dt className="text-[#5C5A55]">Exposure</dt>
                        <dd className="text-[#181816] font-medium mt-0.5">{suite.exposure}</dd>
                      </div>
                    </dl>

                    {isHeroSpan && (
                      <ul className="space-y-2 mb-8 text-sm text-[#181816]/85">
                        {suite.details.map((line) => (
                          <li key={line} className="flex items-start gap-2.5">
                            <span className="text-[#8C6F3D] mt-0.5" aria-hidden="true">
                              —
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4 mt-auto pt-2">
                    <div>
                      <p className="text-xs text-[#5C5A55]">Nightly rate from</p>
                      <p className="font-serif text-3xl text-[#181816] tabular-nums leading-tight">
                        {formatCurrency(suite.nightlyRate)}
                        <span className="font-sans text-xs text-[#5C5A55] font-normal ml-1.5">
                          / night
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onLaunchTour(suite.tourSceneId)}
                        className="inline-flex items-center gap-1.5 text-sm text-[#181816] hover:text-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent hover:border-[#8C6F3D] pb-0.5"
                      >
                        <Eye className="w-4 h-4" strokeWidth={1.5} />
                        <span>Virtual Tour</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectSuite(suite)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Reserve Suite</span>
                        <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

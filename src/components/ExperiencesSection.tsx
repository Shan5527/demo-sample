import { ArrowUpRight, Eye } from 'lucide-react';
import { IMAGES, type EnhancementId } from '../data/hotelData';
import { SafeImage } from './SafeImage';

interface ExperiencesSectionProps {
  onAddEnhancementToBooking: (enhancementId: EnhancementId) => void;
  onLaunchTour: (sceneId: string) => void;
}

export function ExperiencesSection({
  onAddEnhancementToBooking,
  onLaunchTour,
}: ExperiencesSectionProps) {
  return (
    <div className="bg-[#EFECE6]">
      {/* Dining: The Conservatory */}
      <section id="dining" className="py-24 md:py-28 border-b border-[#DDD7CD]">
        <div className="max-w-[1380px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 overflow-hidden bg-[#DDD7CD] min-h-[340px]">
            <SafeImage
              src={IMAGES.dining}
              alt="The Conservatory arched glass dining room at Omni Residency Beverly Hills"
              className="w-full h-full object-cover lg:h-full"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs text-[#8C6F3D] tracking-[0.06em] mb-3">03. Dining</p>
              <h2 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.1] text-[#181816] font-normal mb-5">
                The Conservatory
              </h2>
              <p className="text-sm md:text-base text-[#5C5A55] leading-relaxed mb-8">
                Housed beneath arched steel-and-glass bays opening onto the olive courtyard, Chef
                Martin Delgado serves daily coastal market menus sourced from Santa Barbara boats
                and Ojai orchards.
              </p>

              <div className="space-y-4 py-6 border-t border-b border-[#DDD7CD] text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#181816]">Morning Table &amp; Bakery</span>
                  <span className="text-xs text-[#5C5A55] tabular-nums shrink-0">
                    7:00 AM – 11:00 AM
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#181816]">Courtyard Luncheon</span>
                  <span className="text-xs text-[#5C5A55] tabular-nums shrink-0">
                    12:00 PM – 3:00 PM
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#181816]">Five-Course Tasting Supper</span>
                  <span className="text-xs text-[#5C5A55] tabular-nums shrink-0">
                    6:00 PM – 10:30 PM
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-8">
              <button
                type="button"
                onClick={() => onAddEnhancementToBooking('conservatory-tasting')}
                className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Add Tasting to Stay</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => onLaunchTour('conservatory-dining')}
                className="inline-flex items-center gap-1.5 text-sm text-[#181816] hover:text-[#8C6F3D] border-b border-transparent hover:border-[#8C6F3D] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" strokeWidth={1.5} />
                <span>Tour Dining Room</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Wellness: The Bathhouse & Spa */}
      <section id="wellness" className="py-24 md:py-28">
        <div className="max-w-[1380px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 order-2 lg:order-1">
            <div>
              <p className="text-xs text-[#8C6F3D] tracking-[0.06em] mb-3">04. Wellness</p>
              <h2 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.1] text-[#181816] font-normal mb-5">
                The Bathhouse &amp; Spa
              </h2>
              <p className="text-sm md:text-base text-[#5C5A55] leading-relaxed mb-8">
                Carved from honed Roman travertine directly beneath the central garden, the thermal
                circuit unites a 94°F mineral soaking basin, cedar dry sauna, cold spring trough,
                and private bodywork suites reserved strictly for residents.
              </p>

              <dl className="grid grid-cols-2 gap-6 py-6 border-t border-b border-[#DDD7CD] text-xs">
                <div>
                  <dt className="text-[#5C5A55]">Thermal Sanctuary</dt>
                  <dd className="text-[#181816] font-medium mt-1 tabular-nums">8,400 sq ft</dd>
                </div>
                <div>
                  <dt className="text-[#5C5A55]">Basin Temperature</dt>
                  <dd className="text-[#181816] font-medium mt-1 tabular-nums">94°F Mineral Salt</dd>
                </div>
                <div>
                  <dt className="text-[#5C5A55]">Private Suites</dt>
                  <dd className="text-[#181816] font-medium mt-1 tabular-nums">6 Treatment Rooms</dd>
                </div>
                <div>
                  <dt className="text-[#5C5A55]">Evening Access</dt>
                  <dd className="text-[#181816] font-medium mt-1 tabular-nums">Private By Request</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-8">
              <button
                type="button"
                onClick={() => onAddEnhancementToBooking('spa-ritual')}
                className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Add Ritual to Stay</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => onLaunchTour('marble-spa')}
                className="inline-flex items-center gap-1.5 text-sm text-[#181816] hover:text-[#8C6F3D] border-b border-transparent hover:border-[#8C6F3D] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" strokeWidth={1.5} />
                <span>Tour Bathhouse</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden bg-[#DDD7CD] min-h-[340px] order-1 lg:order-2">
            <SafeImage
              src={IMAGES.spa}
              alt="The Bathhouse monolithic Roman travertine mineral pool at Omni Residency Beverly Hills"
              className="w-full h-full object-cover lg:h-full"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

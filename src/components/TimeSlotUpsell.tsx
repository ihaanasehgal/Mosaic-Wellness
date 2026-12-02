import React, { useMemo } from 'react';
import { ExternalLink, Moon, Plus, Sparkles, Sun, Sunset } from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { CatalogProduct, TimeOfDay } from '../types';
import { getTodayKey } from '../utils/dateUtils';
import { BodiMascot } from './BodiMascot';
import { ProductVisual } from './ProductVisual';

interface SlotRecommendationMeta {
  suitedSlots: TimeOfDay[];
  slotReason: Partial<Record<TimeOfDay, string>>;
  defaultReason: string;
}

const PRODUCT_SLOT_META: Record<string, SlotRecommendationMeta> = {
  'body-sunscreen-spf50': {
    suitedSlots: ['morning', 'afternoon'],
    slotReason: {
      morning: 'Start your day with lightweight SPF 50+ sun protection before heading out.',
      afternoon: 'Ideal for a quick midday UV top-up when outdoor sun exposure peaks.'
    },
    defaultReason: 'Lightweight everyday SPF 50+ body lotion for daytime sun care.'
  },
  'aha-bha-roll-on': {
    suitedSlots: ['morning', 'afternoon'],
    slotReason: {
      morning: 'Post-shower odour and freshness care that lasts through busy mornings.',
      afternoon: 'Great midday freshness step for warm commutes, workouts, or long workdays.'
    },
    defaultReason: 'Alcohol-free underarm roll-on for everyday freshness and body care.'
  },
  'biotin-gummies-30': {
    suitedSlots: ['morning', 'afternoon'],
    slotReason: {
      morning: 'One easy chewable gummy with breakfast to anchor your daily hair habit.',
      afternoon: 'Rushed mornings? Pairing your biotin gummy with lunch makes staying consistent effortless.'
    },
    defaultReason: '30-day starter pack of chewable biotin hair nutrition gummies.'
  },
  'biotin-gummies-60': {
    suitedSlots: ['morning', 'afternoon'],
    slotReason: {
      morning: 'Two-month value jar designed to turn daily biotin into an automatic morning habit.',
      afternoon: 'A sweet, sugar-free post-lunch treat that keeps your hair, skin & nails routine on track.'
    },
    defaultReason: '60-day supply of sugar-free biotin, multivitamins & zinc gummies.'
  },
  'folli-advanced-roll-on': {
    suitedSlots: ['afternoon', 'evening', 'morning'],
    slotReason: {
      morning: 'Mess-free targeted roll-on that absorbs cleanly before you style your hair.',
      afternoon: 'Quick, no-drip scalp touch-up along sparse areas during a calm midday pause.',
      evening: 'Targeted scalp serum roll-on that fits neatly into your wind-down routine.'
    },
    defaultReason: 'Mess-free targeted scalp serum roll-on for focused hair care.'
  },
  'hair-growth-serum-50': {
    suitedSlots: ['evening', 'morning'],
    slotReason: {
      morning: 'Water-light, non-sticky scalp serum for daytime hair care.',
      evening: 'Non-sticky rosemary & redensyl scalp serum made for calm overnight hair routines.'
    },
    defaultReason: 'Lightweight 50 ml dropper serum crafted for steady scalp care.'
  },
  'salicylic-body-wash': {
    suitedSlots: ['evening', 'morning'],
    slotReason: {
      morning: 'Refreshing exfoliating shower cleanse to start the day smooth.',
      evening: 'Wash away sweat, sunscreen, and buildup with an exfoliating end-of-day shower.'
    },
    defaultReason: 'Exfoliating salicylic acid body wash for smooth, refreshed body skin.'
  },
  'salicylic-face-wash': {
    suitedSlots: ['morning', 'evening'],
    slotReason: {
      morning: 'Gentle 1% salicylic foaming wash to clear overnight oil without stripping.',
      evening: 'Reset pores and remove daily grime before your nighttime routine.'
    },
    defaultReason: 'Gentle foaming 1% salicylic acid cleanser for balanced skin care.'
  },
  'zpto-anti-dandruff-shampoo': {
    suitedSlots: ['morning', 'evening'],
    slotReason: {
      morning: 'Clarifying scalp wash for flake-free wash-day mornings.',
      evening: 'Refresh and soothe a busy scalp during your evening shower.'
    },
    defaultReason: '1% ZPTO clarifying shampoo for regular scalp-care wash days.'
  }
};

const SLOT_COPY: Record<
  TimeOfDay,
  {
    label: string;
    headline: string;
    bodiPrompt: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    accent: string;
    softBg: string;
  }
> = {
  morning: {
    label: 'Morning',
    headline: 'Start your morning with care that fits your goals',
    bodiPrompt:
      'Your morning slot is open! Here are a few Be Bodywise favourites suited for daytime routines.',
    icon: Sun,
    accent: '#F39A2F',
    softBg: '#FEF6EB'
  },
  afternoon: {
    label: 'Afternoon',
    headline: 'Make the most of a calm midday moment',
    bodiPrompt:
      'Nothing planned for the afternoon yet — a quick midday pick can help you stay consistent without rushing mornings.',
    icon: Sunset,
    accent: '#E96369',
    softBg: '#FDF0F1'
  },
  evening: {
    label: 'Evening',
    headline: 'Wind down with targeted overnight care',
    bodiPrompt:
      'Your evening slot is free! These Be Bodywise picks pair nicely with an end-of-day reset.',
    icon: Moon,
    accent: '#6299BA',
    softBg: '#EFF5F9'
  }
};

export function getRecommendedProductsForSlot(params: {
  slot: TimeOfDay;
  ownedCatalogIds: Set<string>;
  userGoals: string[];
  limit?: number;
}): { product: CatalogProduct; reason: string; matchesGoal: boolean }[] {
  const { slot, ownedCatalogIds, userGoals, limit = 3 } = params;

  const scored = PRODUCT_CATALOG.filter((item) => !ownedCatalogIds.has(item.id)).map((product) => {
    const meta = PRODUCT_SLOT_META[product.id];
    const suitedForSlot = meta ? meta.suitedSlots.includes(slot) : product.defaultSlots.includes(slot);
    const matchesGoal = userGoals.includes(product.category);
    const score = (suitedForSlot ? 10 : 0) + (matchesGoal ? 5 : 0);
    const reason =
      meta?.slotReason[slot] || meta?.defaultReason || product.shortDescription;

    return { product, reason, matchesGoal, suitedForSlot, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

interface TimeSlotUpsellProps {
  slot: TimeOfDay;
  variant: 'full' | 'compact';
  onAddManual?: () => void;
}

export const TimeSlotUpsell: React.FC<TimeSlotUpsellProps> = ({
  slot,
  variant,
  onAddManual
}) => {
  const { state, addRoutineProduct } = useApp();
  const copy = SLOT_COPY[slot];
  const SlotIcon = copy.icon;

  const ownedCatalogIds = useMemo(
    () => new Set(state.routineProducts.map((p) => p.catalogId).filter((id): id is string => Boolean(id))),
    [state.routineProducts]
  );

  const recommendations = useMemo(
    () =>
      getRecommendedProductsForSlot({
        slot,
        ownedCatalogIds,
        userGoals: state.profile.goals,
        limit: variant === 'full' ? 3 : 2
      }),
    [slot, ownedCatalogIds, state.profile.goals, variant]
  );

  const handleAddToSlot = (product: CatalogProduct) => {
    const reminderTime =
      slot === 'morning'
        ? state.reminders.morningTime
        : slot === 'afternoon'
        ? state.reminders.afternoonTime
        : state.reminders.eveningTime;

    addRoutineProduct({
      catalogId: product.id,
      name: product.name,
      category: product.category,
      timeSlots: [slot],
      frequency: 'Daily',
      usageInstructions: product.usageGuidance,
      reminderEnabled: true,
      reminderTime,
      startDate: getTodayKey(),
      visualType: product.visualType,
      imageUrl: product.imageUrl,
      officialUrl: product.officialUrl
    });
  };

  if (recommendations.length === 0) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <div className="pt-4 border-t border-black/[0.06] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlotIcon className="w-4 h-4" style={{ color: copy.accent }} />
            <h3 className="text-sm font-semibold text-[#111111]">
              {copy.label} · Open slot
            </h3>
          </div>
          <span className="text-xs font-mono-editorial text-[#76628C] inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Suggested for you
          </span>
        </div>

        <div className="rounded-2xl bg-[#F8F7FA] border border-black/[0.06] p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            <BodiMascot expression="action_bottle" size="xs" animateFloat={false} />
            <p className="text-xs text-[#5C5C66] leading-snug">
              Nothing scheduled for {slot} yet. These Be Bodywise picks fit your{' '}
              <span className="font-medium text-[#111111]">
                {state.profile.goals.slice(0, 2).join(' & ') || 'wellness'}
              </span>{' '}
              goals:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recommendations.map(({ product, reason, matchesGoal }) => (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-black/[0.07] p-3 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <ProductVisual
                    type={product.visualType}
                    imageUrl={product.imageUrl}
                    alt={product.name}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-mono-editorial text-[#359F91]">
                      {matchesGoal ? `Matches ${product.category}` : product.category}
                    </p>
                    <p className="text-xs font-bold text-[#111111] leading-snug line-clamp-2 mt-0.5">
                      {product.name}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-[#5C5C66] leading-relaxed line-clamp-2">
                  {reason}
                </p>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddToSlot(product)}
                    className="h-8 px-3 rounded-lg bg-[#76628C] hover:bg-[#614F75] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Add to {slot}
                  </button>
                  <a
                    href={product.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#76628C] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    Explore
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Full variant (used in My Routine empty time-of-day tab)
  return (
    <section className="bw-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl p-3 shrink-0" style={{ backgroundColor: copy.softBg }}>
            <BodiMascot expression="action_bottle" size="md" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-mono-editorial text-[#76628C] inline-flex items-center gap-1.5">
              <SlotIcon className="w-3.5 h-3.5" style={{ color: copy.accent }} />
              {copy.label} recommendations · Tailored to your goals
            </p>
            <h2 className="text-xl font-bold text-[#111111]">{copy.headline}</h2>
            <p className="text-sm text-[#5C5C66] max-w-xl leading-relaxed">
              “{copy.bodiPrompt}”
            </p>
          </div>
        </div>

        {onAddManual && (
          <button
            type="button"
            onClick={onAddManual}
            className="h-10 px-4 rounded-xl border border-black/12 hover:bg-[#F8F7FA] text-xs font-semibold text-[#111111] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            Or add your own product
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recommendations.map(({ product, reason, matchesGoal }) => (
          <article
            key={product.id}
            className="rounded-2xl bg-[#F8F7FA] border border-black/[0.06] p-4 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <ProductVisual
                type={product.visualType}
                imageUrl={product.imageUrl}
                alt={product.name}
                size="lg"
              />
              <div className="space-y-1">
                <p className="text-xs font-mono-editorial text-[#359F91]">
                  {matchesGoal ? `Matches your ${product.category} goal` : product.category}
                </p>
                <h3 className="text-sm sm:text-base font-bold text-[#111111] leading-snug">
                  {product.name}
                </h3>
                <p className="text-xs text-[#5C5C66] leading-relaxed">{reason}</p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-black/[0.06]">
              <button
                type="button"
                onClick={() => handleAddToSlot(product)}
                className="w-full h-10 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add to {copy.label.toLowerCase()} routine
              </button>
              <a
                href={product.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-9 rounded-xl bg-white border border-black/10 hover:bg-[#F4F1F8] text-xs font-semibold text-[#76628C] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                Explore on Be Bodywise
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="text-xs text-[#5C5C66]">
        Suggestions are based on your selected focus areas ({state.profile.goals.join(', ') || 'General wellness'}) and open time of day. Always check product packaging to make sure a product suits your individual needs.
      </p>
    </section>
  );
};

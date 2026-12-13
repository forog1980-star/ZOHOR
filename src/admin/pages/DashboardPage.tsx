import {
  SAMPLE_CONTENT_STATUSES,
  SAMPLE_DASHBOARD_STATS,
  SAMPLE_QUICK_ACTIONS,
  SAMPLE_RECENT_ACTIVITIES,
} from '../data/sampleDashboardData';
import type { AdminLocaleDictionary } from '../i18n/fa';
import type { AdminRouteId, QuickActionItem } from '../types/admin';
import { ActivityList } from '../components/ActivityList';
import { ContentStatusSummary } from '../components/ContentStatusSummary';
import { QuickActions } from '../components/QuickActions';
import { StatCard } from '../components/StatCard';

interface DashboardPageProps {
  dictionary: AdminLocaleDictionary;
  onNavigate: (route: AdminRouteId, contextNote?: string) => void;
}

export function DashboardPage({ dictionary, onNavigate }: DashboardPageProps) {
  const handleQuickAction = (action: QuickActionItem) => {
    onNavigate(action.targetRoute, action.actionContextNote);
  };

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Editorial Dashboard Header */}
      <div className="border-b border-zohor-border pb-5">
        <h1 className="text-[21px] sm:text-[24px] font-semibold tracking-tight text-zohor-text leading-snug">
          {dictionary.dashboard.title}
        </h1>
        <p className="mt-1.5 text-[13.5px] text-zohor-secondary">
          {dictionary.dashboard.subtitle}
        </p>
        <p className="mt-2.5 text-[12px] text-zohor-secondary/90">
          {dictionary.dashboard.sampleDataNotice}
        </p>
      </div>

      {/* Four Top Sample Stat Cards */}
      <section aria-label={dictionary.dashboard.statsRegionLabel}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SAMPLE_DASHBOARD_STATS.map((stat) => (
            <StatCard
              key={stat.id}
              item={stat}
              sampleLabel={dictionary.dashboard.sampleFigurePrefix}
              onSelect={() => onNavigate(stat.targetRoute)}
            />
          ))}
        </div>
      </section>

      {/* Main Editorial Two-Column Area: Recent Activities & Content Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7">
          <ActivityList
            title={dictionary.dashboard.recentActivitiesTitle}
            subtitle={dictionary.dashboard.recentActivitiesSubtitle}
            items={SAMPLE_RECENT_ACTIVITIES}
          />
        </div>

        <div className="lg:col-span-5">
          <ContentStatusSummary
            title={dictionary.dashboard.contentStatusTitle}
            subtitle={dictionary.dashboard.contentStatusSubtitle}
            totalLabel={dictionary.dashboard.totalRecordsLabel}
            unitLabel={dictionary.dashboard.recordsUnit}
            items={SAMPLE_CONTENT_STATUSES}
          />
        </div>
      </div>

      {/* Quick Actions Strip */}
      <QuickActions
        title={dictionary.dashboard.quickActionsTitle}
        subtitle={dictionary.dashboard.quickActionsSubtitle}
        statusHint={dictionary.dashboard.quickActionStatusHint}
        items={SAMPLE_QUICK_ACTIONS}
        onTriggerAction={handleQuickAction}
      />
    </div>
  );
}

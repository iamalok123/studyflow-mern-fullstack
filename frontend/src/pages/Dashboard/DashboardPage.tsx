import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import LoadError from '../../components/common/LoadError'
import { toActivity, hasMastery } from '../../components/dashboard/activity'
import ActivityCard from '../../components/dashboard/ActivityCard'
import ContinueLearning from '../../components/dashboard/ContinueLearning'
import DashboardHero from '../../components/dashboard/DashboardHero'
import DashboardSkeleton from '../../components/dashboard/DashboardSkeleton'
import MasteryPanel from '../../components/dashboard/MasteryPanel'
import Panel from '../../components/dashboard/Panel'
import QuickActions from '../../components/dashboard/QuickActions'
import RecentActivity from '../../components/dashboard/RecentActivity'
import StartLaunchpad from '../../components/dashboard/StartLaunchpad'
import StatTiles from '../../components/dashboard/StatTiles'
import ActivityHeatmap from '../../components/ui/ActivityHeatmap'
import ScoreTrend from '../../components/ui/ScoreTrend'
import AuthContext from '../../context/AuthContext'
import { queries } from '../../lib/queries'
import { useResource } from '../../lib/resource'

const DashboardPage = () => {
  const { data: dashboard, error, isLoading, refresh } = useResource(queries.dashboard());
  const username = useContext(AuthContext)?.user?.username;

  if (isLoading) return <DashboardSkeleton />;

  if (!dashboard?.overview) {
    return (
      <div className='app-page grid min-h-[60vh] place-items-center'>
        <LoadError
          title={error ? 'Unable to load dashboard' : 'No dashboard data available'}
          error={error ?? { message: 'Upload a document or create a workspace to start tracking your progress.' }}
          onRetry={refresh}
        >
          <Button asChild variant='outline'><Link to='/documents'>Go to Documents</Link></Button>
        </LoadError>
      </div>
    );
  }

  const activity = toActivity(dashboard.recentActivity);
  const resumable = activity.filter((item) => item.kind === 'document' || item.isOpenQuiz).slice(0, 3);
  const latestDocument = activity.find((item) => item.kind === 'document');
  const hasTrend = !!dashboard.scoreTrend?.length;
  const hasHeatmap = !!dashboard.activity?.some((day) => day.count > 0);

  return (
    <div className='app-page space-y-6 pb-10'>
      <div className='flex flex-col gap-5 lg:flex-row'>
        <DashboardHero dashboard={dashboard} activity={activity} username={username} className='lg:flex-7' />
        <ActivityCard activity={dashboard.activity ?? []} streak={dashboard.overview.studyStreak ?? 0} className='lg:flex-5' />
      </div>
      <StatTiles dashboard={dashboard} />

      {activity.length === 0 && <StartLaunchpad />}
      {/* With a single item this row would only repeat the activity list below. */}
      {resumable.length > 1 && <ContinueLearning items={resumable} />}
      {latestDocument && <QuickActions documentPath={latestDocument.path} />}

      {(hasTrend || hasHeatmap) && (
        <div className='flex flex-col gap-5 lg:flex-row'>
          {hasTrend && (
            <Panel title='Quiz scores' className='lg:flex-7' index={6}>
              <ScoreTrend points={dashboard.scoreTrend} />
            </Panel>
          )}
          {hasHeatmap && (
            <Panel title='Study activity' className='lg:flex-5' index={7}>
              <ActivityHeatmap days={dashboard.activity} />
            </Panel>
          )}
        </div>
      )}

      {(activity.length > 0 || hasMastery(dashboard)) && (
        <div className='flex flex-col gap-5 lg:flex-row'>
          {activity.length > 0 && (
            <Panel title='Recent activity' className='lg:flex-7' index={8}>
              <RecentActivity items={activity.slice(0, 6)} />
            </Panel>
          )}
          {hasMastery(dashboard) && <MasteryPanel dashboard={dashboard} className='lg:flex-5' index={9} />}
        </div>
      )}
    </div>
  )
}

export default DashboardPage

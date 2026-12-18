import { Activity, AlertTriangle, BadgeCheck, Clock } from 'lucide-react';
import type { StoryProps } from '../types/feed';

export interface StoriesStripProps {
  stories: readonly StoryProps[];
  selectedStoryId: string | null;
  onSelectStory: (story: StoryProps) => void;
}

export function StoriesStrip({ stories, selectedStoryId, onSelectStory }: StoriesStripProps) {
  const activeStory = stories.find((story) => story._id === selectedStoryId) ?? null;

  return (
    <section className="stories-section" aria-label="Player incident stories">
      <div className="stories-section__header">
        <div className="stories-section__title-row">
          <Activity size={18} className="stories-section__icon" aria-hidden="true" />
          <h2 className="section-heading">Real-Time Player Incident Logs</h2>
        </div>
        <span className="stream-count">{stories.length} live logs</span>
      </div>

      <div className="stories-strip" role="list">
        {stories.map((story) => {
          const isSelected = story._id === selectedStoryId;
          return (
            <div key={story._id} role="listitem" className="stories-strip__item">
              <button
                type="button"
                className={`story-card story-card--${story.severity} ${isSelected ? 'story-card--selected' : ''}`}
                aria-pressed={isSelected}
                aria-label={`${story.player}: ${story.title} (${story.matchCode} at ${story.timestamp})`}
                onClick={() => onSelectStory(story)}
              >
                <span className="story-card__top">
                  <span className="story-card__player">{story.player}</span>
                  <span className={`story-severity story-severity--${story.severity}`}>
                    {story.severity === 'critical' ? (
                      <AlertTriangle size={12} aria-hidden="true" />
                    ) : story.severity === 'verified' ? (
                      <BadgeCheck size={12} aria-hidden="true" />
                    ) : (
                      <Clock size={12} aria-hidden="true" />
                    )}
                    <span>{story.severity}</span>
                  </span>
                </span>
                <span className="story-card__title">{story.title}</span>
                <span className="story-card__meta">
                  <span>{story.matchCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{story.timestamp}</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {activeStory && (
        <aside className="story-detail" aria-live="polite" aria-label="Selected incident log detail">
          <div className="story-detail__header">
            <strong>
              {activeStory.player} — {activeStory.title}
            </strong>
            <span className="match-tag">{activeStory.matchCode}</span>
          </div>
          <p className="story-detail__summary">{activeStory.summary}</p>
        </aside>
      )}
    </section>
  );
}

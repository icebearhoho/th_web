import '../styles/Reels.css';
import { ReelCard } from './ReelCard.jsx';

export function ReelsFeed({ reels }) {
  return (
    <section className="reels-feed" aria-label="Reels">
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  );
}

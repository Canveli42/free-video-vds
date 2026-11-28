import sound from './urdu-guides/sound.json';
import camera from './urdu-guides/camera.json';
import network from './urdu-guides/network.json';
import privacy from './urdu-guides/privacy.json';
import family from './urdu-guides/family.json';
import learning from './urdu-guides/learning.json';
import meeting from './urdu-guides/meeting.json';
import sharing from './urdu-guides/sharing.json';
import access from './urdu-guides/access.json';
import language from './urdu-guides/language.json';
import type { BlogPost } from './blog';

const series = [sound, camera, network, privacy, family, learning, meeting, sharing, access, language];
// Alternate subjects and covers on the listing while keeping each series linked.
export const guideBlogPosts: BlogPost[] = Array.from({ length: Math.max(...series.map(group => group.length)) }, (_, position) =>
  series.flatMap(group => group[position] ? [{ ...group[position], language: 'ur' as const }] : [])
).flat();

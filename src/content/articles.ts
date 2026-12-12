// Generated data: see scripts/fetch-sources.py.
import raw from './articles.json';
import frames from './frames.json';

export type Article = {
  lang: string;
  title: string;
  license: string;
  credit: string;
  parts: { head: string; by: string; cut: boolean; blocks: [string, string][] }[];
};

export const ARTICLES = raw as unknown as Record<string, Article>;

/** Pages whose site allows being shown inside another web page. */
export const FRAMEABLE = new Set<string>(frames);

export const videoId = (url: string) => url.match(/youtube\.com\/watch\?v=([\w-]{11})/)?.[1];

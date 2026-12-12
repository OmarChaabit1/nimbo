export type PaneProps = {
  url: string;
  /** YouTube id: the player is shown instead of the page. */
  videoId?: string;
  title: string;
  /** A link to another site was tapped and not followed. */
  onBlocked?: () => void;
  /** Filled by the pane: steps back inside the page, false when there is nowhere to go. */
  backRef?: { current: (() => boolean) | null };
};

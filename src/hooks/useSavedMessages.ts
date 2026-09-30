import { useMemo } from 'react';
import { useChatStore } from '../store/useChatStore';

export function useSavedMessages() {
  const sessions = useChatStore(state => state.sessions);
  return useMemo(
    () =>
      (sessions || []).flatMap(session =>
        (session?.messages || [])
          .filter(msg => msg?.isSaved)
          .map(msg => ({ session, msg }))
      ),
    [sessions]
  );
}

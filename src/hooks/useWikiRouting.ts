import { useRouter } from 'expo-router';

export function useWikiRouting() {
  const router = useRouter();

  const openWikiArticle = (title: string) => {
    router.push({ pathname: '/wiki/[title]', params: { title } } as any);
  };

  return { openWikiArticle };
}

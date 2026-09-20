import { View } from 'react-native';

interface SkeletonLineProps {
  width?: string;
  height?: number;
  className?: string;
}

export const SkeletonLine = ({ width = 'w-full', height = 4, className = 'mb-2' }: SkeletonLineProps) => (
  <View className={`${width} bg-surface-container rounded ${className}`} style={{ height: height * 4 }} />
);

export const SkeletonArticle = () => (
  <>
    <SkeletonLine width="w-3/4" height={7} className="rounded-md mb-2" />
    <SkeletonLine width="w-1/2" height={5} className="rounded-md mb-6" />
    <SkeletonLine /><SkeletonLine /><SkeletonLine width="w-5/6" /><SkeletonLine /><SkeletonLine width="w-4/5" className="mb-8" />
    <SkeletonLine width="w-2/5" height={5} className="mb-4" />
    <SkeletonLine /><SkeletonLine /><SkeletonLine width="w-3/4" className="mb-8" />
    <SkeletonLine height={40} className="rounded-lg mb-6" />
    <SkeletonLine /><SkeletonLine width="w-5/6" />
  </>
);

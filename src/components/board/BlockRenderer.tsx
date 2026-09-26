import React from 'react';
import { BoardBlock } from '../../store/useBoardStore';
import { BlockWrapper } from './BlockWrapper';
import { HeadingBlock } from './blocks/HeadingBlock';
import { SubHeadingBlock } from './blocks/SubHeadingBlock';
import { ParagraphBlock } from './blocks/ParagraphBlock';
import { ImageBlock } from './blocks/ImageBlock';
import { CardBlock } from './blocks/CardBlock';
import { YearSlotBlock } from './blocks/YearSlotBlock';
import { WikiLinkBlock } from './blocks/WikiLinkBlock';
import { DividerBlock } from './blocks/DividerBlock';
import { QuoteBlock } from './blocks/QuoteBlock';
import { StatStripBlock } from './blocks/StatStripBlock';
import { ArtifactCarouselBlock } from './blocks/ArtifactCarouselBlock';
import { CalloutBlock } from './blocks/CalloutBlock';
import { DramatisPersonaeBlock } from './blocks/DramatisPersonaeBlock';

interface BlockRendererProps {
  block: BoardBlock;
  isCompleted: boolean;
}

export const BlockRenderer = React.memo(function BlockRenderer({
  block,
  isCompleted,
}: BlockRendererProps) {
  const renderInner = () => {
    switch (block.type) {
      case 'heading':
        return <HeadingBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'sub-heading':
        return <SubHeadingBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'paragraph':
        return <ParagraphBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'image':
      case 'cover':
        return <ImageBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'card':
        return <CardBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'year-slot':
        return <YearSlotBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'wiki-link':
        return <WikiLinkBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'divider':
        return <DividerBlock id={block.id} isCompleted={isCompleted} />;
      case 'quote':
        return <QuoteBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'stat-strip':
        return <StatStripBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'artifact-carousel':
        return <ArtifactCarouselBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'callout':
        return <CalloutBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      case 'dramatis-personae':
        return <DramatisPersonaeBlock id={block.id} content={block.content} isCompleted={isCompleted} />;
      default:
        return null;
    }
  };

  return (
    <BlockWrapper id={block.id} type={block.type} isCompleted={isCompleted}>
      {renderInner()}
    </BlockWrapper>
  );
});

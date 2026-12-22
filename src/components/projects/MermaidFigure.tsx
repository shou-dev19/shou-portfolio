'use client';

import { useEffect, useId, useState } from 'react';
import { Typography } from '@mui/material';
import ProjectImage from './ProjectImage';
import type { ProjectFigure } from './ProjectImageViewer';

interface MermaidFigureProps {
  chart: string;
  title: string;
  onOpen: (figure: ProjectFigure) => void;
  heading?: 'h2' | 'h3';
  fullHeight?: boolean;
}

const MermaidFigure = ({ chart, title, onOpen, heading, fullHeight }: MermaidFigureProps) => {
  const id = `mermaid-${useId().replace(/:/g, '')}`;
  const [result, setResult] = useState<{ chart: string; url: string | null }>();

  useEffect(() => {
    let active = true;
    let url: string | undefined;
    setResult(undefined);

    const renderChart = async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        if (!active) return;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          htmlLabels: false,
          flowchart: { htmlLabels: false, useMaxWidth: false },
          fontFamily: 'sans-serif',
          theme: 'base',
          themeVariables: {
            primaryColor: '#eef6fb',
            primaryBorderColor: '#0284c7',
            primaryTextColor: '#163550',
            lineColor: '#52657b',
            clusterBkg: '#f8fafc',
            clusterBorder: '#ccd8e5',
          },
        });

        const container = document.createElement('div');
        container.style.cssText = 'position: fixed; visibility: hidden; pointer-events: none';
        document.body.append(container);
        let svg: string;
        try {
          ({ svg } = await mermaid.render(id, chart, container));
        } finally {
          container.remove();
        }
        if (!active) return;

        const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
        const [minX, minY, width, height] = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
        if (![minX, minY, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
          throw new Error('図のサイズを取得できませんでした。');
        }
        root.setAttribute('width', String(width));
        root.setAttribute('height', String(height));

        const background = root.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'rect');
        background.setAttribute('x', String(minX));
        background.setAttribute('y', String(minY));
        background.setAttribute('width', String(width));
        background.setAttribute('height', String(height));
        background.setAttribute('style', 'fill: white');
        root.prepend(background);

        const image = new XMLSerializer().serializeToString(root);
        url = URL.createObjectURL(new Blob([image], { type: 'image/svg+xml' }));
        setResult({ chart, url });
      } catch {
        if (active) setResult({ chart, url: null });
      }
    };

    void renderChart();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [chart, id]);

  if (result?.chart !== chart || !result.url) {
    return <Typography role="status" variant="body2" sx={{ color: '#52657b', my: 2 }}>
      {result?.chart === chart ? '図を表示できませんでした。' : '図を読み込んでいます…'}
    </Typography>;
  }

  return <ProjectImage figure={{ src: result.url, title }} heading={heading} fullHeight={fullHeight} onOpen={onOpen} />;
};

export default MermaidFigure;

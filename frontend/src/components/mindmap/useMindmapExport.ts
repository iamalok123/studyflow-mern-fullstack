import { RefObject, useState } from 'react';
import { getViewportForBounds, useReactFlow } from '@xyflow/react';
import toast from 'react-hot-toast';

const downloadFile = (href: string, filename: string) => {
  const link = document.createElement('a');
  link.setAttribute('download', filename);
  link.setAttribute('href', href);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export type ExportFormat = 'png' | 'svg' | 'json';

export const useMindmapExport = (mindmap: any, containerRef: RefObject<HTMLElement | null>) => {
  const [isExporting, setIsExporting] = useState(false);
  const { getNodes, getNodesBounds } = useReactFlow();

  const exportImage = async (format: 'png' | 'svg', filename: string) => {
    const nodes = getNodes();
    const canvas = containerRef.current?.querySelector<HTMLElement>('.react-flow__viewport');
    if (!nodes.length || !canvas) throw new Error('No mindmap nodes found to export');

    const bounds = getNodesBounds(nodes);
    const width = Math.max(1280, Math.round(bounds.width + 160));
    const height = Math.max(860, Math.round(bounds.height + 160));
    const viewport = getViewportForBounds(bounds, width, height, 0.15, 2, 0.1);
    // Only needed on export, so it stays out of the mindmap's own bundle.
    const { toPng, toSvg } = await import('html-to-image');
    const href = await (format === 'png' ? toPng : toSvg)(canvas, {
      backgroundColor: '#F7FAF9',
      width,
      height,
      style: {
        width: `${width}px`,
        height: `${height}px`,
        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
      },
    });
    downloadFile(href, filename);
  };

  const exportAs = async (format: ExportFormat) => {
    const filename = `${(mindmap?.title || 'mindmap').replace(/[^a-zA-Z0-9_-]/g, '_')}_mindmap.${format}`;
    setIsExporting(true);
    try {
      if (format === 'json') {
        const url = URL.createObjectURL(new Blob([JSON.stringify(mindmap, null, 2)], { type: 'application/json' }));
        downloadFile(url, filename);
        URL.revokeObjectURL(url);
      } else {
        await exportImage(format, filename);
      }
      toast.success(`Mindmap exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Mindmap export failed:', error);
      toast.error(`Failed to export ${format.toUpperCase()}`);
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, exportAs };
};

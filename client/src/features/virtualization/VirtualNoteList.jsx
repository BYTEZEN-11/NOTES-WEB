import { useRef } from 'react';
import { tryImport } from '../../shared/optional.js';
import { useEffect, useState, useMemo } from 'react';

export default function VirtualNoteList({ items, renderItem, height = 600, estimateSize = 200 }) {
  const [virt, setVirt] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await tryImport('@tanstack/react-virtual');
      if (!cancelled && mod && typeof mod.useVirtualizer === 'function') {
        setVirt(() => mod.useVirtualizer);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (!virt) {
    return (
      <div className="notes-grid-fallback">
        {items.map((it) => renderItem(it))}
      </div>
    );
  }

  return <VirtualInner items={items} renderItem={renderItem} height={height} estimateSize={estimateSize} useVirtualizer={virt} />;
}

function VirtualInner({ items, renderItem, height, estimateSize, useVirtualizer }) {
  const parentRef = useRef(null);
  const v = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
  });
  const totalSize = v.getTotalSize();
  const virtualItems = v.getVirtualItems();

  return (
    <div ref={parentRef} className="virtual-list" style={{ height, overflow: 'auto' }}>
      <div style={{ height: totalSize, position: 'relative' }}>
        {virtualItems.map((vi) => (
          <div
            key={vi.key}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: `translateY(${vi.start}px)` }}
          >
            {renderItem(items[vi.index])}
          </div>
        ))}
      </div>
    </div>
  );
}
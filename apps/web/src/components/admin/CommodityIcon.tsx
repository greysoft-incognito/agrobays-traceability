import { createElement } from 'react';
import { commodityIcon } from './workspaceLooks';

export function CommodityIcon({ commodity, size }: { commodity: string | null; size: number }) {
  return createElement(commodityIcon(commodity), { 'aria-hidden': true, size });
}

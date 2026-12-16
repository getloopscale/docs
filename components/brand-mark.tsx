import { Brain, Hash, Mail, MessageSquare, Users } from 'lucide-react';
import type { ReactNode } from 'react';

import { BrandIcon } from '@/components/brand-icon';
import { markFor, type Mark } from '@/lib/brand-marks';

export function BrandMark({ mark, size = 16 }: { mark: Mark; size?: number }): ReactNode {
  if ('brand' in mark) return <BrandIcon name={mark.brand} size={size} />;
  const Generic = { channel: Hash, people: Users, sms: MessageSquare, mail: Mail, memory: Brain }[mark.generic];
  return <Generic width={size} height={size} aria-hidden />;
}

/** The mark for a label, or nothing when the label names no known brand. */
export function brandMarkFor(label: string | undefined, size?: number): ReactNode {
  const mark = markFor(label);
  return mark ? <BrandMark mark={mark} size={size} /> : undefined;
}

import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';
import { SocialLinkIcon } from '../../SocialLinkIcon';
import { ContactEntry } from './template-helpers';

interface ContactItemIconProps {
  item: ContactEntry;
  className?: string;
  style?: React.CSSProperties;
}

export const ContactEntryIcon: React.FC<ContactItemIconProps> = ({
  item,
  className = 'w-3 h-3 shrink-0',
  style,
}) => {
  switch (item.kind) {
    case 'email':
      return <Mail className={className} style={style} />;
    case 'phone':
      return <Phone className={className} style={style} />;
    case 'location':
      return <MapPin className={className} style={style} />;
    case 'linkedin':
      return <SocialLinkIcon platform="linkedin" className={className} style={style} />;
    case 'website':
      return <SocialLinkIcon platform="portfolio" className={className} style={style} />;
    case 'custom':
      return (
        <SocialLinkIcon
          label={item.label}
          url={item.value}
          className={className}
          style={style}
        />
      );
  }
};

interface ContactInlineListProps {
  items: ContactEntry[];
  separator?: React.ReactNode;
  showIconsFor?: 'all' | 'links' | 'none';
  iconClassName?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ContactInlineList: React.FC<ContactInlineListProps> = ({
  items,
  separator,
  showIconsFor = 'links',
  iconClassName = 'w-3 h-3 shrink-0',
  className = 'flex flex-wrap items-center gap-x-2.5 gap-y-1',
  style,
}) => {
  if (items.length === 0) return null;

  return (
    <div className={className} style={style}>
      {items.map((item, idx) => {
        const isLink =
          item.kind === 'linkedin' ||
          item.kind === 'website' ||
          item.kind === 'custom';
        const showIcon =
          showIconsFor === 'all' || (showIconsFor === 'links' && isLink);
        const text =
          item.kind === 'custom' && item.label
            ? `${item.label}: ${item.value}`
            : item.value;

        return (
          <React.Fragment key={item.key}>
            {idx > 0 && separator}
            <span className="inline-flex items-center gap-1.5">
              {showIcon && (
                <ContactEntryIcon item={item} className={iconClassName} />
              )}
              <span>{text}</span>
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

interface ContactStackListProps {
  items: ContactEntry[];
  rowClassName?: string;
  iconClassName?: string;
  iconStyle?: React.CSSProperties;
  accentLinksStyle?: React.CSSProperties;
  showIcons?: boolean;
  truncate?: boolean;
  className?: string;
}

export const ContactStackList: React.FC<ContactStackListProps> = ({
  items,
  rowClassName = 'flex items-start gap-2',
  iconClassName = 'w-3.5 h-3.5 mt-0.5 shrink-0',
  iconStyle,
  accentLinksStyle,
  showIcons = true,
  truncate = false,
  className = 'space-y-2',
}) => {
  if (items.length === 0) return null;

  return (
    <div className={className}>
      {items.map((item) => {
        const isPrimaryLink = item.kind === 'website' || item.kind === 'custom';
        const text =
          item.kind === 'custom' && item.label
            ? `${item.label}: ${item.value}`
            : item.value;
        const shouldShowIcon =
          showIcons &&
          (item.kind === 'email' ||
            item.kind === 'phone' ||
            item.kind === 'location' ||
            item.kind === 'linkedin' ||
            item.kind === 'website' ||
            item.kind === 'custom');

        return (
          <div
            key={item.key}
            className={`${rowClassName} ${
              truncate ? 'truncate' : item.kind !== 'phone' && item.kind !== 'location' ? 'break-all' : ''
            }`}
            style={isPrimaryLink && accentLinksStyle ? accentLinksStyle : undefined}
          >
            {shouldShowIcon && (
              item.kind === 'linkedin' ? (
                <Linkedin className={iconClassName} style={iconStyle} />
              ) : item.kind === 'website' ? (
                <Globe className={iconClassName} style={iconStyle} />
              ) : (
                <ContactEntryIcon
                  item={item}
                  className={iconClassName}
                  style={iconStyle}
                />
              )
            )}
            <span className={truncate ? 'truncate' : undefined}>{text}</span>
          </div>
        );
      })}
    </div>
  );
};

interface ResumeBulletListProps {
  bullets: string[];
  variant?: 'disc' | 'square' | 'dot' | 'bar' | 'chevron';
  markerColor?: string;
  listClassName?: string;
  itemClassName?: string;
}

export const ResumeBulletList: React.FC<ResumeBulletListProps> = ({
  bullets,
  variant = 'disc',
  markerColor,
  listClassName = 'mt-1.5 space-y-1',
  itemClassName = 'text-[12px] leading-[1.55] text-slate-700',
}) => {
  if (bullets.length === 0) return null;

  if (variant === 'disc') {
    return (
      <ul className={`${listClassName} list-disc pl-4`}>
        {bullets.map((b, i) => (
          <li key={i} className={itemClassName}>
            {b}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={listClassName}>
      {bullets.map((b, i) => (
        <li key={i} className={`${itemClassName} flex items-start gap-2`}>
          {variant === 'square' && (
            <span
              className="font-bold text-[11px] leading-none mt-1 shrink-0"
              style={{ color: markerColor }}
            >
              ▪
            </span>
          )}
          {variant === 'dot' && (
            <span
              className="mt-[6px] w-1 h-1 rounded-full shrink-0"
              style={{ backgroundColor: markerColor }}
            />
          )}
          {variant === 'bar' && (
            <span
              className="w-1.5 h-[2px] mt-[8px] shrink-0"
              style={{ backgroundColor: markerColor }}
            />
          )}
          {variant === 'chevron' && (
            <span
              className="font-mono text-[10px] mt-[2px] shrink-0"
              style={{ color: markerColor }}
            >
              &gt;
            </span>
          )}
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
};

import { Link } from 'react-router-dom';
import { cx } from '../lib/format';

interface LogoProps {
  onDark?: boolean;
  className?: string;
  onClick?: () => void;
}

export function Logo({ onDark = false, className, onClick }: LogoProps) {
  return (
    <Link
      to="/"
      className={cx('logo', onDark && 'logo-on-dark', className)}
      aria-label="ILOVEPDFF — home"
      onClick={onClick}
    >
      <img
        className="logo-img"
        src="/brand/logo.png"
        alt="ILOVEPDFF — free online PDF tools"
        width={360}
        height={229}
        decoding="async"
        draggable={false}
      />
    </Link>
  );
}

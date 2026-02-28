import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
  linkTo?: string;
  format?: 'png' | 'svg';
}

export default function Logo({ 
  size = 'md', 
  showText = true, 
  className = '',
  linkTo = '/',
  format = 'png'
}: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  const logoSrc = format === 'svg' 
    ? '/assets/images/logo.svg' 
    : '/assets/images/logo.png';

  const logoContent = (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`${sizeClasses[size]} relative flex-shrink-0`}>
        <Image
          src={logoSrc}
          alt="TechHealth Hub Logo"
          width={size === 'sm' ? 32 : size === 'md' ? 40 : 48}
          height={size === 'sm' ? 32 : size === 'md' ? 40 : 48}
          className="object-contain"
          priority
        />
      </div>
      {showText && (
        <div>
          <h1 className={`${textSizeClasses[size]} font-bold text-gray-900`}>
            TechHealth Hub
          </h1>
          <p className="text-xs text-gray-600">Connecting Care Digitally</p>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link href={linkTo} className="inline-flex">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}

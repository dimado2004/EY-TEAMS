import React from 'react';

interface TaskTitleProps {
  title: string;
  size?: 'sm' | 'base' | 'lg' | 'xl';
  maxLines?: 1 | 2 | 3;
  className?: string;
  showTooltip?: boolean;
}

const TaskTitle: React.FC<TaskTitleProps> = ({
  title,
  size = 'base',
  maxLines = 2,
  className = '',
  showTooltip = true
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-sm leading-tight';
      case 'base':
        return 'text-base leading-tight';
      case 'lg':
        return 'text-lg leading-tight';
      case 'xl':
        return 'text-xl leading-tight';
      default:
        return 'text-base leading-tight';
    }
  };

  const baseClasses = `
    font-medium text-gray-900 dark:text-white 
    break-words overflow-hidden
    ${getSizeClasses()}
    ${className}
  `.trim();

  const style = {
    display: '-webkit-box' as const,
    WebkitLineClamp: maxLines,
    WebkitBoxOrient: 'vertical' as const,
    wordBreak: 'break-word' as const,
    overflowWrap: 'break-word' as const,
    hyphens: 'auto' as const
  };

  // Si le titre est court (moins de 50 caractères), on ne limite pas les lignes
  const shouldClamp = title.length > 50;

  return (
    <h3 
      className={baseClasses}
      style={shouldClamp ? style : { 
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
        hyphens: 'auto'
      }}
      title={showTooltip ? title : undefined}
    >
      {title}
    </h3>
  );
};

export default TaskTitle;

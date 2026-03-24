import { colors } from '@/app/colors'
import { Button as HeroButton, ButtonProps as HeroButtonProps } from '@heroui/react'
import { LucideIcon } from 'lucide-react'

type ButtonProps = HeroButtonProps & {
    text: string
    icon?: LucideIcon
    iconPosition?: 'left' | 'right'
    iconSize?: number
  }
  
  const Button = ({ text, icon: Icon, iconPosition = 'left', iconSize = 20, className = '', style, ...props }: ButtonProps) => {
    return (
      <HeroButton
        className={`rounded-[8px] p-7 font-medium ${className}`}
        style={{ backgroundColor: colors.black, ...style }}
        {...props}
      >
        {Icon && iconPosition === 'left' && <Icon size={iconSize} />}
        {text}
        {Icon && iconPosition === 'right' && <Icon size={iconSize} />}
      </HeroButton>
    )
  }
  
  export default Button

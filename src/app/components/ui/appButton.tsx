import { colors } from '@/app/colors'
import { Button as HeroButton, ButtonProps as HeroButtonProps } from '@heroui/react'
import { LucideIcon } from 'lucide-react'
import { IconeLoading } from '@/icons/icons'

type ButtonProps = HeroButtonProps & {
  text: string
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
  iconSize?: number
  loading?: boolean
}

const Button = ({ loading, text, icon: Icon, iconPosition = 'left', iconSize = 20, className = '', style, ...props }: ButtonProps) => {
  return (
    <HeroButton
      className={`rounded-[8px] p-6 font-medium data-[disabled=true]:opacity-100 ${className}`}
      style={{ backgroundColor: colors.black, ...style }}
      isDisabled={loading || props.isDisabled}
      {...props}
    >
      {loading ? (
        <IconeLoading className="h-6 w-6 animate-[spin_1.6s_linear_infinite]" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={iconSize} />}
          {text}
          {Icon && iconPosition === 'right' && <Icon size={iconSize} />}
        </>
      )}
    </HeroButton>
  )
}

export default Button
